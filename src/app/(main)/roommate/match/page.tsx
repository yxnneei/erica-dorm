import { createClient } from "@/utils/supabase/server";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { MatchRequestForm } from "./MatchRequestForm";
import { RespondForm } from "./RespondForm";

export default async function MatchPage({
  searchParams,
}: {
  searchParams: Promise<{ requestTo?: string; name?: string }>;
}) {
  const { requestTo, name } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // 보낸 요청
  const { data: sent } = await supabase
    .from("roommate_matches")
    .select("*, profiles!roommate_matches_receiver_id_fkey(name)")
    .eq("requester_id", user!.id)
    .order("created_at", { ascending: false });

  // 받은 요청
  const { data: received } = await supabase
    .from("roommate_matches")
    .select("*, profiles!roommate_matches_requester_id_fkey(name)")
    .eq("receiver_id", user!.id)
    .order("created_at", { ascending: false });

  const STATUS_LABELS = {
    pending: "대기 중",
    accepted: "수락됨",
    rejected: "거절됨",
  };
  const STATUS_COLORS = {
    pending: "bg-yellow-100 text-yellow-700",
    accepted: "bg-green-100 text-green-700",
    rejected: "bg-red-100 text-red-700",
  };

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

      <div className="px-4 pb-6 space-y-5">
        {/* 매칭 요청 폼 (URL에 requestTo 있을 때) */}
        {requestTo && (
          <div className="rounded-2xl bg-blue-50 p-4">
            <p className="text-sm font-semibold text-blue-900 mb-1">
              매칭 요청 보내기
            </p>
            <p className="text-xs text-blue-700 mb-3">
              {name}님에게 룸메이트 요청을 보냅니다
            </p>
            <MatchRequestForm receiverId={requestTo} />
          </div>
        )}

        {/* 받은 요청 */}
        <section>
          <h2 className="mb-2 text-sm font-semibold text-gray-700">
            받은 요청
          </h2>
          {received && received.length > 0 ? (
            <div className="space-y-2">
              {received.map((m: any) => (
                <div key={m.id} className="rounded-xl bg-white p-4 shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-medium text-gray-900">
                      {m.profiles?.name}
                    </p>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${STATUS_COLORS[m.status as keyof typeof STATUS_COLORS]}`}
                    >
                      {STATUS_LABELS[m.status as keyof typeof STATUS_LABELS]}
                    </span>
                  </div>
                  {m.status === "pending" && <RespondForm matchId={m.id} />}
                </div>
              ))}
            </div>
          ) : (
            <p className="rounded-xl bg-white px-4 py-6 text-center text-sm text-gray-400 shadow-sm">
              받은 요청이 없습니다.
            </p>
          )}
        </section>

        {/* 보낸 요청 */}
        <section>
          <h2 className="mb-2 text-sm font-semibold text-gray-700">
            보낸 요청
          </h2>
          {sent && sent.length > 0 ? (
            <div className="space-y-2">
              {sent.map((m: any) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between rounded-xl bg-white px-4 py-3 shadow-sm"
                >
                  <p className="text-sm text-gray-800">{m.profiles?.name}</p>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${STATUS_COLORS[m.status as keyof typeof STATUS_COLORS]}`}
                  >
                    {STATUS_LABELS[m.status as keyof typeof STATUS_LABELS]}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="rounded-xl bg-white px-4 py-6 text-center text-sm text-gray-400 shadow-sm">
              보낸 요청이 없습니다.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
