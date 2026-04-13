import { initializeApp } from "firebase/app";
import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import { getFirestore, doc, getDoc, setDoc } from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// Sign in anonymously — returns a stable uid per browser
export function signInAnon() {
  return signInAnonymously(auth);
}

// Sign in with Google — same account = same uid across devices
export function signInWithGoogle() {
  return signInWithPopup(auth, new GoogleAuthProvider());
}

export function signOutUser() {
  return signOut(auth);
}

// Listen for auth state
export function onAuth(cb) {
  return onAuthStateChanged(auth, cb);
}

// Firestore helpers — one document per user
const COLLECTION = "certProgress";

export async function loadProgress(uid) {
  try {
    const snap = await getDoc(doc(db, COLLECTION, uid));
    return snap.exists() ? snap.data() : null;
  } catch (e) {
    console.warn("Firestore load failed, falling back to localStorage", e);
    return null;
  }
}

export async function saveProgress(uid, data) {
  try {
    await setDoc(doc(db, COLLECTION, uid), { ...data, updatedAt: Date.now() });
  } catch (e) {
    console.warn("Firestore save failed", e);
  }
}
