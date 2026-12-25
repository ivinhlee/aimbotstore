import type { Metadata } from "next";
import { EditorialForm } from "@/components/admin/editorial-form";

export const metadata: Metadata = {
  title: "Bài viết mới",
  robots: { index: false, follow: false },
};

export default function AdminEditorialNewPage() {
  return <EditorialForm />;
}
