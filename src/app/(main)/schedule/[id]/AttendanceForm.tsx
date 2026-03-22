"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { cn } from "@/lib/utils";
import { toggleAttendanceAction, type AttendanceState } from "./actions";

function SubmitButton({
  status,
  currentStatus,
}: {
  status: "attend" | "absent";
  currentStatus?: string;
}) {
  const { pending } = useFormStatus();
  const isActive = currentStatus === status;

  return (
    <button
      type="submit"
      name="status"
      value={status}
      disabled={pending}
      className={cn(
        "flex-1 rounded-xl py-3 text-sm font-semibold transition-colors disabled:opacity-50",
        isActive
          ? status === "attend"
            ? "bg-blue-600 text-white"
            : "bg-red-500 text-white"
          : "bg-gray-100 text-gray-600 hover:bg-gray-200",
      )}
    >
      {pending ? "처리 중..." : status === "attend" ? "✅ 참여" : "❌ 미참여"}
    </button>
  );
}

interface AttendanceFormProps {
  scheduleId: number;
  currentStatus?: "attend" | "absent";
  isPastDeadline: boolean;
}

const initialState: AttendanceState = {};

export function AttendanceForm({
  scheduleId,
  currentStatus,
  isPastDeadline,
}: AttendanceFormProps) {
  const [state, action] = useActionState(toggleAttendanceAction, initialState);

  if (isPastDeadline) {
    return (
      <div className="rounded-xl bg-gray-50 px-4 py-3 text-center">
        <p className="text-sm text-gray-400">마감 시간이 지났습니다.</p>
        {currentStatus && (
          <p className="mt-1 text-xs text-gray-500">
            내 응답: {currentStatus === "attend" ? "✅ 참여" : "❌ 미참여"}
          </p>
        )}
      </div>
    );
  }

  return (
    <div>
      {state.message && (
        <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
          {state.message}
        </p>
      )}
      {state.success && (
        <p className="mb-3 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-600">
          저장되었습니다.
        </p>
      )}
      <form action={action} className="flex gap-3">
        <input type="hidden" name="schedule_id" value={scheduleId} />
        <SubmitButton status="attend" currentStatus={currentStatus} />
        <SubmitButton status="absent" currentStatus={currentStatus} />
      </form>
    </div>
  );
}
