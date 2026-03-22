import { createClient } from "@/utils/supabase/server";
import Link from "next/link";
import {
  Users,
  UserPlus,
  Search,
  Heart,
  BookOpen,
  ChevronRight,
} from "lucide-react";

export default async function RoommatePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: myProfile }, { data: myRoom }] = await Promise.all([
    supabase
      .from("roommate_profiles")
      .select("*")
      .eq("user_id", user!.id)
      .maybeSingle(),
    supabase
      .from("roommate_rooms")
      .select("*")
      .or(`user1_id.eq.${user!.id},user2_id.eq.${user!.id}`)
      .maybeSingle(),
  ]);

  // 상태 1: 프로필 없음
  if (!myProfile) {
    return (
      <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
        <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-blue-50">
          <Users size={36} className="text-blue-600" />
        </div>
        <h1 className="text-xl font-bold text-gray-900 mb-2">룸메이트 매칭</h1>
        <p className="text-sm text-gray-500 mb-8 leading-relaxed">
          프로필을 등록하고
          <br />
          나와 잘 맞는 룸메이트를 찾아보세요
        </p>
        <Link
          href="/roommate/profile"
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-8 py-3 text-sm font-semibold text-white"
        >
          <UserPlus size={16} />
          프로필 등록하기
        </Link>
      </div>
    );
  }

  // 상태 2: 프로필 있고 방 없음
  if (!myRoom) {
    return (
      <div className="px-4 py-4 space-y-3">
        <div className="rounded-2xl bg-blue-600 p-5 text-white">
          <p className="text-xs opacity-80 mb-1">내 프로필</p>
          <p className="text-lg font-bold">매칭 준비 완료 ✨</p>
          <p className="text-xs opacity-80 mt-1">
            마음에 드는 룸메이트를 찾아보세요
          </p>
        </div>

        <Link
          href="/roommate/browse"
          className="flex items-center justify-between rounded-xl bg-white px-4 py-4 shadow-sm"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-50">
              <Search size={18} className="text-purple-600" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900">
                룸메이트 탐색
              </p>
              <p className="text-xs text-gray-400">호환성 점수로 찾기</p>
            </div>
          </div>
          <ChevronRight size={16} className="text-gray-300" />
        </Link>

        <Link
          href="/roommate/match"
          className="flex items-center justify-between rounded-xl bg-white px-4 py-4 shadow-sm"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-pink-50">
              <Heart size={18} className="text-pink-500" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900">매칭 요청</p>
              <p className="text-xs text-gray-400">보낸/받은 요청 관리</p>
            </div>
          </div>
          <ChevronRight size={16} className="text-gray-300" />
        </Link>

        <Link
          href="/roommate/profile"
          className="flex items-center justify-between rounded-xl bg-white px-4 py-4 shadow-sm"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100">
              <UserPlus size={18} className="text-gray-500" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900">
                내 프로필 편집
              </p>
              <p className="text-xs text-gray-400">정보 수정하기</p>
            </div>
          </div>
          <ChevronRight size={16} className="text-gray-300" />
        </Link>
      </div>
    );
  }

  // 상태 3: 방 있음
  return (
    <div className="px-4 py-4 space-y-3">
      <div className="rounded-2xl bg-green-600 p-5 text-white">
        <p className="text-xs opacity-80 mb-1">매칭 완료</p>
        <p className="text-lg font-bold">룸메이트와 연결됐어요 🎉</p>
      </div>

      <Link
        href="/roommate/room"
        className="flex items-center justify-between rounded-xl bg-white px-4 py-4 shadow-sm"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-50">
            <BookOpen size={18} className="text-green-600" />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900">공유 방 규칙</p>
            <p className="text-xs text-gray-400">규칙 작성 및 관리</p>
          </div>
        </div>
        <ChevronRight size={16} className="text-gray-300" />
      </Link>

      <Link
        href="/chat"
        className="flex items-center justify-between rounded-xl bg-white px-4 py-4 shadow-sm"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50">
            <Heart size={18} className="text-blue-600" />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900">채팅하기</p>
            <p className="text-xs text-gray-400">룸메이트와 대화</p>
          </div>
        </div>
        <ChevronRight size={16} className="text-gray-300" />
      </Link>
    </div>
  );
}
