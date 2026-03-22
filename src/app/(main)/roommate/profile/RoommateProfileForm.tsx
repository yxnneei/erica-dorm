"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { cn } from "@/lib/utils";
import { upsertRoommateProfileAction, type ProfileState } from "./actions";
import type { RoommateProfile } from "@/types";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white disabled:opacity-50"
    >
      {pending ? "저장 중..." : "저장하기"}
    </button>
  );
}

function RadioGroup({
  name,
  options,
  defaultValue,
}: {
  name: string;
  options: { value: string; label: string }[];
  defaultValue?: string | null;
}) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {options.map((opt) => (
        <label key={opt.value} className="cursor-pointer">
          <input
            type="radio"
            name={name}
            value={opt.value}
            defaultChecked={defaultValue === opt.value}
            className="sr-only"
          />
          <span
            className={cn(
              "block rounded-lg border px-3 py-2 text-center text-xs font-medium transition-colors",
              "border-gray-200 text-gray-600 hover:border-blue-400 hover:text-blue-600",
              "has-[:checked]:border-blue-600 has-[:checked]:bg-blue-50 has-[:checked]:text-blue-700",
            )}
          >
            {opt.label}
          </span>
        </label>
      ))}
    </div>
  );
}

const initialState: ProfileState = {};

interface Props {
  defaultValues?: RoommateProfile | null;
}

export function RoommateProfileForm({ defaultValues }: Props) {
  const [state, action] = useActionState(
    upsertRoommateProfileAction,
    initialState,
  );

  const sleepHabits = defaultValues?.sleep_habits ?? [];

  return (
    <form action={action} className="space-y-6 px-4 py-4 pb-8">
      {state.message && (
        <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
          {state.message}
        </div>
      )}

      {/* 학과 */}
      <div>
        <label className="mb-1.5 block text-sm font-semibold text-gray-700">
          학과
        </label>
        <input
          name="department"
          type="text"
          defaultValue={defaultValues?.department ?? ""}
          placeholder="예) 컴퓨터학부"
          className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-blue-500 focus:outline-none"
        />
      </div>

      {/* 기상 시간 */}
      <div>
        <label className="mb-1.5 block text-sm font-semibold text-gray-700">
          기상 시간
        </label>
        <RadioGroup
          name="wake_time"
          defaultValue={defaultValues?.wake_time}
          options={[
            { value: "before_7", label: "7시 이전" },
            { value: "7_to_9", label: "7~9시" },
            { value: "after_9", label: "9시 이후" },
          ]}
        />
      </div>

      {/* 취침 시간 */}
      <div>
        <label className="mb-1.5 block text-sm font-semibold text-gray-700">
          취침 시간
        </label>
        <RadioGroup
          name="sleep_time"
          defaultValue={defaultValues?.sleep_time}
          options={[
            { value: "before_22", label: "10시 이전" },
            { value: "22_to_24", label: "10시~자정" },
            { value: "after_24", label: "자정 이후" },
          ]}
        />
      </div>

      {/* 수면 습관 (다중 선택) */}
      <div>
        <label className="mb-1.5 block text-sm font-semibold text-gray-700">
          수면 습관
        </label>
        <div className="grid grid-cols-3 gap-2">
          {[
            { value: "코골이", label: "코골이" },
            { value: "이갈이", label: "이갈이" },
            { value: "잠꼬대", label: "잠꼬대" },
            { value: "뒤척임", label: "뒤척임" },
            { value: "없음", label: "없음" },
          ].map((habit) => (
            <label key={habit.value} className="cursor-pointer">
              <input
                type="checkbox"
                name="sleep_habits"
                value={habit.value}
                defaultChecked={sleepHabits.includes(habit.value)}
                className="sr-only"
              />
              <span
                className={cn(
                  "block rounded-lg border px-3 py-2 text-center text-xs font-medium transition-colors",
                  "border-gray-200 text-gray-600 hover:border-blue-400",
                  "has-[:checked]:border-blue-600 has-[:checked]:bg-blue-50 has-[:checked]:text-blue-700",
                )}
              >
                {habit.label}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* 샤워 시간 */}
      <div>
        <label className="mb-1.5 block text-sm font-semibold text-gray-700">
          샤워 시간
        </label>
        <RadioGroup
          name="shower_time"
          defaultValue={defaultValues?.shower_time}
          options={[
            { value: "morning", label: "아침" },
            { value: "evening", label: "저녁" },
            { value: "both", label: "아침+저녁" },
          ]}
        />
      </div>

      {/* 청소 빈도 */}
      <div>
        <label className="mb-1.5 block text-sm font-semibold text-gray-700">
          청소 빈도
        </label>
        <RadioGroup
          name="cleaning_freq"
          defaultValue={defaultValues?.cleaning_freq}
          options={[
            { value: "daily", label: "매일" },
            { value: "twice_weekly", label: "주 2~3회" },
            { value: "weekly", label: "주 1회" },
            { value: "sometimes", label: "가끔" },
          ]}
        />
      </div>

      {/* 소음 민감도 */}
      <div>
        <label className="mb-1.5 block text-sm font-semibold text-gray-700">
          소음 민감도
        </label>
        <RadioGroup
          name="noise_sensitivity"
          defaultValue={defaultValues?.noise_sensitivity}
          options={[
            { value: "very", label: "매우 민감" },
            { value: "normal", label: "보통" },
            { value: "not", label: "둔감" },
          ]}
        />
      </div>

      {/* MBTI */}
      <div>
        <label className="mb-1.5 block text-sm font-semibold text-gray-700">
          MBTI
        </label>
        <input
          name="mbti"
          type="text"
          defaultValue={defaultValues?.mbti ?? ""}
          placeholder="예) INFJ"
          maxLength={4}
          className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm uppercase focus:border-blue-500 focus:outline-none"
        />
      </div>

      {/* 흡연 */}
      <div>
        <label className="mb-1.5 block text-sm font-semibold text-gray-700">
          흡연 여부
        </label>
        <RadioGroup
          name="smoking"
          defaultValue={defaultValues?.smoking ? "true" : "false"}
          options={[
            { value: "false", label: "비흡연" },
            { value: "true", label: "흡연" },
          ]}
        />
      </div>

      {/* 소개글 */}
      <div>
        <label className="mb-1.5 block text-sm font-semibold text-gray-700">
          소개글
        </label>
        <textarea
          name="bio"
          defaultValue={defaultValues?.bio ?? ""}
          placeholder="자유롭게 자신을 소개해보세요"
          rows={4}
          className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-blue-500 focus:outline-none"
        />
      </div>

      {/* 공개 설정 */}
      <label className="flex items-center justify-between rounded-xl bg-gray-50 px-4 py-3 cursor-pointer">
        <span className="text-sm font-medium text-gray-700">프로필 공개</span>
        <input
          type="checkbox"
          name="is_visible"
          defaultChecked={defaultValues?.is_visible ?? true}
          className="h-5 w-5 rounded"
        />
      </label>

      <SubmitButton />
    </form>
  );
}
