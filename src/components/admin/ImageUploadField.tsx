"use client";

import React, { useRef, useState } from "react";
import { Loader2, Trash2, UploadCloud } from "lucide-react";
import { useApp } from "@/context/AppProviders";
import { cn } from "@/lib/utils";

interface ImageUploadFieldProps {
  label?: string;
  value: string;
  onChange: (url: string) => void;
  folder?: string;
  placeholder?: string;
  className?: string;
}

export function ImageUploadField({
  label = "Product / Cover Image",
  value,
  onChange,
  folder = "italanka/products",
  placeholder = "https://res.cloudinary.com/...",
  className,
}: ImageUploadFieldProps) {
  const { notify } = useApp();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setErrorMsg(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        const msg = data.error || "Upload failed";
        setErrorMsg(msg);
        notify("Upload Error", msg);
        return;
      }

      onChange(data.url);
      notify("Image Uploaded", "Saved to Cloudinary");
    } catch {
      const msg = "Network error while uploading image.";
      setErrorMsg(msg);
      notify("Upload Error", msg);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className={cn("space-y-2.5", className)}>
      <div className="flex items-center justify-between gap-2">
        <label className="block text-[11px] font-black uppercase tracking-wider">
          {label}
        </label>
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-zinc-400 hover:text-red-500"
          >
            <Trash2 className="h-3 w-3" />
            <span>Clear</span>
          </button>
        )}
      </div>

      {/* Upload Dropzone Button */}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
      <button
        type="button"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className="flex w-full items-center justify-center gap-2.5 rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-soft)]/70 px-4 py-3 text-xs font-bold uppercase tracking-wider text-[var(--text-primary)] transition hover:border-red-500 hover:text-red-600 disabled:opacity-60"
      >
        {uploading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin text-red-600" />
            <span>Uploading to Cloudinary...</span>
          </>
        ) : (
          <>
            <UploadCloud className="h-4 w-4 text-red-600" />
            <span>Upload Image File</span>
          </>
        )}
      </button>

      {/* URL Override Input */}
      <input
        type="url"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-xs focus:border-red-600 focus:outline-none"
      />

      {errorMsg && (
        <p className="text-[11px] font-semibold text-red-500">{errorMsg}</p>
      )}
    </div>
  );
}
