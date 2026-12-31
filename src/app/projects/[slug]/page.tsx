import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProjectDetails from "@/components/ProjectDetails";
import { projects } from "@/data/projects";

type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => projects.map((p) => ({ slug: p.slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  return p ? { title: p.title, description: p.summary, openGraph: { title: p.title, description: p.summary, images: [p.cover.src] } } : {};
}
export default async function Page({ params }: P) {
  const { slug } = await params;
  const i = projects.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  return <ProjectDetails p={projects[i]} next={projects[(i + 1) % projects.length]} />;
}
