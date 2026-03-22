"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/utils/supabase/server";

export type CreateOrderState = {
  message?: string;
};

export async function createGroupOrderAction(
  _prevState: CreateOrderState,
  formData: FormData,
): Promise<CreateOrderState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { message: "로그인이 필요합니다." };

  const restaurant = (formData.get("restaurant") as string)?.trim();
  const order_app = (formData.get("order_app") as string)?.trim();
  const delivery_fee = Number(formData.get("delivery_fee"));
  const max_participants = Number(formData.get("max_participants"));
  const meeting_place = (formData.get("meeting_place") as string)?.trim();
  const order_deadline = formData.get("order_deadline") as string;

  if (!restaurant || !order_app || !meeting_place || !order_deadline) {
    return { message: "모든 항목을 입력해주세요." };
  }
  if (isNaN(delivery_fee) || delivery_fee < 0) {
    return { message: "배달비를 올바르게 입력해주세요." };
  }
  if (isNaN(max_participants) || max_participants < 2) {
    return { message: "최대 인원은 2명 이상이어야 합니다." };
  }

  const { error } = await supabase.from("group_orders").insert({
    author_id: user.id,
    restaurant,
    order_app,
    delivery_fee,
    max_participants,
    meeting_place,
    order_deadline,
    status: "open",
  });

  if (error) return { message: error.message };

  revalidatePath("/delivery");
  redirect("/delivery");
}
