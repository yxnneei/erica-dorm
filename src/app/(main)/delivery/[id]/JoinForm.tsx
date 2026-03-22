"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import {
  joinOrderAction,
  leaveOrderAction,
  type OrderActionState,
} from "./actions";

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white disabled:opacity-50"
    >
      {pending ? "처리 중..." : label}
    </button>
  );
}

function LeaveButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded-xl border border-red-200 py-3 text-sm font-medium text-red-500 disabled:opacity-50"
    >
      {pending ? "처리 중..." : "참여 취소하기"}
    </button>
  );
}

const initialState: OrderActionState = {};

export default function JoinForm({
  orderId,
  action,
}: {
  orderId: number;
  action: "join" | "leave";
}) {
  const serverAction = action === "join" ? joinOrderAction : leaveOrderAction;
  const [state, formAction] = useActionState(serverAction, initialState);

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="order_id" value={orderId} />
      {state.message && (
        <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
          {state.message}
        </div>
      )}
      {action === "join" && (
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-gray-700">
            주문 메뉴
          </label>
          <input
            name="menu_item"
            type="text"
            required
            placeholder="예: 불고기버거 세트"
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>
      )}
      {action === "join" ? <SubmitButton label="참여하기" /> : <LeaveButton />}
    </form>
  );
}
