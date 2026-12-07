// Sonidos de CineCards, generados en el momento con Web Audio.
// No hay archivos de audio: no ocupan espacio, funcionan sin internet y no tienen derechos de autor.

const CLAVE = "cinecards:sonido";
let ctx = null;
let activado = localStorage.getItem(CLAVE) !== "no";

export function sonidoActivado() { return activado; }

export function cambiarSonido(valor) {
  activado = valor;
  localStorage.setItem(CLAVE, valor ? "si" : "no");
}

// El navegador solo deja sonar audio después de que la persona toca la pantalla.
function contexto() {
  if (!activado) return null;
  const Clase = window.AudioContext || window.webkitAudioContext;
  if (!Clase) return null;
  if (!ctx) ctx = new Clase();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

// Una nota corta: frecuencia (Hz), cuándo empieza y cuánto dura (segundos).
function nota(c, { frec, inicio = 0, dur = 0.15, tipo = "sine", vol = 0.18, hasta = null }) {
  const t = c.currentTime + inicio;
  const osc = c.createOscillator();
  const gan = c.createGain();
  osc.type = tipo;
  osc.frequency.setValueAtTime(frec, t);
  if (hasta) osc.frequency.exponentialRampToValueAtTime(hasta, t + dur);
  gan.gain.setValueAtTime(0.0001, t);
  gan.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  gan.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gan).connect(c.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

// Soplido corto, como una carta que gira.
function soplido(c) {
  const dur = 0.16;
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
  const datos = buf.getChannelData(0);
  for (let i = 0; i < datos.length; i++) datos[i] = (Math.random() * 2 - 1) * (1 - i / datos.length);
  const fuente = c.createBufferSource();
  fuente.buffer = buf;
  const filtro = c.createBiquadFilter();
  filtro.type = "bandpass";
  filtro.frequency.setValueAtTime(900, c.currentTime);
  filtro.frequency.exponentialRampToValueAtTime(2800, c.currentTime + dur);
  const gan = c.createGain();
  gan.gain.value = 0.35;
  fuente.connect(filtro).connect(gan).connect(c.destination);
  fuente.start();
}

const SONIDOS = {
  voltear: (c) => {
    soplido(c);
    nota(c, { frec: 300, hasta: 750, dur: 0.14, tipo: "triangle", vol: 0.22 });
    nota(c, { frec: 900, inicio: 0.12, dur: 0.05, tipo: "triangle", vol: 0.12 });
  },
  pasar: (c) => {
    nota(c, { frec: 440, hasta: 880, dur: 0.12, tipo: "sine", vol: 0.12 });
    soplido(c);
  },
  toque: (c) => nota(c, { frec: 660, dur: 0.06, tipo: "triangle", vol: 0.1 }),
  acierto: (c) => {
    nota(c, { frec: 660, dur: 0.12, tipo: "triangle" });
    nota(c, { frec: 990, inicio: 0.1, dur: 0.22, tipo: "triangle" });
  },
  // Dos notas que bajan ("uh-oh"), en tonos que sí suenan en la bocina del celular.
  fallo: (c) => {
    nota(c, { frec: 520, dur: 0.16, tipo: "square", vol: 0.12 });
    nota(c, { frec: 370, hasta: 300, inicio: 0.17, dur: 0.32, tipo: "square", vol: 0.12 });
  },
  tic: (c) => nota(c, { frec: 1200, dur: 0.04, tipo: "square", vol: 0.05 }),
  final: (c) => [523, 659, 784].forEach((f, i) => nota(c, { frec: f, inicio: i * 0.12, dur: 0.25, tipo: "triangle" })),
  record: (c) => [523, 659, 784, 1047].forEach((f, i) =>
    nota(c, { frec: f, inicio: i * 0.13, dur: i === 3 ? 0.6 : 0.2, tipo: "triangle", vol: 0.2 })),
};

export function sonar(nombre) {
  try {
    const c = contexto();
    if (c && SONIDOS[nombre]) SONIDOS[nombre](c);
  } catch { /* si el teléfono no puede, seguimos en silencio */ }
}
