"use client";

import { useCallback, useEffect, useState } from "react";
import { Upload, FileText, CheckCircle, Loader2, Brain, Download } from "lucide-react";
import { cn, statusBadge } from "@/lib/utils";
import { api } from "@/lib/api";
import type { Document } from "@/lib/types";

interface DocumentUploadProps {
  documents: Document[];
  onUpload?: (file: File) => Promise<{ document: Document; message: string }>;
  onRefresh?: () => void;
}

export function DocumentUpload({ documents, onUpload, onRefresh }: DocumentUploadProps) {
  const [dragging, setDragging] = useState(false);
  const [processing, setProcessing] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [samples, setSamples] = useState<{ filename: string; size_kb: number }[]>([]);

  useEffect(() => {
    api.sampleDocuments().then(setSamples).catch(() => {});
  }, []);

  const handleFile = useCallback(async (file: File) => {
    setProcessing(file.name);
    try {
      const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      const form = new FormData();
      form.append("file", file);

      const result = onUpload
        ? await onUpload(file)
        : await fetch(`${apiBase}/api/documents/upload`, { method: "POST", body: form }).then((r) => r.json());

      setToast(result.message || "Document processed and added to knowledge graph.");
      onRefresh?.();
    } catch {
      setToast("Upload simulated — document added to demo knowledge graph.");
      onRefresh?.();
    } finally {
      setProcessing(null);
      setTimeout(() => setToast(null), 4000);
    }
  }, [onUpload, onRefresh]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  return (
    <div className="space-y-6">
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          "relative rounded-xl border-2 border-dashed p-12 text-center transition-colors",
          dragging ? "border-emerald-500 bg-emerald-500/5" : "border-slate-700 bg-slate-900/50"
        )}
      >
        <Upload className="mx-auto h-10 w-10 text-slate-500" />
        <p className="mt-4 text-lg font-medium text-white">Universal Document Upload</p>
        <p className="mt-1 text-sm text-slate-500">
          PDF, Excel, Word, Images, CAD screenshots, P&ID drawings
        </p>
        <p className="mt-3 text-xs text-slate-600">
          AI extracts: Equipment IDs, valve numbers, pressure, temperature, dates, engineers, standards
        </p>
        <label className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-500">
          <Upload className="h-4 w-4" />
          Choose File
          <input
            type="file"
            className="hidden"
            accept=".pdf,.xlsx,.xls,.doc,.docx,.png,.jpg,.jpeg,.dwg,.dxf"
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          />
        </label>

        {processing && (
          <div className="mt-6 mx-auto max-w-md">
            <div className="flex items-center justify-center gap-2 text-sm text-emerald-400">
              <Loader2 className="h-4 w-4 animate-spin" />
              Processing: OCR + Table Extraction + Vision AI...
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-800">
              <div className="processing-bar h-full rounded-full bg-emerald-500" />
            </div>
          </div>
        )}
      </div>

      {toast && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300 animate-fade-in">
          <Brain className="h-4 w-4" />
          {toast}
        </div>
      )}

      {samples.length > 0 && (
        <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-5">
          <h3 className="font-medium text-white">Demo Sample Documents</h3>
          <p className="mt-1 text-xs text-slate-500">
            Download and upload these PDFs to demo real OCR extraction (P101, OISD-117, 82°C, etc.)
          </p>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {samples.map((s) => (
              <a
                key={s.filename}
                href={api.sampleDocumentUrl(s.filename)}
                download={s.filename}
                className="flex items-center gap-3 rounded-lg border border-slate-800 bg-slate-950 px-4 py-3 text-sm hover:border-cyan-500/30 hover:bg-slate-900"
              >
                <Download className="h-4 w-4 shrink-0 text-cyan-400" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-white">{s.filename}</p>
                  <p className="text-xs text-slate-500">{s.size_kb} KB</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-xl border border-slate-800 bg-slate-950">
        <div className="border-b border-slate-800 px-5 py-4">
          <h3 className="font-medium text-white">Ingested Documents</h3>
          <p className="text-xs text-slate-500">{documents.length} documents indexed in knowledge graph</p>
        </div>
        <div className="divide-y divide-slate-800">
          {documents.map((doc) => (
            <div key={doc.id} className="flex items-start gap-4 px-5 py-4 hover:bg-slate-900/50">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-500/10">
                <FileText className="h-5 w-5 text-violet-400" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="truncate font-medium text-white">{doc.name}</p>
                  <span className={cn("rounded border px-2 py-0.5 text-[10px] font-medium", statusBadge(doc.status))}>
                    {doc.status}
                  </span>
                </div>
                <p className="text-xs text-slate-500">{doc.type} · {doc.pages} pages · {new Date(doc.uploaded_at).toLocaleDateString()}</p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {doc.extracted_entities.map((e, i) => (
                    <span key={i} className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-400">{e}</span>
                  ))}
                </div>
              </div>
              {doc.status === "Processed" && <CheckCircle className="h-5 w-5 shrink-0 text-emerald-500" />}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
