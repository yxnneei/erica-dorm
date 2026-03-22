"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

export type VerifyState = {
  message?: string;
};

export async function verifyAction(
  _prevState: VerifyState,
  formData: FormData,
): Promise<VerifyState> {
  const email = formData.get("email") as string;
  const token = formData.get("token") as string;

  if (!email || !token || token.length < 6) {
    return { message: "인증번호를 입력해주세요." };
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.verifyOtp({
    email,
    token,
    type: "signup",
  });

  if (error) {
    return { message: "인증에 실패했습니다. 코드를 다시 확인해주세요." };
  }

  // OTP 인증 성공 후 user 정보로 profiles 테이블 insert
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const { name, student_id } = user.user_metadata as {
      name: string;
      student_id: string;
    };

    await supabase.from("profiles").insert({
      id: user.id,
      email: user.email!,
      name,
      student_id,
    });
  }

  redirect("/dashboard");
}

export async function resendOtpAction(
  email: string,
): Promise<{ message?: string }> {
  "use server";

  const supabase = await createClient();
  const { error } = await supabase.auth.resend({ type: "signup", email });

  if (error) {
    return { message: "재발송에 실패했습니다. 잠시 후 다시 시도해주세요." };
  }

  return {};
}
