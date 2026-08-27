"use client";

import React, { useCallback, useRef, useState } from "react";

interface UploadZoneProps {
  onFileSelected: (file: File) => void;
  disabled?: boolean;
}

const ACCEPTED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
const ACCEPTED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"];

export default function UploadZone({ onFileSelected, disabled = false }: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const validateFile = (file: File): string | null => {
    if (!ACCEPTED_TYPES.includes(file.type)) {
      return `Unsupported format. Please upload a JPG, PNG, or WEBP image.`;
    }
    if (file.size > 20 * 1024 * 1024) {
      return "File is too large. Maximum size is 20 MB.";
    }
    return null;
  };

  const processFile = useCallback(
    (file: File) => {
      const validationError = validateFile(file);
      if (validationError) {
        setError(validationError);
        return;
      }
      setError(null);
      setSelectedFile(file);

      const reader = new FileReader();
      reader.onload = (e) => {
        setPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
      onFileSelected(file);
    },
    [onFileSelected]
  );

  // ── Drag handlers ──────────────────────────────────────────────────────
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;

    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  };

  // ── Input handler ──────────────────────────────────────────────────────
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleRemove = () => {
    setPreview(null);
    setSelectedFile(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      inputRef.current?.click();
    }
  };

  // ── Image preview state ────────────────────────────────────────────────
  if (preview && selectedFile) {
    return (
      <div className="animate-fade-in">
        <div className="glass border border-white/15 rounded-2xl overflow-hidden">
          {/* Image preview */}
          <div className="relative aspect-video w-full overflow-hidden bg-forest-800">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={preview}
              alt="Selected flower preview"
              className="w-full h-full object-contain"
            />
            {/* Overlay gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-forest-900/60 to-transparent pointer-events-none" />
          </div>

          {/* File info */}
          <div className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-leaf-500/20 flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-leaf-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M9 9.75h.008v.008H9V9.75Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
                </svg>
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-cream-100 truncate">{selectedFile.name}</p>
                <p className="text-xs text-cream-300/60">
                  {(selectedFile.size / 1024).toFixed(0)} KB
                </p>
              </div>
            </div>

            <button
              onClick={handleRemove}
              disabled={disabled}
              className="ml-4 flex-shrink-0 text-xs text-cream-300/60 hover:text-amber-400 transition-colors duration-150 flex items-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded px-2 py-1"
              aria-label="Remove selected image"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18 18 6M6 6l12 12" />
              </svg>
              Remove
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Empty drop zone ────────────────────────────────────────────────────
  return (
    <div>
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-label="Upload zone. Drag and drop a flower image, or press Enter to browse files."
        aria-disabled={disabled}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onKeyDown={handleKeyDown}
        onClick={() => !disabled && inputRef.current?.click()}
        className={`
          relative glass border-2 border-dashed rounded-2xl p-12 text-center
          cursor-pointer transition-all duration-300 select-none group
          ${isDragging
            ? "border-leaf-400 bg-leaf-500/10 scale-[1.01]"
            : "border-white/20 hover:border-leaf-400/60 hover:bg-white/5"
          }
          ${disabled ? "opacity-50 cursor-not-allowed" : ""}
        `}
      >
        {/* Floating flower icon */}
        <div className={`
          mx-auto w-20 h-20 rounded-2xl bg-gradient-to-br from-leaf-500/20 to-leaf-500/5
          border border-leaf-500/30 flex items-center justify-center mb-6
          transition-transform duration-300
          ${isDragging ? "scale-110" : "group-hover:scale-105 animate-float"}
        `}>
          <svg
            className={`w-10 h-10 transition-colors duration-300 ${isDragging ? "text-leaf-400" : "text-leaf-500/80"}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M12 16.5V9.75m0 0 3 3m-3-3-3 3M6.75 19.5a4.5 4.5 0 0 1-1.41-8.775 5.25 5.25 0 0 1 10.338-2.32 5.75 5.75 0 0 1 1.072 11.095H6.75Z" />
          </svg>
        </div>

        <p className="text-lg font-semibold text-cream-100 mb-2">
          {isDragging ? "Drop your flower image here" : "Drag & drop your image here"}
        </p>
        <p className="text-sm text-cream-300/60 mb-6">
          or click to browse your files
        </p>

        {/* Format badges */}
        <div className="flex items-center justify-center gap-2 flex-wrap">
          {["JPG", "JPEG", "PNG", "WEBP"].map((fmt) => (
            <span
              key={fmt}
              className="px-2.5 py-1 text-xs font-medium rounded-lg bg-white/5 border border-white/10 text-cream-300/70"
            >
              {fmt}
            </span>
          ))}
          <span className="text-xs text-cream-300/40 ml-1">· Max 20 MB</span>
        </div>

        {/* Pulse ring when dragging */}
        {isDragging && (
          <div className="absolute inset-0 rounded-2xl border-2 border-leaf-400 animate-ping opacity-30 pointer-events-none" />
        )}
      </div>

      {/* Hidden file input */}
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_EXTENSIONS.join(",")}
        onChange={handleInputChange}
        className="hidden"
        aria-hidden="true"
        tabIndex={-1}
      />

      {/* Validation error */}
      {error && (
        <div
          role="alert"
          className="mt-3 flex items-center gap-2 text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 animate-fade-in"
        >
          <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
          </svg>
          {error}
        </div>
      )}
    </div>
  );
}
