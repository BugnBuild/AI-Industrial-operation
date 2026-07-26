"use client";

import { LoginForm } from "@/components/auth/LoginForm";

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen bg-[#0b0f19] flex items-center justify-center p-4">
      <div className="relative w-full max-w-md">
        <LoginForm
          roleLabel="Administrator"
          defaultUsername="admin"
          defaultPassword="admin123"
          subtitle="Admin access for system configuration and data ingestion"
          hint="admin / admin123"
        />
      </div>
    </div>
  );
}
