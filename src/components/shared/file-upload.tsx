"use client";

import { FileText, Loader2, UploadCloud } from "lucide-react";
import Image from "next/image";
import { useId, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

interface FileUploadProps {
  endpoint: string;
  accept: string[];
  maxMb: number;
  kind: "image" | "document";
  label: string;
  currentUrl?: string | null;
  onUploaded: (url: string) => void;
}

/** Uploads through the API proxy with real progress (XHR) and an instant local preview. */
export function FileUpload({ endpoint, accept, maxMb, kind, label, currentUrl, onUploaded }: FileUploadProps) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const upload = (file: File) => {
    if (!accept.includes(file.type)) return toast.error(`Unsupported file type. Use ${accept.map((a) => a.split("/")[1]).join(", ")}.`);
    if (file.size > maxMb * 1024 * 1024) return toast.error(`File is larger than ${maxMb} MB.`);
    if (kind === "image") setPreview(URL.createObjectURL(file));

    const body = new FormData();
    body.append("file", file);
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `/api/proxy${endpoint}`);
    xhr.upload.onprogress = (e) => e.lengthComputable && setProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      setProgress(null);
      try {
        const res = JSON.parse(xhr.responseText) as { success: boolean; message: string; data?: { url: string } };
        if (!res.success || !res.data) throw new Error(res.message);
        toast.success(`${label} uploaded`);
        onUploaded(res.data.url);
      } catch (e) {
        setPreview(null);
        toast.error(e instanceof Error ? e.message : "Upload failed");
      }
    };
    xhr.onerror = () => {
      setProgress(null);
      setPreview(null);
      toast.error("Network error during upload");
    };
    setProgress(0);
    xhr.send(body);
  };

  const shown = preview ?? currentUrl;

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-xl border bg-muted">
        {kind === "image" && shown ? (
          <Image src={shown} alt={`${label} preview`} width={80} height={80} className="size-full object-cover" unoptimized={!!preview} />
        ) : kind === "document" && currentUrl ? (
          <FileText className="size-8 text-primary" />
        ) : (
          <UploadCloud className="size-7 text-muted-foreground" />
        )}
      </div>
      <div className="min-w-0 flex-1 space-y-2">
        <input
          ref={input}
          id={id}
          type="file"
          accept={accept.join(",")}
          className="sr-only"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) upload(f);
            e.target.value = "";
          }}
        />
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" size="sm" disabled={progress !== null} onClick={() => input.current?.click()}>
            {progress !== null ? <Loader2 className="animate-spin" /> : <UploadCloud />}
            {currentUrl ? `Replace ${label.toLowerCase()}` : `Upload ${label.toLowerCase()}`}
          </Button>
          {kind === "document" && currentUrl && (
            <a href={currentUrl} target="_blank" rel="noreferrer" className="text-sm text-primary hover:underline">
              View current
            </a>
          )}
        </div>
        {progress !== null ? (
          <Progress value={progress} aria-label={`Uploading ${label}`} />
        ) : (
          <p className="text-xs text-muted-foreground">
            {accept.map((a) => a.split("/")[1].toUpperCase()).join(", ")} up to {maxMb} MB
          </p>
        )}
      </div>
    </div>
  );
}
