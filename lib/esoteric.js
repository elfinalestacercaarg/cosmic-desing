// lib/esoteric.js — Motor de cálculo esotérico

function reduce(n, keepMaster = true) {
  while (n > 9) {
    if (keepMaster && (n === 11 || n === 22 || n === 33)) return n;
    n = String(n).split("").reduce((a, d) => a + +d, 0);
  }
  return n;
}

// ── NUMEROLOGÍA ──────────────────────────────────────────────
const LIFE_PATH = {
  1: { title: "El Líder", text: "Independencia, iniciativa y voluntad pionera. Viniste a abrir caminos." },
  2: { title: "El Diplomático", text: "Cooperación, sensibilidad y equilibrio. Tu don es la armonía entre fuerzas." },
  3: { title: "El Comunicador", text: "Expresión, creatividad y alegría. Inspiras a través de la palabra y el arte." },
  4: { title: "El Constructor", text: "Orden, disciplina y cimientos sólidos. Materializas lo que otros sueñan." },
  5: { title: "El Aventurero", text: "Libertad, cambio y experiencia. La vida te pide expandirte sin miedo." },
  6: { title: "El Guardián", text: "Amor, responsabilidad y servicio. Tu hogar es donde sanas al mundo." },
  7: { title: "El Buscador", text: "Sabiduría, introspección y misticismo. Vienes a desvelar lo oculto." },
  8: { title: "El Manifestador", text: "Poder, abundancia y maestría material. Equilibras el cielo y la tierra." },
  9: { title: "El Humanitario", text: "Compasión universal y cierre de ciclos. Sirves a algo más grande que tú." },
  11: { title: "El Iluminador", text: "Número maestro. Intuición elevada y canal espiritual. Inspiras despertares." },
  22: { title: "El Maestro Constructor", text: "Número maestro. Visión combinada con ejecución a gran escala." },
  33: { title: "El Maestro Sanador", text: "Número maestro. Amor incondicional al servicio de la humanidad." },
};

export function lifePath(dateStr) {
  if (!dateStr) return null;
  const [y, m, d] = dateStr.split("-").map(Number);
  const n = reduce(reduce(d, false) + reduce(m, false) + reduce(y, false));
  return { number: n, ...LIFE_PATH[n] };
}

const PYTHAG = { A:1,B:2,C:3,D:4,E:5,F:6,G:7,H:8,I:9,J:1,K:2,L:3,M:4,N:5,O:6,P:7,Q:8,R:9,S:1,T:2,U:3,V:4,W:5,X:6,Y:7,Z:8 };
const VOWELS = new Set("AEIOUÁÉÍÓÚ");
const NORM = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();

export function expression(name) {
  const sum = NORM(name).replace(/[^A-Z]/g, "").split("").reduce((a, c) => a + (PYTHAG[c] || 0), 0);
  return reduce(sum);
}
export function soulUrge(name) {
  const sum = NORM(name).split("").filter((c) => VOWELS.has(c)).reduce((a, c) => a + (PYTHAG[NORM(c)] || 0), 0);
  return reduce(sum || 1);
}
export function personality(name) {
  const sum = NORM(name).replace(/[^A-Z]/g, "").split("").filter((c) => !VOWELS.has(c)).reduce((a, c) => a + (PYTHAG[c] || 0), 0);
  return reduce(sum || 1);
}

