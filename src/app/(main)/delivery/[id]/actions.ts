"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/utils/supabase/server";

export type OrderActionState = {
  message?: string;
};

export async function joinOrderAction(
  _prevState: OrderActionState,
  formData: FormData,
): Promise<OrderActionState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { message: "로그인이 필요합니다." };

  const order_id = Number(formData.get("order_id"));
  const menu_item = (formData.get("menu_item") as string)?.trim();

  if (!menu_item) return { message: "주문 메뉴를 입력해주세요." };

  // 이미 참여 중인지 확인
  const { data: existing } = await supabase
    .from("group_order_participants")
    .select("id")
    .eq("order_id", order_id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (existing) return { message: "이미 참여 중인 배달입니다." };

  // 현재 인원 확인
  const { data: order } = await supabase
    .from("group_orders")
    .select("max_participants, status")
    .eq("id", order_id)
    .single();

  if (!order) return { message: "배달 모집을 찾을 수 없습니다." };
  if (order.status !== "open") return { message: "마감된 배달입니다." };

  const { error } = await supabase
    .from("group_order_participants")
    .insert({ order_id, user_id: user.id, menu_item });

  if (error) return { message: error.message };

  // 참여 후 인원 확인 → 자동 마감
  const { count } = await supabase
    .from("group_order_participants")
    .select("*", { count: "exact", head: true })
    .eq("order_id", order_id);

  if (count !== null && count >= order.max_participants) {
    await supabase
      .from("group_orders")
      .update({ status: "full" })
      .eq("id", order_id);
  }

  revalidatePath("/delivery");
  revalidatePath(`/delivery/${order_id}`);
  return {};
}

export async function leaveOrderAction(
  _prevState: OrderActionState,
  formData: FormData,
): Promise<OrderActionState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { message: "로그인이 필요합니다." };

  const order_id = Number(formData.get("order_id"));

  const { error } = await supabase
    .from("group_order_participants")
    .delete()
    .eq("order_id", order_id)
    .eq("user_id", user.id);

  if (error) return { message: error.message };

  // 상태가 full이었다면 다시 open으로
  const { data: order } = await supabase
    .from("group_orders")
    .select("status")
    .eq("id", order_id)
    .single();

  if (order?.status === "full") {
    await supabase
      .from("group_orders")
      .update({ status: "open" })
      .eq("id", order_id);
  }

  revalidatePath("/delivery");
  revalidatePath(`/delivery/${order_id}`);
  return {};
}

export async function closeOrderAction(order_id: number) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  await supabase
    .from("group_orders")
    .update({ status: "closed" })
    .eq("id", order_id)
    .eq("author_id", user.id);

  revalidatePath("/delivery");
  redirect("/delivery");
}
