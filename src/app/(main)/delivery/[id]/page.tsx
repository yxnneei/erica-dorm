import { createClient } from "@/utils/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, Users, Clock, MapPin, Smartphone } from "lucide-react";
import type { GroupOrder, GroupOrderParticipant } from "@/types";
import JoinForm from "./JoinForm";
import CloseOrderForm from "./CloseOrderForm";

function formatDeadline(dateStr: string) {
  const d = new Date(dateStr);
  const now = new Date();
  const diffMin = Math.round((d.getTime() - now.getTime()) / 60000);
  if (diffMin < 0) return "마감됨";
  if (diffMin < 60) return `${diffMin}분 후 마감`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}시간 후 마감`;
  return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")} 마감`;
}

const STATUS_LABELS = {
  open: "모집 중",
  full: "모집 완료",
  closed: "종료",
};

const STATUS_COLORS = {
  open: "bg-green-100 text-green-700",
  full: "bg-blue-100 text-blue-700",
  closed: "bg-gray-100 text-gray-500",
};

export default async function DeliveryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: order }, { data: participants }] = await Promise.all([
    supabase.from("group_orders").select("*").eq("id", id).single(),
    supabase
      .from("group_order_participants")
      .select("*")
      .eq("order_id", id)
      .order("created_at", { ascending: true }),
  ]);

  if (!order) notFound();

  const o = order as GroupOrder;
  const ps = (participants as GroupOrderParticipant[]) ?? [];
  const isAuthor = user?.id === o.author_id;
  const isParticipant = ps.some((p) => p.user_id === user?.id);
  const isPastDeadline = new Date() > new Date(o.order_deadline);
  const canJoin =
    !isParticipant && !isAuthor && o.status === "open" && !isPastDeadline;

  return (
    <div>
      <div className="px-4 py-3">
        <Link
          href="/delivery"
          className="inline-flex items-center gap-1 text-sm text-gray-500"
        >
          <ChevronLeft size={16} />
          공동배달 목록
        </Link>
      </div>

      <div className="px-4 pb-8 space-y-4">
        {/* 상태 */}
        <div className="flex items-center gap-2">
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_COLORS[o.status]}`}
          >
            {STATUS_LABELS[o.status]}
          </span>
          {isPastDeadline && o.status === "open" && (
            <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-500">
              마감됨
            </span>
          )}
        </div>

        {/* 제목 */}
        <div>
          <h1 className="text-xl font-bold text-gray-900">{o.restaurant}</h1>
        </div>

        {/* 정보 카드 */}
        <div className="rounded-2xl bg-white p-4 shadow-sm space-y-3">
          <div className="flex items-center gap-3 text-sm text-gray-600">
            <Smartphone size={16} className="text-gray-400 shrink-0" />
            <span>{o.order_app}</span>
          </div>
          <div className="flex items-center gap-3 text-sm text-gray-600">
            <MapPin size={16} className="text-gray-400 shrink-0" />
            <span>{o.meeting_place}</span>
          </div>
          <div className="flex items-center gap-3 text-sm text-gray-600">
            <Users size={16} className="text-gray-400 shrink-0" />
            <span>
              {ps.length}/{o.max_participants}명 참여
            </span>
            {o.status === "open" && !isPastDeadline && (
              <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs text-blue-600">
                {o.max_participants - ps.length}자리 남음
              </span>
            )}
          </div>
          <div className="flex items-center gap-3 text-sm text-gray-600">
            <Clock size={16} className="text-gray-400 shrink-0" />
            <span>{formatDeadline(o.order_deadline)}</span>
          </div>
          <div className="border-t border-gray-100 pt-3">
            <p className="text-sm text-gray-700">
              배달비{" "}
              <span className="font-semibold">
                {o.delivery_fee.toLocaleString()}원
              </span>
              <span className="text-gray-400 ml-1">
                (1인당 약{" "}
                {Math.ceil(
                  o.delivery_fee / o.max_participants,
                ).toLocaleString()}
                원)
              </span>
            </p>
          </div>
        </div>

        {/* 참여자 목록 */}
        {ps.length > 0 && (
          <div className="rounded-2xl bg-white p-4 shadow-sm">
            <h2 className="mb-3 text-sm font-semibold text-gray-700">
              참여자 메뉴
            </h2>
            <div className="space-y-2">
              {ps.map((p, i) => (
                <div key={p.id} className="flex items-center gap-3">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-xs font-medium text-blue-700">
                    {i + 1}
                  </span>
                  <span className="text-sm text-gray-700">{p.menu_item}</span>
                  {p.user_id === o.author_id && (
                    <span className="rounded-full bg-gray-100 px-1.5 py-0.5 text-[10px] text-gray-500">
                      방장
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 참여 / 나가기 / 마감 */}
        {canJoin && <JoinForm orderId={o.id} action="join" />}

        {isParticipant && !isAuthor && o.status !== "closed" && (
          <JoinForm orderId={o.id} action="leave" />
        )}

        {isAuthor && o.status !== "closed" && <CloseOrderForm orderId={o.id} />}
      </div>
    </div>
  );
}
