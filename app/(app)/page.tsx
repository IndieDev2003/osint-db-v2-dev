import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  BrainCircuit,
  Check,
  Clock3,
  Database,
  FileSearch,
  Fingerprint,
  FolderKanban,
  Globe2,
  Layers3,
  Minus,
  Network,
  Plus,
  Search,
  ShieldCheck,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { buildOrganizationJsonLd, buildWebSiteJsonLd } from "@/lib/seo-schema";

export const metadata: Metadata = {
  title: "OSINT Engine | Open Source Intelligence Platform",
  description:
    "Manage OSINT investigations, organize digital evidence, connect entities and build structured intelligence with OSINT Engine.",
  alternates: {
    canonical: "https://osintengine.space/",
  },
  openGraph: {
    title: "OSINT Engine | Intelligence Starts With Information",
    description:
      "One workspace for OSINT research, investigation management and intelligence analysis.",
    url: "https://osintengine.space/",
    siteName: "OSINT Engine",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "OSINT Engine",
    description:
      "Organize investigations. Connect intelligence. Discover context.",
  },
};

const features = [
  {
    number: "01",
    icon: FolderKanban,
    title: "Case management",
    description:
      "Keep every investigation organized. Create cases, track progress, set priorities and maintain all related information in one place.",
    tag: "INVESTIGATION WORKSPACE",
  },
  {
    number: "02",
    icon: FileSearch,
    title: "Evidence collection",
    description:
      "Bring documents, screenshots, files and other digital evidence together with organized records and source references.",
    tag: "DIGITAL EVIDENCE",
  },
  {
    number: "03",
    icon: Fingerprint,
    title: "Entity intelligence",
    description:
      "Organize people, usernames, domains, email addresses, organizations and other entities associated with your investigations.",
    tag: "ENTITY MANAGEMENT",
  },
  {
    number: "04",
    icon: Network,
    title: "Relationship mapping",
    description:
      "Connect entities and investigative findings to explore relationships and understand how different pieces of information fit together.",
    tag: "LINK ANALYSIS",
  },
  {
    number: "05",
    icon: Database,
    title: "Research sources",
    description:
      "Maintain source references and keep track of where your collected intelligence originated.",
    tag: "SOURCE TRACKING",
  },
  {
    number: "06",
    icon: Clock3,
    title: "Investigation timeline",
    description:
      "Organize important events chronologically and follow the development of an investigation.",
    tag: "TIMELINE ANALYSIS",
  },
];

const faqs = [
  {
    question: "What is OSINT Engine?",
    answer:
      "OSINT Engine is a centralized workspace for open-source intelligence research and investigation management. It helps organize cases, evidence, entities, sources and investigative findings.",
  },
  {
    question: "Who is OSINT Engine designed for?",
    answer:
      "The platform is designed for OSINT researchers, cybersecurity analysts, independent investigators, investigation teams and students.",
  },
  {
    question: "Can I manage multiple investigations?",
    answer:
      "Yes. You can create individual investigation cases and organize their associated evidence, entities and research information.",
  },
  {
    question: "Does OSINT Engine automatically collect intelligence?",
    answer:
      "The investigation workspace helps organize intelligence. Automated reconnaissance depends on the tools and integrations available in the platform.",
  },
  {
    question: "Can AI help with investigations?",
    answer:
      "AI-assisted features can help summarize and analyze collected evidence when the relevant AI integrations are enabled.",
  },
  {
    question: "Can I publish research articles?",
    answer:
      "OSINT Engine includes a research blog where registered and verified users can publish OSINT and cybersecurity educational articles.",
  },
];

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-6 flex items-center gap-3">
      <span className="size-2 rounded-full bg-[#91c83e]" />
      <span className="text-[11px] font-bold tracking-[0.19em] text-[#777b70]">
        {children}
      </span>
    </div>
  );
}

