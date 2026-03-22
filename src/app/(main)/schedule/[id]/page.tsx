import { createClient } from "@/utils/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, Clock, Award } from "lucide-react";
import { AttendanceForm } from "./AttendanceForm";
import type { Schedule, ScheduleAttendance } from "@/types";

function formatDateTime(dateStr: string) {
  const d = new Date(dateStr);
  const days = ["일", "월", "화", "수", "목", "금", "토"];
  return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 (${days[d.getDay()]}) ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export default async function ScheduleDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: schedule }, { data: attendance }] = await Promise.all([
    supabase.from("schedules").select("*").eq("id", id).single(),
    supabase
      .from("schedule_attendance")
      .select("*")
      .eq("schedule_id", id)
      .eq("user_id", user!.id)
      .maybeSingle(),
  ]);

  if (!schedule) notFound();

  const s = schedule as Schedule;
  const a = attendance as ScheduleAttendance | null;
  const isPastDeadline = s.deadline ? new Date() > new Date(s.deadline) : false;

  return (
    <div className="flex flex-col min-h-full">
      {/* 뒤로가기 */}
      <div className="px-4 py-3">
        <Link
          href="/schedule"
          className="inline-flex items-center gap-1 text-sm text-gray-500"
        >
          <ChevronLeft size={16} />
          일정
        </Link>
      </div>

      <div className="flex-1 px-4 pb-6 space-y-4">
        {/* 제목 */}
        <div>
          <h1 className="text-xl font-bold text-gray-900 leading-snug">
            {s.title}
          </h1>
          <div className="mt-2 flex items-center gap-1.5 text-xs text-gray-400">
            <Clock size={12} />
            <span>{formatDateTime(s.event_date)}</span>
          </div>
        </div>

        {/* 상벌점 정보 */}
        {s.has_points && (
          <div className="flex gap-3 rounded-xl bg-blue-50 p-4">
            <Award size={18} className="shrink-0 text-blue-600 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium text-blue-900">상벌점 연동 일정</p>
              <p className="mt-1 text-blue-700">
                참여 시 <strong>+{s.attend_points}점</strong> · 미참여 시{" "}
                <strong>-{s.absent_points}점</strong>
              </p>
            </div>
          </div>
        )}

        {/* 마감 시간 */}
        {s.deadline && (
          <div className="flex items-center gap-2 rounded-xl bg-gray-50 px-4 py-3">
            <Clock size={14} className="text-gray-400" />
            <p className="text-xs text-gray-500">
              응답 마감: {formatDateTime(s.deadline)}
            </p>
          </div>
        )}

        {/* 설명 */}
        {s.description && (
          <div>
            <h2 className="mb-2 text-sm font-semibold text-gray-700">내용</h2>
            <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">
              {s.description}
            </p>
          </div>
        )}

        {/* 구분선 */}
        <div className="border-t border-gray-100" />

        {/* 참여 버튼 */}
        <div>
          <h2 className="mb-3 text-sm font-semibold text-gray-700">
            참여 여부
          </h2>
          <AttendanceForm
            scheduleId={s.id}
            currentStatus={a?.status}
            isPastDeadline={isPastDeadline}
          />
        </div>
      </div>
    </div>
  );
}
