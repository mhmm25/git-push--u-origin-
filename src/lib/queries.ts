import { db } from "@/db";
import { initiatives, participants, visits, type Initiative, type Participant } from "@/db/schema";
import { and, desc, eq, sql } from "drizzle-orm";

export async function getBySlug(slug: string): Promise<Initiative | null> {
  const rows = await db
    .select()
    .from(initiatives)
    .where(eq(initiatives.slug, slug))
    .limit(1);
  return rows[0] ?? null;
}

export async function getByToken(token: string): Promise<Initiative | null> {
  const rows = await db
    .select()
    .from(initiatives)
    .where(eq(initiatives.manageToken, token))
    .limit(1);
  return rows[0] ?? null;
}

export async function getParticipants(initiativeId: string): Promise<Participant[]> {
  return db
    .select()
    .from(participants)
    .where(eq(participants.initiativeId, initiativeId))
    .orderBy(desc(participants.id));
}

export type DayStat = { day: string; views: number; signups: number };

export type InitiativeStats = {
  views: number;
  signups: number;
  salutes: number;
  avgQuiz: number;
  conversion: number;
  days: DayStat[];
};

export async function getStats(initiativeId: string): Promise<InitiativeStats> {
  const [v] = await db
    .select({ c: sql<number>`count(*)::int` })
    .from(visits)
    .where(eq(visits.initiativeId, initiativeId));

  const [agg] = await db
    .select({
      signups: sql<number>`count(*)::int`,
      salutes: sql<number>`count(*) filter (where ${participants.saluted})::int`,
      avgQuiz: sql<number>`coalesce(round(avg(${participants.quizScore})::numeric, 2), 0)::float`,
    })
    .from(participants)
    .where(eq(participants.initiativeId, initiativeId));

  const dayRows = await db.execute(sql`
    with series as (
      select generate_series(
        date_trunc('day', now()) - interval '13 days',
        date_trunc('day', now()),
        interval '1 day'
      ) as d
    )
    select
      to_char(d, 'YYYY-MM-DD') as day,
      (select count(*)::int from visits v
        where v.initiative_id = ${initiativeId} and date_trunc('day', v.created_at) = d) as views,
      (select count(*)::int from participants p
        where p.initiative_id = ${initiativeId} and date_trunc('day', p.created_at) = d) as signups
    from series
    order by d
  `);

  const days: DayStat[] = (dayRows.rows as { day: string; views: number; signups: number }[]).map(
    (r) => ({ day: r.day, views: Number(r.views), signups: Number(r.signups) }),
  );

  const viewsCount = Number(v?.c ?? 0);
  const signups = Number(agg?.signups ?? 0);

  return {
    views: viewsCount,
    signups,
    salutes: Number(agg?.salutes ?? 0),
    avgQuiz: Number(agg?.avgQuiz ?? 0),
    conversion: viewsCount > 0 ? Math.round((signups / viewsCount) * 1000) / 10 : 0,
    days,
  };
}

export type InitiativeWithCounts = Initiative & { views: number; signups: number };

export async function listInitiativesWithCounts(): Promise<InitiativeWithCounts[]> {
  const rows = await db.select().from(initiatives).orderBy(desc(initiatives.createdAt));
  const vCounts = await db
    .select({ id: visits.initiativeId, c: sql<number>`count(*)::int` })
    .from(visits)
    .groupBy(visits.initiativeId);
  const pCounts = await db
    .select({ id: participants.initiativeId, c: sql<number>`count(*)::int` })
    .from(participants)
    .groupBy(participants.initiativeId);

  const vMap = new Map(vCounts.map((r) => [r.id, Number(r.c)]));
  const pMap = new Map(pCounts.map((r) => [r.id, Number(r.c)]));

  return rows.map((r) => ({
    ...r,
    views: vMap.get(r.id) ?? 0,
    signups: pMap.get(r.id) ?? 0,
  }));
}
