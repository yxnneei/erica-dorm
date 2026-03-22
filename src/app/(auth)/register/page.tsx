"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { registerAction, type RegisterState } from "./actions";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
    >
      {pending ? "처리 중..." : "회원가입"}
    </button>
  );
}

const initialState: RegisterState = {};

export default function RegisterPage() {
  const [state, action] = useActionState(registerAction, initialState);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm">
        <h1 className="mb-2 text-2xl font-bold text-gray-900">회원가입</h1>
        <p className="mb-6 text-sm text-gray-500">
          한양대학교 ERICA 기숙사 서비스
        </p>

        {state.message && (
          <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {state.message}
          </div>
        )}

        <form action={action} className="space-y-4">
          {/* 이름 */}
          <div>
            <label
              htmlFor="name"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              이름
            </label>
            <input
              id="name"
              name="name"
              type="text"
              placeholder="홍길동"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
            {state.errors?.name && (
              <p className="mt-1 text-xs text-red-500">
                {state.errors.name[0]}
              </p>
            )}
          </div>

          {/* 학번 — 10자리 고정 */}
          <div>
            <label
              htmlFor="student_id"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              학번
            </label>
            <input
              id="student_id"
              name="student_id"
              type="text"
              inputMode="numeric"
              maxLength={10}
              placeholder="2024000000"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
            {state.errors?.student_id && (
              <p className="mt-1 text-xs text-red-500">
                {state.errors.student_id[0]}
              </p>
            )}
          </div>

          {/* 이메일 — prefix만 입력, @hanyang.ac.kr 고정 */}
          <div>
            <label
              htmlFor="email_prefix"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              학교 이메일
            </label>
            <div className="flex items-center rounded-lg border border-gray-300 focus-within:border-blue-500">
              <input
                id="email_prefix"
                name="email_prefix"
                type="text"
                placeholder="example"
                className="flex-1 rounded-l-lg px-3 py-2 text-sm focus:outline-none"
              />
              <span className="select-none rounded-r-lg bg-gray-100 px-3 py-2 text-sm text-gray-500">
                @hanyang.ac.kr
              </span>
            </div>
            {state.errors?.email && (
              <p className="mt-1 text-xs text-red-500">
                {state.errors.email[0]}
              </p>
            )}
          </div>

          {/* 비밀번호 — 눈 아이콘 토글 */}
          <div>
            <label
              htmlFor="password"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              비밀번호
            </label>
            <div className="flex items-center rounded-lg border border-gray-300 focus-within:border-blue-500">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="8자 이상 입력"
                className="flex-1 rounded-l-lg px-3 py-2 text-sm focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="px-3 py-2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {state.errors?.password && (
              <p className="mt-1 text-xs text-red-500">
                {state.errors.password[0]}
              </p>
            )}
          </div>

          <SubmitButton />
        </form>

        <p className="mt-6 text-center text-sm text-gray-500">
          이미 계정이 있으신가요?{" "}
          <Link
            href="/login"
            className="font-medium text-blue-600 hover:underline"
          >
            로그인
          </Link>
        </p>
      </div>
    </div>
  );
}
