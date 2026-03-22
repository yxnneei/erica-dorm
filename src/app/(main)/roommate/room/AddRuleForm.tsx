"use client";

import { useActionState, useRef, useEffect } from "react";
import { useFormStatus } from "react-dom";
import { addRoomRuleAction, type RoomState } from "./actions";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="shrink-0 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
    >
      {pending ? "..." : "추가"}
    </button>
  );
}

const initialState: RoomState = {};

export function AddRuleForm({ roomId }: { roomId: number }) {
  const [state, action] = useActionState(addRoomRuleAction, initialState);
  const ref = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) ref.current?.reset();
  }, [state.success]);

  return (
    <form action={action} ref={ref} className="space-y-2">
      <input type="hidden" name="room_id" value={roomId} />
      {state.message && <p className="text-xs text-red-600">{state.message}</p>}
      <div className="flex gap-2">
        <input
          name="content"
          type="text"
          placeholder="새 규칙 입력..."
          className="flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-blue-500 focus:outline-none"
        />
        <SubmitButton />
      </div>
    </form>
  );
}
