import { notFound } from "next/navigation";
import ManageApp, { type ManageData } from "@/components/manage/ManageApp";
import { getBySlug, getParticipants, getStats } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function ManagePage({
  params,
}: {
  params: Promise<{ slug: string; token: string }>;
}) {
  const { slug, token } = await params;
  const initiative = await getBySlug(slug);

  /* رابط التعديل يجب أن يطابق الرمز السري للنسخة */
  if (!initiative || initiative.manageToken !== token) notFound();

  const stats = await getStats(initiative.id);
  const participants = await getParticipants(initiative.id);

  const data: ManageData = {
    initiative: {
      id: initiative.id,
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

  return <ManageApp data={data} />;
}

export const metadata = { title: "لوحة النسخة — منصة يامال العز" };
