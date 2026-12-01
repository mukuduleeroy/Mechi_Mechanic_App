"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { firebaseAuth } from "@/lib/firebase";

export function AuthForm({ register }: { register: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const password = String(data.get("password"));
    if (register && password !== data.get("confirmation")) {
      setError(true);
      setMessage("Passwords must match.");
      return;
    }
    setBusy(true);
    setMessage("");
    setError(false);
    try {
      const auth = firebaseAuth();
      if (register) {
        const { user } = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password,
        );
        await sendEmailVerification(user);
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }
      const role = new URLSearchParams(window.location.search).get("role");
      router.replace(
        role === "mechanic"
          ? "/app/mechanic"
          : role === "driver"
            ? "/app/driver"
            : "/app",
      );
    } catch {
      setError(true);
      setMessage(
        register
          ? "Account setup could not finish. If an account was created, sign in to resend verification."
          : "Could not sign in. Check your email and password or try again later.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function reset() {
    if (!email.trim()) {
      setError(true);
      setMessage("Enter your email address first.");
      return;
    }
    setBusy(true);
    setError(false);
    try {
      await sendPasswordResetEmail(firebaseAuth(), email.trim());
      setMessage(
        "If the account exists, a password reset email will arrive shortly.",
      );
    } catch {
      setError(true);
      setMessage("Could not request a password reset. Try again later.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel auth-form">
      <h1>{register ? "Create an account" : "Welcome to Mechi"}</h1>
      <p className="notice">
        {register
          ? "Verify your email to continue to your workspace."
          : "Sign in with the same email you use in the mobile app."}
      </p>
      <form className="form" onSubmit={submit}>
        <label>
          Email
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            required
            minLength={register ? 6 : undefined}
            autoComplete={register ? "new-password" : "current-password"}
          />
        </label>
        {register && (
          <label>
            Confirm password
            <input
              name="confirmation"
              type="password"
              required
              autoComplete="new-password"
            />
          </label>
        )}
        {!register && (
          <button
            type="button"
            onClick={reset}
            disabled={busy}
            className="justify-self-end"
          >
            Forgot password?
          </button>
        )}
        <button className="button" disabled={busy}>
          {busy ? "Please wait…" : register ? "Create account" : "Sign in"}
        </button>
      </form>
      {message && (
        <p
          className={error ? "notice problem" : "notice"}
          role={error ? "alert" : "status"}
        >
          {message}
        </p>
      )}
      <p className="notice">
        <Link href={register ? "/login" : "/register"}>
          {register
            ? "Already have an account? Sign in"
            : "New to Mechi? Create an account"}
        </Link>
      </p>
    </section>
  );
}
