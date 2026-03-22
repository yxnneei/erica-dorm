"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { Profile } from "@/types";

const PAGE_TITLES: Record<string, string> = {
  "/dashboard": "홈",
  "/notices": "공지사항",
  "/schedule": "기숙사 일정",
  "/points": "내 상벌점",
  "/roommate": "룸메이트 매칭",
  "/roommate/profile": "프로필 편집",
  "/roommate/browse": "룸메이트 탐색",
  "/roommate/match": "매칭 요청",
  "/roommate/room": "공유 방",
  "/chat": "채팅",
  "/complaints": "민원 접수",
  "/complaints/new": "민원 접수",
  "/delivery": "공동배달",
  "/delivery/new": "새 배달 모집",
  "/notifications": "알림",
};

function NavTitle() {
  const pathname = usePathname();
  const title = PAGE_TITLES[pathname] ?? "ERICA 기숙사";
  return <span className="text-sm font-medium text-gray-700">{title}</span>;
}

interface NavbarProps {
  profile: Profile;
}

export function Navbar({ profile }: NavbarProps) {
  const initials = profile.name.slice(0, 1);

  return (
    <header className="fixed top-0 z-50 h-14 w-full max-w-[430px] border-b border-gray-100 bg-white">
      <div className="flex h-full items-center justify-between px-4">
        <span className="text-base font-bold text-blue-600">ERICA 기숙사</span>
        <NavTitle />
        <div className="flex items-center gap-3">
          <Link href="/notifications" className="relative p-1">
            <Bell size={20} className="text-gray-600" />
          </Link>
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-blue-100 text-blue-700 text-xs font-semibold">
              {initials}
            </AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  );
}
