/**
 * The server panel page: one self-contained HTML document (no build step, nothing loaded
 * from elsewhere), with the colors of the app. It asks /status every 2 s; log lines and
 * every other value are inserted as text, never as HTML.
 */

/**
 * The IntegrAlo logo as SVG, with the same geometry and green as the icons drawn by
 * scripts/make-icons.py (a central node linked to three nodes, on a rounded green square).
 * Used in the header and, as a data: URL, as the tab icon (allowed by the panel's CSP).
 */
const LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="img" aria-label="IntegrAlo">
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#10b981"/><stop offset="1" stop-color="#047857"/></linearGradient></defs>
<rect x="4" y="4" width="92" height="92" rx="20" fill="url(#g)"/>
<g stroke="#fff" stroke-width="4.5"><line x1="50" y1="53" x2="50" y2="26"/><line x1="50" y1="53" x2="73.4" y2="66.5"/><line x1="50" y1="53" x2="26.6" y2="66.5"/></g>
<g fill="#fff"><circle cx="50" cy="53" r="11.5"/><circle cx="50" cy="26" r="7.5"/><circle cx="73.4" cy="66.5" r="7.5"/><circle cx="26.6" cy="66.5" r="7.5"/></g>
<circle cx="50" cy="53" r="5.2" fill="#0a966b"/>
</svg>`;

export function panelPage(): string {
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>IntegrAlo · Servidor</title>
<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,${encodeURIComponent(LOGO_SVG)}">
<style>
:root { --canvas:#0a110e; --surface:#111c17; --line:#1f3029; --ink:#e7f2ec; --muted:#8aa398; --accent:#34d399; --accent-strong:#10b981; --on-accent:#04120c; --danger:#f87171; --warning:#fbbf24; }
@media (prefers-color-scheme: light) { :root { --canvas:#f4f8f6; --surface:#ffffff; --line:#d7e3dd; --ink:#0f1d17; --muted:#5b7067; --accent:#059669; --accent-strong:#047857; --on-accent:#ffffff; --danger:#dc2626; --warning:#d97706; } }
* { box-sizing: border-box; }
body { margin:0; background:var(--canvas); color:var(--ink); font:15px/1.5 system-ui, "Segoe UI", sans-serif; }
main { max-width:1100px; margin:0 auto; padding:28px 20px 40px; }
header { display:flex; align-items:flex-end; justify-content:space-between; gap:16px; margin-bottom:22px; flex-wrap:wrap; }
h1 { margin:0; font-size:28px; letter-spacing:-.5px; } h1 span { color:var(--accent); }
.brand { display:flex; align-items:center; gap:14px; } .brand .logo { width:48px; height:48px; flex:none; } .brand .logo svg { width:100%; height:100%; display:block; }
.sub { color:var(--muted); font-size:13px; }
.grid { display:grid; grid-template-columns:repeat(auto-fit, minmax(300px, 1fr)); gap:16px; }
.card { background:var(--surface); border:1px solid var(--line); border-radius:16px; padding:18px 20px; }
.card h2 { margin:0 0 12px; font-size:12px; font-weight:600; letter-spacing:.08em; text-transform:uppercase; color:var(--muted); }
.row { display:flex; justify-content:space-between; align-items:center; gap:12px; padding:9px 0; border-top:1px solid var(--line); }
.row:first-of-type { border-top:0; }
.label { color:var(--muted); font-size:14px; } .value { font-family:ui-monospace, Consolas, monospace; font-size:13px; text-align:right; word-break:break-all; }
.pill { display:inline-flex; align-items:center; gap:6px; border-radius:999px; padding:3px 10px; font-size:12px; font-weight:600; }
.pill::before { content:""; width:8px; height:8px; border-radius:50%; background:currentColor; }
.ok { color:var(--accent); background:color-mix(in srgb, var(--accent) 15%, transparent); }
.warn { color:var(--warning); background:color-mix(in srgb, var(--warning) 15%, transparent); }
.bad { color:var(--danger); background:color-mix(in srgb, var(--danger) 15%, transparent); }
.qr { display:flex; gap:18px; align-items:center; flex-wrap:wrap; }
.qr .code { width:190px; height:190px; border-radius:12px; overflow:hidden; background:#fff; flex:none; }
.qr .code svg { width:100%; height:100%; display:block; }
button, a.btn { font:inherit; font-size:14px; font-weight:600; border:0; border-radius:999px; padding:8px 16px; cursor:pointer; text-decoration:none; display:inline-block; }
.soft { background:color-mix(in srgb, var(--accent) 15%, transparent); color:var(--accent); }
.danger { background:color-mix(in srgb, var(--warning) 15%, transparent); color:var(--warning); }
.solid-danger { background:var(--danger); color:#fff; }
.actions { display:flex; gap:8px; flex-wrap:wrap; margin-top:14px; }
pre { margin:0; max-height:320px; overflow:auto; font:12px/1.55 ui-monospace, Consolas, monospace; color:var(--muted); white-space:pre-wrap; word-break:break-all; }
.wide { grid-column:1 / -1; }
.hint { color:var(--muted); font-size:13px; margin:0 0 10px; }
#addresses div, #node-other div { font-family:ui-monospace, Consolas, monospace; font-size:13px; }
#addresses .other, #node-other { color:var(--muted); }
#addresses small, #node-other small, #node-other div:first-child { font-family:system-ui, "Segoe UI", sans-serif; }
.node-host { display:flex; align-items:center; gap:8px; justify-content:flex-end; flex-wrap:wrap; }
.card .hint.after { margin:4px 0 0; font-size:12px; }
[hidden] { display:none !important; }
#node-qr { margin-top:14px; } #node-qr .code { width:170px; height:170px; border-radius:12px; overflow:hidden; background:#fff; margin-bottom:10px; }
#node-qr .code svg { width:100%; height:100%; display:block; } #node-qr ol { margin:0; padding-left:18px; color:var(--muted); font-size:13px; }
</style>
</head>
<body>
<main>
  <header>
    <div class="brand">
      <div class="logo">${LOGO_SVG}</div>
      <div>
        <h1>Integr<span>Alo</span> · Servidor</h1>
        <div class="sub" id="identity">Conectando con el supervisor…</div>
      </div>
    </div>
    <div class="sub" id="uptime"></div>
  </header>

  <div class="grid">
    <section class="card">
      <h2>Estado</h2>
      <div class="row"><span class="label">Núcleo</span><span id="core-state"></span></div>
      <div class="row"><span class="label">Broker MQTT</span><span id="broker-state"></span></div>
      <div class="row"><span class="label">Núcleo ↔ broker</span><span id="link-state"></span></div>
      <div class="row"><span class="label">Reinicios por fallo</span><span class="value" id="restarts"></span></div>
      <div class="actions">
        <a class="btn soft" id="open-app" target="_blank" rel="noopener">Abrir la aplicación</a>
        <button class="danger" id="restart">Reiniciar el núcleo</button>
      </div>
    </section>

    <section class="card">
      <h2>Vincular un teléfono</h2>
      <div class="qr">
        <div class="code" id="qr"></div>
        <div>
          <p class="hint">En la app del teléfono: «Escanear código QR». El teléfono comprobará la identidad de este servidor y solo confiará en él.</p>
          <div class="label">Direcciones en la red</div>
          <div class="value" style="text-align:left" id="addresses"></div>
        </div>
      </div>
    </section>

    <section class="card">
      <h2>Conectar un nodo (ESP32)</h2>
      <div class="row"><span class="label">Dirección del servidor</span><span class="node-host"><span class="value" id="node-host"></span><span id="node-host-kind"></span></span></div>
      <p class="hint after" id="node-host-hint"></p>
      <div class="hint after" id="node-other"></div>
      <div class="row"><span class="label">Puerto de los nodos</span><span class="value" id="node-port"></span></div>
      <p class="hint after" id="node-port-hint"></p>
      <div class="row"><span class="label">Usuario</span><span class="value" id="node-user"></span></div>
      <div class="row"><span class="label">Contraseña</span><span class="value" id="node-pass">••••••••••••</span></div>
      <div class="actions"><button class="soft" id="reveal">Mostrar contraseña</button><button class="soft" id="setup">Código para el ESP32</button></div>
      <div id="node-qr" hidden>
        <div class="code" id="node-qr-code"></div>
        <ol>
          <li>Conecta el móvil a la red IntegrAlo-xxxxxx de la placa.</li>
          <li>Escanea este código con la cámara y elige «Copiar».</li>
          <li>Pégalo en «Código de configuración» del portal: se rellenan la dirección, el puerto, el usuario y la contraseña.</li>
        </ol>
        <p class="hint after">Con los datos móviles apagados, también puedes abrirlo directamente: el portal sale ya relleno. El código contiene la contraseña de los nodos.</p>
      </div>
    </section>

    <section class="card wide">
      <h2>Registro reciente</h2>
      <pre id="logs"></pre>
    </section>
  </div>
</main>
<script>
const $ = (id) => document.getElementById(id);
const STATES = { running: ['ok', 'En marcha'], restarting: ['warn', 'Reiniciando'], stopped: ['bad', 'Detenido'] };
let last = null, reveal = false, setup = false, confirmTimer = null;
const KINDS = { lan: 'red local', vpn: 'VPN', virtual: 'adaptador virtual' };

function pill(el, cls, text) { el.className = 'pill ' + cls; el.textContent = text; }
function line(text, note) {
  const div = document.createElement('div');
  div.textContent = text;
  if (note) { const small = document.createElement('small'); small.textContent = ' — ' + note; div.append(small); }
  return div;
}
function duration(s) {
  if (!s) return '—';
  const d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24, m = Math.floor(s / 60) % 60;
  return d ? d + ' d ' + h + ' h' : h ? h + ' h ' + m + ' min' : m ? m + ' min' : s + ' s';
}

async function refresh() {
  try {
    const res = await fetch('/status', { headers: { 'x-integralo-panel': '1' }, cache: 'no-store' });
    last = await res.json();
  } catch { last = null; }
  render();
}

function render() {
  if (!last) { $('identity').textContent = 'El supervisor no responde.'; return; }
  const s = last, h = s.core.health;
  $('identity').textContent = h ? h.name + ' · identificador ' + h.serverId : 'Esperando al núcleo…';
  $('uptime').textContent = 'Supervisor en marcha desde hace ' + duration(s.supervisorUptimeS);
  const core = STATES[s.core.state], broker = STATES[s.broker.state];
  pill($('core-state'), core[0], core[1] + (s.core.state === 'running' ? ' · ' + duration(s.core.uptimeS) : ''));
  pill($('broker-state'), broker[0], broker[1] + (s.broker.state === 'running' ? ' · puerto ' + s.broker.port : ''));
  if (!h) pill($('link-state'), 'bad', 'Sin respuesta del núcleo');
  else if (h.broker === 'connected') pill($('link-state'), 'ok', 'Conectado');
  else pill($('link-state'), 'warn', 'Desconectado');
  $('restarts').textContent = 'núcleo ' + s.core.restarts + ' · broker ' + s.broker.restarts;
  $('open-app').href = s.appUrl;
  if (s.qrSvg) $('qr').innerHTML = s.qrSvg; // generated by the supervisor itself, not user text
  // Phones: every address, local network first; the others are marked and dimmed.
  $('addresses').replaceChildren(...(s.hosts.length ? s.hosts.map((a) => {
    const div = line(a.address + ':' + s.core.port, KINDS[a.kind] + (a.kind === 'lan' ? '' : ' (' + a.adapter + ')'));
    if (a.kind !== 'lan') div.className = 'other';
    return div;
  }) : [line('—')]));
  // Nodes: the first local network address is the one to write in the ESP32.
  const lan = s.hosts.find((a) => a.kind === 'lan');
  $('node-host').textContent = lan ? lan.address : '—';
  if (lan) pill($('node-host-kind'), 'ok', 'Red local');
  else pill($('node-host-kind'), 'warn', 'Sin red local');
  $('node-host-hint').textContent = lan
    ? 'Escribe esta dirección en el portal del ESP32 (' + lan.adapter + ').'
    : 'Este equipo no está conectado a ninguna red Wi-Fi o Ethernet: conéctalo a la red del ESP32.';
  const others = s.hosts.filter((a) => a !== lan);
  $('node-other').replaceChildren(...(others.length
    ? [line('Otras direcciones de este equipo, no sirven para el ESP32:'), ...others.map((a) => line(a.address, KINDS[a.kind] + ' (' + a.adapter + ')'))]
    : []));
  $('node-port').textContent = s.nodeAccount.port;
  $('node-port-hint').textContent = 'Puerto MQTT de los nodos: no es el ' + s.core.port + ' de la aplicación.';
  $('node-user').textContent = s.nodeAccount.username;
  $('node-pass').textContent = reveal ? s.nodeAccount.password : '••••••••••••';
  $('setup').hidden = !s.nodeSetup;
  $('node-qr').hidden = !(setup && s.nodeSetup);
  if (setup && s.nodeSetup && $('node-qr-code').dataset.url !== s.nodeSetup.url) {
    $('node-qr-code').innerHTML = s.nodeSetup.qrSvg; // generated by the supervisor itself, not user text
    $('node-qr-code').dataset.url = s.nodeSetup.url;
  }
  const pre = $('logs'), atBottom = pre.scrollHeight - pre.scrollTop - pre.clientHeight < 30;
  pre.textContent = s.logs.join('\\n');
  if (atBottom) pre.scrollTop = pre.scrollHeight;
}

$('reveal').onclick = () => { reveal = !reveal; $('reveal').textContent = reveal ? 'Ocultar contraseña' : 'Mostrar contraseña'; render(); };
$('setup').onclick = () => { setup = !setup; $('setup').textContent = setup ? 'Ocultar código' : 'Código para el ESP32'; render(); };
$('restart').onclick = async () => {
  const btn = $('restart');
  if (!confirmTimer) {
    btn.textContent = '¿Seguro? Pulsa de nuevo'; btn.className = 'solid-danger';
    confirmTimer = setTimeout(() => { confirmTimer = null; btn.textContent = 'Reiniciar el núcleo'; btn.className = 'danger'; }, 4000);
    return;
  }
  clearTimeout(confirmTimer); confirmTimer = null;
  btn.textContent = 'Reiniciando…'; btn.disabled = true;
  await fetch('/core/restart', { method: 'POST', headers: { 'x-integralo-panel': '1' } }).catch(() => {});
  setTimeout(() => { btn.textContent = 'Reiniciar el núcleo'; btn.className = 'danger'; btn.disabled = false; }, 4000);
};
refresh();
setInterval(refresh, 2000);
</script>
</body>
</html>`;
}
