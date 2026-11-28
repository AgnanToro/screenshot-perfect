import { useState, useEffect } from "react";
import { Upload, FileText, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { validateFile } from "@/lib/store/model";
export function FilePicker({
  file,
  onChange,
  label = "Unggah desain kamu",
}: {
  file: File | null;
  onChange: (file: File | null) => void;
  label?: string;
}) {
  const [preview, setPreview] = useState("");
  useEffect(() => {
    if (!file || !file.type.startsWith("image/")) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return (
    <>
      {file ? (
        <div className="file-preview">
          {preview ? (
            <img src={preview} alt="Preview desain" />
          ) : (
            <FileText className="size-8 text-muted-foreground" />
          )}
          <div className="min-w-0 flex-1">
            <span>{file.name}</span>
            <p className="helper">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Hapus file"
            onClick={() => onChange(null)}
          >
            <X />
          </Button>
        </div>
      ) : (
        <label className="upload-zone">
          <Upload />
          <strong>{label}</strong>
          <small>JPG, PNG, atau PDF · Maks. 50 MB</small>
          <input
            type="file"
            className="sr-only"
            aria-label={label}
            accept="image/jpeg,image/png,application/pdf"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              try {
                validateFile(f);
                onChange(f);
              } catch (error) {
                toast.error(error instanceof Error ? error.message : "File tidak valid");
              }
              e.target.value = "";
            }}
          />
        </label>
      )}
    </>
  );
}
