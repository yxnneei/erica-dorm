"use client";

import { useActionState, useTransition } from "react";
import { useFormStatus } from "react-dom";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { verifyAction, resendOtpAction, type VerifyState } from "./actions";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
    >
      {pending ? "인증 중..." : "인증 확인"}
    </button>
  );
}

const initialState: VerifyState = {};

function VerifyForm() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email") ?? "";
  const [state, action] = useActionState(verifyAction, initialState);
  const [isPending, startTransition] = useTransition();

  function handleResend() {
    startTransition(async () => {
      await resendOtpAction(email);
    });
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm">
        <h1 className="mb-2 text-2xl font-bold text-gray-900">이메일 인증</h1>
        <p className="mb-1 text-sm text-gray-500">
          아래 이메일로 발송된 인증번호를 입력해주세요.
        </p>
        {email && (
          <p className="mb-6 text-sm font-medium text-blue-600">{email}</p>
        )}

        {state.message && (
          <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {state.message}
          </div>
        )}

        <form action={action} className="space-y-4">
          <input type="hidden" name="email" value={email} />

          <div>
            <label
              htmlFor="token"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              인증번호
            </label>
            <input
              id="token"
              name="token"
              type="text"
              inputMode="numeric"
              maxLength={8}
              placeholder="12345678"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-center text-lg tracking-widest focus:border-blue-500 focus:outline-none"
            />
          </div>

          <SubmitButton />
        </form>

        <button
          onClick={handleResend}
          disabled={isPending}
          className="mt-4 w-full text-center text-sm text-gray-500 hover:text-blue-600 disabled:opacity-50"
        >
          {isPending ? "재발송 중..." : "인증번호 재발송"}
        </button>
      </div>
    </div>
  );
}

export default function VerifyPage() {
  return (
    <Suspense>
      <VerifyForm />
    </Suspense>
  );
}
