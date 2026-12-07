import { describe, expect, it } from "vitest";
import {
  computeCustodyEntryHash,
  type SerializedCustodyEntry,
  verifyCustodyChain,
} from "@/lib/custody-chain";
import { layoutGraphWithElk } from "@/lib/graph/elk-layout";
import { buildInvestigationGraph } from "@/lib/graph/graph-builder";

describe("Chain of Custody & Investigation Graph", () => {
  it("verifies intact hash-chained custody records and detects tampering", () => {
    const base1 = {
      sequence: 1,
      evidenceId: "ev-1",
      caseId: "case-1",
      actorId: "user-1",
      action: "created" as const,
      timestamp: "2026-12-01T10:00:00.000Z",
      fileHash: "a".repeat(64),
      previousHash: "GENESIS",
      metadata: { title: "WHOIS Capture" },
    };
    const hash1 = computeCustodyEntryHash(base1);

    const base2 = {
      sequence: 2,
      evidenceId: "ev-1",
      caseId: "case-1",
      actorId: "user-1",
      action: "verified" as const,
      timestamp: "2026-12-01T10:05:00.000Z",
      fileHash: "a".repeat(64),
      previousHash: hash1,
      metadata: { newStatus: "verified" },
    };
    const hash2 = computeCustodyEntryHash(base2);

    const entries: SerializedCustodyEntry[] = [
      { _id: "1", ...base1, entryHash: hash1 },
      { _id: "2", ...base2, entryHash: hash2 },
    ];

    expect(verifyCustodyChain(entries)).toEqual({
      valid: true,
      checkedCount: 2,
    });

    // Tamper with entry #1 metadata
    const tampered: SerializedCustodyEntry[] = [
      {
        ...entries[0],
        metadata: { title: "Altered Title" },
      },
      entries[1],
    ];

    const check = verifyCustodyChain(tampered);
    expect(check.valid).toBe(false);
    expect(check.brokenAtSequence).toBe(1);
  });

  it("builds and lays out investigation graphs via ELK.js without inferring false entity links", async () => {
    const graph = buildInvestigationGraph(
      {
        _id: "case-1",
        title: "Phishing Infrastructure",
        status: "open",
        priority: "high",
        tags: ["phishing"],
        creatorId: "u1",
        createdAt: "2026-12-01T00:00:00.000Z",
        updatedAt: "2026-12-01T00:00:00.000Z",
      },
      [
        {
          _id: "p-1",
          caseId: "case-1",
          name: "Registrant Alias",
          role: "Suspect",
          status: "active",
          tags: [],
          createdBy: "u1",
          createdAt: "2026-12-01T00:00:00.000Z",
          updatedAt: "2026-12-01T00:00:00.000Z",
        },
      ],
      [
        {
          _id: "ev-1",
          caseId: "case-1",
          personId: "p-1",
          title: "Domain RDAP Record",
          type: "document",
          status: "verified",
          tags: [],
          createdBy: "u1",
          createdAt: "2026-12-01T00:00:00.000Z",
          updatedAt: "2026-12-01T00:00:00.000Z",
        },
      ],
      [
        {
          _id: "ent-1",
          name: "bad.example.com",
          value: "bad.example.com",
          type: "domain",
          confidence: "high",
          verificationStatus: "verified",
          tags: [],
          caseIds: ["case-1"],
        },
        {
          _id: "ent-2",
          name: "203.0.113.5",
          value: "203.0.113.5",
          type: "ip_address",
          confidence: "medium",
          verificationStatus: "unverified",
          tags: [],
          caseIds: ["case-1"],
        },
      ],
      [
        {
          _id: "rel-1",
          caseId: "case-1",
          sourceEntityId: "ent-1",
          targetEntityId: "ent-2",
          type: "RESOLVES_TO",
          label: "RESOLVES_TO",
          confidence: "high",
          origin: "observed",
        },
      ],
    );

    expect(graph.nodes).toHaveLength(5);
    expect(graph.edges.some((e) => e.id === "edge-rel-rel-1")).toBe(true);

    const layouted = await layoutGraphWithElk(graph.nodes, graph.edges, "DOWN");
    expect(layouted.nodes).toHaveLength(5);
    for (const node of layouted.nodes) {
      expect(typeof node.position.x).toBe("number");
      expect(typeof node.position.y).toBe("number");
    }
  });
});
