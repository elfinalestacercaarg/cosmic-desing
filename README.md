# 🌌 Cosmic Soul

App esotérica completa: **Human Design · Numerología · Astrología · Dones/Arquetipos · Alineaciones Estelares · Oráculo IA · PDF**.
Para vos y tu círculo de amigos. Next.js 14 (App Router) + Tailwind, lista para Vercel.

## ✨ Qué hace

- **Perfil personal**: nombre + fecha (+ hora opcional) → calcula todo automáticamente.
- **Human Design**: tipo, perfil, estrategia, autoridad, aura, firma.
- **Numerología**: Camino de Vida, Expresión, Alma, Personalidad (con números maestros 11/22/33).
- **Astrología**: signo solar, lunar y ascendente (aprox. por hora).
- **Dones/Arquetipos**: 6 arquetipos derivados del perfil.
- **Análisis IA integrado**: Claude conecta todos los sistemas en un retrato único.
- **Cosmos**: oráculo del día con búsqueda web real + calendario estelar 2026.
- **Grupo**: panel compartido. Local por defecto, o en la nube con Firebase.
- **PDF**: descarga el perfil completo estilizado.

## 🚀 Deploy a Vercel

1. Subí esta carpeta a un repo de GitHub.
2. En Vercel → New Project → importá el repo.
3. Agregá las variables de entorno (Settings → Environment Variables):

```
ANTHROPIC_API_KEY=sk-ant-...        ← obligatoria (server-side, segura)
```

   Firebase es **opcional** (sin él funciona en modo local con localStorage):

```
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
NEXT_PUBLIC_FIREBASE_DATABASE_URL=
```

4. Deploy. Listo.

## 🔥 Firebase (sincronizar el círculo)

1. Creá un proyecto en Firebase → Realtime Database.
2. Reglas mínimas para empezar (ajustá a tu gusto):

```json
{ "rules": { "groups": { "$gid": { ".read": true, ".write": true } } } }
```

3. Pegá la config en las variables `NEXT_PUBLIC_FIREBASE_*`.
4. Cada amigo usa el mismo "código de círculo" (editable en la pestaña Grupo) y ven los mismos perfiles.

## 💻 Local

```bash
npm install
cp .env.local.example .env.local   # completá ANTHROPIC_API_KEY
npm run dev
```

## ⚠️ Notas

- La API key de Anthropic vive solo en el servidor (`/api/*`), nunca se expone al cliente.
- Luna/ascendente son aproximaciones (cálculo posicional simplificado); para precisión astronómica real habría que integrar efemérides (ej. swisseph).
- Es para uso recreativo/espiritual, no profesional.
