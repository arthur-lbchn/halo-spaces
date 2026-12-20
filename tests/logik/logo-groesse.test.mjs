// Absender-Logos: winzige Favicons erkennen (PNG, GIF, ICO), unbekannte Formate liefern 0
import { test } from "node:test";
import assert from "node:assert/strict";
import { lade } from "./lader.mjs";

const png = (w, h) => {
  const b = new Uint8Array(24);
  b.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  new DataView(b.buffer).setUint32(16, w);
  new DataView(b.buffer).setUint32(20, h);
  return b;
};
const ico = (...sizes) => {
  const b = new Uint8Array(6 + 16 * sizes.length);
  b.set([0, 0, 1, 0, sizes.length, 0]);
  sizes.forEach((s, i) => { b[6 + 16 * i] = s % 256; b[7 + 16 * i] = s % 256; });
  return b;
};

test("Logo-Größe: PNG, GIF und ICO", () => {
  const { iconPixels } = lade();
  assert.equal(iconPixels(png(16, 16)), 16);
  assert.equal(iconPixels(png(180, 120)), 120);
  assert.equal(iconPixels(new Uint8Array([0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 32, 0, 32, 0])), 32);
  assert.equal(iconPixels(ico(16, 32)), 32);
  assert.equal(iconPixels(ico(256)), 256); // 0 im ICO heißt 256
});

test("Logo-Größe: SVG, JPEG und Unsinn sind unbekannt", () => {
  const { iconPixels } = lade();
  assert.equal(iconPixels(new TextEncoder().encode("<svg viewBox='0 0 36 36'/>")), 0);
  assert.equal(iconPixels(new Uint8Array([0xff, 0xd8, 0xff, 0xe0])), 0);
  assert.equal(iconPixels(new Uint8Array([])), 0);
  assert.equal(iconPixels(null), 0);
});

test("Logo-Domain: Alias ersetzt Domain und Basisdomain, sonst unverändert", () => {
  const { logoDomains } = lade();
  assert.deepEqual([...logoDomains("status.freethought.group")], ["freethought.uk", "freethought.uk"]);
  assert.deepEqual([...logoDomains("freethought.group")], ["freethought.uk", "freethought.uk"]);
  assert.deepEqual([...logoDomains("mail.example.co.uk")], ["mail.example.co.uk", "example.co.uk"]);
});
