export function getMediaUrl(storagePath: string | null | undefined): string | null {
  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/+$/, "");

  if (!storagePath || !baseUrl) {
    return null;
  }

  return `${baseUrl}/storage/v1/object/public/media/${storagePath.replace(/^\/+/, "")}`;
}
