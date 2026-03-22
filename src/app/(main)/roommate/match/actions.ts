"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

export type MatchState = {
  message?: string;
  success?: boolean;
};

export async function sendMatchRequestAction(
  _prevState: MatchState,
  formData: FormData,
): Promise<MatchState> {
  const receiver_id = formData.get("receiver_id") as string;
  if (!receiver_id) return { message: "잘못된 요청입니다." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { message: "로그인이 필요합니다." };

  const { error } = await supabase.from("roommate_matches").insert({
    requester_id: user.id,
    receiver_id,
    status: "pending",
  });

  if (error) {
    if (error.code === "23505")
      return { message: "이미 요청을 보낸 상대입니다." };
    return { message: error.message };
  }

  // 알림 전송
  await supabase.from("notifications").insert({
    user_id: receiver_id,
    type: "match_request",
    message: "새로운 룸메이트 매칭 요청이 도착했습니다.",
    link: "/roommate/match",
  });

  revalidatePath("/roommate/match");
  redirect("/roommate/match");
}

export async function respondToMatchAction(
  _prevState: MatchState,
  formData: FormData,
): Promise<MatchState> {
  const match_id = Number(formData.get("match_id"));
  const response = formData.get("response") as "accepted" | "rejected";

  if (!match_id || !response) return { message: "잘못된 요청입니다." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { message: "로그인이 필요합니다." };

  const { data: match, error: updateError } = await supabase
    .from("roommate_matches")
    .update({ status: response })
    .eq("id", match_id)
    .eq("receiver_id", user.id)
    .select()
    .single();

  if (updateError) return { message: updateError.message };

  if (response === "accepted" && match) {
    // 채팅방 생성
    await supabase.from("chat_rooms").insert({ match_id });

    // 요청자에게 수락 알림
    await supabase.from("notifications").insert({
      user_id: match.requester_id,
      type: "match_response",
      message: "룸메이트 매칭 요청이 수락되었습니다!",
      link: "/chat",
    });
  }

  revalidatePath("/roommate/match");
  return { success: true };
}
