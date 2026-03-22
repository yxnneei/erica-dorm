"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

export type ProfileState = {
  message?: string;
  errors?: Record<string, string[]>;
};

export async function upsertRoommateProfileAction(
  _prevState: ProfileState,
  formData: FormData,
): Promise<ProfileState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { message: "로그인이 필요합니다." };

  const smokingValue = formData.get("smoking");
  const sleepHabits = formData.getAll("sleep_habits") as string[];

  const data = {
    user_id: user.id,
    department: (formData.get("department") as string) || null,
    wake_time: (formData.get("wake_time") as string) || null,
    sleep_time: (formData.get("sleep_time") as string) || null,
    sleep_habits: sleepHabits.length > 0 ? sleepHabits : null,
    shower_time: (formData.get("shower_time") as string) || null,
    mbti: (formData.get("mbti") as string) || null,
    cleaning_freq: (formData.get("cleaning_freq") as string) || null,
    noise_sensitivity: (formData.get("noise_sensitivity") as string) || null,
    smoking: smokingValue === "true",
    bio: (formData.get("bio") as string) || null,
    is_visible: formData.get("is_visible") === "on",
  };

  const { error } = await supabase
    .from("roommate_profiles")
    .upsert(data, { onConflict: "user_id" });

  if (error) return { message: error.message };

  revalidatePath("/roommate");
  redirect("/roommate");
}
