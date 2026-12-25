import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EditorialForm } from "@/components/admin/editorial-form";
import { getAdminEditorialPostById } from "@/server/queries/admin";

export const metadata: Metadata = {
  title: "Chỉnh sửa bài viết",
  robots: { index: false, follow: false },
};

export default async function AdminEditorialEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const post = await getAdminEditorialPostById(id);
  if (!post) notFound();

  return <EditorialForm post={post} />;
}
