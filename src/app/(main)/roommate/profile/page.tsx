import { createClient } from "@/utils/supabase/server";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { RoommateProfileForm } from "./RoommateProfileForm";
import type { RoommateProfile } from "@/types";

export default async function RoommateProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("roommate_profiles")
    .select("*")
    .eq("user_id", user!.id)
    .maybeSingle();

  return (
    <div>
      <div className="px-4 py-3">
        <Link
          href="/roommate"
          className="inline-flex items-center gap-1 text-sm text-gray-500"
        >
          <ChevronLeft size={16} />
          룸메이트
        </Link>
      </div>
      <RoommateProfileForm defaultValues={profile as RoommateProfile | null} />
    </div>
  );
}
