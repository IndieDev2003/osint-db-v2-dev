import IocsWorkspace from "@/components/iocs/IocsWorkspace";
import { getUserCases } from "@/lib/server/cases.server";
import { getUserIocs } from "@/lib/server/iocs.server";

export const dynamic = "force-dynamic";

export default async function IocsPage() {
  const [iocsRes, casesRes] = await Promise.all([
    getUserIocs(),
    getUserCases(),
  ]);

  return (
    <IocsWorkspace
      iocs={iocsRes.iocs}
      cases={(casesRes.data ?? []).map((c) => ({ _id: c._id, title: c.title }))}
    />
  );
}
