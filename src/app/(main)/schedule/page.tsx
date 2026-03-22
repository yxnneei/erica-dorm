import { createClient } from "@/utils/supabase/server";
import Link from "next/link";
import { ChevronRight, Calendar } from "lucide-react";
import type { Schedule } from "@/types";

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  const days = ["일", "월", "화", "수", "목", "금", "토"];
  return `${d.getMonth() + 1}월 ${d.getDate()}일 (${days[d.getDay()]})`;
}

export default async function SchedulePage() {
  const supabase = await createClient();

  const { data: schedules } = await supabase
    .from("schedules")
    .select("*")
    .order("event_date", { ascending: true });

  const now = new Date().toISOString();
  const upcoming =
    (schedules as Schedule[] | null)?.filter((s) => s.event_date >= now) ?? [];
  const past =
    (schedules as Schedule[] | null)?.filter((s) => s.event_date < now) ?? [];

  return (
    <div className="px-4 py-4 space-y-5">
      {/* 다가오는 일정 */}
      <section>
        <h2 className="mb-3 text-base font-semibold text-gray-900">
          다가오는 일정
        </h2>
        {upcoming.length > 0 ? (
          <div className="space-y-2">
            {upcoming.map((schedule) => (
              <Link
                key={schedule.id}
                href={`/schedule/${schedule.id}`}
                className="flex items-center justify-between rounded-xl bg-white px-4 py-3.5 shadow-sm"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50">
                    <Calendar size={18} className="text-blue-600" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-gray-900">
                      {schedule.title}
                    </p>
                    <p className="mt-0.5 text-xs text-gray-400">
                      {formatDate(schedule.event_date)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 ml-2">
                  {schedule.has_points && (
                    <span className="shrink-0 rounded-full bg-blue-50 px-2 py-0.5 text-[10px] text-blue-600">
                      +{schedule.attend_points}점
                    </span>
                  )}
                  <ChevronRight size={16} className="shrink-0 text-gray-300" />
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="rounded-xl bg-white px-4 py-8 text-center text-sm text-gray-400 shadow-sm">
            예정된 일정이 없습니다.
          </p>
        )}
      </section>

      {/* 지난 일정 */}
      {past.length > 0 && (
        <section>
          <h2 className="mb-3 text-base font-semibold text-gray-400">
            지난 일정
          </h2>
          <div className="space-y-2">
            {past.map((schedule) => (
              <Link
                key={schedule.id}
                href={`/schedule/${schedule.id}`}
                className="flex items-center justify-between rounded-xl bg-white px-4 py-3.5 shadow-sm opacity-60"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100">
                    <Calendar size={18} className="text-gray-400" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-gray-700">
                      {schedule.title}
                    </p>
                    <p className="mt-0.5 text-xs text-gray-400">
                      {formatDate(schedule.event_date)}
                    </p>
                  </div>
                </div>
                <ChevronRight
                  size={16}
                  className="shrink-0 text-gray-300 ml-2"
                />
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
