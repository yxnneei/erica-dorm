import { createClient } from "@/utils/supabase/server";
import Link from "next/link";
import { ChevronRight, Pin } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Notice } from "@/types";

const CATEGORY_LABELS = {
  all: "전체",
  urgent: "긴급",
  pinned: "고정",
  general: "일반",
} as const;

const CATEGORY_STYLES = {
  urgent: "bg-red-100 text-red-700",
  pinned: "bg-yellow-100 text-yellow-700",
  general: "bg-gray-100 text-gray-600",
};

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
}

export default async function NoticesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from("notices")
    .select("*")
    .order("created_at", { ascending: false });

  if (category && category !== "all") {
    query = query.eq("category", category);
  }

  const { data: notices } = await query;

  return (
    <div>
      {/* 카테고리 필터 */}
      <div className="flex gap-2 overflow-x-auto px-4 py-3 scrollbar-hide">
        {(Object.entries(CATEGORY_LABELS) as [string, string][]).map(
          ([key, label]) => (
            <Link
              key={key}
              href={key === "all" ? "/notices" : `?category=${key}`}
              className={cn(
                "shrink-0 rounded-full px-4 py-1.5 text-xs font-medium",
                (!category && key === "all") || category === key
                  ? "bg-blue-600 text-white"
                  : "bg-white text-gray-600 border border-gray-200",
              )}
            >
              {label}
            </Link>
          ),
        )}
      </div>

      {/* 공지 목록 */}
      <div className="px-4 space-y-2 pb-4">
        {notices && notices.length > 0 ? (
          (notices as Notice[]).map((notice) => (
            <Link
              key={notice.id}
              href={`/notices/${notice.id}`}
              className="flex items-center justify-between rounded-xl bg-white px-4 py-3.5 shadow-sm"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-1">
                  {notice.category === "pinned" && (
                    <Pin size={12} className="text-yellow-500 shrink-0" />
                  )}
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium",
                      CATEGORY_STYLES[notice.category],
                    )}
                  >
                    {CATEGORY_LABELS[notice.category]}
                  </span>
                </div>
                <p className="truncate text-sm font-medium text-gray-900">
                  {notice.title}
                </p>
                <p className="mt-0.5 text-xs text-gray-400">
                  {formatDate(notice.created_at)}
                </p>
              </div>
              <ChevronRight size={16} className="shrink-0 text-gray-300 ml-2" />
            </Link>
          ))
        ) : (
          <p className="py-16 text-center text-sm text-gray-400">
            공지사항이 없습니다.
          </p>
        )}
      </div>
    </div>
  );
}
