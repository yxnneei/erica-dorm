"use client";

import { useActionState } from "react";
import { respondToMatchAction, type MatchState } from "./actions";

const initialState: MatchState = {};

export function RespondForm({ matchId }: { matchId: number }) {
  const [state, action] = useActionState(respondToMatchAction, initialState);
  return (
    <form action={action} className="flex gap-2">
      <input type="hidden" name="match_id" value={matchId} />
      {state.message && (
        <p className="mb-2 w-full text-xs text-red-600">{state.message}</p>
      )}
      {state.success ? (
        <p className="text-xs text-green-600">처리되었습니다.</p>
      ) : (
        <>
          <button
            type="submit"
            name="response"
            value="accepted"
            className="flex-1 rounded-xl bg-blue-600 py-2 text-xs font-semibold text-white"
          >
            수락
          </button>
          <button
            type="submit"
            name="response"
            value="rejected"
            className="flex-1 rounded-xl bg-gray-100 py-2 text-xs font-semibold text-gray-600"
          >
            거절
          </button>
        </>
      )}
    </form>
  );
}
