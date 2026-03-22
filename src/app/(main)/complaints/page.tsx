import { createClient } from "@/utils/supabase/server";
import Link from "next/link";
import { Plus, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Complaint } from "@/types";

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
  return `${d.getMonth() + 1}.${d.getDate()}`;
}

export default async function ComplaintsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: complaints } = await supabase
    .from("complaints")
    .select("*")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false });

  return (
    <div className="px-4 py-4">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-base font-bold text-gray-900">내 민원</h1>
        <Link
          href="/complaints/new"
          className="flex items-center gap-1 rounded-xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white"
        >
          <Plus size={14} />
          민원 접수
        </Link>
      </div>

      <div className="space-y-2">
        {complaints && complaints.length > 0 ? (
          (complaints as Complaint[]).map((c) => (
            <Link
              key={c.id}
              href={`/complaints/${c.id}`}
              className="flex items-center justify-between rounded-xl bg-white px-4 py-3.5 shadow-sm"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="shrink-0 rounded-full bg-gray-100 px-2 py-0.5 text-[10px] text-gray-600">
                    {CATEGORY_LABELS[c.category]}
                  </span>
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium",
                      STATUS_COLORS[c.status],
                    )}
                  >
                    {STATUS_LABELS[c.status]}
                  </span>
                </div>
                <p className="truncate text-sm font-medium text-gray-900">
                  {c.title}
                </p>
                <p className="mt-0.5 text-xs text-gray-400">
                  {formatDate(c.created_at)}
                </p>
              </div>
              <ChevronRight size={16} className="shrink-0 text-gray-300 ml-2" />
            </Link>
          ))
        ) : (
          <div className="rounded-xl bg-white px-4 py-12 text-center shadow-sm">
            <p className="text-sm text-gray-400">접수한 민원이 없습니다.</p>
            <Link
              href="/complaints/new"
              className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-blue-600"
            >
              <Plus size={14} /> 첫 민원 접수하기
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
