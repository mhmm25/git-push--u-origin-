import { notFound } from "next/navigation";
import Experience from "@/components/experience/Experience";
import { getBySlug, getStats } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function InitiativePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const initiative = await getBySlug(slug);
  if (!initiative) notFound();

  const stats = await getStats(initiative.id);

  return (
    <Experience
      initiative={{
        slug: initiative.slug,
        title: initiative.title,
        region: initiative.region,
        audience: initiative.audience,
        stage: initiative.stage,
        schoolName: initiative.schoolName,
        principalName: initiative.principalName,
        leaderName: initiative.leaderName,
        leaderRole: initiative.leaderRole,
        principalTitle: initiative.principalTitle,
      }}
      stats={{ views: stats.views, signups: stats.signups, salutes: stats.salutes }}
    />
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const initiative = await getBySlug(slug);
  if (!initiative) return { title: "مبادرة غير موجودة" };
  return {
    title: `${initiative.title} — ${initiative.schoolName}`,
    description: `مبادرة وطنية مدرسية — ${initiative.schoolName}. يامال العز نردّها وجنودنا تجسّدها.`,
  };
}
