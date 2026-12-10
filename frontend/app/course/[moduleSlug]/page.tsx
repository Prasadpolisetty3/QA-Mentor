import { ModulePage } from "@/components/modules/module-page";

export async function generateMetadata({ params }: { params: Promise<{ moduleSlug: string }> }) {
  const { moduleSlug } = await params;
  return { title: moduleSlug.replaceAll("-", " ") };
}

export default async function Page({ params }: { params: Promise<{ moduleSlug: string }> }) {
  const { moduleSlug } = await params;
  return <ModulePage moduleSlug={moduleSlug} />;
}
