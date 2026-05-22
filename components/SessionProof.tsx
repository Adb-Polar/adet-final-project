"use client";

import { useEffect, useState } from "react";

type SessionProofProps = {
  sessionId: number;
  readOnly?: boolean;
  initialNotes?: string | null;
  initialImage?: string | null;
};

export function SessionProof({
  sessionId,
  readOnly = false,
  initialNotes = "",
  initialImage = null,
}: SessionProofProps) {
  const [notes, setNotes] = useState(initialNotes || "");
  const [image, setImage] = useState<string | null>(initialImage || null);
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setNotes(initialNotes || "");
    setImage(initialImage || null);
  }, [initialNotes, initialImage]);

  const resizeAndCompressImage = (base64Str: string): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = base64Str;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxDimension = 1200;
        let width = img.width;
        let height = img.height;

        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL("image/jpeg", 0.75));
        } else {
          resolve(base64Str);
        }
      };
      img.onerror = () => {
        resolve(base64Str);
      };
    });
  };

  const handleImageFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      alert("Please upload an image file.");
      return;
    }

    const reader = new FileReader();
    reader.onload = async (e) => {
      if (e.target?.result) {
        setLoading(true);
        setError(null);
        try {
          const compressed = await resizeAndCompressImage(e.target.result as string);
          setImage(compressed);
          setSaved(false);
        } catch (err) {
          setError("Failed to compress image");
        } finally {
          setLoading(false);
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleImageFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleImageFile(e.target.files[0]);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    setError(null);
    setSaved(false);

    try {
      const response = await fetch(`/api/sessions/${sessionId}/proof`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          proof_image: image,
          proof_notes: notes,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Failed to save session proceedings");
      }

      setSaved(true);
    } catch (err: any) {
      setError(err.message || "An error occurred while saving.");
    } finally {
      setLoading(false);
    }
  };

  if (readOnly) {
    if (!image && !notes) {
      return (
        <section className="card-surface p-6 space-y-4">
          <h3 className="font-semibold text-lg text-ink">Session Proceedings</h3>
          <p className="text-sm text-ink-muted italic">
            No session proof or notes have been submitted for this session yet.
          </p>
        </section>
      );
    }

    return (
      <section className="card-surface p-6 space-y-6">
        <h3 className="font-semibold text-lg text-ink">Session Proceedings</h3>
        
        {notes && (
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">Tutor Notes</p>
            <div className="rounded-lg bg-brand-soft/50 px-4 py-3 text-sm text-ink ring-1 ring-inset ring-line whitespace-pre-wrap leading-relaxed">
              {notes}
            </div>
          </div>
        )}

        {image && (
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">Session Screenshot / Proof</p>
            <div className="overflow-hidden rounded-xl border border-line bg-brand-soft/10 p-2 shadow-inner">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image}
                alt="Session Proof"
                className="max-h-[450px] w-full object-contain mx-auto rounded-lg shadow-sm"
              />
            </div>
          </div>
        )}
      </section>
    );
  }

  return (
    <section className="card-surface p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-lg text-ink">Session Proceedings</h3>
        {saved && (
          <span className="text-xs font-semibold text-green-600 bg-green-50 px-2.5 py-1 rounded-full border border-green-200 flex items-center gap-1.5 shadow-sm">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
            Saved successfully!
          </span>
        )}
      </div>

      <div className="space-y-5">
        {/* Notes Input */}
        <div>
          <label htmlFor="proof-notes" className="block mb-2 text-sm font-semibold text-ink">
            Session Notes & Summary
          </label>
          <textarea
            id="proof-notes"
            rows={5}
            value={notes}
            onChange={(e) => {
              setNotes(e.target.value);
              setSaved(false);
            }}
            placeholder="Add summaries, links discussed, topics covered, and general notes about the session..."
            className="input-field min-h-[120px] resize-y"
          />
        </div>

        {/* Image Input */}
        <div>
          <span className="block mb-2 text-sm font-semibold text-ink">Session Screenshot / Proof</span>
          
          {image ? (
            <div className="relative overflow-hidden rounded-xl border border-line bg-brand-soft/10 p-3 shadow-inner">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image}
                alt="Session Proof"
                className="max-h-[350px] w-full object-contain mx-auto rounded-lg shadow-sm"
              />
              <button
                type="button"
                onClick={() => {
                  setImage(null);
                  setSaved(false);
                }}
                className="absolute top-5 right-5 bg-red-600 hover:bg-red-700 text-white rounded-full p-2 shadow-md transition-all hover:scale-105"
                title="Remove image"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
              </button>
            </div>
          ) : (
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`flex flex-col items-center justify-center border-2 border-dashed rounded-xl py-10 px-6 transition-all duration-200 text-center cursor-pointer ${
                isDragging 
                  ? "border-brand bg-brand-soft/70 shadow-sm" 
                  : "border-line-strong bg-brand-soft/30 hover:border-brand hover:bg-brand-soft/60"
              }`}
              onClick={() => document.getElementById("proof-file-input")?.click()}
            >
              <input
                id="proof-file-input"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <div className="w-12 h-12 rounded-full bg-brand-light flex items-center justify-center mb-3 shadow-sm">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-brand">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                  <polyline points="17 8 12 3 7 8"/>
                  <line x1="12" x2="12" y1="3" y2="15"/>
                </svg>
              </div>
              <p className="text-sm font-semibold text-ink">
                Drag & drop your screenshot here, or <span className="text-brand underline hover:text-brand-hover">browse files</span>
              </p>
              <p className="text-xs text-ink-muted mt-2 max-w-xs leading-relaxed">
                Supports PNG, JPG, JPEG. Images are automatically optimized and compressed client-side.
              </p>
            </div>
          )}
        </div>

        {error && (
          <div className="rounded-lg bg-red-50 border border-red-200 p-3 flex items-center gap-2 text-xs font-semibold text-red-700">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
            {error}
          </div>
        )}

        <button
          type="button"
          onClick={handleSave}
          disabled={loading}
          className="btn-primary w-full flex items-center justify-center gap-2 cursor-pointer h-11"
        >
          {loading ? (
            <>
              <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Saving Proceedings...
            </>
          ) : (
            <>
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="mr-1">
                <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
                <polyline points="17 21 17 13 7 13 7 21"/>
                <polyline points="7 3 7 8 15 8"/>
              </svg>
              Save Proceedings
            </>
          )}
        </button>
      </div>
    </section>
  );
}
