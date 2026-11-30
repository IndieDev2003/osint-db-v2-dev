import Link from "next/link";
import { getSession } from "@/lib/server/user.server";
import { Button } from "../ui/button";
import LogoutButton from "./LogoutButton";

async function BlogHeader() {
  const session = await getSession();
  return (
    <header className="flex justify-between items-center border-b py-3 px-4 md:px-8">
      <Link href="/" className="font-bold text-lg tracking-tight">
        <h2>OSINT-ENGINE</h2>
      </Link>
      <nav aria-label="Main navigation">
        <ul className="flex items-center gap-2">
          <li>
            <Link href="/blogs">
              <Button variant="ghost">Blogs</Button>
            </Link>
          </li>
          {!session ? (
            <li>
              <Link href="/login">
                <Button variant="outline">Login</Button>
              </Link>
            </li>
          ) : (
            <>
              <li>
                <Link href="/dashboard">
                  <Button>Dashboard</Button>
                </Link>
              </li>
              <li>
                <LogoutButton />
              </li>
            </>
          )}
        </ul>
      </nav>
    </header>
  );
}

export default BlogHeader;
