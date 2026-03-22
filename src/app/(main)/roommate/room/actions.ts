"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/utils/supabase/server";

export type RoomState = {
  message?: string;
  success?: boolean;
};

export async function addRoomRuleAction(
  _prevState: RoomState,
  formData: FormData,
): Promise<RoomState> {
  const room_id = Number(formData.get("room_id"));
  const content = (formData.get("content") as string)?.trim();

  if (!room_id || !content) return { message: "내용을 입력해주세요." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { message: "로그인이 필요합니다." };

  const { error } = await supabase.from("room_rules").insert({
    room_id,
    content,
    created_by: user.id,
  });

  if (error) return { message: error.message };

  revalidatePath("/roommate/room");
  return { success: true };
}

export async function deleteRoomRuleAction(ruleId: number): Promise<void> {
  const supabase = await createClient();
  await supabase.from("room_rules").delete().eq("id", ruleId);
  revalidatePath("/roommate/room");
}
