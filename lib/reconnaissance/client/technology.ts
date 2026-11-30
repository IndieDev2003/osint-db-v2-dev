import type { Technology } from "../shared/types";

const fingerprints = [
  {
    name: "Next.js",
    category: "Framework",
    patterns: [/\/_next\/static\//i, /__NEXT_DATA__/i],
  },
  {
    name: "React",
    category: "JavaScript Framework",
    patterns: [/data-reactroot/i, /react-dom/i, /__react/i],
  },
  {
    name: "WordPress",
    category: "CMS",
    patterns: [/wp-content/i, /wp-includes/i],
  },
  {
    name: "Shopify",
    category: "E-commerce",
    patterns: [/cdn\.shopify\.com/i, /Shopify\.theme/i],
  },
  {
    name: "Vue.js",
    category: "JavaScript Framework",
    patterns: [/vue\.js/i, /data-v-[a-f0-9]+/i],
  },
  {
    name: "Laravel",
    category: "Backend Framework",
    patterns: [/laravel_session/i, /csrf-token/i],
  },
  {
    name: "Bootstrap",
    category: "CSS Framework",
    patterns: [/bootstrap\.min\.css/i, /bootstrap\.css/i],
  },
  {
    name: "Tailwind CSS",
    category: "CSS Framework",
    patterns: [/tailwindcss/i, /tailwind\.min\.css/i],
  },
];

export function detectTechnologies(html: string): Technology[] {
  return fingerprints
    .filter((technology) =>
      technology.patterns.some((pattern) => pattern.test(html)),
    )
    .map((technology) => ({
      name: technology.name,
      category: technology.category,
      confidence: "medium",
      evidence: technology.patterns
        .filter((pattern) => pattern.test(html))
        .map((pattern) => pattern.source),
    }));
}
