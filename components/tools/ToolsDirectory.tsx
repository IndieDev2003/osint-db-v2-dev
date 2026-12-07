"use client";

import { ArrowRight, Search, Star } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { OSINT_TOOLS, TOOL_CATEGORIES } from "@/lib/osint/registry";

interface Props {
  basePath: "/tools" | "/dashboard/tools";
}

export default function ToolsDirectory({ basePath }: Props) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recentSlugs, setRecentSlugs] = useState<string[]>([]);

  useEffect(() => {
    try {
      const favRaw = localStorage.getItem("osint_favorite_tools");
      if (favRaw) setFavorites(JSON.parse(favRaw) as string[]);
      const recRaw = localStorage.getItem("osint_recent_tools");
      if (recRaw) setRecentSlugs(JSON.parse(recRaw) as string[]);
    } catch {
      // Ignore storage errors
    }
  }, []);

  function toggleFavorite(slug: string) {
    setFavorites((prev) => {
      const next = prev.includes(slug)
        ? prev.filter((s) => s !== slug)
        : [...prev, slug];
      try {
        localStorage.setItem("osint_favorite_tools", JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  }

  const filteredTools = useMemo(() => {
    const q = search.trim().toLowerCase();
    return OSINT_TOOLS.filter((tool) => {
      if (!tool.enabled) return false;
      if (category === "favorites") return favorites.includes(tool.slug);
      if (category !== "all" && tool.category !== category) return false;
      if (!q) return true;
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.category.toLowerCase().includes(q)
      );
    });
  }, [search, category, favorites]);

  const recentTools = useMemo(
    () =>
      recentSlugs
        .map((s) => OSINT_TOOLS.find((t) => t.slug === s))
        .filter((t): t is NonNullable<typeof t> => Boolean(t)),
    [recentSlugs],
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
          <Input
            placeholder="Search OSINT tools (DNS, RDAP, SSL, headers, email, crypto, CIDR)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <select
          aria-label="Filter tools by category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-md border bg-background px-3 py-2 text-sm"
        >
          <option value="all">All Categories ({OSINT_TOOLS.length})</option>
          {favorites.length > 0 && (
            <option value="favorites">Favorites ({favorites.length})</option>
          )}
          {TOOL_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {recentTools.length > 0 && category === "all" && !search && (
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Recently Used
          </p>
          <div className="flex flex-wrap gap-2">
            {recentTools.map((tool) => (
              <Link key={tool.slug} href={`${basePath}/${tool.slug}`}>
                <Badge
                  variant="secondary"
                  className="cursor-pointer px-3 py-1 hover:bg-secondary/80"
                >
                  {tool.shortName}
                </Badge>
              </Link>
            ))}
          </div>
        </div>
      )}

      {filteredTools.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
          No OSINT tools match your search.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTools.map((tool) => {
            const isFav = favorites.includes(tool.slug);
            return (
              <div
                key={tool.slug}
                className="flex flex-col justify-between rounded-xl border bg-card p-5 transition hover:border-foreground/25"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="outline">{tool.category}</Badge>
                      <Badge variant="secondary" className="capitalize">
                        {tool.executionMode}
                      </Badge>
                    </div>
                    <Button
                      type="button"
                      size="icon-xs"
                      variant="ghost"
                      aria-label={
                        isFav ? "Remove from favorites" : "Add to favorites"
                      }
                      onClick={() => toggleFavorite(tool.slug)}
                    >
                      <Star
                        className={`size-4 ${
                          isFav
                            ? "fill-amber-400 text-amber-500"
                            : "text-muted-foreground"
                        }`}
                      />
                    </Button>
                  </div>

                  <h3 className="text-base font-semibold">{tool.name}</h3>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {tool.description}
                  </p>
                </div>

                <div className="mt-5 pt-3">
                  <Link href={`${basePath}/${tool.slug}`}>
                    <Button variant="outline" size="sm" className="w-full">
                      Open {tool.shortName}
                      <ArrowRight className="ml-1.5 size-3.5" />
                    </Button>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
