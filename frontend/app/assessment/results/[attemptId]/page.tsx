import { AssessmentResultPage } from "@/components/assessments/assessment-result-page";

export async function generateMetadata({ params }: { params: Promise<{ attemptId: string }> }) {
  const { attemptId } = await params;
  return { title: "Assessment result " + attemptId };
}

export default async function Page({ params }: { params: Promise<{ attemptId: string }> }) {
  const { attemptId } = await params;
  return <AssessmentResultPage attemptId={attemptId} />;
}
