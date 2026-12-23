/**
 * Gera os sons ambientes do Pomodoro (public/audio/ambient/*.wav).
 *
 * Todo o áudio é sintetizado aqui, do zero, com ruído filtrado e eventos aleatórios
 * (gotas, estalos, cantos). Nenhuma gravação ou recurso de terceiros é usado, então não há
 * licença externa envolvida. A geração é determinística (gerador pseudoaleatório com semente):
 * rodar de novo produz os mesmos arquivos.
 *
 * Uso: node scripts/generate-ambient-audio.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SR = 16000; // taxa de amostragem (Hz): cobre até 8 kHz, suficiente para estes sons
const SECONDS = 20; // duração do loop
const N = SR * SECONDS;
const FADE = 2 * SR; // sobreposição usada para emendar o fim com o início
const L = N + FADE;
const TWO_PI = Math.PI * 2;
const OUT_DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "audio", "ambient");

// ---- utilidades -------------------------------------------------------------------------

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function lowpass(fc) {
  const a = 1 - Math.exp((-TWO_PI * fc) / SR);
  let y = 0;
  return (x) => (y += a * (x - y));
}

function highpass(fc) {
  const lp = lowpass(fc);
  return (x) => x - lp(x);
}

function bandpass(f0, q) {
  const w = (TWO_PI * f0) / SR;
  const alpha = Math.sin(w) / (2 * q);
  const a0 = 1 + alpha;
  const a1 = -2 * Math.cos(w);
  const a2 = 1 - alpha;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  return (x) => {
    const y = (alpha * x - alpha * x2 - a1 * y1 - a2 * y2) / a0;
    x2 = x1; x1 = x; y2 = y1; y1 = y;
    return y;
  };
}

/** Rajada de ruído com decaimento exponencial, levemente "brilhante". */
function burst(buf, r, start, len, amp, brightness = 0.6) {
  const tau = len / 3.5;
  let prev = 0;
  for (let k = 0; k < len && start + k < L; k++) {
    const s = (r() * 2 - 1) * Math.exp(-k / tau);
    buf[start + k] += amp * (s - prev * brightness);
    prev = s;
  }
}

/** Tom com varredura de frequência e envelope suave (cantos de pássaro, tilintar). */
function tone(buf, start, f0, f1, dur, amp, vibrato = 0) {
  const n = Math.floor(dur * SR);
  let phase = 0;
  for (let k = 0; k < n && start + k < L; k++) {
    const u = k / n;
    const f = f0 + (f1 - f0) * u + vibrato * Math.sin(TWO_PI * 28 * (k / SR));
    phase += (TWO_PI * f) / SR;
    const env = Math.pow(Math.sin(Math.PI * u), 1.4);
    buf[start + k] += amp * env * (Math.sin(phase) + 0.18 * Math.sin(2 * phase));
  }
}

function echo(buf, taps) {
  const copy = buf.slice();
  for (const [delaySec, gain] of taps) {
    const d = Math.floor(delaySec * SR);
    for (let i = d; i < L; i++) buf[i] += copy[i - d] * gain;
  }
}

/** Emenda o fim no início para que o loop não tenha estalo. */
function loopify(buf) {
  const out = new Float32Array(N);
  for (let i = 0; i < N; i++) out[i] = buf[i];
  for (let i = 0; i < FADE; i++) {
    const a = (i / FADE) * (Math.PI / 2);
    out[i] = buf[i] * Math.sin(a) + buf[N + i] * Math.cos(a);
  }
  return out;
}

function finish(buf, targetRms) {
  const out = loopify(buf);
  let sum = 0;
  for (const v of out) sum += v * v;
  const gain = targetRms / Math.sqrt(sum / out.length);
  for (let i = 0; i < out.length; i++) out[i] = Math.tanh(out[i] * gain);
  return out;
}

function wav(samples) {
  const bytes = Buffer.alloc(44 + samples.length * 2);
  bytes.write("RIFF", 0);
  bytes.writeUInt32LE(36 + samples.length * 2, 4);
  bytes.write("WAVEfmt ", 8);
  bytes.writeUInt32LE(16, 16);
  bytes.writeUInt16LE(1, 20); // PCM
  bytes.writeUInt16LE(1, 22); // mono
  bytes.writeUInt32LE(SR, 24);
  bytes.writeUInt32LE(SR * 2, 28);
  bytes.writeUInt16LE(2, 32);
  bytes.writeUInt16LE(16, 34);
  bytes.write("data", 36);
  bytes.writeUInt32LE(samples.length * 2, 40);
  for (let i = 0; i < samples.length; i++) {
    bytes.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(samples[i] * 32767))), 44 + i * 2);
  }
  return bytes;
}

