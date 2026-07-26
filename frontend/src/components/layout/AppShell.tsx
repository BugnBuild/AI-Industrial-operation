"use client";

import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { Sidebar } from "./Sidebar";

function isLoginRoute(path: string) {
  return path === "/login" || path.startsWith("/login/");
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const pathname = usePathname();

  const isLoginPage = isLoginRoute(pathname);

  if (isLoginPage || !user) {
    return <>{children}</>;
  }

  return (
    <>
      <Sidebar />
      <main className="ml-64 min-h-screen bg-[#0b0f19]">{children}</main>
    </>
  );
}
