import { MentorPage } from "@/components/mentor/mentor-page";

export const metadata = { title: "Mentor" };

export default async function Page({ searchParams }: { searchParams: Promise<{ context?: string }> }) {
  const params = await searchParams;
  return <MentorPage context={params.context} />;
}
