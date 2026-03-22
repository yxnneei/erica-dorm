"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { createGroupOrderAction, type CreateOrderState } from "./actions";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white disabled:opacity-50"
    >
      {pending ? "등록 중..." : "모집 글 등록"}
    </button>
  );
}

const initialState: CreateOrderState = {};

// datetime-local min value: now rounded to minute
function getMinDatetime() {
  const now = new Date();
  now.setSeconds(0, 0);
  return now.toISOString().slice(0, 16);
}

export default function DeliveryNewPage() {
  const [state, action] = useActionState(createGroupOrderAction, initialState);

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

      <form action={action} className="px-4 pb-8 space-y-5">
        {state.message && (
          <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
            {state.message}
          </div>
        )}

        {/* 음식점 */}
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-gray-700">
            음식점 이름
          </label>
          <input
            name="restaurant"
            type="text"
            required
            placeholder="예: 피자헛, 맘스터치"
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>

        {/* 주문 앱 */}
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-gray-700">
            주문 앱
          </label>
          <input
            name="order_app"
            type="text"
            required
            placeholder="예: 배달의민족, 쿠팡이츠"
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>

        {/* 배달비 */}
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-gray-700">
            배달비 (원)
          </label>
          <input
            name="delivery_fee"
            type="number"
            required
            min="0"
            step="100"
            placeholder="예: 3000"
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>

        {/* 최대 인원 */}
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-gray-700">
            최대 참여 인원
          </label>
          <input
            name="max_participants"
            type="number"
            required
            min="2"
            max="10"
            defaultValue="4"
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>

        {/* 수령 장소 */}
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-gray-700">
            수령 장소
          </label>
          <input
            name="meeting_place"
            type="text"
            required
            placeholder="예: 1생활관 1층 로비"
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>

        {/* 마감 시간 */}
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-gray-700">
            주문 마감 시간
          </label>
          <input
            name="order_deadline"
            type="datetime-local"
            required
            min={getMinDatetime()}
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>

        <SubmitButton />
      </form>
    </div>
  );
}
