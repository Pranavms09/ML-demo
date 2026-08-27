"use client";

import { PredictionResult } from "@/lib/api";
import ProbabilityBar from "./ProbabilityBar";

interface ResultsCardProps {
  result: PredictionResult;
  imagePreview: string;
  onReset: () => void;
}

const FLOWER_DESCRIPTIONS: Record<string, string> = {
  daisy:     "A cheerful, white-petalled wildflower symbolising innocence and new beginnings.",
  dandelion: "A resilient yellow wildflower known for its distinctive fluffy seed heads.",
  rose:      "An iconic bloom celebrated for its beauty, fragrance, and rich symbolism.",
  sunflower: "A tall, sun-tracking flower with golden petals and a striking dark centre.",
  tulip:     "An elegant spring bloom known for its smooth, cup-shaped petals.",
};

const CONFIDENCE_LABEL = (confidence: number) => {
  if (confidence >= 85) return { text: "Very high confidence", color: "text-leaf-400" };
  if (confidence >= 65) return { text: "High confidence",      color: "text-leaf-400" };
  if (confidence >= 45) return { text: "Moderate confidence",  color: "text-amber-400" };
  return { text: "Low confidence — try a clearer image", color: "text-orange-400" };
};

export default function ResultsCard({ result, imagePreview, onReset }: ResultsCardProps) {
  const { predicted_class, confidence, predictions } = result;

  // Sort entries from highest to lowest
  const sortedPredictions = Object.entries(predictions).sort(([, a], [, b]) => b - a);

  const confLabel = CONFIDENCE_LABEL(confidence);
  const description =
    FLOWER_DESCRIPTIONS[predicted_class.toLowerCase()] ??
    "A beautiful flower captured with precision by our AI.";

  // Capitalise class name for display
  const displayName = predicted_class.charAt(0).toUpperCase() + predicted_class.slice(1);

  return (
    <div className="animate-slide-up space-y-6">

      {/* ── Top: Image + Prediction hero ─────────────────────────────── */}
      <div className="glass border border-white/15 rounded-2xl overflow-hidden">
        <div className="grid md:grid-cols-2 gap-0">

          {/* Uploaded image */}
          <div className="relative aspect-square md:aspect-auto overflow-hidden bg-forest-800 min-h-[240px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imagePreview}
              alt={`Uploaded flower identified as ${displayName}`}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent to-forest-900/20 pointer-events-none md:block hidden" />
          </div>

          {/* Prediction details */}
          <div className="p-8 flex flex-col justify-center">
            {/* "Identified as" label */}
            <p className="text-xs font-semibold uppercase tracking-widest text-leaf-400/80 mb-3">
              Identified as
            </p>

            {/* Flower name */}
            <h2 className="text-5xl font-extrabold text-cream-100 mb-2 leading-tight">
              {displayName}
            </h2>

            {/* Description */}
            <p className="text-sm text-cream-300/70 mb-6 leading-relaxed">
              {description}
            </p>

            {/* Confidence meter */}
            <div className="space-y-2">
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-black text-cream-100 tabular-nums">
                  {confidence.toFixed(1)}
                  <span className="text-2xl text-cream-300/60 font-bold">%</span>
                </span>
                <span className={`text-sm font-medium ${confLabel.color}`}>
                  {confLabel.text}
                </span>
              </div>

              {/* Confidence visual bar */}
              <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-leaf-500 to-leaf-400 progress-bar"
                  style={{
                    ["--bar-width" as string]: `${confidence}%`,
                    ["--delay" as string]: "200ms",
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── All class probabilities ───────────────────────────────────── */}
      <div className="glass border border-white/15 rounded-2xl p-6">
        <h3 className="text-sm font-semibold uppercase tracking-widest text-cream-300/60 mb-4">
          All Class Probabilities
        </h3>
        <div className="space-y-3">
          {sortedPredictions.map(([className, prob], index) => (
            <ProbabilityBar
              key={className}
              label={className}
              value={prob}
              rank={index}
              isWinner={className === predicted_class}
            />
          ))}
        </div>
      </div>

      {/* ── Action ───────────────────────────────────────────────────── */}
      <div className="flex justify-center">
        <button
          onClick={onReset}
          className="btn-secondary flex items-center gap-2"
          aria-label="Analyze another image"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
          </svg>
          Analyze Another Image
        </button>
      </div>
    </div>
  );
}
