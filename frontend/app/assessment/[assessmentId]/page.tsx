import { AssessmentPage } from "@/components/assessments/assessment-page";

export async function generateMetadata({ params }: { params: Promise<{ assessmentId: string }> }) {
  const { assessmentId } = await params;
  return { title: assessmentId.replaceAll("-", " ") + " assessment" };
}

export default async function Page({ params }: { params: Promise<{ assessmentId: string }> }) {
  const { assessmentId } = await params;
  return <AssessmentPage assessmentId={assessmentId} />;
}
