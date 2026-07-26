"use client";

import { LoginForm } from "@/components/auth/LoginForm";

export default function UserLoginPage() {
  return (
    <div className="min-h-screen bg-[#0b0f19] flex items-center justify-center p-4">
      <div className="relative w-full max-w-md">
        <LoginForm
          roleLabel="Maintenance User"
          defaultUsername="tom"
          defaultPassword="user123"
          subtitle="Engineer access for equipment monitoring and work orders"
          hint="tom / user123"
        />
      </div>
    </div>
  );
}