function Hero() {
  return (
    <section className="overflow-hidden bg-[#f7f7f2]">
      <div className="mx-auto max-w-260 px-5 pb-20 pt-24 md:px-10 lg:pb-28 lg:pt-32">
        <div className="grid items-center gap-16 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-black/10 px-4 py-2">
              <span className="size-2 rounded-full bg-[#91c83e]" />
              <span className="text-[10px] font-bold tracking-[0.15em] text-[#62665c]">
                OPEN SOURCE INTELLIGENCE WORKSPACE
              </span>
            </div>

            <h1 className="max-w-190 text-[52px] font-semibold leading-[1.04] tracking-[-0.065em] text-[#191b16] sm:text-6xl lg:text-[78px]">
              Know more.
              <br />
              Connect the dots.
              <span className="relative inline-block">
                <span className="relative z-10"> Find the truth.</span>
                <span className="absolute bottom-1 left-0 z-0 h-4 w-full bg-[#c8fa65] sm:h-5" />
              </span>
            </h1>

            <p className="mt-8 max-w-135 text-base leading-8 text-[#74776e] md:text-lg">
              Turn scattered information into structured intelligence. Manage
              investigations, organize digital evidence and discover meaningful
              connections in one workspace.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link
                href="/register"
                className="group inline-flex items-center gap-4 rounded-full bg-[#c8fa65] px-7 py-4 text-sm font-bold text-[#171914] transition hover:bg-[#b5eb4f]"
              >
                Start investigating
                <ArrowUpRight size={18} />
              </Link>

              <Link
                href="#platform"
                className="inline-flex items-center gap-2 rounded-full border border-black/10 px-7 py-4 text-sm font-semibold text-[#292c25] transition hover:bg-black/5"
              >
                Explore platform
                <ArrowDownRight size={17} />
              </Link>
            </div>

            <div className="mt-14 flex flex-wrap gap-x-8 gap-y-4 border-t border-black/10 pt-7">
              {[
                "Structured investigations",
                "Organized evidence",
                "Connected intelligence",
              ].map((item) => (
                <div key={item} className="flex items-center gap-2">
                  <Check size={14} className="text-[#779d32]" />
                  <span className="text-xs font-medium text-[#74776e]">
                    {item}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-10 rounded-full bg-[#c8fa65]/20 blur-[90px]" />

            <div className="relative rotate-1 rounded-[28px] border border-black/10 bg-white p-3 shadow-[0_30px_100px_rgba(0,0,0,0.10)] sm:p-5">
              <div className="flex items-center justify-between border-b border-black/5 px-3 pb-5 pt-2">
                <div className="flex items-center gap-2">
                  <div className="flex size-8 items-center justify-center rounded-lg bg-[#c8fa65]">
                    <ShieldCheck size={17} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#22251e]">
                      OSINT Engine
                    </p>
                    <p className="text-[10px] text-[#96998f]">
                      Investigation workspace
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-[#f0f6e6] px-3 py-1 text-[9px] font-bold text-[#719331]">
                  OVERVIEW
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 py-5 sm:gap-3">
                {[
                  ["Cases", "12"],
                  ["Evidence", "48"],
                  ["Entities", "26"],
                ].map(([name, value]) => (
                  <div
                    key={name}
                    className="rounded-xl bg-[#f6f7f3] p-3 sm:p-4"
                  >
                    <p className="text-[10px] text-[#85887f]">{name}</p>
                    <p className="mt-2 text-2xl font-bold tracking-tight text-[#20221c]">
                      {value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl bg-[#171914] p-5 text-white sm:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold">
                      Investigation network
                    </p>
                    <p className="mt-1 text-[10px] text-white/40">
                      Illustrative relationship visualization
                    </p>
                  </div>
                  <Network size={20} className="text-[#c8fa65]" />
                </div>

                <div className="relative my-7 flex h-[230px] items-center justify-center overflow-hidden rounded-xl bg-[#20241d]">
                  <svg
                    viewBox="0 0 440 230"
                    className="absolute inset-0 size-full"
                    fill="none"
                    aria-label="Illustrative entity relationship diagram"
                    role="img"
                  >
                    <path
                      d="M220 112 L95 48 M220 112 L355 48 M220 112 L95 180 M220 112 L355 180 M95 48 L355 48 M95 180 L355 180"
                      stroke="#879d69"
                      strokeWidth="1.4"
                      strokeDasharray="5 5"
                      opacity=".7"
                    />
                    <path
                      d="M95 48 L220 112 L355 180"
                      stroke="#c8fa65"
                      strokeWidth="1.5"
                      opacity=".8"
                    />
                    <circle cx="220" cy="112" r="37" fill="#c8fa65" />
                    <circle
                      cx="95"
                      cy="48"
                      r="22"
                      fill="#303a2b"
                      stroke="#a5c56d"
                    />
                    <circle
                      cx="355"
                      cy="48"
                      r="22"
                      fill="#303a2b"
                      stroke="#a5c56d"
                    />
                    <circle
                      cx="95"
                      cy="180"
                      r="22"
                      fill="#303a2b"
                      stroke="#a5c56d"
                    />
                    <circle
                      cx="355"
                      cy="180"
                      r="22"
                      fill="#303a2b"
                      stroke="#a5c56d"
                    />
                    <circle cx="220" cy="112" r="8" fill="#171914" />
                    <circle cx="95" cy="48" r="5" fill="#c8fa65" />
                    <circle cx="355" cy="48" r="5" fill="#c8fa65" />
                    <circle cx="95" cy="180" r="5" fill="#c8fa65" />
                    <circle cx="355" cy="180" r="5" fill="#c8fa65" />
                  </svg>
                  <div className="absolute left-4 top-4 text-[9px] text-white/40">
                    ENTITY CONNECTIONS
                  </div>
                  <div className="absolute bottom-3 right-4 text-[9px] text-white/30">
                    SAMPLE DATA
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-white/10 p-3">
                    <p className="text-[9px] text-white/40">Research status</p>
                    <p className="mt-2 flex items-center gap-2 text-xs font-semibold">
                      <span className="size-2 rounded-full bg-[#c8fa65]" />
                      In progress
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 p-3">
                    <p className="text-[9px] text-white/40">Workspace</p>
                    <p className="mt-2 text-xs font-semibold">Case overview</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between px-2 pt-4">
                <span className="text-[9px] font-medium text-[#999c93]">
                  YOUR INTELLIGENCE WORKSPACE
                </span>
                <Activity size={15} className="text-[#91b64c]" />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-24 border-t border-black/10 pt-7">
          <p className="text-center text-[10px] font-bold tracking-[0.2em] text-[#92958b]">
            A CENTRALIZED WORKSPACE FOR EVERY PART OF YOUR INVESTIGATION
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-x-12 gap-y-7">
            {[
              ["01", "CASES"],
              ["02", "EVIDENCE"],
              ["03", "ENTITIES"],
              ["04", "SOURCES"],
              ["05", "RELATIONSHIPS"],
              ["06", "TIMELINES"],
            ].map(([number, name]) => (
              <div key={name} className="flex items-center gap-2">
                <span className="text-[10px] text-[#a0a398]">{number}</span>
                <span className="text-[11px] font-bold tracking-wider text-[#45483e]">
                  {name}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Platform() {
  return (
    <section
      id="platform"
      className="landing-section-below-fold bg-[#171914] py-24 text-white md:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-end">
          <div>
            <SectionLabel>ONE INVESTIGATION. ONE WORKSPACE.</SectionLabel>
            <h2 className="max-w-3xl text-4xl font-semibold leading-[1.1] tracking-[-0.055em] md:text-6xl">
              Your research deserves more than scattered files.
            </h2>
          </div>

          <p className="max-w-lg text-sm leading-8 text-white/50 lg:justify-self-end">
            Bring your investigative workflow together. From the first research
            lead to the final findings, keep every important piece of
            information connected and organized.
          </p>
        </div>

        <div className="mt-16 grid gap-4 md:grid-cols-3">
          {[
            {
              icon: FolderKanban,
              title: "Organize",
              description:
                "Keep cases, evidence and research records structured.",
            },
            {
              icon: Network,
              title: "Connect",
              description:
                "Link entities and explore relationships between findings.",
            },
            {
              icon: BrainCircuit,
              title: "Understand",
              description:
                "Use AI-assisted evidence summarization when enabled.",
            },
          ].map((item, i) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className={`rounded-[24px] p-8 md:p-10 ${
                  i === 1
                    ? "bg-[#c8fa65] text-[#171914]"
                    : "border border-white/10 bg-white/[0.035]"
                }`}
              >
                <div
                  className={`flex size-12 items-center justify-center rounded-xl ${
                    i === 1 ? "bg-black/10" : "bg-[#c8fa65]/10 text-[#c8fa65]"
                  }`}
                >
                  <Icon size={23} />
                </div>
                <h3 className="mt-12 text-2xl font-semibold">{item.title}</h3>
                <p
                  className={`mt-4 text-sm leading-7 ${
                    i === 1 ? "text-black/60" : "text-white/45"
                  }`}
                >
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Features() {
  return (
    <section
      id="features"
      className="landing-section-below-fold bg-[#f7f7f2] py-24 md:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <SectionLabel>THE PLATFORM</SectionLabel>

        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <h2 className="max-w-3xl text-4xl font-semibold leading-[1.1] tracking-[-0.06em] text-[#191b16] md:text-6xl">
            Everything connected.
            <br />
            Nothing overlooked.
          </h2>

          <p className="max-w-md text-sm leading-8 text-[#777a70]">
            The essential building blocks of an organized OSINT investigation,
            designed to work together.
          </p>
        </div>

        <div className="mt-16 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <article
                key={feature.number}
                className="group flex min-h-[310px] flex-col rounded-[24px] border border-black/[0.07] bg-white p-7 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/[0.04] md:p-9"
              >
                <div className="flex items-center justify-between">
                  <div className="flex size-12 items-center justify-center rounded-2xl bg-[#eef5e5] text-[#6f9139]">
                    <Icon size={23} />
                  </div>
                  <span className="text-xs text-[#a5a79e]">
                    {feature.number}
                  </span>
                </div>

                <p className="mt-9 text-[9px] font-bold tracking-[0.16em] text-[#829f4f]">
                  {feature.tag}
                </p>

                <h3 className="mt-3 text-2xl font-semibold tracking-tight text-[#22251d]">
                  {feature.title}
                </h3>

                <p className="mt-4 text-sm leading-7 text-[#85877e]">
                  {feature.description}
                </p>

                <div className="mt-auto flex justify-end pt-5">
                  <ArrowUpRight
                    size={19}
                    className="text-[#9bb66d] transition group-hover:-translate-y-1 group-hover:translate-x-1"
                  />
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Intelligence() {
  return (
    <section className="landing-section-below-fold overflow-hidden bg-[#e9eddf] py-24 md:py-32">
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <div className="grid items-center gap-16 lg:grid-cols-2">
          <div>
            <SectionLabel>CONNECTED INTELLIGENCE</SectionLabel>

            <h2 className="text-4xl font-semibold leading-[1.1] tracking-[-0.06em] text-[#191b16] md:text-6xl">
              See the bigger picture. Not just individual data points.
            </h2>

            <p className="mt-7 max-w-lg text-sm leading-8 text-[#777b70]">
              Investigations often involve different people, accounts, websites,
              documents and events. Bring these pieces together to build a more
              complete picture.
            </p>

            <div className="mt-9 space-y-5">
              {[
                "Connect entities with relevant cases",
                "Maintain evidence and source references",
                "Organize important investigative events",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <div className="flex size-7 items-center justify-center rounded-full bg-[#c8fa65]">
                    <Check size={14} />
                  </div>
                  <span className="text-sm font-medium text-[#45483e]">
                    {item}
                  </span>
                </div>
              ))}
            </div>

            <Link
              href="/register"
              className="mt-10 inline-flex items-center gap-3 rounded-full bg-[#171914] px-6 py-4 text-sm font-bold text-white transition hover:bg-black"
            >
              Explore the workspace
              <ArrowUpRight size={17} />
            </Link>
          </div>

          <div className="rounded-[28px] border border-black/10 bg-[#f9faf6] p-5 shadow-xl sm:p-8">
            <div className="flex items-center justify-between border-b border-black/10 pb-5">
              <div>
                <p className="text-sm font-bold text-[#25271f]">
                  Relationship explorer
                </p>
                <p className="mt-1 text-[10px] text-[#999c92]">
                  Illustrative investigation network
                </p>
              </div>
              <Globe2 className="text-[#839e4e]" size={22} />
            </div>

            <div className="relative my-7 h-[330px] overflow-hidden rounded-2xl bg-[#171914]">
              <div
                className="absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    "radial-gradient(#c8fa65 0.7px, transparent 0.7px)",
                  backgroundSize: "22px 22px",
                }}
              />

              <svg
                viewBox="0 0 500 330"
                className="absolute inset-0 size-full"
                fill="none"
                role="img"
                aria-label="Sample network of connected entities"
              >
                <g stroke="#c8fa65" strokeOpacity=".48" strokeWidth="1.5">
                  <path d="M250 160 L95 70 L90 255 L250 160 L405 70 L410 255 L95 70 L405 70" />
                  <path
                    d="M250 160 L250 42 M250 160 L250 285 M90 255 L410 255"
                    strokeDasharray="5 5"
                  />
                </g>
                {[
                  [250, 160, 31],
                  [95, 70, 20],
                  [405, 70, 20],
                  [90, 255, 20],
                  [410, 255, 20],
                  [250, 42, 16],
                  [250, 285, 16],
                ].map(([x, y, r], i) => (
                  <g key={`${x}-${y}-${r}`}>
                    <circle
                      cx={x}
                      cy={y}
                      r={r + 6}
                      fill="#c8fa65"
                      fillOpacity=".08"
                    />
                    <circle
                      cx={x}
                      cy={y}
                      r={r}
                      fill={i === 0 ? "#c8fa65" : "#30382b"}
                      stroke="#c8fa65"
                      strokeWidth="1.4"
                    />
                    <circle
                      cx={x}
                      cy={y}
                      r={i === 0 ? 7 : 4}
                      fill={i === 0 ? "#171914" : "#c8fa65"}
                    />
                  </g>
                ))}
              </svg>

              <span className="absolute left-1/2 top-[48%] -translate-x-1/2 text-[9px] font-bold text-[#171914]">
                CASE
              </span>
              <span className="absolute left-[10%] top-[12%] text-[9px] text-white/50">
                PERSON
              </span>
              <span className="absolute right-[9%] top-[12%] text-[9px] text-white/50">
                DOMAIN
              </span>
              <span className="absolute bottom-[13%] left-[8%] text-[9px] text-white/50">
                ACCOUNT
              </span>
              <span className="absolute bottom-[13%] right-[7%] text-[9px] text-white/50">
                SOURCE
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[
                ["People", "08"],
                ["Accounts", "12"],
                ["Connections", "24"],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl bg-[#eef0e9] p-3">
                  <p className="text-[9px] text-[#85887c]">{label}</p>
                  <p className="mt-1 text-lg font-bold text-[#24271e]">
                    {value}
                  </p>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[9px] text-[#a0a297]">
              All entities and counts shown are illustrative sample data.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Workflow() {
  const steps = [
    {
      number: "01",
      title: "Start with a case",
      description: "Create an investigation and define the research context.",
      icon: Search,
    },
    {
      number: "02",
      title: "Collect information",
      description: "Organize evidence, sources and relevant entities.",
      icon: Layers3,
    },
    {
      number: "03",
      title: "Connect findings",
      description: "Explore relationships and build investigative context.",
      icon: Network,
    },
    {
      number: "04",
      title: "Understand evidence",
      description:
        "Review findings and use AI-assisted summaries when available.",
      icon: BrainCircuit,
    },
  ];

  return (
    <section
      id="workflow"
      className="landing-section-below-fold bg-[#f7f7f2] py-24 md:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <SectionLabel>HOW IT WORKS</SectionLabel>

        <h2 className="max-w-3xl text-4xl font-semibold leading-[1.1] tracking-[-0.06em] text-[#191b16] md:text-6xl">
          From the first lead to the bigger picture.
        </h2>

        <div className="mt-16 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => {
            const Icon = step.icon;

            return (
              <div key={step.number} className="border-t border-black/15 pt-7">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#8caa51]">
                    {step.number}
                  </span>
                  <Icon size={21} className="text-[#8caa51]" />
                </div>
                <h3 className="mt-10 text-xl font-semibold text-[#25271f]">
                  {step.title}
                </h3>
                <p className="mt-4 text-sm leading-7 text-[#85877d]">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Research() {
  const articles = [
    {
      category: "OSINT FUNDAMENTALS",
      title: "The OSINT Investigation Process: From Data to Intelligence",
      description:
        "An introduction to structured research, information collection and investigative analysis.",
    },
    {
      category: "DIGITAL RECONNAISSANCE",
      title: "Understanding Digital Footprints",
      description:
        "Explore how publicly available digital information can support online investigations.",
    },
    {
      category: "INVESTIGATION",
      title: "How to Organize Evidence in an OSINT Investigation",
      description:
        "Learn why evidence organization, source tracking and documentation matter.",
    },
  ];

  return (
    <section
      id="research"
      className="landing-section-below-fold bg-[#e9eddf] py-24 md:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <div className="flex flex-col justify-between gap-7 md:flex-row md:items-end">
          <div>
            <SectionLabel>THE KNOWLEDGE HUB</SectionLabel>
            <h2 className="max-w-2xl text-4xl font-semibold tracking-[-0.06em] text-[#191b16] md:text-6xl">
              Ideas that make better investigators.
            </h2>
          </div>

          <Link
            href="/blogs"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#3d4930] hover:text-black"
          >
            Explore all articles
            <ArrowUpRight size={17} />
          </Link>
        </div>

        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {articles.map((article, i) => (
            <Link
              key={article.title}
              href="/blogs"
              className="group overflow-hidden rounded-[22px] bg-[#f7f7f2] transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex h-[190px] items-center justify-center overflow-hidden bg-[#171914]">
                <div className="relative flex size-32 items-center justify-center rounded-full border border-[#c8fa65]/30">
                  <div className="absolute size-24 rounded-full border border-[#c8fa65]/40" />
                  <div className="absolute size-14 rounded-full bg-[#c8fa65]/10" />
                  {i === 0 ? (
                    <Search className="relative text-[#c8fa65]" size={30} />
                  ) : i === 1 ? (
                    <Globe2 className="relative text-[#c8fa65]" size={30} />
                  ) : (
                    <FileSearch className="relative text-[#c8fa65]" size={30} />
                  )}
                </div>
              </div>

              <div className="p-7">
                <p className="text-[9px] font-bold tracking-[0.16em] text-[#83a345]">
                  {article.category}
                </p>
                <h3 className="mt-4 text-xl font-semibold leading-snug text-[#24271f]">
                  {article.title}
                </h3>
                <p className="mt-4 text-sm leading-7 text-[#85877d]">
                  {article.description}
                </p>
                <div className="mt-7 flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#55594c]">
                    Read article
                  </span>
                  <ArrowUpRight
                    size={18}
                    className="text-[#78943e] transition group-hover:translate-x-1 group-hover:-translate-y-1"
                  />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function FAQ() {
  return (
    <section
      id="faq"
      className="landing-section-below-fold bg-[#f7f7f2] py-24 md:py-32"
    >
      <div className="mx-auto grid max-w-[1440px] gap-14 px-5 md:px-10 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <SectionLabel>GOOD TO KNOW</SectionLabel>
          <h2 className="text-4xl font-semibold tracking-[-0.06em] text-[#191b16] md:text-6xl">
            Questions?
            <br />
            We've got answers.
          </h2>
          <p className="mt-6 max-w-sm text-sm leading-8 text-[#85877d]">
            Everything you need to know about the OSINT Engine investigation
            workspace.
          </p>
          <Link
            href="/blogs"
            className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-[#78943e]"
          >
            Explore our resources
            <ArrowUpRight size={16} />
          </Link>
        </div>

        <section
          aria-labelledby="faq-heading"
          className="divide-y divide-black/10 border-t border-black/10"
        >
          <h2 id="faq-heading" className="sr-only">
            Frequently asked questions
          </h2>
          {faqs.map((faq) => (
            <details key={faq.question} name="faq" className="group py-6">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold text-[#272920] marker:hidden">
                {faq.question}
                <span
                  aria-hidden="true"
                  className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#e9eddf]"
                >
                  <Plus size={16} className="group-open:hidden" />
                  <Minus size={16} className="hidden group-open:block" />
                </span>
              </summary>
              <p className="max-w-2xl pt-5 text-sm leading-8 text-[#85877d]">
                {faq.answer}
              </p>
            </details>
          ))}
        </section>
      </div>
    </section>
  );
}

function FinalCTA() {
  return (
    <section className="landing-section-below-fold bg-[#f7f7f2] px-5 pb-24 md:px-10 md:pb-32">
      <div className="relative mx-auto max-w-[1440px] overflow-hidden rounded-[30px] bg-[#c8fa65] px-7 py-20 text-center md:px-16 md:py-28">
        <div className="absolute -right-20 -top-32 size-96 rounded-full border border-black/10" />
        <div className="absolute -right-5 -top-16 size-64 rounded-full border border-black/10" />
        <div className="absolute -bottom-52 -left-20 size-96 rounded-full border border-black/10" />

        <div className="relative">
          <p className="text-[10px] font-bold tracking-[0.2em] text-black/50">
            YOUR NEXT INVESTIGATION STARTS HERE
          </p>

          <h2 className="mx-auto mt-7 max-w-4xl text-4xl font-semibold leading-[1.05] tracking-[-0.06em] text-[#171914] md:text-7xl">
            Information is everywhere.
            <br />
            Intelligence is how you connect it.
          </h2>

          <p className="mx-auto mt-7 max-w-xl text-sm leading-8 text-black/60">
            Bring your research and investigative workflow into one organized
            workspace with OSINT Engine.
          </p>

          <Link
            href="/register"
            className="mt-9 inline-flex items-center gap-3 rounded-full bg-[#171914] px-8 py-4 text-sm font-bold text-white transition hover:bg-black"
          >
            Get started
            <ArrowUpRight size={17} />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const orgJsonLd = buildOrganizationJsonLd();
  const websiteJsonLd = buildWebSiteJsonLd();

  return (
    <div className="min-h-screen bg-[#f7f7f2]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(orgJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(websiteJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Hero />
      <Platform />
      <Features />
      <section className="border-t border-black/10 bg-[#171914] py-16 text-white">
        <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-8 px-5 md:flex-row md:items-center md:px-10">
          <div className="space-y-3">
            <p className="text-[11px] font-bold tracking-[0.18em] text-[#c8fa65]">
              INTEGRATED OSINT TOOLKIT
            </p>
            <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
              15 reconnaissance &amp; analysis tools ready in one suite.
            </h2>
            <p className="max-w-2xl text-sm leading-7 text-white/60">
              Inspect domains, DNS/SPF/DMARC, RDAP registration, IP networks,
              TLS certificates, HTTP headers, URL redirects, and cryptographic
              hashes.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/tools"
              className="inline-flex items-center gap-2 rounded-full bg-[#c8fa65] px-6 py-3.5 text-sm font-bold text-[#171914] transition hover:bg-[#b5eb4f]"
            >
              Explore OSINT Tools
              <ArrowUpRight size={16} />
            </Link>
            <Link
              href="/tools/domain-lookup"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Try Domain Lookup
            </Link>
          </div>
        </div>
      </section>
      <Intelligence />
      <Workflow />
      <Research />
      <FAQ />
      <FinalCTA />
    </div>
  );
}
