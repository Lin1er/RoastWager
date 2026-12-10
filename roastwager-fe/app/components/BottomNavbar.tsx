"use client";

import { Home, Compass, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function BottomNav() {
  const pathname = usePathname();

  const isActive = (path: string) => pathname === path;

  return (
    <div
      className="fixed bottom-0 left-0 right-0 lg:hidden
    bg-[var(--bg-card)] border-t border-[var(--border-soft)]
    flex justify-around pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] z-50 backdrop-blur-md"
    >
      {/* Home */}
      <Link
        href="/"
        aria-label="Home"
        className={`transition ${
          isActive("/")
            ? "text-[var(--primary-soft)]"
            : "text-[var(--text-muted)] hover:text-white"
        }`}
      >
        <span className="flex flex-col items-center gap-0.5"><Home size={22} /><span className="text-[10px] font-semibold">Home</span></span>
      </Link>

      {/* Explore */}
      <Link
        href="/explore"
        className={`transition ${
          isActive("/explore")
            ? "text-[var(--primary-soft)]"
            : "text-[var(--text-muted)] hover:text-white"
        }`}
      >
        <span className="flex flex-col items-center gap-0.5"><Compass size={22} /><span className="text-[10px] font-semibold">Explore</span></span>
      </Link>

      {/* Profile */}
      <Link
        href="/profile"
        className={`transition ${
          isActive("/profile")
            ? "text-[var(--primary-soft)]"
            : "text-[var(--text-muted)] hover:text-white"
        }`}
      >
        <span className="flex flex-col items-center gap-0.5"><User size={22} /><span className="text-[10px] font-semibold">Profile</span></span>
      </Link>
    </div>
  );
}
