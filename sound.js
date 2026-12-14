const IsleAudio = (() => {
'use strict';
let ctx, bank, body, music, field, combat, ambience, master, effects, tide, woods, frost, shrine, crater;
let nextBeat, count, lastCue, activeCharge, target, seed, fadeEnd;
let area = 0, fighting = false, mute = false, pause = false;
const tau = 2 * Math.PI, sin = Math.sin, exp = Math.exp;
const eighth = 60 / 150 / 2;

const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
const white = () => 2 * rnd() - 1;
const ratio = steps => Math.pow(2, steps / 12);
const clamp = n => Math.max(-1, Math.min(1, n || 0));

function channel(dest, level = 1) {
const g = ctx.createGain();
g.gain.value = level;
g.connect(dest);
return g;
}
function stereo(dest, x) {
if (!x || !ctx.createStereoPanner) return dest;
const p = ctx.createStereoPanner();
p.pan.value = clamp(x);
p.connect(dest);
return p;
}
function filter(dest, type, hz, q = .65) {
const f = ctx.createBiquadFilter();
f.type = type;
f.frequency.value = hz;
f.Q.value = q;
f.connect(dest);
return f;
}
function pcm(seconds, render, rate = 24000, channels = 1) {
const buf = ctx.createBuffer(channels, Math.ceil(rate * seconds), rate);
for (let c = 0; c < channels; c++) {
const a = buf.getChannelData(c);
for (let i = 0; i < a.length; i++) a[i] = render(i / rate, c, i);
}
return buf;
}



function instruments() {
const b = {};
const omega = Array.from({length: 75}, (_, i) => tau * 440 * ratio(i - 69));
const phase = (note, t) => omega[note] * t;
const section = (a, k) => sin(a) + .48 * sin(2 * a) + .36 * sin(3 * a + k)
+ .19 * sin(4 * a) + .16 * sin(5 * a) + .098 * sin(7 * a + k);
let reed = 0, skin = 0, last = 0, prev = 0;
b.noise = pcm(3.7, white, 32000);
b.koto = pcm(2.5, t => {
const x = phase(62, t) + .35 * (1 - exp(-70 * t));
const a = sin(x) + .45 * sin(x * 1.0024) + .58 * sin(2.001 * x) * exp(-2 * t);
const z = .55 * sin(3.006 * x) + .25 * sin(5.021 * x) + .32 * sin(7.062 * x);
return Math.min(1, t * 600) * (.39 * a * exp(-2.1 * t) + .5 * z * exp(-9 * t) + .22 * white() * exp(-310 * t));
});
b.flute = pcm(2.7, t => {
const x = phase(74, t) + 1.6 * exp(-39 * t) + .9 * sin(32 * t) * Math.min(t * 1.8, 1) + .15 * sin(12 * t);
reed += .34 * (white() - reed);
return Math.min(1, t * 26) * (.61 + .05 * sin(29 * t)) *
(sin(x) + .27 * sin(2 * x) + .1 * sin(3 * x) + .052 * sin(4 * x) + (.15 + .7 * exp(-20 * t)) * reed);
});
b.bows = pcm(3.7, t => {
const x = phase(62, t), v = .27 * sin(30 * t), w = .35 * sin(35 * t + 2);
return .185 * (section(x * .993 + v, 1) + section(x * 1.005 + w, 4) + section(x - v, 2));
});
b.low = pcm(1.9, t => {
const x = phase(38, t) - .48 * exp(-73 * t);
const pick = .38 * sin(2 * x) + .25 * sin(3.003 * x) + .2 * sin(5.012 * x) * exp(-18 * t);
return Math.tanh(1.35 * sin(x) + pick * exp(-2 * t)) * exp(-1.6 * t);
});
b.drive = pcm(1.8, t => {
const x = phase(50, t) - .6 * exp(-55 * t);
const a = sin(x) + .5 * sin(2.001 * x) + .34 * sin(3.006 * x) + .24 * sin(4.01 * x);
const z = sin(x * 1.501) + .42 * sin(3.002 * x) + .5 * sin(1.506 * x);
const amp = Math.tanh((1.55 * a + 1.16 * z + .18 * white() * exp(-95 * t)) * exp(-1.7 * t));

prev += .58 * (amp - prev);
last += .55 * (prev - last);
return last * exp(-1.7 * t);
});
b.glass = pcm(3.2, t => {
const x = phase(74, t);
return .56 * sin(x) * exp(-2.4 * t) + .23 * sin(x * 2.012) * exp(-4 * t)
+ .17 * sin(x * 3.82) * exp(-6.1 * t) + .11 * sin(x * 6.055) * exp(-10 * t);
});
b.drum = pcm(1, t => {
const x = tau * (63 * t - 1.2 * exp(-68 * t) - .95 * exp(-13 * t));
skin += .43 * (white() - skin);
return .76 * sin(x) * exp(-8.4 * t) + .33 * sin(1.59 * x) * exp(-13 * t)
+ .25 * sin(2.34 * x) * exp(-19 * t) + .73 * skin * exp(-83 * t);
});
b.snare = pcm(.55, t => {
const x = tau * (183 * t - .5 * exp(-45 * t));
skin += .77 * (white() - skin);
return (.53 * sin(x) + .23 * sin(1.46 * x)) * exp(-26 * t) + .67 * skin * exp(-13 * t);
});
b.metal = pcm(2.2, t => {
const a = white();
const hp = a - 1.42 * last + .48 * prev;
prev = last; last = a;
return hp * (.25 + .09 * exp(-85 * t)) * exp(-2.4 * t);
});
return b;
}

const roots = { koto: 62, flute: 74, bows: 62, low: 38, drive: 50, glass: 74, drum: 60, snare: 60, metal: 60 };
function note(key, pitch, t, len, gain, out, pan = 0, attack = .002, release = .028, scoop = 0) {

if (t > fadeEnd && out === (fighting ? field : combat) && len < .86) return;
const src = ctx.createBufferSource(), level = channel(stereo(out, pan), 0);
src.buffer = bank[key];
const speed = ratio(pitch - roots[key]);
len = Math.min(len, (src.buffer.duration - .004) / (1.001 * speed));
src.playbackRate.setValueAtTime(speed * ratio(scoop), t);
if (scoop) src.playbackRate.exponentialRampToValueAtTime(speed, t + Math.min(.09, len * .28));
const peak = t + Math.min(len * .65, attack);
level.gain.setValueAtTime(0, t);
level.gain.linearRampToValueAtTime(gain, peak);
level.gain.setValueAtTime(gain, Math.max(peak, t + len - release));
level.gain.linearRampToValueAtTime(0, t + len);
src.connect(level);
src.start(t); src.stop(t + len + .005);
}
function envelope(out, t, len, level, rise, hold) {
const g = channel(out, 0);
g.gain.setValueAtTime(0, t);
g.gain.linearRampToValueAtTime(level, t + rise);
if (hold) g.gain.setValueAtTime(level, t + rise + hold);
g.gain.exponentialRampToValueAtTime(.00002, t + len);
return g;
}
function sweep(out, t, len, from, to, level, type = 'sine', rise = .003, hold = 0) {
const o = ctx.createOscillator();
o.type = type;
o.frequency.setValueAtTime(from, t);
o.frequency.exponentialRampToValueAtTime(to, t + len);
o.connect(envelope(out, t, len, level, rise, hold));
o.start(t); o.stop(t + len + .003);
return o;
}
function rush(out, t, len, from, to, level, rise = .004, q = .8, type = 'bandpass', hold = 0) {
const s = ctx.createBufferSource();
s.buffer = bank.noise;
const f = filter(envelope(out, t, len, level, rise, hold), type, from, q);
f.frequency.setValueAtTime(from, t);
f.frequency.exponentialRampToValueAtTime(to, t + len);
s.connect(f);
s.start(t, rnd() * .8); s.stop(t + len);
}


const Dm = [38, 57, 62, 65, 69], Bb = [34, 53, 57, 62, 65], F = [41, 57, 60, 65, 67];
const C = [36, 55, 60, 64, 67], Gm = [31, 53, 58, 62, 67], A = [33, 55, 57, 61, 64];
const Am = [33, 55, 57, 60, 64], D7 = [38, 57, 60, 65, 69];
const chords = [
Dm, Bb, F, C, Gm, Dm, Bb, A,
Bb, C, D7, Dm, Gm, Am, Bb, A,
F, [40,55,60,64,67], Dm, Am, Bb, Gm, [36,55,60,65,67], C,
Dm, F, Gm, Dm, Bb, C, Dm, A
];

const song = [
[69,74, 0,76,77, 0,76,74], [72, 0,69, 0, 0,-1,65,67],
[69, 0,72, 0,77, 0,76,72], [74, 0, 0, 0,72, 0,-1,69],
[70, 0,69,67,74, 0,72,70], [69, 0,65, 0, 0,-1,69,72],
[74, 0,77, 0,81, 0,79,77], [76, 0, 0, 0,73, 0,-1,69],
[77, 0, 0,76,74, 0,69, 0], [79, 0, 0,77,76, 0,72, 0],
[81, 0, 0,79,77,76,74, 0], [72,74, 0, 0, 0, 0,-1,69],
[70, 0,74,77,79, 0,77,74], [72, 0,69,72,76, 0,77,79],
[81, 0, 0,77,74, 0, 0,70], [69, 0,73, 0,76, 0,-1, 0],
[72, 0, 0, 0,69, 0,67, 0], [64, 0, 0, 0, 0, 0,-1,67],
[69, 0, 0,72,74, 0,77, 0], [76, 0, 0, 0,72, 0,-1, 0],
[74, 0,70, 0,69, 0,65, 0], [67, 0, 0, 0, 0, 0,69,70],
[72, 0,74, 0,77, 0,79, 0], [76, 0, 0, 0,-1, 0,67,72],
[69,74, 0,76,77, 0,76,74], [72, 0,69, 0, 0,-1,72,69],
[70, 0,74, 0,79, 0,77,74], [81, 0, 0, 0,77, 0,76, 0],
[74, 0, 0,69,70, 0,74,77], [79, 0, 0,76,72, 0, 0,79],
[77, 0,76, 0,74, 0, 0, 0], [73, 0,69, 0,-1, 0,64,67]
];
const arps = [[1,2,3,4,2,3,4,3], [2,3,4,2,3,1,3,4], [1,4,3,2,4,2,3,1]];
// All arrangements share the same clock. Change key colours without resetting the pulse.
const iceSong = [
[81,0,0,79,77,0,76,74],[77,0,74,0,0,-1,69,0],
[72,0,0,76,77,0,81,0],[79,0,0,0,-1,0,72,0],
[74,0,0,77,79,0,77,74],[81,0,0,79,77,0,-1,0],
[77,0,79,0,81,0,86,0],[85,0,0,81,76,0,-1,0]
];
const moonSong = [
[62,0,65,0,69,0,0,0],[70,0,69,0,65,0,-1,0],
[67,0,70,0,74,0,0,70],[69,0,0,65,62,0,-1,0],
[65,0,69,70,74,0,-1,0],[79,0,77,0,72,0,67,0],
[74,0,0,77,76,0,74,0],[73,0,69,0,0,-1,0,0]
];
const moonChords = [Dm,Bb,Gm,Dm,Bb,C,Dm,A];
function score(i, t) {
const k = i % 8, bar = (i >> 3) % 32, part = bar >> 3, lap = i >> 8;
const ice = area === 2, moon = area === 3, fire = area === 4, a = bar % 8;
const chord = moon ? moonChords[a] : chords[ice ? a : bar], base = chord[0], down = !k, fill = bar % 4 === 3;
const variation = (part + lap + area) % 3;
if (down) {
for (let j = 1; j <= 4; j++) {
note('bows', chord[j] + .03 * white() - (fire && j < 3 ? 12 : 0), t, 1.89, moon ? .049 : .069, music, j % 2 ? -.55 : .55, .22, .36);
}
if (!(bar % 8)) note('metal', 54, t, 2.1, .117, music, .17, .012, .45);
if (moon && !(a % 4)) note('glass', 50, t, 3.65, .126, music, -.25, .017, 1.7);
if (fire) note('drum', 51, t + .019, .94, .19, music, .39);
}
const line = ice ? iceSong[a] : moon ? moonSong[a] : song[bar], melody = line[k];
if (melody > 0) {
let n = 1;
while (line[k + n] === 0) n++;
const len = n * eighth, bend = n > 1 && k === 0 ? -.48 : -.06;
if (ice) {
note('glass',melody,t,len+.78,.125,music,-.13);
note('flute',melody-12,t+.045,len+.24,.073,field,.4,.15,.21,-.25);
} else if (moon) {
note('koto',melody,t,len+.54,.155,music,.23,.002,.24,.34);
if (n > 1) note('flute',melody+12,t+.04,len+.14,.076,field,-.33,.08,.14,-1.3);
} else if (fire) {
note('bows',melody-12,t,len+.14,.135,field,.34,.052,.12,bend);
note('koto',melody,t,len+.21,.091,field,-.29);
} else if (part === 2 || (part === 1 && variation === 1)) {
note('koto', melody, t, len + .39, .163, field, .1);
note('glass', melody, t, len + .64, .043, field, -.27);
} else {
note('flute', melody, t, len + .046, n > 1 ? .112 : .089, field, .13, .016, .076, bend);
}
note('bows', melody, t, len + .08, ice ? .092 : .137, combat, -.12, .044, .11, bend);
note('flute', melody, t, len + .031, ice ? .048 : .078, combat, .17, .012, .05, bend);
if (area < 2 && (part === 1 || part === 3)) note('koto', melody - 12, t, len + .22, .106, music, .14);
if (area === 1 && n > 1) note('koto', melody-12, t+.195, len+.18, .108, music, -.41);
}

const picked = chord[arps[variation][k]];
if (ice && k % 2) {
note('glass', picked+12, t+.032, .79, .055, field, k===1||k===5?.48:-.48);
} else if ((!moon || k===3 || k===6) && (k !== 7 || bar % 2)) {
note('koto', picked + (k === 3 && bar % 2 ? 12 : 0), t + .008 * rnd(), .83,
k % 2 ? .072 : .104, field, k % 2 ? .38 : -.37);
}
if (down || k === 4 || k === 6 && bar % 2) {
note('low', base + (k === 6 ? 12 : 0), t, k === 6 ? .38 : .78, .169, field, -.05);
}
if (down || k === 5 && bar % 2) note('drum', k ? 67 : 61, t, .75, k ? .148 : .24, field, -.13);
if (k === 4 && !ice) note(moon?'drum':'snare', 66, t, .28, .087, field, .15);
if (k % 2 && !moon) note('metal', 61, t + .01, .083, .048, field, .35, .002, .078);
if (fill && k === 7) note('drum', 68, t, .58, .151, field, .19);
const accent = k === 0 || k === 3 || k === 5;
note('low', base + ((k === 6 || k === 7) && !fill ? 12 : 0), t, .195, accent ? .19 : .143, combat);
if (accent || k === 6 || k === 7 && !fill) {
note('drive', base + 12, t, k === 0 ? .42 : .164, accent ? .111 : .082, combat, -.44, .003, .05);
note('drive', base + 11.92, t + .013, .154, .069, combat, .53, .002, .045);
} else {
note('bows', picked, t, .156, .112, combat, .36, .024, .077);
}
if (accent || k === 4 || k === 7 && bar % 2) note('drum', 59, t, .6, .35, combat);
if (k === 2 || k === 6) note('snare', 59, t, .5, .29, combat, .07);
if (fill && k >= 5) {
note('drum', 92 - 4 * k, t, .42, .23, combat, (k - 6) * .45);
note('snare', 62, t + eighth / 2, .23, k === 7 ? .2 : .103, combat, -.26);
} else {
note('metal', 60, t, k === 7 ? .36 : .117, k % 2 ? .086 : .06, combat, .33, .001, .097);
}
}

function landscape(t) {

function wind(dest, x, freq, level, cycle, speed) {
const src = ctx.createBufferSource(), wave = ctx.createOscillator();
const bus = channel(stereo(dest, x), level);
src.buffer = bank.noise;
src.loop = true; src.playbackRate.value = speed;
src.connect(filter(bus, 'lowpass', freq));
wave.frequency.value = 1 / cycle;
wave.connect(channel(bus.gain, level * .51));
wave.start(t); src.start(t, 2.6 * rnd());
}
for (const side of [-1, 1]) {
wind(tide, .83 * side, 1150, .182, 6.5 + side, .86 + .04 * side);
wind(woods, .86 * side, 2450, .064, 4.2 + side, .96 + .04 * side);
wind(frost, .75 * side, 1390, .128, 7 + 1.5 * side, 1.13 + .09 * side);
wind(shrine, .8 * side, 650, .103, 8 + 2 * side, .69 + .02 * side);
wind(crater, .66 * side, 134, .761, 7 + 2 * side, .51 + .02 * side);
}
}
function wildlife(i, t) {
if (i % 4) return;
const x = white() * .85;
if (area === 0) {
if (!(i % 12)) {
const ear = stereo(tide, x);
rush(ear, t, 2.8, 525, 2200, .218, .83, .62, 'lowpass', .3);
rush(stereo(tide, -x), t + .25, 2.6, 900, 3550, .113, .91, .7, 'lowpass');
}
if (i % 48 === 8) {
const gull = stereo(tide, -.74);
for (let j = 0; j < 2; j++) {
const s = t + j * .65;
const o = sweep(gull, s, .72, 830, 630, .033, 'triangle', .095, .12);
o.frequency.exponentialRampToValueAtTime(1160 - j * 92, s + .1);
}
}
} else if (area === 1 && rnd() < .54) {
const bird = stereo(woods, x), f = 1650 + rnd() * 1320;
for (let j = 0; j < 2 + rnd() * 3; j++) {
const s = t + .145 * j + rnd() * .033;
const o = sweep(bird, s, .156, f, f * .8, .028 + .012 * rnd(), 'sine', .023, .04);
o.frequency.exponentialRampToValueAtTime(f * (1.32 + .1 * white()), s + .047);
}
} else if (area === 2) {
if (!(i % 12)) rush(stereo(frost,x), t, 2.84, 610, 990, .178, 1.07, 4, 'bandpass', .21);
if (rnd()<.36) {
const crack = stereo(frost, -x);
for (let j=0;j<3;j++) rush(crack,t+j*.065,.165,4100+790*j,720,.081,.004,2.1);
}
} else if (area === 3) {
if (!(i % 32)) {
for (let q of [1, 2.008, 2.76, 4.13]) sweep(stereo(shrine,x), t, 5.4, 147*q, 146*q, .087/q, 'sine', .023);
}
if (rnd()<.64) for (let j=0;j<4;j++) sweep(stereo(shrine,-x),t+.072*j,.065,3840,3940,.008,'sine',.011,.016);
} else if (area === 4) {
const embers = stereo(crater, x);
if (rnd() < .33) rush(embers, t, 2.24, 140, 56, 1.13, .43, 1.7, 'lowpass', .25);
for (let j = 0; j < 3; j++) rush(embers, t + .74 * rnd(), .063, 3700, 590, .12 * rnd());
}
}
function mix(t) {
const key = area | fighting << 3 | pause << 4 | mute << 5;
if (key === target) return;
if (target !== null && ((target ^ key) & 8)) fadeEnd = t + (fighting ? .84 : 1.7);
const fade = (g, v, sec) => g.gain.setTargetAtTime(v, t, sec);
fade(master, mute ? 0 : 1, .008);
fade(body, pause ? .16 : 1, .058);
fade(field, fighting ? 0 : 1, fighting ? .18 : .47);
fade(combat, fighting ? .77 : 0, fighting ? .134 : .36);
fade(ambience, fighting ? .38 : .79, .3);
[tide, woods, frost, shrine, crater].forEach((g, j) => fade(g, j === area ? 1 : 0, .36));
target = key;
}
function update(biome, battle, muted, paused) {
area = Number.isInteger(biome) && biome >= 0 && biome < 5 ? biome : 0;
fighting = !!battle; mute = !!muted; pause = !!paused;
if (!ctx || ctx.state === 'closed') return;
const t = ctx.currentTime;
mix(t);

if (nextBeat < t - .03) {
count += Math.floor((t - nextBeat) / eighth);
nextBeat = t + .018;
}
while (nextBeat < t + .175) {
if (!mute) {
score(count, nextBeat);
wildlife(count, nextBeat);
}
nextBeat += eighth;
count++;
}
}
function start(customAudioContext) {
if (!ctx || ctx.state === 'closed' || customAudioContext && customAudioContext !== ctx) {
const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
if (!AC && !customAudioContext) return;
if (customAudioContext) ctx = customAudioContext;
else {
try { ctx = new AC({latencyHint: 'interactive', sampleRate: 48000}); }
catch { ctx = new AC(); }
}
seed = 0x4bc5a358; lastCue = Object.create(null); activeCharge = null; target = null;
bank = instruments();
const limiter = ctx.createDynamicsCompressor();
limiter.threshold.value = -8; limiter.knee.value = 8; limiter.ratio.value = 6;
limiter.attack.value = .002; limiter.release.value = .12;

const ceiling = ctx.createWaveShaper();
ceiling.curve = Float32Array.from({length: 2049}, (_, i) => {
const v = (i - 1024) / 1024;
return Math.abs(v) <= .66 ? v : Math.sign(v) * (.66 + .25 * Math.tanh((Math.abs(v) - .66) * 4));
});
limiter.connect(ceiling);
ceiling.connect(ctx.destination);
master = channel(filter(limiter, 'highpass', 32), 0);
body = channel(master, 0);
music = channel(body, .85);
field = channel(music, fighting ? 0 : 1);
combat = channel(music, fighting ? .77 : 0);
ambience = channel(body, .79);
tide = channel(ambience, 0); woods = channel(ambience, 0); crater = channel(ambience, 0);
frost = channel(ambience, 0); shrine = channel(ambience, 0);
effects = channel(master, .9);

const cave = ctx.createConvolver();
cave.buffer = pcm(1.17, t => t > .018 ? white() * exp(-5.65 * t) : 0, ctx.sampleRate, 2);
cave.connect(filter(body, 'lowpass', 5050));
music.connect(channel(cave, .30));
effects.connect(channel(cave, .18));
const room = ctx.createDelay(1);
room.delayTime.value = 1.5 * eighth;
field.connect(channel(room, .104));
room.connect(filter(stereo(music, -.33), 'lowpass', 2950));
count = 0; fadeEnd = 0;
nextBeat = ctx.currentTime + .018;
landscape(ctx.currentTime);
update(area, fighting, mute, pause);
}
if (!customAudioContext && (ctx.state === 'suspended' || ctx.state === 'interrupted') && ctx.resume) {
ctx.resume().catch(() => {});
}
return ctx;
}


function strike(out, t, size, gain) {
const pitch = (1 + white() * .064) / size;
const boom = sweep(out, t, .38 * size, 229 * pitch, 43 * pitch, .6 * gain, 'sine', .004, .033);
boom.frequency.exponentialRampToValueAtTime(78 * pitch, t + .046);
sweep(out, t, .135 * size, 317 * pitch, 100 * pitch, .26 * gain, 'triangle');
rush(out, t, .23 * size, 560, 110, 1.28 * gain, .002, .59, 'lowpass', .014);
rush(out, t, .115, 3400 * pitch, 850, .6 * gain, .001);
rush(out, t + .022, .088, 1200, 290, .43 * gain, .001);
}
function debris(out, t, count, gain) {
for (let i = 0; i < count; i++) {
const dt = .53 * rnd(), f = 620 + 3550 * rnd();
rush(stereo(out, white() * .78), t + dt, .045 + rnd() * .14, f, f * .26, gain * (1 - 1.5 * dt), .002, .89);
}
}
function water(out, t, size) {
rush(out, t, .34 * size, 1750, 3900, .165 * size, .035, .66, 'bandpass', .026);
for (let i = 0; i < 5 * size; i++) {
const f = 386 + rnd() * 1380;
sweep(out, t + .2 * size * rnd(), .065, f, f * 1.66, .035 * size);
}
}
function arc(out, t, scale) {
rush(out, t, .074, 7200, 970, .58 * scale, .001, .56);
sweep(out, t, .068, 1430 + 2100 * rnd(), 390, .072 * scale, 'sawtooth', .001);
rush(out, t + .015, .056, 2670, 6800, .25 * scale, .001, 1.7);
}
function sting(out, t, seq, dt, gain, voice = 'glass') {
seq.forEach((pitch, j) => {
note(voice, pitch, t + dt * j, 1.5, gain, out, .24 * sin(3.64 * j));
});
}
function duck(t, amount, len) {
music.gain.cancelScheduledValues(t);
music.gain.setTargetAtTime(.85 * amount, t, .022);
music.gain.setTargetAtTime(.85, t + len, .146);
}
const cooldown = { step: .122, impact: .058, hurt: .154, roar: .72, snarl: .31, loot: .13, heal: .22, smash: .12, burst: .12, bolt: .15 };
function play(name, pan = 0) {
if (!ctx || mute || ctx.state === 'closed') return;
const t = ctx.currentTime + .004;
if (t - lastCue[name] < (cooldown[name] || .032)) return;
lastCue[name] = t;
const out = stereo(effects, pan);
if (activeCharge && (['bolt','burst','charge','hurt','fail','win'].includes(name) || /^nova[0-5]$/.test(name))) {
activeCharge.gain.setTargetAtTime(0, t, .016);
activeCharge = null;
}
switch (name) {
case 'fruit':case 'mushroom':case 'supply':case 'crystal':case 'camp':{
const ids={fruit:[76,83],mushroom:[67,74,78],supply:[69,76],crystal:[81,85,88,95],camp:[55,62,71,74]};
if(name==='supply')rush(out,t,.25,820,4100,.22,.025);if(name==='camp')rush(out,t,.53,350,1680,.27,.07);
if(name==='fruit'||name==='mushroom')sweep(out,t,.076,238,560,.13);
sting(out,t+.03,ids[name],name==='camp'?.115:.053,.114);
break
}
case 'landSand':case 'landGrass':case 'landRock':case 'landWater':
case 'stepSand':case 'stepGrass':case 'stepRock':case 'stepWater':{
const land=name.startsWith('land'),rock=name.endsWith('Rock'),v=land?1:.52;
if(!land&&t-lastCue.laststep<.124)break;
lastCue.laststep=t;
sweep(out,t,.12,rock?170:137+white()*16,58,v*.143);
rush(out,t,.16,rock?1130:530,147,v*.42,.008,.73,'lowpass');
if(name.endsWith('Sand'))rush(out,t,.195,2570,672,v*.27,.021);
if(name.endsWith('Grass'))rush(out,t,.211,4770,1530,v*.23,.023);
if(rock&&area===2)rush(out,t,.213,6700,3140,v*.196,.02,1.26);
else if(rock&&area===3)note('drum',76+white(),t,.196,v*.1,out);
else if(rock)debris(out,t,land?4:2,v*.092);
if(name.endsWith('Water'))water(out,t,v*1.33);
break
}
case 'step':
rush(out, t, .142, 355, 82, .43, .009, .86, 'lowpass');
sweep(out, t, .109, 123 + 25 * white(), 58, .119);
if (area === 0) water(out, t, .59);
else if (area === 1) rush(out, t, .214, 5400, 1420, .123, .026);
else debris(out, t, 2, .108);
break;
case 'jump':
rush(out, t, .37, 230, 2300, .56, .064, .6, 'bandpass', .016);
sweep(out, t, .184, 89, 291, .153, 'triangle', .022, .025);
if (!area) water(out, t, .79);
break;
case 'land':
strike(out, t, 1.03, .46);
if (!area) water(out, t, 1.45);
else debris(out, t, 6, .157);
break;
case 'punch':
case 'kick': {
const kick = name === 'kick', d = kick ? 1.36 : 1;
const v = (.94 + .12 * rnd()) / d;
rush(out, t, .226 * d, 1860 * v, 173 * v, .83, .047 * d, .7, 'bandpass', .019);
rush(out, t + .026, .137 * d, 3500 * v, 450, .36, .021, .57);
sweep(out, t + .024, .17 * d, 318 * v, 54, kick ? .31 : .225, 'triangle', .029, .01);
if (kick) rush(out, t + .091, .27, 820, 160, .79, .032);
break;
}
case 'dodge': {
const motion = stereo(out, -.69);
if (motion.pan) {
motion.pan.setValueAtTime(-.69, t);
motion.pan.linearRampToValueAtTime(.68, t + .194);
}
rush(motion, t, .345, 3780, 216, .86, .043, .82, 'bandpass', .036);
sweep(motion, t, .256, 614, 75, .127, 'triangle', .045, .018);
rush(motion, t + .114, .276, 1430, 236, .33, .043);
break;
}
case 'parry':
duck(t, .55, .14);
strike(out, t, .89, .82);
[1046,1568,2310,3594,5490].forEach((f, i) =>
sweep(out, t + .012, 1.3 - i * .18, f * 1.028, f * .998, .157 / (1 + .43 * i), 'sine', .002));
rush(out, t, .275, 8900, 2100, .52, .005, .64);
sting(out, t + .052, [86,93], .048, .175);
break;
case 'snarl': {
const f=[310,115,276,425,154][area]*(1+.074*white());
sweep(filter(out,'lowpass',1790),t,.41,f,f*.63,.128,'sawtooth',.032,.07);
rush(out,t,.386,1240,195,.31,.028,1.78,'bandpass',.075);
break;
}
case 'ward':
sting(out,t,[62,69,74,81],.029,.133);
for (const side of [-1,1]) {
const link=stereo(out,side*.57);
sweep(link,t,.77,133,438+side*2,.086,'triangle',.06,.039);
rush(link,t,.59,550,4330,.224,.093);
}
break;
case 'nova0':case 'nova1':case 'nova2':case 'nova3':case 'nova4':case 'nova5': {
// The common downbeat lands on the cut back into the arena. Hits follow game time.
const kind=Number(name[4]), f=[73,147,220,110,294,55][kind];
duck(t,.43,1.34);
strike(out,t,.86,.62);
const coil=activeCharge=channel(out);
for (const side of [-1,1]) {
const ear=stereo(coil,.57*side);
sweep(ear,t+.075,1.18,f+side*.85,(kind===5?.48:2.03)*f,.109,'triangle',.84,.056);
rush(ear,t+.14,1.1,kind===5?4450:290,kind===5?132:3950,.315,.834,1.11);
}
for(let j=0;j<7;j++) {
const at=t+.14+.916*(1-(1-j/7)**1.56), path=stereo(coil,j%2?-.53:.53);
if(kind===0) note('drum',51+j*2,at,.33,.225,path);
if(kind===1) sweep(path,at,.331,440+83*j,1630+144*j,.075,'sine',.06);
if(kind===2) {arc(path,at,.72);arc(path,at+.037,.397)}
if(kind===3) {
note('metal',70+j,at,.108,.147,path);
sweep(path,at,.336,1580+j*150,1390+j*131,.059,'sine',.002);
}
if(kind===4) note('glass',[69,74,77,81,86,89,93][j],at,1.19,.167,path);
if(kind===5) note('bows',55-j*2,at,.5,.149,path,0,.123,.26,-.67);
}
sweep(out,t+1.17,.92,147,36,.263,'sine',.014,.13);
rush(out,t+1.173,.66,4190,178,.397,.006,.92,'bandpass',.039);
break;
}
case 'charge': {
activeCharge = channel(out);
const coil = activeCharge;
duck(t, .69, .65);
rush(coil, t, 1.31, 270, 3900, .34, .66, 1.3, 'bandpass', .12);
[1, 1.5, 2.01, 3.02].forEach((r, i) => {
const hum = sweep(coil, t, 1.36, 72 * r, 148 * r, .179 / (1 + i * .7), 'triangle', .61, .17);
hum.frequency.exponentialRampToValueAtTime(294 * r, t + .78);
});
for (let i = 0; i < 11; i++) {
arc(stereo(coil, .74 * white()), t + .79 * (1 - (1 - i / 11) ** 1.55), .18 + .057 * i);
}
break;
}
case 'bolt': {
duck(t, .34, .46);

arc(out, t, 1.26);
sweep(out, t, .228, 2010, 77, .239, 'sawtooth', .012, .029);
rush(out, t, .22, 910, 9400, .69, .035, .67, 'bandpass', .026);
strike(out, t + .035, 1.24, 1.26);
sweep(out, t + .045, 1.21, 84, 31, .53, 'sine', .022, .094);
for (let i = 0; i < 2; i++) {
const side = stereo(out, i ? -.78 : .78), s = t + .063 + i * .128;
rush(side, s, .71, 4800, 156, .76, .002, .64, 'lowpass', .037);
rush(side, s + .026, 2.38, 320, 46, 1.96, .141, 1.68, 'lowpass', .128);
for (let j = 0; j < 5; j++) arc(side, s + .034 * j ** 1.49, .94 - .14 * j);
}
rush(out, t + .427, 1.85, 410, 69, 1.68, .038, .94, 'lowpass', .083);
break;
}
case 'impact':
strike(out, t, .83 + .16 * rnd(), .93);
if (rnd() < .58) rush(out, t + .053, .121, 980, 134, .83);
break;
case 'hurt':
strike(out, t, 1.14, .78);
sweep(out, t, .32, 230, 61, .259, 'triangle', .032, .06);
rush(out, t + .043, .32, 740, 350, .6, .018, 3.15);
break;
case 'roar': {
duck(t, .52, .7);
const throat = filter(out, 'lowpass', 1620, .71);
for (let j = 0; j < 4; j++) {
const det = [1, .47, 1.056, 2.09][j];
const vocal = sweep(throat, t, 1.39, 77 * det, 29 * det, .183 / (1 + .21 * j), 'sawtooth', .128, .38);
vocal.frequency.exponentialRampToValueAtTime(138 * det, t + .18);
vocal.frequency.exponentialRampToValueAtTime(92 * det, t + .51);
const shake = ctx.createOscillator();
shake.frequency.value = 16.7 + j * 5.64;
shake.connect(channel(vocal.frequency, 11 * det));
shake.start(t); shake.stop(t + 1.39);
}
rush(out, t, 1.27, 940, 270, .86, .15, 2.2, 'bandpass', .21);
rush(out, t + .06, 1.16, 2180, 490, .39, .18, 2.81, 'bandpass', .19);
break;
}
case 'burst':
duck(t, .57, .26);
strike(out, t, 1.25, .99);
rush(out, t, .74, 3260, 160, .75, .037, .64, 'lowpass', .04);
sweep(out, t, .68, 670, 49, .18, 'triangle', .008);
debris(out, t, 11, .27);
break;
case 'smash':
strike(out, t, 1.38, 1.16);
strike(out, t + .092, .84, .51);
rush(out, t + .075, .92, 810, 130, 1.19, .054, .76, 'lowpass', .043);
debris(out, t + .041, 12, .454);
break;
case 'heal':
sting(out, t, [74,77,81,86], .096, .207);
rush(out, t, .82, 2400, 8100, .124, .24, 1.02);
break;
case 'loot':
sting(out, t, [81,86], .069, .177);
note('koto', 69, t, .42, .19, out);
break;
case 'learn':
duck(t, .58, .35);
sting(out, t, [62,69,74,77,81,86], .071, .234, 'koto');
sting(out, t + .149, [74,77,81,86], .071, .185);
break;
case 'click':
note('koto', 79, t, .171, .226, out, 0, .002, .105);
rush(out, t, .058, 3510, 1460, .219);
break;
case 'fail':
duck(t, .16, 1.84);
note('drum', 55, t, 1.17, .44, out);
sting(out, t, [65,64,57,50], .251, .31, 'koto');
[38,53,57].forEach(p => note('bows', p, t + .51, 2.53, .213, out, 0, .24, 1.55));
break;
case 'win':
duck(t, .14, 2.31);
sting(out, t, [62,69,74,76,78,81,86], .118, .264, 'koto');
sting(out, t + .236, [74,76,78,81,86], .118, .17);
[38,57,62,66,69,74].forEach((p,j) =>
note('bows', p, t + .63 + j * .018, 2.83, .164, out, .52 * sin(j * 2), .128, 1.79));
note('drum', 59, t + .692, 1, .38, out);
note('metal', 54, t + .698, 2.35, .29, out, -.15, .018, .64);
break;
}
}
return { start, update, play };
})();




