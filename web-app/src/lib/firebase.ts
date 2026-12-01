import { getApps, initializeApp } from "firebase/app";
import { connectAuthEmulator, getAuth, type Auth } from "firebase/auth";

let client: Auth | undefined;

export function firebaseAuth() {
  if (client) return client;
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const authDomain = process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN;
  const appId = process.env.NEXT_PUBLIC_FIREBASE_APP_ID;
  if (!apiKey || !projectId)
    throw new Error("Firebase web configuration is unavailable.");
  const emulator = process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_URL;
  if (emulator && !projectId.startsWith("demo-")) {
    throw new Error("The Firebase emulator requires a demo project.");
  }
  if (!emulator && (!appId || !authDomain)) {
    throw new Error("Firebase web configuration is unavailable.");
  }
  const app =
    getApps().find((item) => item.name === "mechi-web") ??
    initializeApp({ apiKey, projectId, authDomain, appId }, "mechi-web");
  const auth = getAuth(app);
  if (emulator && !auth.emulatorConfig) connectAuthEmulator(auth, emulator);
  client = auth;
  return auth;
}