// ---- sons -------------------------------------------------------------------------------

function rain() {
  const r = rng(101);
  const buf = new Float32Array(L);
  const hiss = highpass(1500), hissLp = lowpass(7000), body = lowpass(700);
  for (let i = 0; i < L; i++) {
    const mod = 0.88 + 0.12 * Math.sin((TWO_PI * i) / SR / (SECONDS / 4));
    buf[i] = hissLp(hiss(r() * 2 - 1)) * 0.5 * mod + body(r() * 2 - 1) * 0.35;
  }
  for (let d = 0; d < (L / SR) * 70; d++) {
    burst(buf, r, Math.floor(r() * L), Math.floor((0.004 + r() * 0.012) * SR), 0.05 + Math.pow(r(), 3) * 0.6, 0.9);
  }
  for (let d = 0; d < (L / SR) * 5; d++) {
    tone(buf, Math.floor(r() * L), 2000 + r() * 2500, 1500 + r() * 1500, 0.025, 0.03 + r() * 0.05);
  }
  return finish(buf, 0.11);
}

function ocean() {
  const r = rng(202);
  const buf = new Float32Array(L);
  const rumble = lowpass(160), wash = lowpass(1100), foamHp = highpass(1600), foamLp = lowpass(6000);
  for (let i = 0; i < L; i++) {
    const t = i / SR;
    const swell =
      Math.pow(0.5 + 0.5 * Math.sin((TWO_PI * t) / (SECONDS / 3) + 0.6), 2.2) *
      (0.8 + 0.2 * Math.sin((TWO_PI * t) / (SECONDS / 2) + 1.3));
    buf[i] =
      rumble(r() * 2 - 1) * 2.2 * (0.6 + 0.4 * swell) +
      wash(r() * 2 - 1) * (0.25 + 1.1 * swell) +
      foamLp(foamHp(r() * 2 - 1)) * Math.pow(swell, 2.5) * 0.7;
  }
  return finish(buf, 0.12);
}

function fire() {
  const r = rng(303);
  const buf = new Float32Array(L);
  const rumble = lowpass(260), flickerNoise = lowpass(2.5), air = lowpass(1800);
  for (let i = 0; i < L; i++) {
    const flicker = 0.75 + flickerNoise(r() * 2 - 1) * 14;
    buf[i] = rumble(r() * 2 - 1) * 1.4 * Math.max(0.3, flicker) + air(r() * 2 - 1) * 0.12;
  }
  for (let c = 0; c < (L / SR) * 16; c++) {
    burst(buf, r, Math.floor(r() * L), Math.floor((0.002 + Math.pow(r(), 2) * 0.03) * SR), 0.05 + Math.pow(r(), 4) * 1.1, 0.75);
  }
  for (let p = 0; p < (L / SR) * 1.3; p++) {
    tone(buf, Math.floor(r() * L), 600 + r() * 500, 150 + r() * 150, 0.012 + r() * 0.01, 0.1 + r() * 0.25);
  }
  return finish(buf, 0.12);
}

function birdCall(buf, r, start, kind, amp) {
  if (kind === 0) {
    tone(buf, start, 2800 + r() * 900, 3800 + r() * 900, 0.07 + r() * 0.06, amp);
  } else if (kind === 1) {
    const f = 3600 + r() * 900;
    const n = 5 + Math.floor(r() * 5);
    for (let k = 0; k < n; k++) tone(buf, start + Math.floor(k * 0.055 * SR), f, f - 700, 0.04, amp * 0.8);
  } else {
    const f = 2900 + r() * 500;
    tone(buf, start, f, f + 150, 0.2, amp, 40);
    tone(buf, start + Math.floor(0.26 * SR), f - 500, f - 600, 0.24, amp, 40);
  }
}

