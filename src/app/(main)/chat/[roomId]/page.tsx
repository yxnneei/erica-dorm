import { createClient } from "@/utils/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { MessageList } from "@/components/chat/MessageList";
import { MessageInput } from "@/components/chat/MessageInput";
import type { Message } from "@/types";

export default async function ChatRoomPage({
  params,
}: {
  params: Promise<{ roomId: string }>;
}) {
  const { roomId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // 채팅방 접근 권한 확인
  const { data: room } = await supabase
    .from("chat_rooms")
    .select("*, roommate_matches(requester_id, receiver_id)")
    .eq("id", roomId)
    .single();

  if (!room) notFound();

  const match = Array.isArray(room.roommate_matches)
    ? room.roommate_matches[0]
    : room.roommate_matches;
  const isParticipant =
    match?.requester_id === user!.id || match?.receiver_id === user!.id;
  if (!isParticipant) notFound();

  // 상대방 이름 조회
  const otherUserId =
    match?.requester_id === user!.id ? match?.receiver_id : match?.requester_id;
  const { data: otherProfile } = await supabase
    .from("profiles")
    .select("name")
    .eq("id", otherUserId)
    .single();

  // 초기 메시지
  const { data: messages } = await supabase
    .from("messages")
    .select("*")
    .eq("room_id", roomId)
    .order("created_at", { ascending: true })
    .limit(50);

  return (
    <div
      className="flex flex-col"
      style={{ height: "calc(100vh - 56px - 64px)" }}
    >
      {/* 채팅 헤더 */}
      <div className="flex items-center gap-3 border-b border-gray-100 bg-white px-4 py-3">
        <Link href="/chat" className="text-gray-500">
          <ChevronLeft size={20} />
        </Link>
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-700 text-sm font-bold">
          {otherProfile?.name?.slice(0, 1)}
        </div>
        <p className="text-sm font-semibold text-gray-900">
          {otherProfile?.name}
        </p>
      </div>

      {/* 메시지 목록 */}
      <MessageList
        roomId={Number(roomId)}
        initialMessages={(messages as Message[]) ?? []}
        currentUserId={user!.id}
      />

      {/* 입력창 */}
      <MessageInput roomId={Number(roomId)} senderId={user!.id} />
    </div>
  );
}
