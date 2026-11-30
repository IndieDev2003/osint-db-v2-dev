
import {
    BriefcaseBusiness,
    FileSearch,
    Network,
    Database,
    Clock3,
    FileText,
    ArrowUpRight,
} from "lucide-react";

const features = [
    {
        icon: BriefcaseBusiness,
        title: "Case Management",
        description:
            "Create and manage investigations with organized case records, descriptions, priorities and relevant information.",
        number: "01",
    },
    {
        icon: FileSearch,
        title: "Evidence Management",
        description:
            "Collect, store and organize digital evidence with a structured approach to investigation documentation.",
        number: "02",
    },
    {
        icon: Network,
        title: "Entity Management",
        description:
            "Organize people, organizations, domains, usernames and other entities associated with your investigations.",
        number: "03",
    },
    {
        icon: Database,
        title: "Source Management",
        description:
            "Keep track of research sources and maintain references for your collected intelligence.",
        number: "04",
    },
    {
        icon: Network,
        title: "Relationship Analysis",
        description:
            "Explore connections between entities and organize investigative relationships through graph-based analysis.",
        number: "05",
    },
    {
        icon: Clock3,
        title: "Investigation Timeline",
        description:
            "Arrange important investigative events chronologically to understand how information develops over time.",
        number: "06",
    },
];

export default function Features() {
    return (
        <section id="features" className="bg-[#0b1118] py-24">
            <div className="mx-auto max-w-7xl px-5 lg:px-8">
                <div className="max-w-2xl">
                    <p className="text-xs font-semibold tracking-[0.2em] text-emerald-400">
                        PLATFORM CAPABILITIES
                    </p>

                    <h2 className="mt-5 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                        Everything You Need to
                        <span className="text-emerald-400"> Organize Intelligence</span>
                    </h2>

                    <p className="mt-5 leading-8 text-slate-400">
                        Bring your investigation workflow together with tools
                        designed to manage information, connect findings and
                        maintain organized research records.
                    </p>
                </div>

                <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {features.map((feature) => {
                        const Icon = feature.icon;

                        return (
                            <div
                                key={feature.number}
                                className="group rounded-2xl border border-white/10 bg-white/[0.02] p-7 transition duration-300 hover:-translate-y-1 hover:border-emerald-400/30 hover:bg-emerald-400/[0.03]"
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex size-12 items-center justify-center rounded-xl border border-emerald-400/20 bg-emerald-400/10 text-emerald-400">
                                        <Icon size={23} />
                                    </div>

                                    <span className="text-xs text-slate-600">
                                        {feature.number}
                                    </span>
                                </div>

                                <h3 className="mt-7 text-lg font-semibold text-white">
                                    {feature.title}
                                </h3>

                                <p className="mt-3 text-sm leading-7 text-slate-400">
                                    {feature.description}
                                </p>

                                <div className="mt-6 flex items-center gap-2 text-xs font-medium text-emerald-400 opacity-0 transition group-hover:opacity-100">
                                    Explore capability
                                    <ArrowUpRight size={14} />
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
