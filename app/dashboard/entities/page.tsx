import EntitiesWorkspace from "@/components/entities/EntitiesWorkspace";
import { getUserCases } from "@/lib/server/cases.server";
import {
  getUserEntities,
  getUserRelationships,
} from "@/lib/server/entities.server";

export const dynamic = "force-dynamic";

export default async function EntitiesPage() {
  const [entitiesRes, relRes, casesRes] = await Promise.all([
    getUserEntities(),
    getUserRelationships(),
    getUserCases(),
  ]);

  return (
    <EntitiesWorkspace
      entities={entitiesRes.entities}
      relationships={relRes.relationships}
      cases={(casesRes.data ?? []).map((c) => ({ _id: c._id, title: c.title }))}
    />
  );
}
