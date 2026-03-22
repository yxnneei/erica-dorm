"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Bell,
  Calendar,
  MessageCircle,
  Menu,
  Star,
  Users,
  FileText,
  ShoppingBag,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { LogoutButton } from "@/components/shared/LogoutButton";

const tabs = [
  { href: "/dashboard", label: "홈", icon: Home },
  { href: "/notices", label: "공지", icon: Bell },
  { href: "/schedule", label: "일정", icon: Calendar },
  { href: "/chat", label: "채팅", icon: MessageCircle },
];

const moreLinks = [
  { href: "/points", label: "내 상벌점", icon: Star },
  { href: "/roommate", label: "룸메이트", icon: Users },
  { href: "/complaints", label: "민원 접수", icon: FileText },
  { href: "/delivery", label: "공동배달", icon: ShoppingBag },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 z-50 h-16 w-full max-w-[430px] border-t border-gray-100 bg-white">
      <div className="grid h-full grid-cols-5">
        {tabs.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5",
                isActive ? "text-blue-600" : "text-gray-400",
              )}
            >
              <Icon size={22} />
              <span className="text-[10px]">{label}</span>
            </Link>
          );
        })}

        {/* 더보기 Sheet */}
        <Sheet>
          <SheetTrigger className="flex flex-col items-center justify-center gap-0.5 text-gray-400">
            <Menu size={22} />
            <span className="text-[10px]">더보기</span>
          </SheetTrigger>
          <SheetContent side="bottom" className="rounded-t-2xl pb-8">
            <div className="mt-4 grid grid-cols-4 gap-4 px-2">
              {moreLinks.map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className="flex flex-col items-center gap-2 rounded-xl py-3"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-50">
                    <Icon size={22} className="text-blue-600" />
                  </div>
                  <span className="text-xs text-gray-700">{label}</span>
                </Link>
              ))}
            </div>
            <div className="mt-6 px-2">
              <LogoutButton className="flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 py-3 text-sm text-gray-500 hover:bg-gray-50">
                <LogOut size={16} />
                로그아웃
              </LogoutButton>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </nav>
  );
}
