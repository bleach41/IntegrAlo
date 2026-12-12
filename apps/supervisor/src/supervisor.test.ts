import assert from 'node:assert/strict';
import { test } from 'node:test';
import { aclFile, mosquittoConfig } from './broker';
import { addressKind, hostAddresses } from './net';
import { nodeSetupUrl } from './panel';
import { defaultSettings, newPassword } from './settings';

test('generated passwords are random and long enough', () => {
  const a = newPassword();
  assert.equal(a.length, 24);
  assert.notEqual(a, newPassword());
});

test('broker config denies anonymous access and listens on the configured port', () => {
  const conf = mosquittoConfig(defaultSettings({ brokerPort: 1884 }), 'C:\\data\\broker');
  assert.match(conf, /^allow_anonymous false$/m);
  assert.match(conf, /^listener 1884$/m);
  assert.match(conf, /^password_file C:\/data\/broker\/passwords$/m);
  assert.match(conf, /^acl_file C:\/data\/broker\/acl$/m);
});

test('ACL gives nodes only the nodes topics and the core the whole prefix', () => {
  const settings = defaultSettings();
  const acl = aclFile(settings);
  assert.match(acl, new RegExp(`user ${settings.core.username}\\ntopic readwrite integralo/#`));
  assert.match(acl, new RegExp(`user ${settings.nodes.username}\\ntopic readwrite integralo/nodes/#`));
  assert.ok(!acl.includes(settings.nodes.password), 'no passwords in the ACL');
});

/** The adapters of the computer where the first ESP32 was commissioned (01/12/2026). */
const iface = (address: string, netmask: string, mac: string) => ({ address, netmask, mac, family: 'IPv4' as const, internal: false, cidr: null });
const TEST_PC = {
  ProTUN: [iface('10.2.0.2', '255.255.255.255', '00:00:00:00:00:00')],
  'Ethernet 2': [iface('169.254.156.25', '255.255.0.0', '02:1b:1b:1b:de:04')],
  'Wi-Fi': [iface('192.168.1.101', '255.255.255.0', '0c:7a:15:f5:19:aa')],
  'Loopback Pseudo-Interface 1': [{ ...iface('127.0.0.1', '255.0.0.0', '00:00:00:00:00:00'), internal: true }],
  'vEthernet (WSL (Hyper-V firewall))': [iface('172.25.144.1', '255.255.240.0', '00:15:5d:7a:3b:97')],
};

test('the local network address comes first, then the VPN and the virtual adapters', () => {
  assert.deepEqual(hostAddresses(TEST_PC), [
    { address: '192.168.1.101', kind: 'lan', adapter: 'Wi-Fi' },
    { address: '10.2.0.2', kind: 'vpn', adapter: 'ProTUN' },
    { address: '172.25.144.1', kind: 'virtual', adapter: 'vEthernet (WSL (Hyper-V firewall))' },
  ]);
});

test('VPN and virtual adapters are recognised by name, MAC or netmask', () => {
  const lan = { address: '10.0.0.5', netmask: '255.255.255.0', mac: '3c:52:82:11:22:33' };
  assert.equal(addressKind('Ethernet', lan), 'lan');
  assert.equal(addressKind('Wi-Fi', { ...lan, address: '192.168.0.12' }), 'lan');
  assert.equal(addressKind('NordLynx', lan), 'vpn');
  assert.equal(addressKind('Tailscale', { ...lan, address: '100.101.102.103' }), 'vpn');
  assert.equal(addressKind('Ethernet 3', { ...lan, address: '100.64.0.7' }), 'vpn');
  assert.equal(addressKind('OpenVPN TAP-Windows6', lan), 'vpn');
  assert.equal(addressKind('VirtualBox Host-Only Network', { ...lan, address: '192.168.56.1' }), 'virtual');
  assert.equal(addressKind('Ethernet 4', { ...lan, mac: '00:50:56:c0:00:08' }), 'virtual');
  assert.equal(addressKind('docker0', { ...lan, address: '172.17.0.1', mac: '02:42:ac:11:00:02' }), 'virtual');
});

test('the ESP32 setup code carries the server data after # with the characters escaped', () => {
  const url = nodeSetupUrl('192.168.1.101', 1883, 'integralo-node', 'Gm9z&k=x#_+ ');
  assert.ok(url.startsWith('http://4.3.2.1/#'));
  const data = new URLSearchParams(url.slice(url.indexOf('#') + 1));
  assert.deepEqual(Object.fromEntries(data), { h: '192.168.1.101', p: '1883', u: 'integralo-node', k: 'Gm9z&k=x#_+ ' });
});
