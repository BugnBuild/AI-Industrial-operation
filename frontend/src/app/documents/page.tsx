"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/layout/Header";
import { DocumentUpload } from "@/components/upload/DocumentUpload";
import { api } from "@/lib/api";
import type { Document } from "@/lib/types";

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<Document[]>([]);

  const refresh = () => {
    api.documents().then(setDocuments).catch(() => {});
  };

  useEffect(() => { refresh(); }, []);

  return (
    <>
      <Header title="Document Intelligence" subtitle="Upload and extract entities from any industrial document" />
      <div className="p-8">
        <DocumentUpload documents={documents} onRefresh={refresh} />
      </div>
    </>
  );
}
