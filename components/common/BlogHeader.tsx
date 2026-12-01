import { ArrowUpRight, Menu, Shield } from "lucide-react";
import Link from "next/link";

const navigation = [
  { label: "Platform", href: "#platform" },
  { label: "Features", href: "#features" },
  { label: "Use Cases", href: "#use-cases" },
  { label: "Resources", href: "/blogs" },
];

export default function BlogHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#080d12]/90 backdrop-blur-xl">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-lg bg-emerald-400 text-black">
            <Shield size={21} />
          </div>
          <span className="text-lg font-bold tracking-tight text-white">
            OSINT<span className="text-emerald-400">ENGINE</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {navigation.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="text-sm text-slate-400 transition hover:text-emerald-400"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-5 sm:flex">
          <Link
            href="/login"
            className="text-sm font-medium text-slate-300 hover:text-white"
          >
            Log in
          </Link>

          <Link
            href="/register"
            className="flex items-center gap-2 rounded-lg bg-emerald-400 px-4 py-2.5 text-sm font-semibold text-black transition hover:bg-emerald-300"
          >
            Get Started
            <ArrowUpRight size={16} />
          </Link>
        </div>

        <button
          type="button"
          aria-label="Open navigation"
          className="text-white sm:hidden"
        >
          <Menu size={24} />
        </button>
      </div>
    </header>
  );
}
