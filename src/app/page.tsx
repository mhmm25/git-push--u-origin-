import { db } from "@/db";
import { initiatives, participants, visits } from "@/db/schema";
import { sql } from "drizzle-orm";
import Landing from "@/components/landing/Landing";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [c] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(initiatives);
  const [v] = await db.select({ n: sql<number>`count(*)::int` }).from(visits);
  const [p] = await db.select({ n: sql<number>`count(*)::int` }).from(participants);

  const [demo] = await db
    .select({ slug: initiatives.slug })
    .from(initiatives)
    .orderBy(initiatives.createdAt)
    .limit(1);

  return (
    <Landing
      totals={{
        initiatives: Number(c?.n ?? 0),
        views: Number(v?.n ?? 0),
        participants: Number(p?.n ?? 0),
      }}
      demoSlug={demo?.slug ?? null}
    />
  );
}
