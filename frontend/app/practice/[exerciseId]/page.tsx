import { PracticeWorkspace } from "@/components/practice/practice-workspace";

export async function generateMetadata({ params }: { params: Promise<{ exerciseId: string }> }) {
  const { exerciseId } = await params;
  return { title: exerciseId.replaceAll("-", " ") + " practice" };
}

export default async function Page({ params }: { params: Promise<{ exerciseId: string }> }) {
  const { exerciseId } = await params;
  return <PracticeWorkspace exerciseId={exerciseId} />;
}
