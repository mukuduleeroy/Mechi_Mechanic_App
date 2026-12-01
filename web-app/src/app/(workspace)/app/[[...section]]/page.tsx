import { notFound } from "next/navigation";
import { Workspace } from "@/features/workspace";
import { workspacePages } from "@/lib/workspace-pages";

export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(workspacePages).map((path) => ({
    section: path ? path.split("/") : [],
  }));
}
export default async function Page({
  params,
}: {
  params: Promise<{ section?: string[] }>;
}) {
  const path = ((await params).section ?? []).join("/");
  if (!Object.hasOwn(workspacePages, path)) notFound();
  return <Workspace path={path as keyof typeof workspacePages} />;
}
