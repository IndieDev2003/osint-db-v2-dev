import type React from "react";
import DashboardProviders from "@/components/providers/DashboardProviders";
import { getSession } from "@/lib/server/user.server";
import DashboardHeader from "./_components/Header";

type Props = {
  children: React.ReactNode;
};

export const dynamic = "force-dynamic";

async function DashboardLayout({ children }: Props) {
  await getSession();
  return (
    <DashboardProviders>
      <div className="space-y-3 p-3 sm:p-4">
        <DashboardHeader />
        {children}
      </div>
    </DashboardProviders>
  );
}

export default DashboardLayout;
