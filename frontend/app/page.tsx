"use client";

import { useCallback, useEffect, useState } from "react";
import { analyzeFlower, PredictionResult } from "@/lib/api";
import UploadZone from "@/components/UploadZone";
import ResultsCard from "@/components/ResultsCard";

type AppState = "idle" | "ready" | "loading" | "results" | "error";

export default function Home() {
  const [appState, setAppState] = useState<AppState>("idle");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Generate preview URL when file changes
  useEffect(() => {
    if (!selectedFile) {
      setImagePreview(null);
      return;
    }
    const url = URL.createObjectURL(selectedFile);
    setImagePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [selectedFile]);

  const handleFileSelected = useCallback((file: File) => {
    setSelectedFile(file);
    setResult(null);
    setErrorMessage(null);
    setAppState("ready");
  }, []);

  const handleAnalyze = async () => {
    if (!selectedFile) return;
    setAppState("loading");
    setErrorMessage(null);

    try {
      const prediction = await analyzeFlower(selectedFile);
      setResult(prediction);
      setAppState("results");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "An unexpected error occurred.";
      setErrorMessage(message);
      setAppState("error");
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setImagePreview(null);
    setResult(null);
    setErrorMessage(null);
    setAppState("idle");
  };

  return (
    <main className="hero-bg min-h-screen">

      {/* ── Decorative background orbs ────────────────────────────── */}
      <div aria-hidden="true" className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-leaf-500/8 blur-3xl" />
        <div className="absolute top-1/3 -left-32 w-80 h-80 rounded-full bg-forest-600/20 blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-64 h-64 rounded-full bg-amber-500/6 blur-3xl" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">

        {/* ═══════════════════════════════════════════════════════════
            HERO SECTION
        ═══════════════════════════════════════════════════════════ */}
        <header className="text-center mb-16 animate-fade-in">

          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-leaf-500/15 border border-leaf-500/30 text-leaf-400 text-xs font-semibold uppercase tracking-wider mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-leaf-400 animate-pulse-slow" aria-hidden="true" />
            AI-Powered Classification
          </div>

          {/* Product name */}
          <h1 className="text-6xl sm:text-7xl font-black mb-4 tracking-tight">
            <span className="text-cream-100">Flower</span>
            <span className="gradient-text">AI</span>
          </h1>

          {/* Tagline */}
          <p className="text-xl sm:text-2xl text-cream-300/70 max-w-2xl mx-auto leading-relaxed font-light">
            Upload a flower photo and our deep learning model will identify the species{" "}
            <span className="text-leaf-400 font-medium">in seconds</span>.
          </p>

          {/* Stats row */}
          <div className="flex items-center justify-center gap-8 mt-10">
            {[
              { value: "5", label: "Flower classes" },
              { value: "CNN", label: "Architecture" },
              { value: "180px", label: "Input resolution" },
            ].map(({ value, label }) => (
              <div key={label} className="text-center">
                <div className="text-2xl font-black text-cream-100">{value}</div>
                <div className="text-xs text-cream-300/50 font-medium mt-0.5">{label}</div>
              </div>
            ))}
          </div>
        </header>

        {/* ═══════════════════════════════════════════════════════════
            RESULTS VIEW
        ═══════════════════════════════════════════════════════════ */}
        {appState === "results" && result && imagePreview && (
          <ResultsCard
            result={result}
            imagePreview={imagePreview}
            onReset={handleReset}
          />
        )}

        {/* ═══════════════════════════════════════════════════════════
            UPLOAD + ANALYZE VIEW
        ═══════════════════════════════════════════════════════════ */}
        {appState !== "results" && (
          <div className="animate-slide-up space-y-6">

            {/* Upload zone */}
            <section aria-label="Image upload">
              <UploadZone
                onFileSelected={handleFileSelected}
                disabled={appState === "loading"}
              />
            </section>

            {/* Loading state */}
            {appState === "loading" && (
              <div className="glass border border-white/15 rounded-2xl p-8 text-center animate-fade-in" role="status" aria-live="polite">
                <div className="flex flex-col items-center gap-4">
                  {/* Animated spinner */}
                  <div className="relative w-16 h-16">
                    <div className="absolute inset-0 rounded-full border-2 border-leaf-500/20" />
                    <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-leaf-400 animate-spin" />
                    <div className="absolute inset-2 rounded-full bg-leaf-500/10 flex items-center justify-center">
                      <span className="text-2xl" aria-hidden="true">🌸</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-lg font-semibold text-cream-100">Analyzing your flower…</p>
                    <p className="text-sm text-cream-300/60 mt-1">Running inference through the neural network</p>
                  </div>
                  {/* Skeleton bars */}
                  <div className="w-full space-y-2 mt-2">
                    {[80, 60, 40, 25, 15].map((w, i) => (
                      <div key={i} className="h-2 rounded-full skeleton" style={{ width: `${w}%`, margin: "0 auto" }} />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Error state */}
            {appState === "error" && errorMessage && (
              <div
                role="alert"
                aria-live="assertive"
                className="glass border border-red-500/30 rounded-2xl p-6 animate-fade-in"
              >
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-xl bg-red-500/15 flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-red-400 mb-1">Analysis failed</p>
                    <p className="text-sm text-cream-300/70">{errorMessage}</p>
                    <button
                      onClick={() => setAppState("ready")}
                      className="mt-3 text-sm text-red-400 hover:text-red-300 underline underline-offset-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400 rounded"
                    >
                      Try again
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Analyze button */}
            {(appState === "ready" || appState === "error") && selectedFile && (
              <div className="flex justify-center animate-fade-in">
                <button
                  onClick={handleAnalyze}
                  className="btn-primary flex items-center gap-3 text-base"
                  aria-label="Analyze the selected flower image"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
                  </svg>
                  Analyze Flower
                </button>
              </div>
            )}
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════════
            SUPPORTED FLOWERS (visible when idle)
        ═══════════════════════════════════════════════════════════ */}
        {appState === "idle" && (
          <div className="mt-16 animate-fade-in">
            <p className="text-center text-xs font-semibold uppercase tracking-widest text-cream-300/40 mb-6">
              Recognizes these species
            </p>
            <div className="flex items-center justify-center gap-3 flex-wrap">
              {[
                { name: "Daisy",     emoji: "🌼" },
                { name: "Dandelion", emoji: "🌾" },
                { name: "Rose",      emoji: "🌹" },
                { name: "Sunflower", emoji: "🌻" },
                { name: "Tulip",     emoji: "🌷" },
              ].map(({ name, emoji }) => (
                <div
                  key={name}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl glass border border-white/10 text-sm text-cream-300/70 font-medium"
                >
                  <span aria-hidden="true">{emoji}</span>
                  {name}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Footer ─────────────────────────────────────────────── */}
        <footer className="mt-20 text-center text-xs text-cream-300/30">
          <p>FlowerAI · Powered by TensorFlow &amp; FastAPI · Built with Next.js</p>
        </footer>
      </div>
    </main>
  );
}
