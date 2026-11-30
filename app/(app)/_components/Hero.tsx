
import Link from "next/link";
import {
    ArrowRight,
    ArrowUpRight,
    CheckCircle2,
    Search,
    ShieldCheck,
    Terminal,
} from "lucide-react";

export default function Hero() {
    return (
        <section className="relative overflow-hidden bg-[#080d12]">
            <div className="pointer-events-none absolute -left-40 top-20 size-96 rounded-full bg-emerald-500/10 blur-[120px]" />
            <div className="pointer-events-none absolute -right-40 top-40 size-96 rounded-full bg-blue-500/10 blur-[120px]" />

            <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-5 py-24 lg:grid-cols-2 lg:px-8 lg:py-32">
                <div>
                    <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/5 px-3 py-2 text-xs font-medium text-emerald-400">
                        <span className="size-2 rounded-full bg-emerald-400" />
                        OPEN-SOURCE INTELLIGENCE WORKSPACE
                    </div>

                    <h1 className="max-w-2xl text-4xl font-bold leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-6xl">
                        Turn Open-Source Data Into
                        <span className="text-emerald-400">
                            {" "}Actionable Intelligence.
                        </span>
                    </h1>

                    <p className="mt-7 max-w-xl text-base leading-8 text-slate-400 sm:text-lg">
                        Research, investigate and connect digital intelligence
                        in one centralized workspace. Manage cases, organize
                        evidence, track entities and build a clearer picture
                        of your investigations.
                    </p>

                    <div className="mt-9 flex flex-wrap gap-4">
                        <Link
                            href="/register"
                            className="inline-flex items-center gap-3 rounded-lg bg-emerald-400 px-6 py-3.5 font-semibold text-black transition hover:bg-emerald-300"
                        >
                            Start Your Investigation
                            <ArrowRight size={18} />
                        </Link>

                        <Link
                            href="#features"
                            className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-6 py-3.5 font-medium text-white transition hover:border-emerald-400/50"
                        >
                            Explore Platform
                            <ArrowUpRight size={17} />
                        </Link>
                    </div>

                    <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-xs text-slate-400">
                        <span className="flex items-center gap-2">
                            <CheckCircle2 size={15} className="text-emerald-400" />
                            Centralized research
                        </span>
                        <span className="flex items-center gap-2">
                            <CheckCircle2 size={15} className="text-emerald-400" />
                            Evidence management
                        </span>
                        <span className="flex items-center gap-2">
                            <CheckCircle2 size={15} className="text-emerald-400" />
                            Investigation workflows
                        </span>
                    </div>
                </div>

                <div className="relative">
                    <div className="absolute -inset-5 rounded-3xl bg-emerald-400/5 blur-2xl" />

                    <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0d151d] shadow-2xl shadow-black/50">
                        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
                            <div className="flex items-center gap-2">
                                <div className="flex size-8 items-center justify-center rounded-lg bg-emerald-400/10 text-emerald-400">
                                    <Terminal size={17} />
                                </div>
                                <span className="text-sm font-semibold text-white">
                                    Investigation Workspace
                                </span>
                            </div>

                            <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-[10px] text-emerald-400">
                                WORKSPACE
                            </span>
                        </div>

                        <div className="grid grid-cols-3 gap-3 p-5">
                            {[
                                ["Cases", "12"],
                                ["Evidence", "48"],
                                ["Entities", "26"],
                            ].map(([label, value]) => (
                                <div key={label} className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                                    <p className="text-xs text-slate-500">{label}</p>
                                    <p className="mt-2 text-2xl font-bold text-white">{value}</p>
                                </div>
                            ))}
                        </div>

                        <div className="px-5 pb-5">
                            <div className="rounded-xl border border-white/10 bg-[#101b25] p-5">
                                <div className="mb-5 flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-semibold text-white">
                                            Investigation Overview
                                        </p>
                                        <p className="mt-1 text-xs text-slate-500">
                                            Sample workspace preview
                                        </p>
                                    </div>
                                    <ShieldCheck className="text-emerald-400" size={21} />
                                </div>

                                <div className="space-y-4">
                                    {[
                                        ["Primary Entity", "example.com", "Domain"],
                                        ["Associated Account", "@researcher", "Username"],
                                        ["Evidence Source", "Public Web", "Source"],
                                    ].map(([label, value, type]) => (
                                        <div key={label} className="flex items-center justify-between gap-3 border-b border-white/5 pb-4 last:border-0 last:pb-0">
                                            <div className="flex items-center gap-3">
                                                <div className="flex size-9 items-center justify-center rounded-lg bg-emerald-400/10 text-emerald-400">
                                                    <Search size={16} />
                                                </div>
                                                <div>
                                                    <p className="text-xs text-slate-500">{label}</p>
                                                    <p className="mt-1 text-sm font-medium text-white">{value}</p>
                                                </div>
                                            </div>
                                            <span className="text-[10px] text-slate-500">{type}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 border-t border-white/10 px-5 py-4 text-xs text-slate-500">
                            <span className="size-2 rounded-full bg-emerald-400" />
                            An illustrative product preview
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