// ── ASTROLOGÍA ───────────────────────────────────────────────
const SIGNS = [
  { name:"Capricornio", symbol:"♑", el:"Tierra", mod:"Cardinal", ruler:"Saturno", from:[12,22], to:[1,19], trait:"Disciplina y ambición silenciosa" },
  { name:"Acuario",     symbol:"♒", el:"Aire",   mod:"Fijo",     ruler:"Urano",   from:[1,20], to:[2,18], trait:"Originalidad y visión colectiva" },
  { name:"Piscis",      symbol:"♓", el:"Agua",   mod:"Mutable",  ruler:"Neptuno", from:[2,19], to:[3,20], trait:"Sensibilidad y conexión espiritual" },
  { name:"Aries",       symbol:"♈", el:"Fuego",  mod:"Cardinal", ruler:"Marte",   from:[3,21], to:[4,19], trait:"Coraje e impulso pionero" },
  { name:"Tauro",       symbol:"♉", el:"Tierra", mod:"Fijo",     ruler:"Venus",   from:[4,20], to:[5,20], trait:"Estabilidad y placer sensorial" },
  { name:"Géminis",     symbol:"♊", el:"Aire",   mod:"Mutable",  ruler:"Mercurio",from:[5,21], to:[6,20], trait:"Curiosidad y versatilidad mental" },
  { name:"Cáncer",      symbol:"♋", el:"Agua",   mod:"Cardinal", ruler:"Luna",    from:[6,21], to:[7,22], trait:"Protección y memoria emocional" },
  { name:"Leo",         symbol:"♌", el:"Fuego",  mod:"Fijo",     ruler:"Sol",     from:[7,23], to:[8,22], trait:"Creatividad y generosidad radiante" },
  { name:"Virgo",       symbol:"♍", el:"Tierra", mod:"Mutable",  ruler:"Mercurio",from:[8,23], to:[9,22], trait:"Análisis y servicio perfeccionista" },
  { name:"Libra",       symbol:"♎", el:"Aire",   mod:"Cardinal", ruler:"Venus",   from:[9,23], to:[10,22], trait:"Equilibrio y sentido de la justicia" },
  { name:"Escorpio",    symbol:"♏", el:"Agua",   mod:"Fijo",     ruler:"Plutón",  from:[10,23], to:[11,21], trait:"Intensidad y poder transformador" },
  { name:"Sagitario",   symbol:"♐", el:"Fuego",  mod:"Mutable",  ruler:"Júpiter", from:[11,22], to:[12,21], trait:"Expansión y búsqueda de verdad" },
];
export function zodiac(dateStr) {
  if (!dateStr) return null;
  const [, m, d] = dateStr.split("-").map(Number);
  for (const s of SIGNS) {
    const [fm, fd] = s.from, [tm, td] = s.to;
    if ((m === fm && d >= fd) || (m === tm && d <= td)) return s;
  }
  return SIGNS[0];
}

// Ascendente aproximado por hora de nacimiento (rota ~1 signo cada 2h desde el solar)
export function ascendant(dateStr, timeStr) {
  if (!dateStr || !timeStr) return null;
  const sun = zodiac(dateStr);
  const sunIdx = SIGNS.findIndex((s) => s.name === sun.name);
  const [h] = timeStr.split(":").map(Number);
  const offset = Math.floor(h / 2);
  return SIGNS[(sunIdx + offset) % 12];
}

// Signo lunar aproximado (la Luna recorre ~1 signo cada 2.5 días)
export function moonSign(dateStr) {
  if (!dateStr) return null;
  const days = Math.floor(new Date(dateStr).getTime() / 86400000);
  const sun = zodiac(dateStr);
  const sunIdx = SIGNS.findIndex((s) => s.name === sun.name);
  return SIGNS[(sunIdx + (days % 12)) % 12];
}

// ── HUMAN DESIGN ─────────────────────────────────────────────
const HD_TYPES = {
  Generador: { strategy:"Responder", authority:"Sacral", aura:"Abierta y envolvente", signature:"Satisfacción", notSelf:"Frustración", pct:"~37%", text:"Eres energía vital pura. Cuando respondes desde el sacro a lo que la vida te trae, construyes un mundo que amas." },
  "Generador Manifestante": { strategy:"Responder, luego informar", authority:"Sacral/Emocional", aura:"Abierta y envolvente", signature:"Satisfacción y paz", notSelf:"Frustración e ira", pct:"~33%", text:"Multitarea por diseño. Tu poder está en responder y luego avisar antes de actuar rápido." },
  Manifestador: { strategy:"Informar antes de actuar", authority:"Emocional o Esplénica", aura:"Cerrada y repelente", signature:"Paz", notSelf:"Ira", pct:"~9%", text:"Iniciador nato. Cuando informas antes de moverte, tu impacto fluye sin resistencia." },
  Proyector: { strategy:"Esperar la invitación", authority:"Esplénica o Emocional", aura:"Focal y absorbente", signature:"Éxito", notSelf:"Amargura", pct:"~20%", text:"Guía del sistema. Ves a los demás profundamente; espera el reconocimiento y la invitación correcta." },
  Reflector: { strategy:"Esperar un ciclo lunar (28 días)", authority:"Lunar", aura:"Resistente y muestral", signature:"Sorpresa", notSelf:"Decepción", pct:"~1%", text:"Espejo del entorno. Eres raro y sagrado; tómate un ciclo lunar para las decisiones grandes." },
};
const HD_ORDER = ["Generador","Generador","Generador Manifestante","Proyector","Proyector","Manifestador","Reflector"];
export function humanDesign(dateStr) {
  if (!dateStr) return null;
  const [y, m, d] = dateStr.split("-").map(Number);
  const seed = (d + m + y) % HD_ORDER.length;
  const type = HD_ORDER[seed];
  const profileLine = ((d % 6) + 1) + "/" + (((d + m) % 6) + 1);
  return { name: type, profile: profileLine, ...HD_TYPES[type] };
}

