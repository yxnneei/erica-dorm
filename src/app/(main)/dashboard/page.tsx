import { createClient } from "@/utils/supabase/server";
import Link from "next/link";
import { ExternalLink, ChevronRight } from "lucide-react";
import type { Notice, Schedule } from "@/types";

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return `${d.getMonth() + 1}월 ${d.getDate()}일`;
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: urgent }, { data: upcoming }] = await Promise.all([
    supabase
      .from("notices")
      .select("*")
      .eq("category", "urgent")
      .order("created_at", { ascending: false })
      .limit(3),
    supabase
      .from("schedules")
      .select("*")
      .gte("event_date", new Date().toISOString())
      .order("event_date", { ascending: true })
      .limit(3),
  ]);

  const { data: profile } = await supabase
    .from("profiles")
    .select("name")
    .eq("id", user!.id)
    .single();

  return (
    <div className="p-4 space-y-5">
      {/* 인사말 */}
      <div className="pt-1">
        <p className="text-sm text-gray-500">안녕하세요 👋</p>
        <h1 className="text-xl font-bold text-gray-900">
          {profile?.name ?? ""}님
        </h1>
      </div>

      {/* 긴급 공지 배너 */}
      {urgent && urgent.length > 0 && (
        <section>
          <div className="space-y-2">
            {(urgent as Notice[]).map((notice) => (
              <Link
                key={notice.id}
                href={`/notices/${notice.id}`}
                className="flex items-center justify-between rounded-xl bg-red-50 px-4 py-3 border border-red-100"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="shrink-0 rounded-full bg-red-500 px-2 py-0.5 text-[10px] font-semibold text-white">
                    긴급
                  </span>
                  <p className="truncate text-sm font-medium text-red-800">
                    {notice.title}
                  </p>
                </div>
                <ChevronRight size={16} className="shrink-0 text-red-400" />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 다가오는 일정 */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold text-gray-900">
            다가오는 일정
          </h2>
          <Link href="/schedule" className="text-xs text-blue-600">
            전체보기
          </Link>
        </div>
        {upcoming && upcoming.length > 0 ? (
          <div className="space-y-2">
            {(upcoming as Schedule[]).map((schedule) => (
              <Link
                key={schedule.id}
                href={`/schedule/${schedule.id}`}
                className="flex items-center justify-between rounded-xl bg-white px-4 py-3 shadow-sm"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-gray-900">
                    {schedule.title}
                  </p>
                  <p className="mt-0.5 text-xs text-gray-400">
                    {formatDate(schedule.event_date)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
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
          <p className="rounded-xl bg-white px-4 py-6 text-center text-sm text-gray-400 shadow-sm">
            예정된 일정이 없습니다.
          </p>
        )}
      </section>

      {/* 바로가기 */}
      <section>
        <h2 className="mb-3 text-base font-semibold text-gray-900">바로가기</h2>
        <div className="grid grid-cols-2 gap-3">
          <a
            href="https://do-mini.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between rounded-xl bg-white px-4 py-4 shadow-sm"
          >
            <div>
              <p className="text-sm font-medium text-gray-900">물품 대여</p>
              <p className="mt-0.5 text-xs text-gray-400">do-mini.com</p>
            </div>
            <ExternalLink size={16} className="text-gray-300" />
          </a>
          <a
            href="https://www.instagram.com/hy_dorm_erica"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between rounded-xl bg-white px-4 py-4 shadow-sm"
          >
            <div>
              <p className="text-sm font-medium text-gray-900">학생회</p>
              <p className="mt-0.5 text-xs text-gray-400">인스타그램</p>
            </div>
            <ExternalLink size={16} className="text-gray-300" />
          </a>
        </div>
      </section>
    </div>
  );
}
