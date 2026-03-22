"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/utils/supabase/server";

export type ComplaintState = {
  message?: string;
};

export async function submitComplaintAction(
  _prevState: ComplaintState,
  formData: FormData,
): Promise<ComplaintState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { message: "로그인이 필요합니다." };

  const category = formData.get("category") as string;
  const title = (formData.get("title") as string)?.trim();
  const content = (formData.get("content") as string)?.trim();

  if (!category || !title || !content) {
    return { message: "모든 항목을 입력해주세요." };
  }

  // 이미지 업로드
  let image_url: string | null = null;
  const imageFile = formData.get("image") as File | null;
  if (imageFile && imageFile.size > 0) {
    const fileName = `${user.id}/${Date.now()}-${imageFile.name}`;
    const { error: uploadError } = await supabase.storage
      .from("complaint-images")
      .upload(fileName, imageFile);
    if (!uploadError) {
      const { data: urlData } = supabase.storage
        .from("complaint-images")
        .getPublicUrl(fileName);
      image_url = urlData.publicUrl;
    }
  }

  const { error } = await supabase.from("complaints").insert({
    user_id: user.id,
    category,
    title,
    content,
    is_anonymous: formData.get("is_anonymous") === "on",
    image_url,
  });

  if (error) return { message: error.message };

  revalidatePath("/complaints");
  redirect("/complaints");
}
