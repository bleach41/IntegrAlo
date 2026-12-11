import { createConnection, createServer } from 'node:net';
import { networkInterfaces } from 'node:os';

/** True if nothing is listening on the port yet. */
export function isPortFree(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const server = createServer();
    server.once('error', () => resolve(false));
    server.listen(port, () => server.close(() => resolve(true)));
  });
}

/** Waits until a TCP port accepts connections; false on timeout. */
export async function waitForPort(port: number, timeoutMs: number): Promise<boolean> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const open = await new Promise<boolean>((resolve) => {
      const socket = createConnection({ port, host: '127.0.0.1' });
      socket.once('connect', () => {
        socket.destroy();
        resolve(true);
      });
      socket.once('error', () => resolve(false));
    });
    if (open) return true;
    await new Promise((r) => setTimeout(r, 200));
  }
  return false;
}

/**
 * Where an address of this computer comes from. Only a `lan` address is on the network the
 * ESP32 and the phones join; a `vpn` or `virtual` one (WSL, Hyper-V, VirtualBox…) is not
 * reachable from them, even when it looks like a private address too.
 */
export type AddressKind = 'lan' | 'vpn' | 'virtual';

export interface HostAddress {
  address: string;
  kind: AddressKind;
  /** Adapter name as the operating system gives it, e.g. "Wi-Fi" or "vEthernet (WSL)". */
  adapter: string;
}

type InterfaceTable = ReturnType<typeof networkInterfaces>;

const VPN_NAME = /vpn|wireguard|\bwg\d|tun|tap|tailscale|zerotier|hamachi|proton|nord|mullvad|ppp/i;
const VIRTUAL_NAME = /vethernet|wsl|hyper-v|virtualbox|vbox|vmware|vmnet|docker|virbr|veth|^br-|default switch|loopback/i;
/** MAC prefixes of virtual adapters: Hyper-V/WSL, VirtualBox, VMware, Docker. */
const VIRTUAL_MAC = ['00:15:5d', '08:00:27', '0a:00:27', '00:50:56', '00:0c:29', '00:05:69', '00:1c:14', '02:42:'];

/** True for 100.64.0.0/10, the shared range that Tailscale and other overlay VPNs use. */
function isSharedRange(address: string): boolean {
  const [a, b] = address.split('.').map(Number);
  return a === 100 && b >= 64 && b <= 127;
}

export function addressKind(adapter: string, info: { address: string; netmask: string; mac: string }): AddressKind {
  // A tunnel has no Ethernet layer (MAC all zeros) and usually a host-only /32 netmask.
  if (
    VPN_NAME.test(adapter) ||
    info.mac === '00:00:00:00:00:00' ||
    info.netmask === '255.255.255.255' ||
    isSharedRange(info.address)
  ) {
    return 'vpn';
  }
  if (VIRTUAL_NAME.test(adapter) || VIRTUAL_MAC.some((prefix) => info.mac.toLowerCase().startsWith(prefix))) return 'virtual';
  return 'lan';
}

const ORDER: Record<AddressKind, number> = { lan: 0, vpn: 1, virtual: 2 };

/**
 * IPv4 addresses of this computer, local network first: the first `lan` address is the
 * one to write in the ESP32. VPN and virtual adapters are kept, marked, after it.
 */
export function hostAddresses(table: InterfaceTable = networkInterfaces()): HostAddress[] {
  const list: HostAddress[] = [];
  for (const [adapter, infos] of Object.entries(table)) {
    for (const info of infos ?? []) {
      // 169.254.x.x is link-local (adapter without an address): no node can use it.
      if (info.family !== 'IPv4' || info.internal || info.address.startsWith('169.254.')) continue;
      list.push({ address: info.address, kind: addressKind(adapter, info), adapter });
    }
  }
  return list.sort((a, b) => ORDER[a.kind] - ORDER[b.kind]); // stable: keeps the system order within a kind
}

/** IPv4 addresses of this computer (what nodes and phones use), local network first. */
export function lanAddresses(): string[] {
  return hostAddresses().map((a) => a.address);
}
