"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type ChangeEvent, type FormEvent } from "react";
import { ExternalLink, LoaderCircle, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { featuredCampaignSchema, type FeaturedCampaign } from "@/lib/validators/featured-campaign";
import { saveFeaturedCampaign } from "@/server/actions/featured-campaign";
import { uploadMedia } from "@/server/actions/upload";

type CampaignGroup = { id: string; name: string; isActive: boolean; products: { productId: string }[] };
type FieldErrors = Record<string, string[]>;

const inputClassName = "mt-1.5 min-h-11 rounded-none border-border bg-background text-sm focus-visible:ring-forest/30";
const labelClassName = "text-xs font-medium tracking-wide text-foreground";

function toVietnamLocal(value: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value: part }) => [type, part]));
  return `${values.year}-${values.month}-${values.day}T${values.hour}:${values.minute}`;
}

function vietnamLocalToIso(value: string): string | null {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
  if (!match) return null;
  const [, year, month, day, hour, minute] = match;
  return new Date(Date.UTC(Number(year), Number(month) - 1, Number(day), Number(hour) - 7, Number(minute))).toISOString();
}

function fieldErrorsFrom(issues: { path: PropertyKey[]; message: string }[]): FieldErrors {
  const errors: FieldErrors = {};
  for (const issue of issues) {
    const key = issue.path[0];
    if (typeof key === "string") (errors[key] ??= []).push(issue.message);
  }
  return errors;
}

