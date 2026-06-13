"use client";

export function Card({ children, glow = "#3d2a6e", className = "" }) {
  return (
    <div
      className={`relative z-10 rounded-3xl p-6 backdrop-blur-xl ${className}`}
      style={{
        background: "rgba(10,6,28,0.72)",
        border: `1px solid ${glow}`,
        boxShadow: `0 0 32px ${glow}33, 0 4px 32px #00000066`,
      }}
    >{children}</div>
  );
}

export function Badge({ color = "#c4a0ff", children }) {
  return (
    <span className="rounded-full px-3 py-0.5 text-xs font-semibold tracking-wide"
      style={{ background: color + "22", border: `1px solid ${color}88`, color }}>
      {children}
    </span>
  );
}

export function SectionTitle({ icon, title, color = "#c4a0ff" }) {
  return (
    <div className="mb-4 flex items-center gap-2.5">
      <span className="text-xl">{icon}</span>
      <span className="font-display text-lg font-bold tracking-wide" style={{ color }}>{title}</span>
    </div>
  );
}

export function NumberBubble({ n, label, color }) {
  return (
    <div className="text-center">
      <div className="mx-auto mb-1.5 flex h-16 w-16 items-center justify-center rounded-full font-display text-2xl font-extrabold"
        style={{ border: `2px solid ${color}`, background: color + "18", boxShadow: `0 0 20px ${color}44`, color }}>
        {n}
      </div>
      <div className="text-[11px] uppercase tracking-wide text-[#a89bc2]">{label}</div>
    </div>
  );
}

export function PrimaryButton({ children, onClick, color = "#FFD700", bg = "#7c3aed", className = "" }) {
  return (
    <button onClick={onClick}
      className={`w-full rounded-2xl py-3.5 text-sm font-bold tracking-wide transition active:scale-[0.98] ${className}`}
      style={{ background: `linear-gradient(135deg, ${bg}, ${bg}dd)`, border: `1px solid ${color}66`, color, boxShadow: `0 0 24px ${color}33` }}>
      {children}
    </button>
  );
}