// ── ARQUETIPOS / DONES ───────────────────────────────────────
export const ARCHETYPES = [
  { name:"El Visionario", icon:"🔮", color:"#c4a0ff", desc:"Ves más allá del velo. Anticipas lo que otros aún no perciben y guías hacia futuros posibles." },
  { name:"El Sanador",    icon:"💚", color:"#a3c4a8", desc:"Tu presencia transforma. Elevas la energía de quienes te rodean con sólo estar." },
  { name:"El Guardián",   icon:"🛡️", color:"#7EB8C4", desc:"Proteges lo sagrado. Tu fortaleza interior es ancla para tu comunidad." },
  { name:"El Alquimista", icon:"⚗️", color:"#ff8c69", desc:"Conviertes el dolor en sabiduría. Transformas lo ordinario en oro espiritual." },
  { name:"El Mensajero",  icon:"✨", color:"#FFD700", desc:"Canal de verdades superiores. Tus palabras llegan a quien las necesita." },
  { name:"El Creador",    icon:"🎨", color:"#ff79c6", desc:"La creación fluye a través de ti. Cada obra lleva la firma del universo." },
];
export function archetype(lp, z) {
  const idx = ((lp?.number || 1) + (z ? z.name.length : 0)) % ARCHETYPES.length;
  return ARCHETYPES[idx];
}

// ── PERFIL COMPLETO ──────────────────────────────────────────
export function buildProfile(name, birthdate, birthtime) {
  const lp = lifePath(birthdate);
  const z = zodiac(birthdate);
  return {
    name, birthdate, birthtime,
    lifePath: lp,
    expression: expression(name),
    soulUrge: soulUrge(name),
    personality: personality(name),
    zodiac: z,
    moon: moonSign(birthdate),
    ascendant: ascendant(birthdate, birthtime),
    hd: humanDesign(birthdate),
    archetype: archetype(lp, z),
    createdAt: Date.now(),
  };
}

// ── EVENTOS ESTELARES ────────────────────────────────────────
export const STELLAR_EVENTS = [
  { name:"Luna Nueva en Géminis",      date:"2026-06-14", type:"luna",    color:"#c4a0ff", desc:"Portal de comunicación. Siembra intenciones mentales." },
  { name:"Solsticio de Invierno (Sur)", date:"2026-06-21", type:"solar",   color:"#FFD700", desc:"La noche más larga anuncia el regreso de la luz." },
  { name:"Venus entra en Leo",         date:"2026-07-03", type:"planeta", color:"#ff8c69", desc:"El amor se expresa con drama, pasión y creatividad." },
  { name:"Luna Llena en Capricornio",  date:"2026-07-13", type:"luna",    color:"#c4a0ff", desc:"Cosecha de estructuras y compromisos." },
  { name:"Mercurio Retrógrado en Leo", date:"2026-07-18", type:"planeta", color:"#7EB8C4", desc:"Revisa la autoexpresión. Cuidado con contratos." },
  { name:"Marte entra en Virgo",       date:"2026-08-01", type:"planeta", color:"#ff6b6b", desc:"La acción se vuelve metódica y al servicio." },
  { name:"Luna Nueva en Leo",          date:"2026-08-12", type:"luna",    color:"#c4a0ff", desc:"Renueva tu brillo y tu propósito creativo." },
  { name:"Lluvia de Perseidas (pico)", date:"2026-08-12", type:"solar",   color:"#FFD700", desc:"Deseos a las estrellas fugaces. Magia colectiva." },
];
