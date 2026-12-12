#include "provisioning.h"

#include <Arduino.h>
#include <DNSServer.h>
#include <Preferences.h>
#include <WebServer.h>
#include <WiFi.h>

#include <algorithm>
#include <cstdlib>
#include <vector>

namespace integralo {

namespace {

constexpr const char* NS = "integralo-cfg";
/**
 * The portal's address is public-looking on purpose: some Android phones ignore a captive
 * portal whose DNS answer is a private address (192.168.x.x), as protection against DNS
 * rebinding. The network has no Internet, so no real host is hidden by it (WLED does the same).
 */
const IPAddress AP_IP(4, 3, 2, 1);
constexpr const char* PORTAL_HOST = "4.3.2.1";
constexpr const char* PORTAL_URL = "http://4.3.2.1/";
/** The MQTT port of the nodes, the one the form proposes; the web app uses another (4100). */
constexpr long MQTT_PORT = 1883;
constexpr long APP_PORT = 4100;

/**
 * Addresses that phones and computers fetch to learn whether a network has Internet. A
 * redirect instead of the expected answer tells them the network has a captive portal, and
 * they open it. Any other path is redirected too (onNotFound); these are listed so that
 * none of them can ever be served by another handler.
 */
constexpr const char* CONNECTIVITY_CHECKS[] = {
    "/generate_204",              // Android, ChromeOS (connectivitycheck.gstatic.com and others)
    "/gen_204",                   // Android (some manufacturers)
    "/hotspot-detect.html",       // iOS, macOS (captive.apple.com)
    "/library/test/success.html", // older iOS
    "/connecttest.txt",           // Windows 10/11 (www.msftconnecttest.com)
    "/redirect",                  // Windows, after detecting the portal
    "/ncsi.txt",                  // older Windows (www.msftncsi.com)
    "/canonical.html",            // Firefox (detectportal.firefox.com)
    "/success.txt",               // Firefox
};

WebServer server(80);
DNSServer dns;

std::string escapeHtml(const std::string& s) {
  std::string out;
  out.reserve(s.size());
  for (char c : s) {
    switch (c) {
      case '&': out += "&amp;"; break;
      case '<': out += "&lt;"; break;
      case '>': out += "&gt;"; break;
      case '"': out += "&quot;"; break;
      case '\'': out += "&#39;"; break;
      default: out += c;
    }
  }
  return out;
}

std::string arg(const char* name) {
  std::string v = server.arg(name).c_str();
  // Trim spaces a phone keyboard may add (never inside passwords).
  const auto first = v.find_first_not_of(' ');
  const auto last = v.find_last_not_of(' ');
  return first == std::string::npos ? "" : v.substr(first, last - first + 1);
}

std::string str(Preferences& p, const char* key) { return p.getString(key, "").c_str(); }

/** Sends the phone to the portal page. Never cached: the check must reach the board again. */
void redirectToPortal() {
  server.sendHeader("Cache-Control", "no-cache, no-store, must-revalidate");
  server.sendHeader("Location", PORTAL_URL);
  server.send(302, "text/plain", "");
}

}  // namespace

namespace config_store {

bool load(DeviceConfig& c) {
  Preferences p;
  if (!p.begin(NS, true)) return false;
  c.wifiSsid = str(p, "ssid");
  c.wifiPassword = str(p, "wpass");
  c.serverHost = str(p, "host");
  c.serverPort = p.getUShort("port", 1883);
  c.mqttUser = str(p, "user");
  c.mqttPassword = str(p, "mpass");
  c.verified = p.getBool("verified", false);
  p.end();
  return c.complete();
}

bool save(const DeviceConfig& c) {
  Preferences p;
  if (!p.begin(NS, false)) return false;
  bool ok = p.putString("ssid", c.wifiSsid.c_str()) == c.wifiSsid.size();
  ok = p.putString("wpass", c.wifiPassword.c_str()) == c.wifiPassword.size() && ok;
  ok = p.putString("host", c.serverHost.c_str()) == c.serverHost.size() && ok;
  ok = p.putUShort("port", c.serverPort) > 0 && ok;
  ok = p.putString("user", c.mqttUser.c_str()) == c.mqttUser.size() && ok;
  ok = p.putString("mpass", c.mqttPassword.c_str()) == c.mqttPassword.size() && ok;
  ok = p.putBool("verified", c.verified) > 0 && ok;
  p.end();
  return ok;
}

void markVerified() {
  Preferences p;
  if (!p.begin(NS, false)) return;
  p.putBool("verified", true);
  p.end();
}

void clear() {
  Preferences p;
  if (!p.begin(NS, false)) return;
  p.clear();
  p.end();
}

void setNotice(const std::string& notice) {
  Preferences p;
  if (!p.begin(NS, false)) return;
  p.putString("notice", notice.c_str());
  p.end();
}

std::string takeNotice() {
  Preferences p;
  if (!p.begin(NS, false)) return "";
  std::string notice = str(p, "notice");
  if (!notice.empty()) p.remove("notice");
  p.end();
  return notice;
}

}  // namespace config_store

void ConfigPortal::begin(const std::string& apName, const std::string& nodeId, const DeviceConfig& current, const std::string& notice) {
  apName_ = apName;
  nodeId_ = nodeId;
  current_ = current;
  notice_ = notice;
  saved_ = false;

  // Station mode is kept on only to list the nearby networks.
  WiFi.mode(WIFI_AP_STA);
  WiFi.disconnect();
  scan();
  // DHCP gives the phone the board as gateway and as its only DNS server (last argument).
  WiFi.softAPConfig(AP_IP, AP_IP, IPAddress(255, 255, 255, 0), IPAddress(4, 3, 2, 2), AP_IP);
  WiFi.softAP(apName_.c_str());  // open network, only while the portal is active
  // DHCP option 114 (RFC 8910): Android 11+ and iOS 14+ learn the portal address directly.
  WiFi.AP.enableDhcpCaptivePortal();

  // Every name resolves to the board, so the phone's captive-portal check lands on the form.
  dns.setErrorReplyCode(DNSReplyCode::NoError);
  dns.start(53, "*", AP_IP);

  for (const char* path : CONNECTIVITY_CHECKS) server.on(path, HTTP_ANY, redirectToPortal);
  server.on("/", HTTP_GET, [this]() {
    // "/" of another name (e.g. captive.apple.com/) goes to the portal's own address, so
    // the page the phone shows and its links always use 4.3.2.1.
    if (server.hostHeader() != PORTAL_HOST) return redirectToPortal();
    handleRoot();
  });
  server.on("/save", HTTP_POST, [this]() { handleSave(); });
  server.on("/scan", HTTP_GET, [this]() {
    scan();
    server.sendHeader("Location", "/");
    server.send(302, "text/plain", "");
  });
  server.onNotFound(redirectToPortal);
  server.begin();
}

void ConfigPortal::loop() {
  dns.processNextRequest();
  server.handleClient();
}

void ConfigPortal::scan() {
  struct Net {
    std::string ssid;
    int rssi;
    bool open;
  };
  std::vector<Net> nets;
  const int n = WiFi.scanNetworks();
  for (int i = 0; i < n; i++) {
    const std::string ssid = WiFi.SSID(i).c_str();
    if (ssid.empty()) continue;  // hidden network: typed by hand
    auto same = std::find_if(nets.begin(), nets.end(), [&](const Net& x) { return x.ssid == ssid; });
    if (same == nets.end()) {
      nets.push_back({ssid, WiFi.RSSI(i), WiFi.encryptionType(i) == WIFI_AUTH_OPEN});
    } else if (WiFi.RSSI(i) > same->rssi) {
      same->rssi = WiFi.RSSI(i);  // several access points with one name: keep the strongest
    }
  }
  WiFi.scanDelete();
  std::sort(nets.begin(), nets.end(), [](const Net& a, const Net& b) { return a.rssi > b.rssi; });

  networks_.clear();
  for (const Net& net : nets) {
    const char* signal = net.rssi >= -60 ? "fuerte" : net.rssi >= -75 ? "media" : "débil";
    networks_ += "<option value=\"" + escapeHtml(net.ssid) + "\"" + (net.ssid == current_.wifiSsid ? " selected" : "") + ">" +
                 escapeHtml(net.ssid) + " (señal " + signal + (net.open ? ", abierta" : "") + ")</option>";
  }
}

/**
 * Same look as the app and the server panel: their green palette, dark or light as the phone
 * is set, and the IntegrAlo logo (the geometry of scripts/make-icons.py). Everything is inline,
 * because the portal's network has no Internet; it adds about 4 KB to the firmware.
 */
constexpr const char* PAGE_HEAD = R"HTML(<!doctype html><html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark light"><title>IntegrAlo</title><style>
:root{--bg:#0a110e;--card:#111c17;--line:#1f3029;--ink:#e7f2ec;--muted:#8aa398;--accent:#34d399;--btn:#10b981;--on-btn:#04120c;--danger:#f87171}
@media (prefers-color-scheme:light){:root{--bg:#f4f8f6;--card:#fff;--line:#d7e3dd;--ink:#0f1d17;--muted:#5b7067;--accent:#059669;--btn:#059669;--on-btn:#fff;--danger:#dc2626}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.45 system-ui,Roboto,"Segoe UI",sans-serif}
main{max-width:28rem;margin:0 auto;padding:1.2rem 1rem 2rem}header{display:flex;align-items:center;gap:.8rem;margin-bottom:1.1rem}
header svg{width:44px;height:44px;flex:none}h1{margin:0;font-size:1.4rem;font-weight:600}h1 span{color:var(--accent)}.sub{color:var(--muted);font-size:.9rem}
fieldset{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:0 1rem 1rem;margin:0 0 1rem;min-width:0}
legend{float:left;width:100%;padding:.9rem 0 0;color:var(--muted);font-size:.75rem;font-weight:600;letter-spacing:.08em;text-transform:uppercase}legend+*{clear:both}
label{display:block;margin-top:.9rem;color:var(--muted);font-size:.9rem}small{font-size:.8rem;opacity:.85}p{margin:.7rem 0}
input,select{display:block;width:100%;margin-top:.35rem;padding:.7rem .75rem;font:inherit;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:10px}
input:focus,select:focus{outline:2px solid var(--accent);outline-offset:-1px}a{color:var(--accent);display:inline-block;margin-top:.5rem;font-size:.9rem;text-decoration:none}
button{width:100%;margin-top:.4rem;padding:.85rem;font:inherit;font-weight:600;color:var(--on-btn);background:var(--btn);border:0;border-radius:999px}
.msg{padding:.75rem .9rem;margin:0 0 1rem;border:1px solid var(--danger);border-radius:12px;color:var(--danger);background:color-mix(in srgb,var(--danger) 10%,transparent)}
b{color:var(--ink)}.ok{color:var(--accent);font-size:.9rem}p.sub,p.ok{margin:.6rem 0 0}</style></head><body><main><header><svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#10b981"/><stop offset="1" stop-color="#047857"/></linearGradient></defs><rect x="4" y="4" width="92" height="92" rx="20" fill="url(#g)"/><g stroke="#fff" stroke-width="4.5"><line x1="50" y1="53" x2="50" y2="26"/><line x1="50" y1="53" x2="73.4" y2="66.5"/><line x1="50" y1="53" x2="26.6" y2="66.5"/></g><g fill="#fff"><circle cx="50" cy="53" r="11.5"/><circle cx="50" cy="26" r="7.5"/><circle cx="73.4" cy="66.5" r="7.5"/><circle cx="26.6" cy="66.5" r="7.5"/></g><circle cx="50" cy="53" r="5.2" fill="#0a966b"/></svg><div><h1>Integr<span>Alo</span></h1><div class="sub">)HTML";

/**
 * Fills the server fields from the "Código para el ESP32" of the server panel
 * (apps/supervisor/src/panel.ts, nodeSetupUrl): http://4.3.2.1/#h=host&p=port&u=user&k=password.
 * It reads the code pasted in the field or, if the phone opened the link, the page's own
 * address, which it then clears so the password does not stay in the address bar.
 */
constexpr const char* CODE_SCRIPT = R"JS(<script>(function(){
var f=document.forms[0],m=document.getElementById('code-msg');
function load(t){var i=t.indexOf('#'),q=new URLSearchParams(i<0?t.trim():t.slice(i+1));
if(!q.get('h')||!q.get('u')){m.className='sub';m.textContent=t.trim()?'Este código no es el del panel del servidor IntegrAlo.':'';return false}
f.host.value=q.get('h');f.port.value=q.get('p')||'1883';f.user.value=q.get('u');f.mpass.value=q.get('k')||'';
m.className='ok';m.textContent='Datos del servidor cargados ('+q.get('h')+':'+f.port.value+'). Elige la red Wi-Fi y escribe su contraseña.';return true}
document.getElementById('code').addEventListener('input',function(e){load(e.target.value)});
if(location.hash.length>1&&load(location.hash))history.replaceState(null,'',location.pathname);
})();</script>)JS";

std::string ConfigPortal::page(const std::string& body) const {
  return PAGE_HEAD + ("Configuración del nodo " + escapeHtml(nodeId_)) + "</div></div></header>" + body + "</main></body></html>";
}

std::string ConfigPortal::form(const std::string& error) const {
  const bool hasWifiPass = !current_.wifiPassword.empty();
  const bool hasMqttPass = !current_.mqttPassword.empty();
  std::string b;
  if (!notice_.empty()) b += "<div class=\"msg\">" + escapeHtml(notice_) + "</div>";
  if (!error.empty()) b += "<div class=\"msg\">" + escapeHtml(error) + "</div>";
  b += "<form method=\"post\" action=\"/save\"><fieldset><legend>Código de configuración</legend>"
       "<label>Código para el ESP32 <small>(del panel del servidor; rellena los datos del servidor)</small>"
       "<input id=\"code\" autocapitalize=\"none\" autocomplete=\"off\" placeholder=\"Pega aquí el código copiado\"></label>"
       "<p id=\"code-msg\" class=\"sub\"></p></fieldset><fieldset><legend>Red Wi-Fi</legend>"
       "<label>Red<select name=\"ssid\"><option value=\"\">Elige una red</option>" +
       networks_ + "</select></label><a href=\"/scan\">&#8635; Buscar redes otra vez</a>"
       "<label>Otra red <small>(si no aparece en la lista)</small><input name=\"other\" autocapitalize=\"none\"></label>"
       "<label>Contraseña del Wi-Fi<input name=\"wpass\" type=\"password\"" +
       (hasWifiPass ? " placeholder=\"Sin cambios\"" : "") +
       "></label></fieldset>"
       "<fieldset><legend>Servidor IntegrAlo</legend><p><small>Los datos están en el «Panel del servidor IntegrAlo» del PC.</small></p>"
       "<label>Dirección del servidor <small>(la marcada «Red local» en el panel, p. ej. 192.168.1.10)</small><input name=\"host\" inputmode=\"url\" autocapitalize=\"none\" value=\"" +
       escapeHtml(current_.serverHost) + "\"></label><label>Puerto de los nodos (MQTT) <small>(normalmente 1883; no es el 4100 de la aplicación)</small><input name=\"port\" inputmode=\"numeric\" placeholder=\"1883\" value=\"" +
       std::to_string(current_.serverPort) + "\"></label><label>Usuario de los nodos<input name=\"user\" autocapitalize=\"none\" value=\"" +
       escapeHtml(current_.mqttUser) + "\"></label><label>Contraseña de los nodos<input name=\"mpass\" type=\"password\"" +
       (hasMqttPass ? " placeholder=\"Sin cambios\"" : "") + "></label></fieldset><button type=\"submit\">Guardar y conectar</button></form>";
  b += CODE_SCRIPT;
  return page(b);
}

void ConfigPortal::handleRoot() { server.send(200, "text/html; charset=utf-8", form("").c_str()); }

void ConfigPortal::handleSave() {
  DeviceConfig next = current_;
  const std::string other = arg("other");
  next.wifiSsid = other.empty() ? arg("ssid") : other;
  const std::string wpass = server.arg("wpass").c_str();
  const std::string mpass = server.arg("mpass").c_str();
  // An empty password field keeps the saved one only for the same network or account.
  next.wifiPassword = !wpass.empty() || next.wifiSsid != current_.wifiSsid ? wpass : current_.wifiPassword;
  next.serverHost = arg("host");
  const std::string portText = arg("port");
  const long port = portText.empty() ? MQTT_PORT : std::strtol(portText.c_str(), nullptr, 10);
  next.mqttUser = arg("user");
  next.mqttPassword = !mpass.empty() || next.mqttUser != current_.mqttUser ? mpass : current_.mqttPassword;
  next.verified = false;

  std::string error;
  if (next.wifiSsid.empty()) error = "Elige una red Wi-Fi o escribe su nombre.";
  else if (next.serverHost.empty()) error = "Escribe la dirección del servidor.";
  else if (port < 1 || port > 65535) error = "El puerto debe ser un número entre 1 y 65535.";
  else if (port == APP_PORT) error = "4100 es el puerto de la aplicación. Los nodos usan el puerto MQTT que muestra el panel del servidor, normalmente 1883.";
  else if (next.mqttUser.empty() || next.mqttPassword.empty()) error = "Escribe el usuario y la contraseña de los nodos.";
  if (!error.empty()) {
    server.send(200, "text/html; charset=utf-8", form(error).c_str());
    return;
  }
  next.serverPort = static_cast<uint16_t>(port);
  if (!config_store::save(next)) {
    server.send(200, "text/html; charset=utf-8", form("No se pudo guardar en la memoria de la placa. Inténtalo otra vez.").c_str());
    return;
  }
  current_ = next;
  server.send(200, "text/html; charset=utf-8",
              page("<fieldset><legend>Configuración guardada</legend><p>La placa se reinicia y se conecta a la red <b>" + escapeHtml(next.wifiSsid) +
                   "</b>.</p><p>Vuelve a tu Wi-Fi de siempre y abre la app IntegrAlo: el nodo <b>" + escapeHtml(nodeId_) +
                   "</b> aparecerá en «Pendientes de aprobación».</p><p><small>Si algo falla, la red " + escapeHtml(apName_) +
                   " volverá a aparecer con el motivo.</small></p></fieldset>")
                  .c_str());
  saved_ = true;
}

}  // namespace integralo
