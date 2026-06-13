// lib/pdf.js — Genera un PDF estilizado del perfil
import { jsPDF } from "jspdf";

export function generateProfilePDF(p, analysis) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  let y = 0;

  // fondo
  doc.setFillColor(13, 5, 32); doc.rect(0, 0, W, H, "F");

  // header
  doc.setFillColor(124, 58, 237); doc.rect(0, 0, W, 90, "F");
  doc.setTextColor(255, 215, 0);
  doc.setFont("times", "bold"); doc.setFontSize(28);
  doc.text("Cosmic Soul", W / 2, 45, { align: "center" });
  doc.setTextColor(230, 224, 255); doc.setFontSize(11); doc.setFont("helvetica", "normal");
  doc.text("Perfil Cosmico Completo", W / 2, 66, { align: "center" });
  y = 130;

  // nombre
  doc.setTextColor(255, 215, 0); doc.setFont("times", "bold"); doc.setFontSize(22);
  doc.text(p.name, W / 2, y, { align: "center" });
  doc.setTextColor(168, 155, 194); doc.setFont("helvetica", "normal"); doc.setFontSize(10);
  doc.text(`${p.birthdate}${p.birthtime ? " · " + p.birthtime : ""}`, W / 2, y + 18, { align: "center" });
  y += 50;

  const section = (title, color, lines) => {
    doc.setDrawColor(...color); doc.setLineWidth(0.5);
    doc.line(50, y, W - 50, y); y += 18;
    doc.setTextColor(...color); doc.setFont("times", "bold"); doc.setFontSize(14);
    doc.text(title, 50, y); y += 18;
    doc.setTextColor(212, 197, 176); doc.setFont("helvetica", "normal"); doc.setFontSize(10.5);
    for (const ln of lines) { doc.text(ln, 50, y, { maxWidth: W - 100 }); y += 15; }
    y += 12;
  };

  section("HUMAN DESIGN", [163,196,168], [
    `Tipo: ${p.hd?.name}  ·  Perfil: ${p.hd?.profile}`,
    `Estrategia: ${p.hd?.strategy}`,
    `Autoridad: ${p.hd?.authority}  ·  Aura: ${p.hd?.aura}`,
  ]);
  section("NUMEROLOGIA", [196,160,255], [
    `Camino de Vida: ${p.lifePath?.number} — ${p.lifePath?.title}`,
    `Expresion: ${p.expression}  ·  Alma: ${p.soulUrge}  ·  Personalidad: ${p.personality}`,
  ]);
  section("ASTROLOGIA", [126,184,196], [
    `Sol: ${p.zodiac?.name} (${p.zodiac?.el}, ${p.zodiac?.mod})`,
    `Luna: ${p.moon?.name || "—"}  ·  Ascendente: ${p.ascendant?.name || "requiere hora exacta"}`,
  ]);
  section("DON / ARQUETIPO", [255,140,105], [
    `${p.archetype?.name}`,
    p.archetype?.desc || "",
  ]);

  if (analysis) {
    if (y > H - 160) { doc.addPage(); doc.setFillColor(13,5,32); doc.rect(0,0,W,H,"F"); y = 60; }
    doc.setDrawColor(255,215,0); doc.line(50, y, W-50, y); y += 18;
    doc.setTextColor(255,215,0); doc.setFont("times","bold"); doc.setFontSize(14);
    doc.text("ANALISIS INTEGRADO", 50, y); y += 18;
    doc.setTextColor(212,197,176); doc.setFont("helvetica","normal"); doc.setFontSize(10.5);
    const wrapped = doc.splitTextToSize(analysis, W - 100);
    for (const ln of wrapped) {
      if (y > H - 50) { doc.addPage(); doc.setFillColor(13,5,32); doc.rect(0,0,W,H,"F"); y = 60; doc.setTextColor(212,197,176); }
      doc.text(ln, 50, y); y += 15;
    }
  }

  doc.save(`perfil-cosmico-${p.name.replace(/\s+/g, "-").toLowerCase()}.pdf`);
}
