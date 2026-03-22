"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { sendMatchRequestAction, type MatchState } from "./actions";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
    >
      {pending ? "요청 중..." : "매칭 요청 보내기"}
    </button>
  );
}

const initialState: MatchState = {};

export function MatchRequestForm({ receiverId }: { receiverId: string }) {
  const [state, action] = useActionState(sendMatchRequestAction, initialState);
  return (
    <form action={action}>
      <input type="hidden" name="receiver_id" value={receiverId} />
      {state.message && (
        <p className="mb-2 text-xs text-red-600">{state.message}</p>
      )}
      <SubmitButton />
    </form>
  );
}
