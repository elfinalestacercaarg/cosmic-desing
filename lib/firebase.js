// lib/firebase.js — Firebase opcional (persistencia del grupo en la nube)
import { initializeApp, getApps } from "firebase/app";
import { getDatabase, ref, set, onValue, remove } from "firebase/database";

const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
};

export const firebaseEnabled = Boolean(config.databaseURL && config.apiKey);

let db = null;
if (firebaseEnabled) {
  const app = getApps().length ? getApps()[0] : initializeApp(config);
  db = getDatabase(app);
}

// groupId permite que vos y tus amigos compartan un mismo "círculo"
export function saveProfileToGroup(groupId, profile) {
  if (!db) return Promise.resolve();
  const id = profile.name.toLowerCase().replace(/[^a-z0-9]/g, "-");
  return set(ref(db, `groups/${groupId}/profiles/${id}`), profile);
}
export function subscribeGroup(groupId, cb) {
  if (!db) { cb([]); return () => {}; }
  const r = ref(db, `groups/${groupId}/profiles`);
  return onValue(r, (snap) => {
    const val = snap.val() || {};
    cb(Object.values(val).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0)));
  });
}
export function removeProfileFromGroup(groupId, name) {
  if (!db) return Promise.resolve();
  const id = name.toLowerCase().replace(/[^a-z0-9]/g, "-");
  return remove(ref(db, `groups/${groupId}/profiles/${id}`));
}
