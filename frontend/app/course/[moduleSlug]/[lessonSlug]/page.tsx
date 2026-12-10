import { LessonPage } from "@/components/lessons/lesson-page";

export async function generateMetadata({ params }: { params: Promise<{ moduleSlug: string; lessonSlug: string }> }) {
  const { lessonSlug } = await params;
  return { title: lessonSlug.replaceAll("-", " ") };
}

export default async function Page({ params }: { params: Promise<{ moduleSlug: string; lessonSlug: string }> }) {
  const { moduleSlug, lessonSlug } = await params;
  return <LessonPage moduleSlug={moduleSlug} lessonSlug={lessonSlug} />;
}
