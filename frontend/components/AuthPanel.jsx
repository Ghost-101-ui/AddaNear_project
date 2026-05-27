"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { FiMail } from "react-icons/fi";
import { FcGoogle } from "react-icons/fc";
import { supabase } from "@/lib/supabase";

export default function AuthPanel() {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function handleEmailAuth(event) {
    event.preventDefault();

    if (!supabase) {
      toast.error("Supabase env vars are missing.");
      return;
    }

    const action =
      mode === "login"
        ? supabase.auth.signInWithPassword({ email, password })
        : supabase.auth.signUp({ email, password });

    const { error } = await action;
    if (error) toast.error(error.message);
    else toast.success(mode === "login" ? "Logged in" : "Check your inbox to confirm signup");
  }

  async function handleGoogleLogin() {
    if (!supabase) {
      toast.error("Supabase env vars are missing.");
      return;
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin }
    });
    if (error) toast.error(error.message);
  }

  return (
    <div className="glass-strong w-full max-w-md rounded-3xl p-6">
      <div className="mb-6 flex flex-col items-center text-center">
        <div className="mb-4 h-21 w-21 overflow-hidden rounded-2xl bg-white p-2 shadow-glow flex items-center justify-center">
          <img src="/logo.png" alt="AddaNear Logo" className="h-full w-full object-contain" />
        </div>
        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-honey">Welcome</p>
        <h1 className="mt-2 text-3xl font-black text-cream">{mode === "login" ? "Find your next adda" : "Join AddaNear"}</h1>
      </div>

      <div className="mb-5 grid grid-cols-2 rounded-2xl bg-white/5 p-1">
        {["login", "signup"].map((item) => (
          <button
            type="button"
            key={item}
            onClick={() => setMode(item)}
            className={`rounded-xl py-2 text-sm font-semibold capitalize transition ${mode === item ? "bg-cream text-charcoal" : "text-white/60 hover:text-white"
              }`}
          >
            {item}
          </button>
        ))}
      </div>

      <form className="space-y-4" onSubmit={handleEmailAuth}>
        <label className="block">
          <span className="text-sm text-white/60">Email</span>
          <input
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            type="email"
            required
            className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-cream outline-none transition focus:border-ember"
            placeholder="you@city.com"
          />
        </label>
        <label className="block">
          <span className="text-sm text-white/60">Password</span>
          <input
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            type="password"
            required
            minLength={6}
            className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-cream outline-none transition focus:border-ember"
            placeholder="••••••••"
          />
        </label>
        <button className="flex w-full items-center justify-center gap-2 rounded-2xl bg-ember px-5 py-3 font-bold text-white shadow-glow transition hover:brightness-110">
          <FiMail /> Continue with email
        </button>
      </form>

      <button
        type="button"
        onClick={handleGoogleLogin}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-5 py-3 font-bold text-cream transition hover:bg-white/10"
      >
        <FcGoogle /> Continue with Google
      </button>
    </div>
  );
}
