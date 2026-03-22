"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { ChevronLeft, ImagePlus } from "lucide-react";
import { submitComplaintAction, type ComplaintState } from "./actions";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white disabled:opacity-50"
    >
      {pending ? "접수 중..." : "민원 접수"}
    </button>
  );
}

const initialState: ComplaintState = {};

const CATEGORIES = [
  { value: "facility", label: "시설" },
  { value: "noise", label: "소음" },
  { value: "hygiene", label: "위생" },
  { value: "security", label: "보안" },
  { value: "other", label: "기타" },
];

export default function ComplaintsNewPage() {
  const [state, action] = useActionState(submitComplaintAction, initialState);

  return (
    <div>
      <div className="px-4 py-3">
        <Link
          href="/complaints"
          className="inline-flex items-center gap-1 text-sm text-gray-500"
        >
          <ChevronLeft size={16} />
          민원 목록
        </Link>
      </div>

      <form action={action} className="px-4 pb-8 space-y-5">
        {state.message && (
          <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
            {state.message}
          </div>
        )}

        {/* 카테고리 */}
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-gray-700">
            카테고리
          </label>
          <select
            name="category"
            required
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm focus:border-blue-500 focus:outline-none"
          >
            <option value="">선택해주세요</option>
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        {/* 제목 */}
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-gray-700">
            제목
          </label>
          <input
            name="title"
            type="text"
            required
            placeholder="민원 제목을 입력하세요"
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>

        {/* 내용 */}
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-gray-700">
            내용
          </label>
          <textarea
            name="content"
            required
            rows={5}
            placeholder="민원 내용을 자세히 설명해주세요"
            className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>

        {/* 사진 첨부 */}
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-gray-700">
            사진 첨부 (선택)
          </label>
          <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-gray-300 px-4 py-4 text-sm text-gray-400 hover:border-blue-400 hover:text-blue-500">
            <ImagePlus size={18} />
            <span>이미지를 선택하세요</span>
            <input
              name="image"
              type="file"
              accept="image/*"
              className="sr-only"
            />
          </label>
        </div>

        {/* 익명 */}
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            name="is_anonymous"
            className="h-5 w-5 rounded"
          />
          <span className="text-sm text-gray-700">익명으로 접수</span>
        </label>

        <SubmitButton />
      </form>
    </div>
  );
}
