
import Link from "next/link";
import { ArrowUpRight, Menu, Shield } from "lucide-react";

const links = [
    { label: "Platform", href: "#platform" },
    { label: "Features", href: "#features" },
    { label: "How it works", href: "#workflow" },
    { label: "Resources", href: "/blogs" },
];

export default function Header() {
    return (
        <header className="sticky top-0 z-50 border-b border-black/5 bg-[#f7f7f2]/90 backdrop-blur-xl">
            <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-5 md:px-10">
                <Link href="/" className="flex items-center gap-2.5">
                    <div className="flex size-9 items-center justify-center rounded-xl bg-[#c8fa65]">
                        <Shield size={21} strokeWidth={2.2} />
                    </div>
                    <span className="text-lg font-black tracking-tight text-[#171914]">
                        OSINT<span className="text-[#779d32]">ENGINE</span>
                    </span>
                </Link>

                <nav className="hidden items-center gap-9 lg:flex">
                    {links.map((link) => (
                        <Link
                            key={link.label}
                            href={link.href}
                            className="text-[13px] font-medium text-[#686b63] transition hover:text-black"
                        >
                            {link.label}
                        </Link>
                    ))}
                </nav>

                <div className="hidden items-center gap-5 sm:flex">
                    <Link
                        href="/login"
                        className="text-sm font-semibold text-[#34372e] hover:text-black"
                    >
                        Log in
                    </Link>

                    <Link
                        href="/register"
                        className="inline-flex items-center gap-2 rounded-full bg-[#c8fa65] px-5 py-3 text-sm font-bold text-[#171914] transition hover:bg-[#b5ec4c]"
                    >
                        Get started
                        <ArrowUpRight size={16} />
                    </Link>
                </div>

                <details className="group relative sm:hidden">
                    <summary className="flex size-10 cursor-pointer list-none items-center justify-center rounded-full border border-black/10">
                        <Menu size={21} />
                    </summary>

                    <div className="absolute right-0 top-14 w-64 rounded-2xl border border-black/10 bg-[#f7f7f2] p-4 shadow-xl">
                        <nav className="flex flex-col gap-1">
                            {links.map((link) => (
                                <Link
                                    key={link.label}
                                    href={link.href}
                                    className="rounded-lg px-3 py-3 text-sm font-medium hover:bg-black/5"
                                >
                                    {link.label}
                                </Link>
                            ))}
                            <Link href="/login" className="rounded-lg px-3 py-3 text-sm">
                                Log in
                            </Link>
                            <Link
                                href="/register"
                                className="mt-2 rounded-full bg-[#c8fa65] px-4 py-3 text-center text-sm font-bold"
                            >
                                Get started
                            </Link>
                        </nav>
                    </div>
                </details>
            </div>
        </header>
    );
}
