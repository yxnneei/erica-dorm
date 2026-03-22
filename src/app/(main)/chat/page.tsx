import { createClient } from "@/utils/supabase/server";
import Link from "next/link";
import { MessageCircle, ChevronRight } from "lucide-react";

export default async function ChatPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // 수락된 매칭 + 채팅방 조회
  const { data: matches } = await supabase
    .from("roommate_matches")
    .select(
      `
      id,
      requester_id,
      receiver_id,
      status,
      requester:profiles!roommate_matches_requester_id_fkey(name),
      receiver:profiles!roommate_matches_receiver_id_fkey(name),
      chat_rooms(id)
    `,
    )
    .or(`requester_id.eq.${user!.id},receiver_id.eq.${user!.id}`)
    .eq("status", "accepted");

  return (
    <div className="px-4 py-4 space-y-2">
      {matches && matches.length > 0 ? (
        (matches as any[]).map((m) => {
          const isRequester = m.requester_id === user!.id;
          const otherName = isRequester
            ? (m.receiver as any)?.name
            : (m.requester as any)?.name;
          const chatRoom = Array.isArray(m.chat_rooms)
            ? m.chat_rooms[0]
            : m.chat_rooms;

          if (!chatRoom) return null;

          return (
            <Link
              key={m.id}
              href={`/chat/${chatRoom.id}`}
              className="flex items-center justify-between rounded-xl bg-white px-4 py-3.5 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700 text-sm font-bold">
                  {otherName?.slice(0, 1)}
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    {otherName}
                  </p>
                  <p className="text-xs text-gray-400">룸메이트</p>
                </div>
              </div>
              <ChevronRight size={16} className="text-gray-300" />
            </Link>
          );
        })
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
            <MessageCircle size={28} className="text-gray-400" />
          </div>
          <p className="text-sm text-gray-400">아직 채팅방이 없습니다.</p>
          <p className="mt-1 text-xs text-gray-300">
            룸메이트 매칭 후 채팅할 수 있어요
          </p>
          <Link
            href="/roommate"
            className="mt-4 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white"
          >
            룸메이트 찾기
          </Link>
        </div>
      )}
    </div>
  );
}
