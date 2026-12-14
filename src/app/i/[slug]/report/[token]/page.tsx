import { notFound } from "next/navigation";
import ReportDoc, { type ReportData } from "@/components/report/ReportDoc";
import { getBySlug, getParticipants, getStats } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function ReportPage({
  params,
}: {
  params: Promise<{ slug: string; token: string }>;
}) {
  const { slug, token } = await params;
  const initiative = await getBySlug(slug);

  /* التقرير متاح حصرياً عبر رابط التعديل الخاص بالمنفذ/ة */
  if (!initiative || initiative.manageToken !== token) notFound();

  const stats = await getStats(initiative.id);
  const participants = await getParticipants(initiative.id);

  const data: ReportData = {
    initiative: {
      slug: initiative.slug,
      manageToken: initiative.manageToken,
      title: initiative.title,
      region: initiative.region,
      audience: initiative.audience,
      stage: initiative.stage,
      schoolName: initiative.schoolName,
      principalName: initiative.principalName,
      leaderName: initiative.leaderName,
      leaderRole: initiative.leaderRole,
      principalTitle: initiative.principalTitle,
      createdAt: initiative.createdAt.toISOString(),
    },
    stats,
    participants: participants.map((p) => ({
      id: Number(p.id),
      name: p.name,
      grade: p.grade,
      quizScore: p.quizScore,
      saluted: p.saluted,
      createdAt: p.createdAt.toISOString(),
    })),
  };

  return <ReportDoc data={data} />;
}

export const metadata = { title: "التقرير الرسمي — منصة يامال العز" };
