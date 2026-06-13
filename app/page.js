"use client";
import { useState, useEffect, useCallback } from "react";
import StarField from "../components/StarField";
import { Card, Badge, SectionTitle, NumberBubble, PrimaryButton } from "../components/ui";
import { buildProfile, STELLAR_EVENTS } from "../lib/esoteric";
import { generateProfilePDF } from "../lib/pdf";
import { firebaseEnabled, saveProfileToGroup, subscribeGroup, removeProfileFromGroup } from "../lib/firebase";

const LS_KEY = "cosmic-soul-profiles";
const GROUP_KEY = "cosmic-soul-group";

export default function Page() {
  const [tab, setTab] = useState("perfil");
  const [profiles, setProfiles] = useState([]);
  const [active, setActive] = useState(null);
  const [analysis, setAnalysis] = useState("");
  const [loadingAI, setLoadingAI] = useState(false);
  const [groupId, setGroupId] = useState("mi-circulo");

  // cargar grupo (localStorage o Firebase)
  useEffect(() => {
    const savedGroup = typeof window !== "undefined" && localStorage.getItem(GROUP_KEY);
    if (savedGroup) setGroupId(savedGroup);
  }, []);

  useEffect(() => {
    if (firebaseEnabled) {
      const unsub = subscribeGroup(groupId, setProfiles);
      return () => unsub && unsub();
    }
    const local = typeof window !== "undefined" && localStorage.getItem(LS_KEY);
    if (local) try { setProfiles(JSON.parse(local)); } catch {}
  }, [groupId]);

  const persistLocal = (list) => {
    if (!firebaseEnabled && typeof window !== "undefined") localStorage.setItem(LS_KEY, JSON.stringify(list));
  };

  const fetchAnalysis = useCallback(async (profile) => {
    setLoadingAI(true); setAnalysis("");
    try {
      const res = await fetch("/api/analyze", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile }),
      });
      const data = await res.json();
      setAnalysis(data.analysis || data.error || "Sin análisis.");
    } catch { setAnalysis("No se pudo conectar con la IA."); }
    setLoadingAI(false);
  }, []);

  const handleSave = async (name, birthdate, birthtime) => {
    const profile = buildProfile(name, birthdate, birthtime);
    setActive(profile);
    const next = [...profiles.filter((p) => p.name !== name), profile];
    setProfiles(next); persistLocal(next);
    if (firebaseEnabled) await saveProfileToGroup(groupId, profile);
    fetchAnalysis(profile);
  };

  const handleDelete = async (name) => {
    const next = profiles.filter((p) => p.name !== name);
    setProfiles(next); persistLocal(next);
    if (firebaseEnabled) await removeProfileFromGroup(groupId, name);
    if (active?.name === name) setActive(null);
  };

  const openProfile = (p) => { setActive(p); setAnalysis(""); fetchAnalysis(p); setTab("perfil"); };

  return (
    <main className="relative min-h-screen">
      <StarField />

      <header className="relative z-10 px-5 pb-5 pt-10 text-center">
        <div className="mb-2 text-xs uppercase tracking-[0.3em] text-violet-glow">✦ App Esotérica ✦</div>
        <h1 className="m-0 font-display text-4xl font-black"
          style={{ background: "linear-gradient(135deg,#FFD700,#c4a0ff,#a3c4a8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          Cosmic Soul
        </h1>
        <p className="mt-1.5 text-sm tracking-wide text-[#7a6a92]">Tu mapa estelar completo · para tu círculo</p>
        {firebaseEnabled && (
          <p className="mt-1 text-[11px] text-[#5a4a7a]">Círculo: <span className="text-sage-glow">{groupId}</span> (sincronizado)</p>
        )}
      </header>

      <nav className="relative z-10 flex justify-center gap-2.5 px-5 pb-6">
        {[["perfil","🔮 Perfil"],["grupo","👥 Grupo"],["cosmos","🌠 Cosmos"]].map(([id,label]) => (
          <button key={id} onClick={() => setTab(id)}
            className="rounded-full px-4 py-2 text-sm transition"
            style={tab===id
              ? { background:"linear-gradient(135deg,#7c3aed,#4f1a8a)", border:"1px solid #c4a0ff88", color:"#fff", fontWeight:700, boxShadow:"0 0 20px #7c3aed44" }
              : { background:"rgba(255,255,255,0.04)", border:"1px solid #3d2a6e", color:"#7a6a92" }}>
            {label}
          </button>
        ))}
      </nav>

      <div className="relative z-10 mx-auto max-w-xl px-4 pb-16">
        {tab === "perfil" && (active
          ? <ProfileView profile={active} analysis={analysis} loadingAI={loadingAI} onBack={() => setActive(null)} />
          : <ProfileForm onSave={handleSave} />)}
        {tab === "grupo" && (
          <GroupPanel profiles={profiles} onOpen={openProfile} onDelete={handleDelete}
            groupId={groupId} setGroupId={(g) => { setGroupId(g); localStorage.setItem(GROUP_KEY, g); }} />
        )}
        {tab === "cosmos" && <CosmosTab />}
      </div>
    </main>
  );
}

// ── FORM ─────────────────────────────────────────────
function ProfileForm({ onSave }) {
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const inputCls = "w-full rounded-xl border border-[#3d2a6e] bg-white/5 px-4 py-3 text-[15px] text-[#e8e0ff] outline-none";
  const labelCls = "mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#7a6a92]";
  return (
    <Card glow="#7c3aed">
      <SectionTitle icon="🌌" title="Tu Portal de Nacimiento" />
      <div className="flex flex-col gap-3.5">
        <div><label className={labelCls}>Nombre completo</label>
          <input className={inputCls} value={name} onChange={(e)=>setName(e.target.value)} placeholder="Como en tu partida de nacimiento..." /></div>
        <div><label className={labelCls}>Fecha de nacimiento</label>
          <input type="date" className={inputCls} value={date} onChange={(e)=>setDate(e.target.value)} /></div>
        <div><label className={labelCls}>Hora <span className="text-[#6b5a8a]">(opcional · mejora luna y ascendente)</span></label>
          <input type="time" className={inputCls} value={time} onChange={(e)=>setTime(e.target.value)} /></div>
        <PrimaryButton color="#c4a0ff" onClick={() => name && date && onSave(name, date, time)}>
          ✦ Revelar mi Perfil Cósmico
        </PrimaryButton>
      </div>
    </Card>
  );
}

// ── PROFILE VIEW ─────────────────────────────────────
function ProfileView({ profile: p, analysis, loadingAI, onBack }) {
  return (
    <div className="flex flex-col gap-5">
      <Card glow="#FFD700" className="text-center">
        <div className="mb-2 text-5xl">{p.archetype?.icon}</div>
        <div className="font-display text-2xl font-bold text-gold-glow">{p.name}</div>
        <div className="mt-1 text-[13px] text-[#a89bc2]">{p.birthdate}{p.birthtime && ` · ${p.birthtime}`}</div>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <Badge color="#c4a0ff">{p.zodiac?.name} {p.zodiac?.symbol}</Badge>
          <Badge color="#a3c4a8">{p.hd?.name}</Badge>
          <Badge color="#FFD700">Camino {p.lifePath?.number}</Badge>
          <Badge color="#ff8c69">{p.archetype?.name}</Badge>
        </div>
      </Card>

      <Card glow="#a3c4a8">
        <SectionTitle icon="⬡" title="Human Design" color="#a3c4a8" />
        <div className="grid grid-cols-2 gap-3">
          {[["Tipo",p.hd?.name],["Perfil",p.hd?.profile],["Estrategia",p.hd?.strategy],["Autoridad",p.hd?.authority],["Aura",p.hd?.aura],["Firma",p.hd?.signature]].map(([k,v])=>(
            <div key={k} className="rounded-xl border border-[#a3c4a822] bg-[#a3c4a812] px-3.5 py-3">
              <div className="mb-1 text-[10px] uppercase tracking-wide text-sage-glow">{k}</div>
              <div className="text-sm font-semibold text-[#e8f5e9]">{v}</div>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[13px] leading-relaxed text-[#a3c4a8cc]">{p.hd?.text}</p>
      </Card>

      <Card glow="#c4a0ff">
        <SectionTitle icon="🔢" title="Numerología" />
        <div className="flex justify-around py-2">
          <NumberBubble n={p.lifePath?.number} label="Camino" color="#c4a0ff" />
          <NumberBubble n={p.expression} label="Expresión" color="#FFD700" />
          <NumberBubble n={p.soulUrge} label="Alma" color="#ff8c69" />
          <NumberBubble n={p.personality} label="Personalidad" color="#7EB8C4" />
        </div>
        <p className="mt-2 text-center text-[13px] text-[#c4a0ffcc]"><b>{p.lifePath?.title}:</b> {p.lifePath?.text}</p>
      </Card>

      <Card glow="#7EB8C4">
        <SectionTitle icon="🌙" title="Astrología" color="#7EB8C4" />
        <div className="flex items-center gap-5">
          <div className="flex h-20 w-20 items-center justify-center rounded-full text-5xl"
            style={{ background:"rgba(126,184,196,0.12)", border:"2px solid #7EB8C466", boxShadow:"0 0 30px #7EB8C444" }}>
            {p.zodiac?.symbol}
          </div>
          <div className="text-sm">
            <div className="font-display text-xl font-bold text-[#7EB8C4]">{p.zodiac?.name}</div>
            <div className="mt-1 text-[#a89bc2]">{p.zodiac?.el} · {p.zodiac?.mod} · {p.zodiac?.ruler}</div>
            <div className="mt-0.5 text-[12px] text-[#7a6a92]">{p.zodiac?.trait}</div>
            <div className="mt-2 flex gap-2">
              <Badge color="#c4a0ff">☾ {p.moon?.name || "—"}</Badge>
              <Badge color="#FFD700">↑ {p.ascendant?.name || "sin hora"}</Badge>
            </div>
          </div>
        </div>
      </Card>

      <Card glow={p.archetype?.color || "#ff8c69"}>
        <SectionTitle icon="🌟" title="Tu Don / Arquetipo" color={p.archetype?.color} />
        <div className="flex items-start gap-4">
          <div className="text-5xl">{p.archetype?.icon}</div>
          <div>
            <div className="font-display text-xl font-bold" style={{color:p.archetype?.color}}>{p.archetype?.name}</div>
            <p className="mt-2 text-sm leading-relaxed text-[#d4c5b0]">{p.archetype?.desc}</p>
          </div>
        </div>
      </Card>

      <Card glow="#FFD700">
        <SectionTitle icon="✦" title="Análisis Integrado de IA" color="#FFD700" />
        {loadingAI
          ? <div className="py-8 text-center text-violet-glow"><div className="mb-2 animate-pulseGlow text-3xl">🔮</div><div className="text-[13px]">Leyendo las estrellas...</div></div>
          : <p className="whitespace-pre-wrap text-sm leading-[1.85] text-[#d4c5b0]">{analysis}</p>}
      </Card>

      <UpcomingEvents />

      <div className="flex gap-2.5">
        <button onClick={onBack} className="flex-1 rounded-2xl border border-[#c4a0ff44] bg-[#1a0f3e] py-3.5 text-sm font-bold text-violet-glow active:scale-[0.98]">← Nuevo</button>
        <PrimaryButton className="flex-1" onClick={() => generateProfilePDF(p, analysis)}>⬇ Descargar PDF</PrimaryButton>
      </div>
    </div>
  );
}

// ── GROUP ────────────────────────────────────────────
function GroupPanel({ profiles, onOpen, onDelete, groupId, setGroupId }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(groupId);
  return (
    <div className="flex flex-col gap-5">
      <Card glow="#c4a0ff">
        <SectionTitle icon="🌌" title="Tu Círculo" />
        {firebaseEnabled ? (
          editing ? (
            <div className="flex gap-2">
              <input value={draft} onChange={(e)=>setDraft(e.target.value.replace(/[^a-z0-9-]/gi,"-").toLowerCase())}
                className="flex-1 rounded-xl border border-[#3d2a6e] bg-white/5 px-3 py-2 text-sm text-[#e8e0ff]" />
              <button onClick={()=>{setGroupId(draft);setEditing(false);}} className="rounded-xl bg-violet-deep px-4 text-sm font-bold text-white">OK</button>
            </div>
          ) : (
            <p className="text-[13px] text-[#a89bc2]">Compartí el código <span className="text-sage-glow font-bold">{groupId}</span> con tus amigos para sincronizar perfiles.
              <button onClick={()=>setEditing(true)} className="ml-2 text-violet-glow underline">cambiar</button></p>
          )
        ) : (
          <p className="text-[13px] text-[#a89bc2]">Modo local. Configurá Firebase (ver README) para sincronizar el círculo en la nube entre dispositivos.</p>
        )}
      </Card>

      {profiles.length === 0 ? (
        <Card glow="#3d2a6e" className="py-10 text-center">
          <div className="mb-3 text-4xl">👥</div>
          <div className="text-sm text-[#a89bc2]">Aún no hay perfiles.<br/>Cargá el tuyo en la pestaña Perfil.</div>
        </Card>
      ) : (
        <Card glow="#c4a0ff">
          <SectionTitle icon="✨" title={`Almas en el círculo (${profiles.length})`} />
          <div className="flex flex-col gap-2.5">
            {profiles.map((p) => (
              <div key={p.name} className="flex items-center gap-3 rounded-2xl border border-[#3d2a6e] bg-[#c4a0ff12] px-4 py-3">
                <button onClick={()=>onOpen(p)} className="flex flex-1 items-center gap-3 text-left">
                  <div className="text-3xl">{p.archetype?.icon}</div>
                  <div>
                    <div className="font-semibold text-[#e8e0ff]">{p.name}</div>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      <Badge color="#c4a0ff">{p.zodiac?.name}</Badge>
                      <Badge color="#a3c4a8">{p.hd?.name}</Badge>
                      <Badge color="#FFD700">Camino {p.lifePath?.number}</Badge>
                    </div>
                  </div>
                </button>
                <button onClick={()=>onDelete(p.name)} className="text-[#5a4a7a] hover:text-ember-glow">✕</button>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

// ── UPCOMING EVENTS ──────────────────────────────────
function UpcomingEvents() {
  const today = new Date();
  const list = STELLAR_EVENTS.filter((e) => new Date(e.date) >= today).slice(0, 4);
  return (
    <Card glow="#c4a0ff">
      <SectionTitle icon="🌠" title="Alineaciones Próximas" />
      <div className="flex flex-col gap-2.5">
        {list.map((ev) => {
          const d = new Date(ev.date);
          const diff = Math.ceil((d - today) / 86400000);
          return (
            <div key={ev.name} className="flex items-start gap-3.5 rounded-xl px-3.5 py-3" style={{ background:"rgba(196,160,255,0.06)", border:`1px solid ${ev.color}33` }}>
              <div className="min-w-[44px] text-center">
                <div className="font-display text-lg font-extrabold" style={{color:ev.color}}>{diff}</div>
                <div className="text-[10px] text-[#6b5a8a]">días</div>
              </div>
              <div>
                <div className="text-sm font-semibold" style={{color:ev.color}}>{ev.name}</div>
                <div className="text-xs text-[#a89bc2]">{d.toLocaleDateString("es-AR",{day:"numeric",month:"long"})}</div>
                <div className="mt-1 text-xs text-[#7a6a92]">{ev.desc}</div>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

// ── COSMOS TAB ───────────────────────────────────────
function CosmosTab() {
  const [oracle, setOracle] = useState("");
  const [loading, setLoading] = useState(false);
  const fetchOracle = async () => {
    setLoading(true); setOracle("");
    try {
      const res = await fetch("/api/oracle", { method: "POST" });
      const data = await res.json();
      setOracle(data.oracle || data.error || "");
    } catch { setOracle("No se pudo conectar con el cosmos."); }
    setLoading(false);
  };
  return (
    <div className="flex flex-col gap-5">
      <Card glow="#FFD700" className="text-center">
        <div className="mb-2 text-5xl">🌠</div>
        <div className="mb-2 font-display text-xl font-bold text-gold-glow">Oráculo del Día</div>
        <div className="mb-4 text-[13px] text-[#a89bc2]">{new Date().toLocaleDateString("es-AR",{weekday:"long",day:"numeric",month:"long",year:"numeric"})}</div>
        {oracle && <p className="mb-4 text-left text-sm leading-[1.85] text-[#d4c5b0]">{oracle}</p>}
        {loading
          ? <div className="animate-pulseGlow text-violet-glow">✦ Canalizando el cosmos...</div>
          : <PrimaryButton onClick={fetchOracle}>✦ {oracle ? "Actualizar" : "Consultar el Cosmos"}</PrimaryButton>}
      </Card>

      <Card glow="#c4a0ff">
        <SectionTitle icon="📅" title="Calendario Estelar 2026" />
        <div className="flex flex-col gap-2.5">
          {STELLAR_EVENTS.map((ev) => {
            const d = new Date(ev.date); const past = d < new Date();
            return (
              <div key={ev.name} className="flex items-start gap-3 rounded-xl px-3.5 py-3"
                style={{ background:`rgba(10,6,28,${past?0.3:0.6})`, border:`1px solid ${ev.color}${past?"22":"55"}`, opacity:past?0.5:1 }}>
                <div className="text-xl">{ev.type==="luna"?"🌙":ev.type==="solar"?"☀️":"🪐"}</div>
                <div>
                  <div className="text-sm font-semibold" style={{color:ev.color}}>{ev.name}</div>
                  <div className="text-xs text-[#6b5a8a]">{d.toLocaleDateString("es-AR",{day:"numeric",month:"long",year:"numeric"})}</div>
                  <div className="mt-1 text-xs text-[#7a6a92]">{ev.desc}</div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
