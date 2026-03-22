"use client";

import { useState, useTransition } from "react";
import { Send } from "lucide-react";
import { createClient } from "@/utils/supabase/client";

interface Props {
  roomId: number;
  senderId: string;
}

export function MessageInput({ roomId, senderId }: Props) {
  const [content, setContent] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleSend() {
    if (!content.trim()) return;
    const text = content.trim();
    setContent("");

    startTransition(async () => {
      const supabase = createClient();
      await supabase.from("messages").insert({
        room_id: roomId,
        sender_id: senderId,
        content: text,
      });
    });
  }

  return (
    <div className="flex items-center gap-2 border-t border-gray-100 bg-white px-4 py-3">
      <input
        value={content}
        onChange={(e) => setContent(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
          }
        }}
        placeholder="메시지를 입력하세요..."
        className="flex-1 rounded-full border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm focus:border-blue-400 focus:bg-white focus:outline-none"
      />
      <button
        onClick={handleSend}
        disabled={isPending || !content.trim()}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white disabled:opacity-40"
      >
        <Send size={16} />
      </button>
    </div>
  );
}
