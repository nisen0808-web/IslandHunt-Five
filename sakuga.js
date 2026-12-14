const Sakuga = (() => {
'use strict';
const PI = Math.PI, TAU = 2 * PI, { sin, cos, max, min, abs, sqrt } = Math;
const sat = x => max(0, min(x, 1));
const out = t => 1 - (1 - t) ** 3;
const fract = t => t - Math.floor(t);
const fade = (t, hold = .22) => 1 - sat((t - hold) / (1 - hold));
const ZERO = '#00000000', WHITE = '#fffef5';
function rand(n) {
n = Math.imul(n ^ (n >>> 16), 0x7feb352d);
n = Math.imul(n ^ (n >>> 15), 0x846ca68b);
return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
const colors = new Map();
function palette(hex) {
let p = colors.get(hex);
if (p) return p;
const h = String(hex).replace(/^#/, '');
const n = parseInt(h.length === 3 ? h.replace(/./g, '$&$&') : h.slice(0, 6), 16);
const rgb = Number.isFinite(n) ? [n >> 16, (n >> 8) & 255, n & 255] : [57, 238, 255];
const mix = (gain, r, g = r, b = g) => '#' + rgb.map((v, i) =>
min(255, Math.round(v * gain + [r, g, b][i])).toString(16).padStart(2, '0')).join('');
p = { ink: mix(.13, 9, 9, 24), rim: mix(.54, 7, 9, 23),
base: mix(1, 0), light: mix(.48, 133), ice: mix(.17, 212) };
if (colors.size > 96) colors.clear();
colors.set(hex, p);
return p;
}
function grad(c, x, y, u, v, a, b, d) {
const g = c.createLinearGradient(x, y, u, v);
g.addColorStop(0, a);
g.addColorStop(d ? .55 : 1, b);
if (d) g.addColorStop(1, d);
return g;
}
function glow(c, x, y, rx, ry, color, a) {
if (a < .005 || rx < 1 || ry < 1) return;
c.save();
c.translate(x, y);
c.scale(rx, ry);
c.globalAlpha *= min(a, 1);
const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
g.addColorStop(0, color);
g.addColorStop(.42, color + '80');
g.addColorStop(1, color + '00');
c.fillStyle = g;
c.fillRect(-1, -1, 2, 2);
c.restore();
}
function begin(c, x, y) { c.beginPath(); c.moveTo(x, y); }
function paint(c, fill) { c.fillStyle = fill; c.fill(); }
function poly(c, fill, a) {
begin(c, a[0], a[1]);
for (let j = 2; j < a.length; j += 2) c.lineTo(a[j], a[j + 1]);
paint(c, fill);
}

function brush(c, fill, x, y, q, r, u, v, dx, dy) {
begin(c, x, y);
c.quadraticCurveTo(q + dx, r + dy, u, v);
c.quadraticCurveTo(q - dx, r - dy, x, y);
paint(c, fill);
}
function shard(c, fill, x, y, dx, dy, w, lean = .65) {
const k = w / (sqrt(dx * dx + dy * dy) || 1);
const px = x + dx * lean, py = y + dy * lean;
begin(c, x, y);
c.lineTo(px - dy * k, py + dx * k);
c.lineTo(x + dx, y + dy);
c.lineTo(px + dy * k, py - dx * k);
paint(c, fill);
}


function arc(c, fill, x, y, rx, ry, from, to, width) {
if (rx < .1 || ry < .1 || width < .05) return;
const span = to - from, n = Math.ceil(abs(span) * 6) + 4;
c.beginPath();
c.ellipse(x, y, rx, ry, 0, from, to, span < 0);
for (let i = n - 1; i >= 0; --i) {
const t = i / n, a = from + t * span;
const w = width * t * (1 - t) * (1.35 + t * 4.7);
c.lineTo(x + (rx - w) * cos(a), y + (ry - w) * sin(a));
}
paint(c, fill);
}
function ring(c, p, x, y, rx, ry, w, phase) {
const b = c.globalAlpha;
c.globalAlpha = b * .8;
arc(c, p.base, x, y, rx, ry, phase - 1, phase + 2.9, w * 1.55);
arc(c, p.base, x, y, rx * .98, ry, phase + 2.9, phase + 5.15, w);
c.globalAlpha = b;
arc(c, WHITE, x, y, rx, ry, phase - .7, phase + 2.65, w * .7);
arc(c, p.ice, x, y, rx * .98, ry, phase + 3, phase + 5, w * .61);
arc(c, p.light, x, y, rx * 1.08, ry * 1.08, phase + .75, phase + 2.26, w * .22);
arc(c, p.ice, x, y, rx * .86, ry * .88, phase + 3.3, phase + 4.77, w * .24);
}
function gleam(c, p, x, y, r, lean = 0) {
if (r < .4) return;
c.save();
c.translate(x, y);
c.rotate(lean);
c.scale(r, r);
begin(c, -1, 0);
c.quadraticCurveTo(-.07, -.055, 0, -1.7);
c.quadraticCurveTo(.065, -.055, 1, 0);
c.quadraticCurveTo(.065, .055, 0, 1.18);
c.quadraticCurveTo(-.07, .055, -1, 0);
paint(c, p.light);
shard(c, WHITE, -.71, 0, 1.42, 0, .1, .5);
shard(c, WHITE, 0, -1.18, 0, 2.13, .11, .55);
c.restore();
}



function bolt(c, p, x, y, u, v, w, seed, forks = 0, spread = .14) {
const dx = u - x, dy = v - y, len = sqrt(dx * dx + dy * dy);
if (len < 3 || w < .18) return;
const nx = -dy / len, ny = dx / len;
const sign = rand(seed + 33) < .5 ? -1 : 1;
const zig = (.5 + rand(seed) * .65) * spread * len * sign;
const k = .2 + rand(seed + 1) * .14, m = .58 + rand(seed + 2) * .13;
const along = [0, k, k - .049, m - .126, m, m - .032, .81, 1];
const side = [0, .83, .15, -.38 - rand(seed + 3) * .72, -.2, .34, .82 * rand(seed + 4), 0];
const weight = [.04, .85, 1.32, .75, 1, .85, .55, 0];
const ax = [], ay = [];
for (let i = 0; i < 8; i++) {
ax[i] = x + dx * along[i] + nx * side[i] * zig;
ay[i] = y + dy * along[i] + ny * side[i] * zig;
}
for (let j = 0; j < forks; j++) {
const i = 1 + j * 2, s = (j & 1 ? -1 : 1) * sign;
const z = min(.34, 1 - along[i]) * (.6 + rand(seed + j + 6));
const b = (.12 + rand(seed + j + 11) * .24) * len * s;
bolt(c, p, ax[i], ay[i], ax[i] + z * dx + b * nx, ay[i] + z * dy + b * ny,
w * .41, seed + 470 + j * 49, 0, .105);
}
function vein(size, fill) {
begin(c, x, y);
for (let i = 1; i < 8; i++) c.lineTo(ax[i] + nx * size * weight[i], ay[i] + ny * size * weight[i]);
for (let i = 6; i > 0; --i) c.lineTo(ax[i] - nx * size * weight[i], ay[i] - ny * size * weight[i]);
paint(c, fill);
}
const a = c.globalAlpha;
c.globalAlpha = a * .37;
vein(w * 1.85, p.rim);
c.globalAlpha = a;
vein(w, p.base);
vein(w * .43, WHITE);
}
function spray(c, e, t, count, radius, angle = 0, spread = TAU, gravity = 68, stretch = 1) {
const a = c.globalAlpha, p = e.p;
for (let i = 0; i < count; i++) {
const k = e.s + 31 * i;
const f = sat(t * (.94 + .63 * rand(k + 2)));
if (f === 1) continue;
const theta = angle + ((i + rand(k)) / count - .5) * spread;
const reach = radius * (.32 + .78 * rand(k + 1));
const vx = cos(theta) * reach, vy = sin(theta) * reach;
const r = .08 + f * (1.71 - .76 * f);
const x = vx * r, y = vy * r + f * f * gravity;
const trail = (.07 + .29 * rand(k + 6)) * (1 - f * .92) * stretch;
const dx = vx * trail, dy = (vy + f * gravity * 1.85) * trail;
const width = (.85 + rand(k + 5) * 3.9) * (1 - .76 * f);
c.globalAlpha = a * fade(f, .61);
shard(c, i % 3 ? p.base : p.light, x - dx, y - dy, dx, dy, width);
if (width > 1.25) shard(c, WHITE, x - dx * .79, y - dy * .79, dx * .75, dy * .75, width * .53);
}
c.globalAlpha = a;
}
function flash(c, e, t, radius) {
if (t >= 1) return;
const p = e.p, r = radius * (.56 + .44 * out(sat(t * 3))) * (1 - .75 * t * t);
c.save();
c.globalAlpha *= fade(t, .36);
glow(c, 0, 0, r * 1.85, r * 1.5, p.base, .68);
c.rotate((rand(e.s) - .5) * .58);
const tips = [], n = 13;
for (let i = 0; i < n; i++) {
const a = (i + rand(e.s + i) * .44) * TAU / n;
const l = r * (.32 + rand(e.s + i + 11) * .75 + (i % 3 === 0 ? .34 : 0));
tips.push([cos(a) * l * 1.22, sin(a) * l, a]);
}
function core(fill, size, base, kink) {
c.beginPath();
for (let i = 0; i < n; i++) {
const [x, y, a] = tips[i], q = r * base * (i % 2 ? .73 : 1);
c.lineTo(x * size, y * size);
if (kink && i % 3 === 0) {
c.lineTo(cos(a + .12) * q * 1.42, sin(a + .12) * q * 1.42);
c.lineTo(cos(a + .19) * q * 1.99, sin(a + .19) * q * 1.99);
}
c.lineTo(cos(a + .27) * q, sin(a + .27) * q);
}
paint(c, fill);
}
if (t < .45) core(p.ink, 1.16, .355, true);
core(p.base, 1.06, .33, true);
core(WHITE, .8, .239, false);
shard(c, WHITE, -r * 1.67, r * .41, r * 3, -r * .74, r * .053, .56);
shard(c, WHITE, -r * .48, -r * 1.11, r * .85, r * 1.96, r * .066, .56);
c.restore();
}
function rush(c, e, t, len, h, count) {
const p = e.p, a = c.globalAlpha;
for (let i = 0; i < count; i++) {
const k = e.s + 29 * i;
const y = ((i + rand(k)) / count * 2 - 1) * h, d = abs(y) / h;
const l = len * (.43 + .68 * rand(k + 1)) * (1 - .48 * d);
const x = 39 - (rand(k + 2) * .5 + .43 * t) * l - 45 * d;
const w = (.7 + 7 * rand(k + 3) ** 2) * (1 - .83 * t);
c.globalAlpha = a * (.48 + .52 * rand(k + 4));
const dx = l * (1 - .53 * t), dy = -y * (.22 + .19 * rand(k + 7));
shard(c, i % 4 ? p.base : p.light, x - dx, y - dy, dx, dy, w, .86);
if (w > 2) shard(c, WHITE, x - dx * .78, y - dy * .78, dx * .78, dy * .78, .38 * w, .87);
}
c.globalAlpha = a;
}
function strike(c, e, t) {
const p = e.p, f = out(t), a = c.globalAlpha;
if (e.type === 'kick') {
c.translate(-109, 11);
c.rotate(-.34);
const start = 2.55 - 2.54 * t * t, end = .48 - f * 2.12;
const w = (1 - .7 * t) * 42;
c.globalAlpha = a * .42;
arc(c, p.ink, 0, 0, 153, 117, start, end, w * 1.43);
c.globalAlpha = a;
arc(c, p.base, 0, 0, 150, 113, start, end, w);
arc(c, WHITE, 0, 0, 150, 113, start - .14, end, w * .48);
arc(c, p.ice, 0, 0, 164, 124, start - .19, end + .28, w * .12);
arc(c, p.base, 0, 0, 183, 131, start - .84, end - .06, w * .065);
arc(c, p.light, 0, 0, 110, 84, start - .12, end, w * .16);
c.translate(102, 32);
spray(c, e, t, 13, 154, -.91, 2.1, 36);
} else if (e.type === 'claw') {
c.rotate(-.31);
for (let i = -1; i <= 1; i++) {
const x = i * 38, y = -i * 10, d = i * i * 16;
const x0 = x - 114 + 124 * t * t, y0 = y - 124 + d + 130 * t * t;
const x1 = x + 40 + f * 69, y1 = y + 21 + f * 106 - d;
const w = (1 - t * .85) * (19 - i * i * 3);
brush(c, p.ink, x0 - 4, y0 - 10, x + 71, y - 16, x1 + 4, y1 + 9, w * 1.24, -w);
brush(c, p.base, x0, y0, x + 70, y - 16, x1, y1, w, -w * .84);
brush(c, WHITE, x0, y0, x + 71, y - 18, x1, y1, w * .46, -w * .5);
brush(c, p.light, x0 + 20, y0, x + 85, y - 31, x1, y1 - 23, w * .07, -w * .12);
}
spray(c, e, t, 14, 172, .59, 2.6, 59);
} else {
rush(c, e, t, 189, 43, 11);
const x = -8 + f * 91, r = 36 + f * 47;
c.save();
c.translate(x, 0);
c.rotate(.13);
ring(c, p, 0, 0, r * .37, r, 13 - t * 9, -2.18 + .35 * t);
arc(c, p.ice, 23, 0, r * .39, r * 1.11, -1.61, 1.47, (1 - t) * 4);
c.restore();
brush(c, WHITE, -192, -18, -6, -3, x + 59, 0, 0, 5 * (1 - t));
if (t < .49) gleam(c, p, x + 7, 0, 23 * (1 - t * 2), .24);
spray(c, e, t, 11, 157, 0, 2.69, 29);
}
}
function defense(c, e, t) {
const p = e.p, parry = e.type === 'parry', f = out(t);
const r = (parry ? 89 : 66) * (.52 + .74 * f);
c.save();
c.rotate(-.19);
const g = grad(c, -r * .92, 0, 10, 0, ZERO, p.base + '56', p.light + 'b2');
begin(c, -r * .79, -r);
c.bezierCurveTo(r * .52, -r * .64, r * .52, r * .64, -r * .79, r);
c.quadraticCurveTo(-r * .43, 0, -r * .79, -r);
paint(c, g);
arc(c, p.base, -r * .84, 0, r * 1.04, r, -1.64, 1.72, 16);
arc(c, WHITE, -r * .84, 0, r * 1.04, r, -1.67, 1.65, 6);
arc(c, p.ice, -r * .58, 0, r * .9, r * .94, -1.22, 1.22, 3);
c.restore();
spray(c, e, t, parry ? 26 : 12, parry ? 259 : 136, -.46, 3.54, 92);
if (parry) {
ring(c, p, 0, 0, 32 + f * 167, 32 + f * 167, 15 * (1 - t), -2.62 + f);
if (t < .62) {
const k = e.s + Math.floor(e.age * 23);
bolt(c, p, 6, 0, 159 * f, -139, 5 * (1 - t), k, 2);
bolt(c, p, 0, 0, -61, 163 * f, 4 * (1 - t), k + 20, 1);
}
glow(c, 0, 0, 243, 71, p.light, fade(t) * .59);
gleam(c, p, 0, 0, 108 * fade(t, .08), .52);
} else gleam(c, p, r * .12, 0, 37 * (1 - t), .35);
}



function fissure(c, e, t) {
const a = c.globalAlpha, p = e.p;
c.save();
const r = .31 + .69 * out(sat(t * 9));
c.scale(r, .24 * r);
for (let i = 0; i < 9; i++) {
const k = i * 71 + e.s;
const len = 109 + rand(k) * 157;
c.save();
c.rotate(TAU * (i + rand(k + 1) * .67) / 9);
c.scale(len / 200, .74 + rand(k + 2) * .49);
c.globalAlpha = a * .91;
poly(c, p.ink, [0,-11, 54,9, 85,-22, 133,5, 149,-9, 200,-3, 150,-3, 134,13, 88,-7, 55,28, 0,21]);
poly(c, p.ink, [81,-16, 89,-53, 131,-74, 95,-49, 88,-13]);
c.globalAlpha = a * fade(t, .16);
poly(c, p.base, [0,-8, 54,12, 85,-19, 134,9, 149,-6, 181,-4, 149,-4, 134,11, 86,-12, 55,21, 0,14]);
brush(c, p.ice, 0, 5, 31, 12, 55, 16, 0, 6);
shard(c, p.light, 56, 16, 28, -31, 2.6);
c.restore();
}
c.restore();
}
function debris(c, e, t, big) {
const p = e.p;
for (let i = 0; i < (big ? 23 : 10); i++) {
const k = i * 57 + e.s, f = t * (1.04 + .65 * rand(k));
if (f > 1) continue;
const z = .38 + .62 * rand(k + 1), s = (i & 1 ? -1 : 1);
const x = s * (20 + z * (f + .07) * (big ? 325 : 158));
const y = -(big ? 700 : 183) * f * (1 - f) * (.36 + rand(k + 2) * .87);
const size = (big ? 15 : 7) * (.21 + rand(k + 3) ** 2) * (1 - .59 * f);
c.save();
c.translate(x, y);
c.rotate(f * s * (4 + z * 9) + k);
c.scale(size, size);
poly(c, p.ink, [-1,-.46, .41,-.86, 1,.38, -.37,1]);
poly(c, '#7e7780', [-.81,-.45, .33,-.73, .15,.19, -.29,.75]);
poly(c, p.light, [-.87,-.4, .3,-.77, .01,-.26, -.43,.12]);
c.restore();
}
}
function ground(c, e, t) {
const p = e.p, smash = e.type === 'smash', jump = e.type === 'jump';
const f = out(t), r = (smash ? 331 : jump ? 122 : 154) * (.26 + .74 * f);
if (smash) fissure(c, e, t);
glow(c, 0, -4, r * 1.38, r * .23, p.base, .58 * (1 - t));
ring(c, p, 0, 0, r, r * .18, (smash ? 15 : 8) * (1 - t), -.34 - t);
if (smash) {
ring(c, p, 0, -8, r * .67, r * .11, 10 * (1 - t), 2.31 + t);
flash(c, e, t * 2.83, 122);
}
for (let i = 0; i < (smash ? 12 : 6); i++) {
const k = e.s + i * 47, s = i & 1 ? -1 : 1, z = rand(k);
const v = sat(t * (1 + rand(k + 1) * .73)), h = out(v);
const y = -(jump ? 159 : smash ? 236 : 55) * (.38 + .83 * z) * (.27 + .73 * h);
const x = s * ((jump ? 15 : 49) + r * (1 - z) * (jump ? .68 : 1));
const w = (1 - v) * (smash ? 28 : 13);
const startX = s * (10 + r * .56 * v), startY = y * v * v;
const q = x * (jump ? 1.12 : .61), b = y * (jump ? .31 : .68);
brush(c, p.base, startX, startY, q, b, x, y, w * s, w * .54);
brush(c, p.ice, startX, startY, q, b, x, y, w * .45 * s, w * .27);
}
debris(c, e, t, smash);
spray(c, e, t, smash ? 29 : 13, smash ? 347 : 174, -PI / 2, jump ? 1.53 : 3.09, smash ? 171 : 93);
}
function storm(c, e, t) {
const p = e.p, a = c.globalAlpha, k = e.s + Math.floor(e.age * 20) * 107;

const pulse = t < .28 ? 1 - t * 2.4 : t < .35 ? .14 : fade(t, .39) ** 2;
if (pulse > .017) {
c.save();
c.globalAlpha = a * pulse;
c.fillStyle = grad(c, -109, 0, 109, 0, p.base + '00', p.base + 'ab', p.base + '00');
c.fillRect(-109, -1240, 218, 1240);
const s = 2 * rand(k) - 1;
bolt(c, p, 100 * s, -1360, -83 * s, -485, 17, k + 8, 3, .13);
bolt(c, p, -83 * s, -485, 0, 13, 19, k, 3, .16);
bolt(c, p, -83 * s, -485, 185 * s - 44, -130, 7, k + 13, 2, .19);
bolt(c, p, 91 * s, -696, -65 * s, -14, 4, k + 22, 2);
shard(c, WHITE, 0, -688, 0, 694, 7, .93);
c.restore();
}
glow(c, 0, 0, 225, 174, p.base, pulse * .91);
if (t < .75) {
const s = t < .35 ? t : t - .35;
flash(c, e, s * 3.2, 96);
for (let i = 0; i < 5; i++) {
const theta = -PI + (i + rand(k + i)) * PI / 5;
bolt(c, p, 0, 0, cos(theta) * 169, sin(theta) * 195, 6 * (1 - t), k + i * 29, 1);
}
}
const r = 54 + out(t) * 201;
ring(c, p, 0, 11, r, r * .2, 13 * (1 - t), t - 1.8);
spray(c, e, t, 27, 316, -PI / 2, 3.19, 149);
}
function nova(c, e, t) {
const ko = e.type === 'ko', p = e.p, a = c.globalAlpha;
const f = out(t), r = (ko ? 322 : 255) * (.28 + f * .72);
glow(c, 0, 0, r * 1.37, r * 1.24, p.base, fade(t, .05) * .65);
ring(c, p, 0, 0, r, r * .95, 23 * (1 - t), t * 2.78 - 1.2);
ring(c, p, 0, 0, r * 1.33, r * .34, 11 * (1 - t), 2.55 - t * 2.9);
for (let i = 0; i < 16; i++) {
const k = e.s + i * 47, theta = TAU * (i + rand(k)) / 16;
const radius = r * (.81 + .68 * rand(k + 1));
const x = radius * cos(theta), y = radius * sin(theta);
const start = .13 + .83 * t, w = (5 + 18 * rand(k + 3)) * (1 - t);
c.globalAlpha = a * fade(t, .18);
shard(c, ko && i % 3 ? p.ink : p.base, x * start, y * start, x * (1 - start), y * (1 - start), w, .28);
shard(c, i % 2 ? WHITE : p.light, x * start, y * start, x * (1 - start) * .93, y * (1 - start) * .93, w * .43, .23);
if (i % 3 === 1 && t < .64) bolt(c, p, .14 * x, .14 * y, x, y, 8 * (1 - t), k + Math.floor(e.age * 19), 2);
}
c.globalAlpha = a;
flash(c, e, t * 2.9, ko ? 167 : 118);
if (ko) {
const w = 36 * (1 - t) ** 2;
brush(c, p.ink, -425, 171, 36, 7, 445, -242, w * .7, w * 1.76);
brush(c, p.base, -462, 184, 36, 7, 436, -236, w * .5, w);
brush(c, WHITE, -414, 169, 36, 7, 452, -244, w * .26, w * .52);
gleam(c, p, 0, 0, w * 3.6, -.44);
}
spray(c, e, t, ko ? 42 : 29, ko ? 465 : 378, 0, TAU, ko ? 171 : 68);
}
function roar(c, e, t) {
const a = c.globalAlpha, p = e.p;
for (let i = 0; i < 3; i++) {
const v = (t - .145 * i) * 1.4;
if (v < 0 || v > 1) continue;
c.globalAlpha = a * fade(v, .4);
const r = 39 + v * 141;
const x = 34 + 343 * v;
ring(c, p, x, 0, r * .45, r, (1 - v) * 17, -2.11 + .49 * v);
arc(c, p.ice, x + r * .13, 0, r * .43, r * 1.04, -1.27, 1.01, 3.8);
}
c.globalAlpha = a;
for (let i = 0; i < 7; i++) {
const y = 40 * (i - 3), x = 318 * out(t) + rand(e.s + i) * 94;
brush(c, i & 1 ? p.light : p.base, x * t * t, y * .16, x * .57, y * .33, x, y, 0, 8 * (1 - t));
}
spray(c, e, t, 19, 448, 0, 1.12, 28, 1.34);
}
function gather(c, e, t) {
const p = e.p, a = c.globalAlpha, inward = e.type === 'charge', loot = e.type === 'loot';
const r = inward ? 112 : loot ? 63 : 81;
glow(c, 0, inward ? 0 : -t * 83, r * 1.27, r * 1.59, p.base, .34);
for (let i = 0; i < (inward ? 14 : 11); i++) {
const k = i * 23 + e.s;
const v = sat(t * 1.23 - rand(k + 1) * .23);
const f = sin(v * PI);
const theta = TAU * i / 12 + rand(k) * .64 + v * 1.6;
if (inward) {
const size = r * (1.39 - v * 1.28);
const x = cos(theta) * size, y = sin(theta) * size;
brush(c, i % 2 ? p.base : p.ice, x, y, x * .68 - y * .19, y * .68 + x * .19,
x * .23, y * .23, f * sin(theta) * 4, -f * cos(theta) * 4);
} else {
const x = cos(theta) * r * (.38 + .79 * rand(k + 2));
const y = 45 - v * (119 + 105 * rand(k + 3)) + 48 * sin(theta);
const w = (5 + rand(k + 4) * 17) * f;
c.globalAlpha = a * f;
shard(c, p.base, x, y + w * 1.8, 0, -w * 3.1, w * .34);
gleam(c, p, x, y, w, .14 * sin(theta));
}
}
c.globalAlpha = a;
if (inward) {
const radius = r * (1.07 - t);
arc(c, p.light, 0, 0, radius, radius, t * 6, t * 6 + 2.48, 5);
arc(c, p.base, 0, 0, radius, radius, t * 6 - 3, t * 6 - .82, 7);
gleam(c, p, 0, 0, 35 * t, t * .73);
} else {
c.rotate(loot ? -.21 : -.31);
for (let i = 0; i < 2; i++) {
const y = 33 - t * 146 + 42 * i, b = t * 8 + i * PI;
arc(c, p.base, 0, y, r * 1.08, r * .4, b, b + 3.55, 9 * (1 - t));
arc(c, WHITE, 0, y, r * 1.08, r * .4, b + .33, b + 3.47, 3 * (1 - t));
}
if (loot) gleam(c, p, 0, -32 - 76 * t, 45 * sin(PI * t), .22);
}
}



function flame(c, p, x, y, w, h, wind, phase, hot) {
const s = sin(phase), k = cos(phase * .71);
const a = c.globalAlpha;
const tipX = x + wind + w * .54 * s, tipY = y - h;
const lobeX = x + w * (1.32 + .54 * k), lobeY = y - h * (.62 + .12 * s);
const bendX = x + w * (.49 + .35 * k), bendY = y - h * .37;
const neckX = x + wind * .61 + w * (.39 - .59 * s), neckY = y - h * .76;
begin(c, x - w, y);
c.bezierCurveTo(x + .42 * w, y - h * .11, x - .91 * w, y - .46 * h, neckX - .69 * w, neckY + .14 * h);
c.quadraticCurveTo(neckX + .06 * w, neckY, tipX, tipY);
c.bezierCurveTo(neckX + .66 * w, neckY + h * .08, neckX - .59 * w, bendY - h * .2, bendX, bendY);
c.quadraticCurveTo(lobeX, lobeY + h * .18, lobeX, lobeY);
c.bezierCurveTo(lobeX + w * .26, bendY, x + .81 * w, y - .07 * h, x - w, y);
c.globalAlpha = a * .72;
paint(c, p.base);
c.globalAlpha = a;
begin(c, x - w, y);
c.bezierCurveTo(x + .38 * w, y - h * .09, x + .97 * w, bendY + h * .15, lobeX, lobeY);
c.bezierCurveTo(lobeX + w * .26, bendY, x + .81 * w, y - .07 * h, x - w, y);
paint(c, hot ? WHITE : p.light);
begin(c, x, y - h * .2);
c.bezierCurveTo(bendX + .11 * w, bendY - .19 * h, neckX - .37 * w, neckY + h * .15, tipX, tipY);
c.bezierCurveTo(neckX + .58 * w, neckY + .07 * h, bendX + .13 * w, bendY - h * .08, x, y - h * .2);
paint(c, hot ? p.ice : p.light);
}
function aura(c, x, feetY, height, width, color, intensity, time = 0, front = false) {
const power = sat(intensity);
if (!power || !(height > 0)) return;
const p = palette(color), h = height / 220, w = max(40, width / h);
const radius = w * .43 + 17 + 21 * power;
const tick = Math.floor(time * 18), clock = tick / 18;
const pulse = .94 + .06 * sin(17 * clock);
const beta = c.globalAlpha * sqrt(power) * pulse;
c.save();
c.translate(x, feetY);
c.scale(h, h);
c.globalAlpha = beta;
if (!front) {
glow(c, 0, -109, radius * 1.89, 167 + 38 * power, p.base, .37 + .3 * power);
glow(c, 0, -3, radius * 1.7, 29, p.base, .86);
const g = grad(c, 0, -5, 0, -272, p.light + 'bd', p.base + '75', p.base + '00');
begin(c, 0, 1);
c.bezierCurveTo(-radius * 1.07, -4, -radius * 1.39, -138, -radius * .51, -234);
c.quadraticCurveTo(-radius * .13, -219, 6, -279);
c.bezierCurveTo(radius * 1.4, -168, radius * 1.22, -11, 0, 1);
paint(c, g);
arc(c, p.base, 0, -2, radius * 1.51, 16, PI, TAU + .27, 5.6);
arc(c, p.ice, 0, -3, radius * 1.51, 15, 3.61, 5.97, 3.1);
} else {
const r = radius * (1.26 + .14 * sin(time * 6));
arc(c, p.base, 0, -4, r, 15, -.37, PI - .15, 5.6);
arc(c, p.ice, 0, -4, r, 15, -.09, PI - .27, 2.6);
arc(c, p.light, 0, -7, r * 1.31, 23, .61, 2.57, 1.6);
if (power > .46) {
const u = fract(time * 1.89);
c.globalAlpha = beta * sin(u * PI) * .72;
brush(c, p.light, -r * .91, -u * 63, 7, 16 - u * 51, r * .97, -29 - u * 76, 0, 3.4);
}
}
for (const side of [-1, 1]) {
c.save();
c.scale(side, 1);
const phase = clock * 14 + side * 1.59, seed = side === 1 ? 171 : 911;
if (!front) {
c.globalAlpha = beta * .9;
flame(c, p, radius * .45, 0, radius * .43, 146 + 36 * power + 9 * sin(phase), radius * .74, phase, true);
flame(c, p, radius * .76, -66, radius * .31, 134 + 39 * power + 14 * cos(phase), -radius * .12, phase + 1.17, false);
flame(c, p, radius * .21, -130, radius * .36, 98 + power * 47 + 13 * sin(phase * .83),
-radius * .19 + 13 * cos(phase * .63), phase + 1.95, true);
if (power > .54) {
c.globalAlpha = beta * (.55 + .4 * power);
flame(c, p, radius * .92, -43, 13, 92 + 25 * cos(phase * .84), 23, phase - 1.13, true);
}
} else {
c.globalAlpha = beta * .92;
flame(c, p, radius * .65, -1, min(radius * .22, 19), 51 + 46 * power + 12 * sin(phase), 13, phase, true);
brush(c, p.ice, radius * .16, -7, radius + 4, 0, radius * 1.26, -64 - 12 * sin(phase), 3, 4);
}

for (let i = 0; i < (front ? 4 : 9); i++) {
const j = seed + i * 79, u = fract(time * (.63 + .88 * rand(j)) + rand(j + 3));
const r = radius * (.73 + rand(j + 1) * .71) + sin(7 * u + j) * 14;
const y = -u * (front ? 188 : 302) - 3;
const len = (4 + 29 * rand(j + 2)) * (.7 + power * .4);
const k = sin(u * PI);
c.globalAlpha = beta * k;
if (i % 3 === 0) {
const dx = cos(phase + i) * 8;
brush(c, p.base, r - 7, y + len, r + dx, y, r + 2, y - len * .84, 4.9 * k, 0);
brush(c, p.ice, r - 6, y + len * .8, r + dx, y, r + 2, y - len * .84, 1.9 * k, 0);
} else shard(c, i % 2 ? WHITE : p.base, r, y, sin(j) * 7, -len, (1 + 2 * rand(j + 4)) * k);
}
if (power > .57 && rand(seed + Math.floor(tick / 3)) < (front ? .31 : .77)) {
const j = seed + tick, y = -8 - rand(j) * (front ? 51 : 117);
c.globalAlpha = beta * sat((power - .57) * 3.5);
bolt(c, p, radius * .62, y, radius * (.92 + .39 * rand(j + 1)), y - 75 - rand(j + 3) * 87,
front ? 2.3 : 3.8, j, front ? 1 : 2, .22);
}
c.restore();
}
c.restore();
}

const active = [];
const duration = {
dash: .29, speed: .17, jump: .43, land: .36, punch: .22, kick: .29,
hit: .32, guard: .28, charge: .41, parry: .49, burst: .64, lightning: .58,
roar: .68, claw: .34, smash: .69, heal: .94, loot: .84, ko: .87, crack: 1.52
};
let serial = 0;
function emit(type, x, y, dir = 1, color = '#39eeff', scale = 1) {
if (!Object.prototype.hasOwnProperty.call(duration, type) || !(scale > 0)) return;

if (type === 'charge' || type === 'speed' || type === 'guard') {
const interval = type === 'speed' ? .052 : .104;
for (let i = active.length - 1; i >= 0; --i) {
const e = active[i];
if (e.age >= interval) break;
if (e.type === type && abs(e.x - x) < 72 * scale && abs(e.y - y) < 70 * scale) return;
}
}
if (active.length >= 72) active.shift();
active.push({ type, x, y, dir: dir < 0 ? -1 : 1, p: palette(color), scale, age: 0,
life: duration[type], s: Math.imul(++serial, 11939) });
}
function step(dt) {
if (!(dt > 0)) return;
let n = 0;
for (let i = 0; i < active.length; i++) {
const e = active[i];
e.age += dt;
if (e.age < e.life) active[n++] = e;
}
active.length = n;
}
function clear() { active.length = 0; serial = 0; }
function draw(c) {
for (const e of active) {
const t = e.age / e.life, p = e.p;
c.save();
c.translate(e.x, e.y);
c.scale(e.scale * e.dir, e.scale);
c.globalAlpha *= fade(t, e.type === 'crack' ? .67 : .28);
switch (e.type) {
case 'speed': rush(c, e, t, 285, 71, 9); break;
case 'dash': {
const r = 62 + out(t) * 56;
rush(c, e, t, 361, 92, 21);
ring(c, p, 6 - out(t) * 88, 0, r * .38, r, 14 * (1 - t), -1.85 + t * .57);
for (const s of [-1, 1]) {
brush(c, p.ice, -361, s * r * .93, -51, s * r * .62, 26, 0, 0, 6 * (1 - t));
if (t < .68) bolt(c, p, 5, 0, -259, s * 68, 4 * (1 - t), e.s + s * 7 + Math.floor(e.age * 19), 1);
}
break;
}
case 'punch': case 'claw': case 'kick': strike(c, e, t); break;
case 'hit':
flash(c, e, t * 2.2, 81);
spray(c, e, t, 18, 199, .1, TAU, 53);
spray(c, e, t, 8, 223, -.09, 1.97, 48, 1.6);
break;
case 'guard': case 'parry': defense(c, e, t); break;
case 'burst': case 'ko': nova(c, e, t); break;
case 'roar': roar(c, e, t); break;
case 'land': case 'jump': case 'smash': ground(c, e, t); break;
case 'crack': fissure(c, e, t); break;
case 'loot': case 'heal': case 'charge': gather(c, e, t); break;
case 'lightning': storm(c, e, t); break;
}
c.restore();
}
}
return { emit, step, draw, aura, clear };
})();



