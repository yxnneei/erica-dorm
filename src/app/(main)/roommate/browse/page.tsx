import { createClient } from "@/utils/supabase/server";
import Link from "next/link";
import { ChevronLeft, AlertTriangle } from "lucide-react";
import { redirect } from "next/navigation";
import {
  calculateCompatibility,
  hasSmokingMismatch,
  MAX_SCORE,
} from "@/lib/compatibility";
import { cn } from "@/lib/utils";
import type { RoommateProfile, RoommateProfileWithUser } from "@/types";

const WAKE_LABELS = {
  before_7: "7시 이전",
  "7_to_9": "7~9시",
  after_9: "9시 이후",
};
const SLEEP_LABELS = {
  before_22: "10시 이전",
  "22_to_24": "10시~자정",
  after_24: "자정 이후",
};

function ScoreBar({ score }: { score: number }) {
  const pct = Math.round((score / MAX_SCORE) * 100);
  const color =
    pct >= 70 ? "bg-green-500" : pct >= 40 ? "bg-yellow-400" : "bg-red-400";
  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <span className="text-xs text-gray-500">호환성</span>
        <span
          className={cn(
            "text-xs font-bold",
            pct >= 70
              ? "text-green-600"
              : pct >= 40
                ? "text-yellow-600"
                : "text-red-500",
          )}
        >
          {pct}%
        </span>
      </div>
      <div className="h-2 w-full rounded-full bg-gray-100">
        <div
          className={cn("h-2 rounded-full transition-all", color)}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export default async function RoommateBrowsePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: myProfile } = await supabase
    .from("roommate_profiles")
    .select("*")
    .eq("user_id", user!.id)
    .maybeSingle();

  if (!myProfile) redirect("/roommate/profile");

  const { data: profiles } = await supabase
    .from("roommate_profiles")
    .select("*, profiles(name, student_id)")
    .eq("is_visible", true)
    .neq("user_id", user!.id);

  const scored = ((profiles as RoommateProfileWithUser[]) ?? []).map((p) => ({
    ...p,
    score: calculateCompatibility(myProfile as RoommateProfile, p),
    smokingWarning: hasSmokingMismatch(myProfile as RoommateProfile, p),
  }));

  scored.sort((a, b) => {
    if (a.smokingWarning !== b.smokingWarning) return a.smokingWarning ? 1 : -1;
    return b.score - a.score;
  });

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

      <div className="px-4 pb-4 space-y-3">
        {scored.length === 0 ? (
          <p className="py-16 text-center text-sm text-gray-400">
            탐색 가능한 프로필이 없습니다.
          </p>
        ) : (
          scored.map((p) => {
            const pct = Math.round((p.score / MAX_SCORE) * 100);
            return (
              <div
                key={p.id}
                className="rounded-2xl bg-white p-4 shadow-sm space-y-3"
              >
                {/* 이름 + 흡연 경고 */}
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-bold text-gray-900">
                      {p.profiles?.name}
                    </p>
                    {p.department && (
                      <p className="text-xs text-gray-400">{p.department}</p>
                    )}
                  </div>
                  {p.smokingWarning && (
                    <div className="flex items-center gap-1 rounded-full bg-orange-50 px-2 py-1">
                      <AlertTriangle size={12} className="text-orange-500" />
                      <span className="text-[10px] text-orange-600">
                        흡연 불일치
                      </span>
                    </div>
                  )}
                </div>

                {/* 호환성 바 */}
                <ScoreBar score={p.score} />

                {/* 태그 */}
                <div className="flex flex-wrap gap-1.5">
                  {p.wake_time && (
                    <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] text-blue-700">
                      기상 {WAKE_LABELS[p.wake_time]}
                    </span>
                  )}
                  {p.sleep_time && (
                    <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] text-indigo-700">
                      취침 {SLEEP_LABELS[p.sleep_time]}
                    </span>
                  )}
                  {p.mbti && (
                    <span className="rounded-full bg-purple-50 px-2.5 py-1 text-[11px] text-purple-700">
                      {p.mbti}
                    </span>
                  )}
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-1 text-[11px]",
                      p.smoking
                        ? "bg-gray-100 text-gray-600"
                        : "bg-green-50 text-green-700",
                    )}
                  >
                    {p.smoking ? "흡연" : "비흡연"}
                  </span>
                </div>

                {/* 소개글 */}
                {p.bio && (
                  <p className="text-xs text-gray-500 leading-relaxed line-clamp-2">
                    {p.bio}
                  </p>
                )}

                {/* 매칭 요청 버튼 */}
                <Link
                  href={`/roommate/match?requestTo=${p.user_id}&name=${encodeURIComponent(p.profiles?.name ?? "")}`}
                  className="block w-full rounded-xl bg-blue-600 py-2.5 text-center text-sm font-semibold text-white"
                >
                  매칭 요청 ({pct}% 호환)
                </Link>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
