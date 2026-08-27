/**
 * api.ts
 * Typed API client for the FlowerAI FastAPI backend.
 * Supports NEXT_PUBLIC_API_URL env var, defaulting to Next.js rewrite proxy (/api).
 */

export interface PredictionResult {
  success: boolean;
  predicted_class: string;
  confidence: number;
  predictions: Record<string, number>; // class_name → percentage
}

export interface HealthResult {
  status: string;
  model_loaded: boolean;
  classes: string[];
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "/api";

/**
 * Check backend health status.
 */
export async function checkHealth(): Promise<HealthResult> {
  const res = await fetch(`${API_BASE}/health`);
  if (!res.ok) throw new Error("Health check failed");
  return res.json();
}

/**
 * Upload a flower image file and receive a classification result.
 * @param file - The image File object from drag-and-drop or file picker.
 */
export async function analyzeFlower(file: File): Promise<PredictionResult> {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_BASE}/predict`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    let detail = `Server error (${res.status})`;
    try {
      const body = await res.json();
      detail = body.detail ?? detail;
    } catch {
      // Fallback if response is not JSON
    }
    throw new Error(detail);
  }

  return res.json();
}