export function FeaturedCampaignForm({ campaign, groups }: { campaign: FeaturedCampaign; groups: CampaignGroup[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);
  const [title, setTitle] = useState(campaign.title);
  const [description, setDescription] = useState(campaign.description);
  const [imageUrl, setImageUrl] = useState(campaign.imageUrl ?? "");
  const [endsAt, setEndsAt] = useState(toVietnamLocal(campaign.endsAt));
  const [groupId, setGroupId] = useState(campaign.groupId ?? "");
  const [backgroundColor, setBackgroundColor] = useState(campaign.backgroundColor);
  const [accentColor, setAccentColor] = useState(campaign.accentColor);
  const [layout, setLayout] = useState<FeaturedCampaign["layout"]>(campaign.layout);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const activeGroup = groups.find((group) => group.id === groupId);
  const selectedGroupExists = !groupId || Boolean(activeGroup);

  function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    formData.append("kind", "banners");
    setUploading(true);
    startTransition(async () => {
      try {
        const result = await uploadMedia(formData);
        if (!result.ok) {
          setFieldErrors((current) => ({ ...current, ...(result.fieldErrors ?? {}) }));
          toast.error(result.error);
          return;
        }
        setImageUrl(result.data.url);
        setFieldErrors((current) => ({ ...current, imageUrl: [] }));
        toast.success("Đã tải ảnh chiến dịch lên.");
      } catch {
        toast.error("Không thể tải ảnh lên. Vui lòng thử lại.");
      } finally {
        setUploading(false);
      }
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = featuredCampaignSchema.safeParse({
      title,
      description,
      imageUrl: imageUrl.trim() || null,
      endsAt: vietnamLocalToIso(endsAt),
      groupId: groupId || null,
      backgroundColor,
      accentColor,
      layout,
    });
    if (!parsed.success) {
      setFieldErrors(fieldErrorsFrom(parsed.error.issues));
      return;
    }
    setFieldErrors({});
    startTransition(async () => {
      try {
        const result = await saveFeaturedCampaign(parsed.data);
        if (!result.ok) {
          setFieldErrors(result.fieldErrors ?? {});
          toast.error(result.error);
          return;
        }
        toast.success("Đã lưu và cập nhật trang AIMBOT × TenZ.");
        router.refresh();
      } catch {
        toast.error("Không thể lưu chiến dịch. Vui lòng thử lại.");
      }
    });
  }

  return (
    <section aria-labelledby="campaign-heading" className="mt-7 border border-border bg-card">
      <header className="flex flex-col gap-3 border-b border-border px-4 py-5 sm:flex-row sm:items-end sm:justify-between sm:px-6">
        <div>
          <h2 id="campaign-heading" className="font-display text-2xl font-medium sm:text-3xl">AIMBOT × TenZ</h2>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
            Cấu hình trang sự kiện. Lưu sẽ cập nhật nội dung công khai ngay; nhóm đang tắt sẽ không cung cấp gear.
          </p>
        </div>
        <a href="/featured" target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-forest underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
          Xem trang sự kiện <ExternalLink aria-hidden="true" className="size-4" />
        </a>
      </header>

      <form onSubmit={handleSubmit} noValidate>
        <div className="grid gap-x-6 gap-y-5 p-4 sm:grid-cols-2 sm:p-6">
          <div>
            <label htmlFor="campaign-title" className={labelClassName}>TIÊU ĐỀ</label>
            <Input id="campaign-title" value={title} maxLength={100} onChange={(event) => setTitle(event.target.value)} required aria-invalid={Boolean(fieldErrors.title?.length)} className={inputClassName} />
            {fieldErrors.title?.[0] ? <p className="mt-1 text-xs text-destructive">{fieldErrors.title[0]}</p> : null}
          </div>
          <div>
            <label htmlFor="campaign-group" className={labelClassName}>NHÓM GEAR</label>
            <select id="campaign-group" value={groupId} onChange={(event) => setGroupId(event.target.value)} className={`${inputClassName} w-full px-3`}>
              <option value="">Chưa chọn nhóm</option>
              {groupId && !selectedGroupExists ? <option value={groupId} disabled>Nhóm đã bị xóa — chọn nhóm khác</option> : null}
              {groups.map((group) => <option key={group.id} value={group.id}>{group.name}{group.isActive ? "" : " — đang tắt"}</option>)}
            </select>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">Dùng lại nhóm hiện có, tối đa 12 gear; thêm, bỏ hoặc sắp xếp gear trong danh sách nhóm bên dưới.</p>
            {!selectedGroupExists ? <p className="mt-1 text-xs text-destructive">Nhóm đã gỡ khỏi danh sách. Chọn nhóm khác hoặc chọn “Chưa chọn nhóm” trước khi lưu.</p> : null}
            {activeGroup && !activeGroup.isActive ? <p className="mt-1 text-xs text-destructive">Nhóm này đang tắt nên khách sẽ không thấy gear cho đến khi bật nhóm.</p> : null}
            {activeGroup?.isActive && activeGroup.products.length === 0 ? <p className="mt-1 text-xs text-muted-foreground">Nhóm chưa có sản phẩm.</p> : null}
            {fieldErrors.groupId?.[0] ? <p className="mt-1 text-xs text-destructive">{fieldErrors.groupId[0]}</p> : null}
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="campaign-description" className={labelClassName}>MÔ TẢ</label>
            <textarea id="campaign-description" value={description} maxLength={600} onChange={(event) => setDescription(event.target.value)} rows={3} className={`${inputClassName} block h-auto w-full px-3 py-2.5`} />
            <p className="mt-1 text-xs text-muted-foreground">{description.length.toLocaleString("vi-VN")} / 600 ký tự</p>
            {fieldErrors.description?.[0] ? <p className="mt-1 text-xs text-destructive">{fieldErrors.description[0]}</p> : null}
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="campaign-image-url" className={labelClassName}>ẢNH CHIẾN DỊCH (TÙY CHỌN)</label>
            <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
              <Input id="campaign-image-url" type="url" inputMode="url" placeholder="https://…" value={imageUrl} onChange={(event) => setImageUrl(event.target.value)} aria-invalid={Boolean(fieldErrors.imageUrl?.length)} className="min-h-11 rounded-none border-border bg-background text-sm focus-visible:ring-forest/30" />
              <label htmlFor="campaign-image-file" className="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-2 border border-border px-4 text-xs font-semibold tracking-wide hover:border-forest hover:text-forest focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring">
                {uploading ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : <Upload aria-hidden="true" className="size-4" />}
                {uploading ? "ĐANG TẢI…" : "TẢI ẢNH"}
              </label>
              <input id="campaign-image-file" type="file" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" onChange={handleUpload} disabled={pending || uploading} className="sr-only" />
            </div>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">Dán URL HTTPS hoặc tải JPEG, PNG, WebP lên (tối đa 5 MB). Để trống nếu chưa có asset được duyệt.</p>
            {fieldErrors.imageUrl?.[0] ? <p className="mt-1 text-xs text-destructive">{fieldErrors.imageUrl[0]}</p> : null}
          </div>
          <div>
            <label htmlFor="campaign-ends-at" className={labelClassName}>KẾT THÚC (GIỜ VIỆT NAM, TÙY CHỌN)</label>
            <Input id="campaign-ends-at" type="datetime-local" value={endsAt} onChange={(event) => setEndsAt(event.target.value)} aria-invalid={Boolean(fieldErrors.endsAt?.length)} className={inputClassName} />
            <p className="mt-1 text-xs leading-5 text-muted-foreground">Để trống nếu sự kiện chưa có ngày kết thúc.</p>
            {fieldErrors.endsAt?.[0] ? <p className="mt-1 text-xs text-destructive">{fieldErrors.endsAt[0]}</p> : null}
          </div>
          <fieldset>
            <legend className={labelClassName}>MÀU TRANG</legend>
            <div className="mt-1.5 flex flex-wrap gap-4">
              <label htmlFor="campaign-background" className="flex min-h-11 items-center gap-2 border border-border bg-background px-2 text-xs">Nền <input id="campaign-background" type="color" value={backgroundColor} onChange={(event) => setBackgroundColor(event.target.value.toUpperCase())} aria-label="Màu nền" className="size-7 cursor-pointer border-0 bg-transparent p-0" /> <span className="font-mono">{backgroundColor}</span></label>
              <label htmlFor="campaign-accent" className="flex min-h-11 items-center gap-2 border border-border bg-background px-2 text-xs">Nhấn <input id="campaign-accent" type="color" value={accentColor} onChange={(event) => setAccentColor(event.target.value.toUpperCase())} aria-label="Màu nhấn" className="size-7 cursor-pointer border-0 bg-transparent p-0" /> <span className="font-mono">{accentColor}</span></label>
            </div>
            {fieldErrors.backgroundColor?.[0] || fieldErrors.accentColor?.[0] ? <p className="mt-1 text-xs text-destructive">{fieldErrors.backgroundColor?.[0] ?? fieldErrors.accentColor?.[0]}</p> : null}
          </fieldset>
          <fieldset className="sm:col-span-2">
            <legend className={labelClassName}>BỐ CỤC HIỂN THỊ</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {(["grid", "rail"] as const).map((option) => (
                <label key={option} className={`flex min-h-11 cursor-pointer items-center gap-2 border px-3 text-sm ${layout === option ? "border-forest bg-forest/10 text-forest" : "border-border bg-background"}`}>
                  <input type="radio" name="campaign-layout" value={option} checked={layout === option} onChange={() => setLayout(option)} className="accent-forest" />
                  {option === "grid" ? "Lưới sản phẩm" : "Thanh sản phẩm ngang"}
                </label>
              ))}
            </div>
          </fieldset>
        </div>
        <footer className="flex flex-col gap-3 border-t border-border bg-muted/20 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p aria-live="polite" className="text-xs leading-5 text-muted-foreground">Thay đổi sẽ xuất hiện trên trang sự kiện sau khi lưu.</p>
          <Button type="submit" disabled={pending || uploading} className="min-h-11 w-full rounded-none bg-forest px-5 text-xs font-semibold tracking-wide text-ivory hover:bg-obsidian sm:w-auto">
            {pending ? <LoaderCircle aria-hidden="true" className="animate-spin" /> : null}
            {pending ? "ĐANG LƯU…" : "LƯU VÀ CẬP NHẬT TRANG"}
          </Button>
        </footer>
      </form>
    </section>
  );
}
