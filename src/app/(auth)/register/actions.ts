"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { registerSchema } from "./schema";

export type RegisterState = {
  errors?: {
    name?: string[];
    student_id?: string[];
    email?: string[];
    password?: string[];
  };
  message?: string;
};

function fieldErrors(error: {
  issues: { path: PropertyKey[]; message: string }[];
}) {
  const errs: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "");
    if (key) (errs[key] ??= []).push(issue.message);
  }
  return errs;
}

export async function registerAction(
  _prevState: RegisterState,
  formData: FormData,
): Promise<RegisterState> {
  const raw = Object.fromEntries(formData);
  const result = registerSchema.safeParse({
    ...raw,
    email: raw.email_prefix + "@hanyang.ac.kr",
  });

  if (!result.success) {
    return { errors: fieldErrors(result.error) };
  }

  const { name, student_id, email, password } = result.data;

  const supabase = await createClient();

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { name, student_id },
    },
  });

  if (error) {
    return { message: error.message };
  }

  redirect(`/verify?email=${encodeURIComponent(email)}`);
}
