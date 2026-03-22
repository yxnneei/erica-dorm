import { createClient } from "@/utils/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Notice } from "@/types";

const CATEGORY_LABELS = {
  urgent: "긴급",
  pinned: "고정",
  general: "일반",
};

const CATEGORY_STYLES = {
  urgent: "bg-red-100 text-red-700",
  pinned: "bg-yellow-100 text-yellow-700",
  general: "bg-gray-100 text-gray-600",
};

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`;
}

export default async function NoticeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: notice } = await supabase
    .from("notices")
    .select("*")
    .eq("id", id)
    .single();

  if (!notice) notFound();

  const n = notice as Notice;

  return (
    <div className="flex flex-col min-h-full">
      {/* 뒤로가기 */}
      <div className="px-4 py-3">
        <Link
          href="/notices"
          className="inline-flex items-center gap-1 text-sm text-gray-500"
        >
          <ChevronLeft size={16} />
          공지사항
        </Link>
      </div>

      <article className="flex-1 px-4 pb-6">
        {/* 카테고리 뱃지 */}
        <span
          className={cn(
            "inline-block rounded-full px-3 py-1 text-xs font-medium mb-3",
            CATEGORY_STYLES[n.category],
          )}
        >
          {CATEGORY_LABELS[n.category]}
        </span>

        {/* 제목 */}
        <h1 className="text-xl font-bold text-gray-900 leading-snug mb-2">
          {n.title}
        </h1>

        {/* 날짜 */}
        <p className="text-xs text-gray-400 mb-6">{formatDate(n.created_at)}</p>

        {/* 구분선 */}
        <div className="border-t border-gray-100 mb-6" />

        {/* 본문 */}
        <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
          {n.content}
        </p>
      </article>
    </div>
  );
}
