/**
 * @fileoverview v0 Vercel Next.js Generative Studio Page
 * @author Shannon Joy Fletcher
 *
 * I built this studio interface to dispatch real Replicate generation jobs through
 * the server API and inspect connected Vercel environment readiness.
 */
"use client";

import React, { useEffect, useState } from "react";
import { Database, Image as ImageIcon, Loader2, Sparkles, Wand2 } from "lucide-react";

interface StudioHealth {
  ok: boolean;
  integrations: {
    replicateConfigured: boolean;
    supabaseConfigured: boolean;
    postgresConfigured: boolean;
  };
}

export default function StudioHomePage() {
  const [health, setHealth] = useState<StudioHealth | null>(null);
  const [prompt, setPrompt] = useState("Minimalist obsidian and brushed titanium architectural studio, moody lighting");
  const [aspectRatio, setAspectRatio] = useState<"1:1" | "16:9" | "9:16">("16:9");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/health", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setHealth(d);
      })
      .catch(() => {});
  }, []);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || loading) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, aspectRatio })
      });
      let data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || `Request failed (${res.status})`);
      }

      let attempts = 0;
      while (data.status && !["succeeded", "failed", "canceled"].includes(data.status) && attempts < 15) {
        attempts += 1;
        await new Promise((r) => setTimeout(r, 1500));
        const poll = await fetch(`/api/generate?id=${encodeURIComponent(data.id)}`, { cache: "no-store" });
        data = await poll.json();
      }

      if (data.status === "failed") {
        throw new Error(data.error || "Prediction failed on Replicate.");
      }

      const firstOutput = Array.isArray(data.output) ? data.output[0] : data.output;
      if (!firstOutput) {
        throw new Error("Prediction finished without an output URL.");
      }
      setImageUrl(String(firstOutput));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Generation failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="mx-auto max-w-5xl px-6 py-12">
        <header className="flex flex-col gap-4 border-b border-zinc-800 pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-400">
              Tanker187 / v0 Vercel Next.js App
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-white">
              Generative UI & Replicate Studio
            </h1>
            <p className="mt-1.5 text-sm text-zinc-400">
              Clean Next.js 15 App Router workspace wired for Replicate predictions, Supabase, and Postgres.
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs text-zinc-400">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900 px-3 py-1.5">
              <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
              Replicate: {health?.integrations.replicateConfigured ? "Ready" : "Unset"}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900 px-3 py-1.5">
              <Database className="h-3.5 w-3.5 text-cyan-400" />
              Supabase: {health?.integrations.supabaseConfigured ? "Ready" : "Unset"}
            </span>
          </div>
        </header>

        <section className="mt-8 grid gap-8 lg:grid-cols-5">
          <form onSubmit={handleGenerate} className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 lg:col-span-2">
            <div>
              <label className="block text-xs font-medium text-zinc-300">Prompt</label>
              <textarea
                rows={4}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 p-3 text-sm text-zinc-100 focus:border-emerald-500 focus:outline-none"
                placeholder="Describe an image to synthesize..."
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300">Aspect Ratio</label>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {(["1:1", "16:9", "9:16"] as const).map((ratio) => (
                  <button
                    key={ratio}
                    type="button"
                    onClick={() => setAspectRatio(ratio)}
                    className={`rounded-lg border py-2 text-xs font-medium transition ${
                      aspectRatio === ratio
                        ? "border-emerald-500 bg-emerald-500/15 text-emerald-300"
                        : "border-zinc-700 bg-zinc-950 text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    {ratio}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !prompt.trim()}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
              {loading ? "Synthesizing..." : "Generate Image"}
            </button>

            {error && (
              <p className="rounded-lg border border-rose-800/70 bg-rose-950/40 p-3 text-xs text-rose-300">
                {error}
              </p>
            )}
          </form>

          <div className="flex min-h-[340px] items-center justify-center overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/40 p-4 lg:col-span-3">
            {imageUrl ? (
              <img src={imageUrl} alt={prompt} className="max-h-[480px] w-full rounded-lg object-contain" />
            ) : (
              <div className="text-center text-zinc-500">
                <ImageIcon className="mx-auto h-10 w-10 text-zinc-600" />
                <p className="mt-3 text-sm">Submit a prompt to run a Replicate Flux prediction.</p>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
