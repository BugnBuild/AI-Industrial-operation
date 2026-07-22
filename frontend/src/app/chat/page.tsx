"use client";

import { Header } from "@/components/layout/Header";
import { AIChat } from "@/components/chat/AIChat";

export default function ChatPage() {
  return (
    <>
      <Header title="AI Chat" subtitle="GraphRAG-powered multi-agent reasoning across your entire plant" />
      <div className="p-8">
        <AIChat />
      </div>
    </>
  );
}
