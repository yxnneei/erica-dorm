import { createClient } from "@/utils/supabase/server";
import Link from "next/link";
import { Plus, ChevronRight, Users, Clock } from "lucide-react";
import type { GroupOrder } from "@/types";

function formatDeadline(dateStr: string) {
  const d = new Date(dateStr);
  const now = new Date();
  const diffMin = Math.round((d.getTime() - now.getTime()) / 60000);
  if (diffMin < 0) return "마감됨";
  if (diffMin < 60) return `${diffMin}분 후 마감`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}시간 후 마감`;
  return `${d.getMonth() + 1}/${d.getDate()} 마감`;
}

export default async function DeliveryPage() {
  const supabase = await createClient();

  const { data: orders } = await supabase
    .from("group_orders")
    .select("*, group_order_participants(count)")
    .eq("status", "open")
    .order("order_deadline", { ascending: true });

  return (
    <div className="px-4 py-4">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-base font-bold text-gray-900">공동배달</h1>
        <Link
          href="/delivery/new"
          className="flex items-center gap-1 rounded-xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white"
        >
          <Plus size={14} />
          모집 글 작성
        </Link>
      </div>

      <div className="space-y-3">
        {orders && orders.length > 0 ? (
          (orders as any[]).map((order) => {
            const participantCount = Array.isArray(
              order.group_order_participants,
            )
              ? (order.group_order_participants[0]?.count ?? 0)
              : (order.group_order_participants?.count ?? 0);
            const remaining = order.max_participants - participantCount;

            return (
              <Link
                key={order.id}
                href={`/delivery/${order.id}`}
                className="block rounded-2xl bg-white p-4 shadow-sm"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="text-sm font-bold text-gray-900">
                      {order.restaurant}
                    </p>
                    <p className="text-xs text-gray-400">{order.order_app}</p>
                  </div>
                  <ChevronRight size={16} className="text-gray-300 mt-0.5" />
                </div>

                <div className="flex items-center gap-3 text-xs text-gray-500">
                  <div className="flex items-center gap-1">
                    <Users size={12} />
                    <span>
                      {participantCount}/{order.max_participants}명
                    </span>
                    {remaining > 0 && (
                      <span className="rounded-full bg-blue-50 px-1.5 py-0.5 text-[10px] text-blue-600">
                        {remaining}자리 남음
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock size={12} />
                    <span>{formatDeadline(order.order_deadline)}</span>
                  </div>
                </div>

                <div className="mt-2 flex items-center justify-between">
                  <span className="text-xs text-gray-500">
                    배달비 {order.delivery_fee.toLocaleString()}원 ·{" "}
                    {order.meeting_place}
                  </span>
                </div>
              </Link>
            );
          })
        ) : (
          <div className="rounded-xl bg-white px-4 py-12 text-center shadow-sm">
            <p className="text-sm text-gray-400">모집 중인 배달이 없습니다.</p>
            <Link
              href="/delivery/new"
              className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-blue-600"
            >
              <Plus size={14} /> 배달 모집 시작하기
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
