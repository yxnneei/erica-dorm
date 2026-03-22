import { createClient } from "@/utils/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Complaint, ComplaintResponse } from "@/types";

const STATUS_LABELS = {
  received: "접수됨",
  reviewing: "검토 중",
  resolved: "처리 완료",
  closed: "종료",
};

const STATUS_COLORS = {
  received: "bg-blue-100 text-blue-700",
  reviewing: "bg-yellow-100 text-yellow-700",
  resolved: "bg-green-100 text-green-700",
  closed: "bg-gray-100 text-gray-600",
};

const CATEGORY_LABELS = {
  facility: "시설",
  noise: "소음",
  hygiene: "위생",
  security: "보안",
  other: "기타",
};

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
}

export default async function ComplaintDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: complaint }, { data: responses }] = await Promise.all([
    supabase.from("complaints").select("*").eq("id", id).single(),
    supabase
      .from("complaint_responses")
      .select("*")
      .eq("complaint_id", id)
      .order("created_at", { ascending: true }),
  ]);

  if (!complaint) notFound();

  const c = complaint as Complaint;
  const rs = (responses as ComplaintResponse[]) ?? [];

  return (
    <div>
      <div className="px-4 py-3">
        <Link
          href="/complaints"
          className="inline-flex items-center gap-1 text-sm text-gray-500"
        >
          <ChevronLeft size={16} />
          민원 목록
        </Link>
      </div>

      <div className="px-4 pb-6 space-y-4">
        {/* 상태 + 카테고리 */}
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-600">
            {CATEGORY_LABELS[c.category]}
          </span>
          <span
            className={cn(
              "rounded-full px-2.5 py-1 text-xs font-medium",
              STATUS_COLORS[c.status],
            )}
          >
            {STATUS_LABELS[c.status]}
          </span>
          {c.is_anonymous && (
            <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-500">
              익명
            </span>
          )}
        </div>

        {/* 제목 + 날짜 */}
        <div>
          <h1 className="text-lg font-bold text-gray-900">{c.title}</h1>
          <p className="mt-1 text-xs text-gray-400">
            {formatDate(c.created_at)}
          </p>
        </div>

        {/* 내용 */}
        <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
          {c.content}
        </p>

        {/* 이미지 */}
        {c.image_url && (
          <img
            src={c.image_url}
            alt="민원 첨부 이미지"
            className="w-full rounded-xl object-cover"
          />
        )}

        {/* 답변 */}
        {rs.length > 0 && (
          <div className="border-t border-gray-100 pt-4 space-y-3">
            <h2 className="text-sm font-semibold text-gray-700">관리자 답변</h2>
            {rs.map((r) => (
              <div key={r.id} className="rounded-xl bg-blue-50 px-4 py-3">
                <p className="text-sm text-blue-900 leading-relaxed whitespace-pre-wrap">
                  {r.content}
                </p>
                <p className="mt-1.5 text-xs text-blue-400">
                  {formatDate(r.created_at)}
                </p>
              </div>
            ))}
          </div>
        )}

        {rs.length === 0 && (
          <div className="rounded-xl bg-gray-50 px-4 py-4 text-center">
            <p className="text-xs text-gray-400">아직 답변이 없습니다.</p>
          </div>
        )}
      </div>
    </div>
  );
}
