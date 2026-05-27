"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiCompass, FiMapPin, FiPlusCircle, FiUser } from "react-icons/fi";

const links = [
  { href: "/", label: "Explore", icon: FiCompass },
  { href: "/add-place", label: "Add", icon: FiPlusCircle },
  { href: "/profile", label: "Profile", icon: FiUser }
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <nav className="sticky top-0 z-40 border-b border-white/10 bg-charcoal/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2 text-lg font-black tracking-tight text-cream">
          <div className="relative h-14 w-14 overflow-hidden rounded-2xl bg-black p-1 shadow-glow flex items-center justify-center">
            <img src="/logo.png" alt="AddaNear Logo" className="h-full w-full object-contain" />
          </div>
          AddaNear
        </Link>
        <div className="flex items-center gap-1 rounded-full border border-white/10 bg-white/5 p-1">
          {links.map((link) => {
            const Icon = link.icon;
            const active = pathname === link.href;
            return (
              <Link
                href={link.href}
                key={link.href}
                className={`flex items-center gap-2 rounded-full px-3 py-2 text-sm transition ${active ? "bg-cream text-charcoal" : "text-white/70 hover:bg-white/10 hover:text-white"
                  }`}
              >
                <Icon />
                <span className="hidden sm:inline">{link.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
