import { Shield } from "lucide-react";
import Link from "next/link";
import LogoutButton from "@/components/common/LogoutButton";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const NAV_ITEMS = [
  { label: "Overview", href: "/dashboard" },
  { label: "Cases", href: "/dashboard/cases" },
  { label: "OSINT Tools", href: "/dashboard/tools" },
  { label: "Entities", href: "/dashboard/entities" },
  { label: "IOCs", href: "/dashboard/iocs" },
  { label: "Blogs", href: "/dashboard/blogs" },
  { label: "Profile", href: "/dashboard/profile" },
];

function DashboardHeader() {
  return (
    <Card className="py-2">
      <CardContent className="flex flex-wrap items-center justify-between gap-3 py-1">
        <Link
          href="/dashboard"
          className="flex items-center gap-2 text-lg font-semibold hover:opacity-80"
        >
          <Shield className="size-5 text-primary" />
          <span>OSINT Engine</span>
        </Link>

        <nav aria-label="Dashboard navigation">
          <ul className="flex flex-wrap items-center gap-1">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>
                  <Button variant="ghost" size="sm">
                    {item.label}
                  </Button>
                </Link>
              </li>
            ))}
            <li>
              <LogoutButton />
            </li>
          </ul>
        </nav>
      </CardContent>
    </Card>
  );
}

export default DashboardHeader;
