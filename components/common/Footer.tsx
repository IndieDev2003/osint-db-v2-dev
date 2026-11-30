
import Link from "next/link";
import { ArrowUpRight, Shield } from "lucide-react";

const groups = [
    {
        title: "Platform",
        links: [
            { label: "Features", href: "/#features" },
            { label: "Cases", href: "/dashboard/cases" },
            { label: "Evidence", href: "/dashboard/evidences" },
            { label: "Dashboard", href: "/dashboard" },
        ],
    },
    {
        title: "Explore",
        links: [
            { label: "OSINT Blog", href: "/blogs" },
            { label: "Research", href: "/blogs" },
        ],
    },
    {
        title: "Account",
        links: [
            { label: "Login", href: "/login" },
            { label: "Create account", href: "/register" },
        ],
    },
];

export default function Footer() {
    return (
        <footer className="bg-[#171914] text-white">
            <div className="mx-auto max-w-[1440px] px-5 py-20 md:px-10">
                <div className="grid gap-14 md:grid-cols-2 lg:grid-cols-5">
                    <div className="lg:col-span-2">
                        <Link href="/" className="flex items-center gap-3">
                            <div className="flex size-10 items-center justify-center rounded-xl bg-[#c8fa65] text-black">
                                <Shield size={22} />
                            </div>
                            <span className="text-xl font-black tracking-tight">
                                OSINT<span className="text-[#c8fa65]">ENGINE</span>
                            </span>
                        </Link>

                        <p className="mt-7 max-w-sm text-sm leading-8 text-white/50">
                            A centralized workspace for open-source intelligence
                            research. Organize investigations, manage evidence
                            and connect information to build a clearer picture.
                        </p>

                        <Link
                            href="/register"
                            className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-[#c8fa65]"
                        >
                            Start your investigation
                            <ArrowUpRight size={16} />
                        </Link>
                    </div>

                    {groups.map((group) => (
                        <div key={group.title}>
                            <h3 className="mb-6 text-xs font-bold uppercase tracking-[0.16em] text-white/40">
                                {group.title}
                            </h3>

                            <ul className="space-y-4">
                                {group.links.map((link) => (
                                    <li key={link.label}>
                                        <Link
                                            href={link.href}
                                            className="text-sm text-white/70 transition hover:text-[#c8fa65]"
                                        >
                                            {link.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                <div className="mt-20 flex flex-col justify-between gap-5 border-t border-white/10 pt-7 text-xs text-white/40 sm:flex-row">
                    <p>© {new Date().getFullYear()} OSINT Engine. All rights reserved.</p>
                    <p>Built for responsible open-source intelligence research.</p>
                </div>
            </div>
        </footer>
    );
}