function birds() {
  const r = rng(404);
  const buf = new Float32Array(L);
  const air = lowpass(2500);
  for (let i = 0; i < L; i++) buf[i] = air(r() * 2 - 1) * 0.12;
  for (let b = 0; b < 8; b++) {
    const kind = Math.floor(r() * 3);
    let t = r() * (SECONDS - 1) * SR;
    const calls = 3 + Math.floor(r() * 4);
    const amp = 0.12 + r() * 0.16;
    for (let c = 0; c < calls; c++) {
      birdCall(buf, r, Math.floor(t), kind, amp * (0.8 + r() * 0.4));
      t += (0.3 + r() * 0.5) * SR;
    }
  }
  echo(buf, [[0.09, 0.22], [0.17, 0.12]]);
  return finish(buf, 0.1);
}

function forest() {
  const r = rng(505);
  const buf = new Float32Array(L);
  const wind = lowpass(550), rustleHp = highpass(2800), rustleLp = lowpass(6000);
  for (let i = 0; i < L; i++) {
    const t = i / SR;
    const gust =
      0.55 + 0.45 * Math.sin((TWO_PI * t) / (SECONDS / 2) + 0.4) * Math.sin((TWO_PI * t) / (SECONDS / 5) + 1.1);
    buf[i] = wind(r() * 2 - 1) * 1.1 * gust + rustleLp(rustleHp(r() * 2 - 1)) * 0.12 * gust * gust;
  }
  // grilos: pulsos curtos agrupados, em duas frequências
  for (const [freq, period, offset, amp] of [[4300, 0.37, 0.0, 0.05], [4750, 0.51, 0.19, 0.035]]) {
    for (let t = offset; t < L / SR - 0.2; t += period) {
      const slow = 0.5 + 0.5 * Math.sin((TWO_PI * t) / (SECONDS / 2) + freq);
      if (slow < 0.2) continue;
      for (let p = 0; p < 4; p++) {
        const s = Math.floor((t + p * 0.028) * SR);
        const n = Math.floor(0.014 * SR);
        for (let k = 0; k < n && s + k < L; k++) {
          buf[s + k] += amp * slow * Math.sin(Math.PI * (k / n)) * Math.sin((TWO_PI * freq * (s + k)) / SR);
        }
      }
    }
  }
  for (let b = 0; b < 3; b++) birdCall(buf, r, Math.floor(r() * (SECONDS - 1) * SR), Math.floor(r() * 3), 0.07);
  echo(buf, [[0.12, 0.18], [0.23, 0.1]]);
  return finish(buf, 0.1);
}

function cafe() {
  const r = rng(606);
  const buf = new Float32Array(L);
  const room = lowpass(900);
  for (let i = 0; i < L; i++) buf[i] = room(r() * 2 - 1) * 0.35;
  // vozes ao fundo: ruído em faixa de fala, com sílabas e pausas entre frases
  for (let v = 0; v < 7; v++) {
    const filter = bandpass(260 + r() * 1500, 1.3);
    const env = new Float32Array(L);
    let t = r() * 2;
    while (t < L / SR) {
      const phraseEnd = t + 0.8 + r() * 2.2;
      while (t < phraseEnd) {
        const len = Math.floor((0.07 + r() * 0.1) * SR);
        const s = Math.floor(t * SR);
        const amp = 0.4 + r() * 0.6;
        for (let k = 0; k < len && s + k < L; k++) env[s + k] = Math.max(env[s + k], amp * Math.sin(Math.PI * (k / len)));
        t += 0.13 + r() * 0.12;
      }
      t += 0.8 + r() * 3;
    }
    for (let i = 0; i < L; i++) buf[i] += filter(r() * 2 - 1) * env[i] * 1.6;
  }
  // louça
  for (let c = 0; c < (L / SR) * 0.3; c++) {
    const s = Math.floor(r() * L);
    const f = 2400 + r() * 2200;
    const n = Math.floor(0.12 * SR);
    for (let k = 0; k < n && s + k < L; k++) {
      const e = Math.exp(-k / (0.03 * SR));
      buf[s + k] += 0.1 * e * (Math.sin((TWO_PI * f * k) / SR) + 0.6 * Math.sin((TWO_PI * f * 1.53 * k) / SR));
    }
  }
  echo(buf, [[0.06, 0.2], [0.14, 0.1]]);
  return finish(buf, 0.1);
}

mkdirSync(OUT_DIR, { recursive: true });
for (const [name, make] of Object.entries({ rain, forest, ocean, fire, cafe, birds })) {
  const file = join(OUT_DIR, `${name}.wav`);
  writeFileSync(file, wav(make()));
  console.log(`${name}.wav gerado`);
}
