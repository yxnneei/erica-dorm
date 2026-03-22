"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/utils/supabase/server";

export type AttendanceState = {
  message?: string;
  success?: boolean;
};

export async function toggleAttendanceAction(
  _prevState: AttendanceState,
  formData: FormData,
): Promise<AttendanceState> {
  const schedule_id = Number(formData.get("schedule_id"));
  const status = formData.get("status") as "attend" | "absent";

  if (!schedule_id || !status) {
    return { message: "잘못된 요청입니다." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { message: "로그인이 필요합니다." };

  const { error } = await supabase.rpc("toggle_attendance", {
    p_schedule_id: schedule_id,
    p_status: status,
  });

  if (error) return { message: error.message };

  revalidatePath(`/schedule/${schedule_id}`);
  return { success: true };
}
