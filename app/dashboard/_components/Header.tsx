import Link from "next/link";
import LogoutButton from "@/components/common/LogoutButton";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

function DashboardHeader() {
  return (
    <Card className="py-2">
      <CardContent className="flex-row justify-between items-center py-1">
        <Link
          href="/dashboard"
          className="font-semibold text-lg hover:opacity-80"
        >
          <span>OSINT Dashboard</span>
        </Link>
        <nav aria-label="Dashboard navigation">
          <ul className="flex gap-2 items-center">
            <li>
              <Link href="/dashboard/cases">
                <Button variant="ghost">Cases</Button>
              </Link>
            </li>
            <li>
              <Link href="/dashboard/graph">
                <Button variant="ghost">Entity Graph</Button>
              </Link>
            </li>
            <li>
              <Link href="/dashboard/blogs">
                <Button variant="ghost">Blogs</Button>
              </Link>
            </li>
            <li>
              <Link href="/dashboard/profile">
                <Button variant="ghost">Profile</Button>
              </Link>
            </li>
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
