import { useState, useRef, useCallback } from "react";
import { getToken } from "@/lib/api-client";
import { Loader2, Upload, X } from "lucide-react";

interface ImageUploadProps {
  value: string;
  onChange: (url: string) => void;
  bucket?: string;
  pathPrefix?: string;
  label?: string;
  accept?: string;
  maxSizeMB?: number;
  className?: string;
}

async function uploadFile(file: File): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  const token = getToken();
  const res = await fetch("/api/uploads", {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: form,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || "Upload failed");
  }
  const data = await res.json();
  return data.url;
}

export function ImageUpload({
  value,
  onChange,
  label = "Image",
  accept = "image/jpeg,image/png,image/webp,image/gif",
  maxSizeMB = 5,
  className = "",
}: ImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    async (file: File) => {
      setError(null);
      const allowed = accept.split(",").map((t) => t.trim());
      if (!allowed.includes(file.type)) {
        setError(`File type not allowed. Use: ${allowed.map((t) => t.split("/")[1]).join(", ")}`);
        return;
      }
      if (file.size > maxSizeMB * 1024 * 1024) {
        setError(`File too large. Max ${maxSizeMB}MB.`);
        return;
      }
      setIsUploading(true);
      try {
        const url = await uploadFile(file);
        onChange(url);
      } catch (err: any) {
        setError(err.message || "Upload failed. Please try again.");
      } finally {
        setIsUploading(false);
      }
    },
    [accept, maxSizeMB, onChange]
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = "";
  };

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      const file = e.dataTransfer.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  return (
    <div className={className}>
      <label className="text-sm font-bold block mb-1">{label}</label>

      {value ? (
        <div className="relative group rounded-xl overflow-hidden border border-border bg-muted/30">
          <img src={value} alt="Uploaded preview" className="w-full h-40 object-cover" />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center">
            <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="bg-white text-foreground px-3 py-1.5 rounded-lg text-xs font-bold shadow-lg hover:bg-muted transition-colors"
              >
                Replace
              </button>
              <button
                type="button"
                onClick={() => { onChange(""); setError(null); }}
                className="bg-destructive text-white px-3 py-1.5 rounded-lg text-xs font-bold shadow-lg hover:bg-destructive/90 transition-colors"
              >
                <X className="w-3 h-3 inline -mt-0.5 mr-1" />
                Remove
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
          onDragLeave={(e) => { e.preventDefault(); setIsDragOver(false); }}
          disabled={isUploading}
          className={`w-full h-40 rounded-xl border-2 border-dashed transition-colors flex flex-col items-center justify-center gap-2 ${
            isDragOver ? "border-primary bg-primary/5" : "border-border bg-muted/30 hover:border-primary/50 hover:bg-muted/50"
          } ${isUploading ? "cursor-wait opacity-70" : "cursor-pointer"}`}
        >
          {isUploading ? (
            <>
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
              <span className="text-xs text-muted-foreground font-medium">Uploading...</span>
            </>
          ) : (
            <>
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Upload className="w-5 h-5 text-primary" />
              </div>
              <span className="text-xs text-muted-foreground font-medium">Click or drag & drop to upload</span>
              <span className="text-[10px] text-muted-foreground/60">JPG, PNG, WebP, GIF up to {maxSizeMB}MB</span>
            </>
          )}
        </button>
      )}

      {error && <p className="text-xs text-destructive mt-1.5 font-medium">{error}</p>}
      <input ref={inputRef} type="file" accept={accept} onChange={handleInputChange} className="hidden" />
    </div>
  );
}
