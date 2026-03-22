import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, Trash2 } from "lucide-react";
import { AddRuleForm } from "./AddRuleForm";
import { deleteRoomRuleAction } from "./actions";
import type { RoomRule } from "@/types";

export default async function RoommateRoomPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: room } = await supabase
    .from("roommate_rooms")
    .select("*")
    .or(`user1_id.eq.${user!.id},user2_id.eq.${user!.id}`)
    .maybeSingle();

  if (!room) redirect("/roommate");

  const { data: rules } = await supabase
    .from("room_rules")
    .select("*")
    .eq("room_id", room.id)
    .order("created_at", { ascending: true });

  return (
    <div>
      <div className="px-4 py-3">
        <Link
          href="/roommate"
          className="inline-flex items-center gap-1 text-sm text-gray-500"
        >
          <ChevronLeft size={16} />
          룸메이트
        </Link>
      </div>

      <div className="px-4 pb-6 space-y-4">
        <h1 className="text-lg font-bold text-gray-900">공유 방 규칙</h1>

        {/* 규칙 목록 */}
        <div className="space-y-2">
          {rules && rules.length > 0 ? (
            (rules as RoomRule[]).map((rule, idx) => (
              <div
                key={rule.id}
                className="flex items-start justify-between rounded-xl bg-white px-4 py-3 shadow-sm"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span className="shrink-0 text-sm font-bold text-blue-600">
                    {idx + 1}
                  </span>
                  <p className="text-sm text-gray-800 leading-relaxed">
                    {rule.content}
                  </p>
                </div>
                <form
                  action={async () => {
                    "use server";
                    await deleteRoomRuleAction(rule.id);
                  }}
                >
                  <button
                    type="submit"
                    className="ml-3 shrink-0 p-1 text-gray-300 hover:text-red-400"
                  >
                    <Trash2 size={14} />
                  </button>
                </form>
              </div>
            ))
          ) : (
            <p className="rounded-xl bg-white px-4 py-8 text-center text-sm text-gray-400 shadow-sm">
              아직 규칙이 없습니다.
              <br />첫 번째 규칙을 추가해보세요!
            </p>
          )}
        </div>

        {/* 규칙 추가 */}
        <AddRuleForm roomId={room.id} />
      </div>
    </div>
  );
}
