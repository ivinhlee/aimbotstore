"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { LoaderCircle, Pencil, Plus, TicketPercent, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { formatDateTime } from "@/lib/format/date";
import { formatVND } from "@/lib/format/money";
import { voucherAdminSchema } from "@/lib/validators/voucher";
import {
  deleteVoucher,
  setVoucherActive,
  upsertVoucher,
} from "@/server/actions/admin-vouchers";
import type { VoucherAdminRow } from "@/types/domain";

type FieldErrors = Record<string, string[]>;

const inputClassName =
  "mt-1.5 min-h-11 rounded-none border-border bg-background text-sm focus-visible:ring-forest/30";
const labelClassName = "text-xs font-medium tracking-wide text-foreground";

function toDatetimeLocal(value: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function getFieldErrors(error: { issues: { path: PropertyKey[]; message: string }[] }): FieldErrors {
  const fieldErrors: FieldErrors = {};
  for (const issue of error.issues) {
    const field = issue.path[0];
    if (typeof field !== "string") continue;
    (fieldErrors[field] ??= []).push(issue.message);
  }
  return fieldErrors;
}

export function VoucherManager({ vouchers }: { vouchers: VoucherAdminRow[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [active, setActive] = useState<VoucherAdminRow | null>(null);
  const [code, setCode] = useState("");
  const [discountPercent, setDiscountPercent] = useState("10");
  const [minSubtotal, setMinSubtotal] = useState("0");
  const [maxDiscount, setMaxDiscount] = useState("");
  const [usageLimit, setUsageLimit] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  // Có lượt dùng → khóa trường tài chính (D-034): code/percent/minSubtotal/maxDiscount.
  const locked = Boolean(active && active.redemptionCount > 0);

  function openForm(voucher: VoucherAdminRow | null) {
    setActive(voucher);
    setCode(voucher?.code ?? "");
    setDiscountPercent(String(voucher?.discountPercent ?? 10));
    setMinSubtotal(String(voucher?.minSubtotal ?? 0));
    setMaxDiscount(voucher?.maxDiscount !== null && voucher?.maxDiscount !== undefined ? String(voucher.maxDiscount) : "");
    setUsageLimit(voucher?.usageLimit !== null && voucher?.usageLimit !== undefined ? String(voucher.usageLimit) : "");
    setIsActive(voucher?.isActive ?? true);
    setStartsAt(toDatetimeLocal(voucher?.startsAt ?? null));
    setEndsAt(toDatetimeLocal(voucher?.endsAt ?? null));
    setFieldErrors({});
    setDialogOpen(true);
  }

  function handleToggle(voucher: VoucherAdminRow) {
    startTransition(async () => {
      try {
        const result = await setVoucherActive({ id: voucher.id, isActive: !voucher.isActive });
        if (!result.ok) {
          toast.error(result.error);
          return;
        }
        toast.success(voucher.isActive ? "Đã tắt voucher." : "Đã bật voucher.");
        router.refresh();
      } catch {
        toast.error("Không thể cập nhật voucher. Vui lòng thử lại.");
      }
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = voucherAdminSchema.safeParse({
      ...(active ? { id: active.id } : {}),
      code,
      discountPercent: discountPercent.trim() === "" ? Number.NaN : Number(discountPercent),
      minSubtotal: minSubtotal.trim() === "" ? 0 : Number(minSubtotal),
      maxDiscount: maxDiscount.trim() === "" ? null : Number(maxDiscount),
      usageLimit: usageLimit.trim() === "" ? null : Number(usageLimit),
      isActive,
      startsAt: startsAt || null,
      endsAt: endsAt || null,
    });

    if (!parsed.success) {
      setFieldErrors(getFieldErrors(parsed.error));
      return;
    }

    setFieldErrors({});
    startTransition(async () => {
      try {
        const result = await upsertVoucher(parsed.data);
        if (!result.ok) {
          if (result.fieldErrors) setFieldErrors(result.fieldErrors);
          toast.error(result.error);
          return;
        }
        toast.success(active ? "Đã cập nhật voucher." : "Đã thêm voucher.");
        setDialogOpen(false);
        router.refresh();
      } catch {
        toast.error("Không thể lưu voucher. Vui lòng thử lại.");
      }
    });
  }

  function handleDelete(voucher: VoucherAdminRow) {
    const confirmed = window.confirm(
      `Xóa voucher “${voucher.code}”? Voucher đã có lượt sử dụng sẽ không thể xóa, chỉ có thể tắt.`,
    );
    if (!confirmed) return;

    startTransition(async () => {
      try {
        const result = await deleteVoucher(voucher.id);
        if (!result.ok) {
          toast.error(
            result.code === "VOUCHER_IN_USE"
              ? "Voucher đã có lượt sử dụng, chỉ có thể tắt chứ không xóa được."
              : result.error,
          );
          return;
        }
        toast.success("Đã xóa voucher.");
        router.refresh();
      } catch {
        toast.error("Không thể xóa voucher. Vui lòng thử lại.");
      }
    });
  }

  const lockNote = locked
    ? "Voucher đã có lượt sử dụng nên mọi trường đều bị khóa. Bạn chỉ có thể bật/tắt trạng thái hoạt động."
    : null;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-8 sm:py-10 lg:px-10">
      <header className="flex flex-col gap-5 border-b border-border pb-7 sm:flex-row sm:items-end sm:justify-between sm:pb-8">
        <div>
          <p className="font-mono text-[0.65rem] tracking-[0.2em] text-forest">
            AIMBOT / QUẢN TRỊ CỬA HÀNG
          </p>
          <h1 className="mt-3 font-display text-4xl leading-tight font-medium sm:text-5xl">
            Voucher giảm giá
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
            Tạo và quản lý mã giảm giá theo phần trăm cho đơn hàng.
          </p>
        </div>
        <Button
          type="button"
          onClick={() => openForm(null)}
          disabled={pending}
          className="min-h-11 w-full rounded-none bg-forest px-4 text-xs font-semibold tracking-[0.08em] text-ivory hover:bg-obsidian sm:w-auto"
        >
          <Plus aria-hidden="true" />
          THÊM VOUCHER
        </Button>
      </header>

      <section className="mt-7" aria-labelledby="voucher-list-heading">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="font-mono text-[0.62rem] tracking-[0.18em] text-muted-foreground">
              MÃ GIẢM GIÁ
            </p>
            <h2 id="voucher-list-heading" className="mt-1 text-xl font-medium sm:text-2xl">
              Danh sách voucher
            </h2>
          </div>
          <p className="font-mono text-xs text-muted-foreground" aria-live="polite">
            {vouchers.length.toLocaleString("vi-VN")} voucher
          </p>
        </div>

        {vouchers.length === 0 ? (
          <div className="border border-dashed border-border bg-card px-5 py-12 text-center sm:py-16">
            <TicketPercent aria-hidden="true" className="mx-auto size-8 text-champagne" />
            <h3 className="mt-4 font-display text-2xl font-medium">Chưa có voucher</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              Tạo mã giảm giá đầu tiên để ưu đãi cho khách hàng.
            </p>
            <Button
              type="button"
              onClick={() => openForm(null)}
              disabled={pending}
              className="mt-5 min-h-11 rounded-none bg-forest px-4 text-xs font-semibold tracking-wide text-ivory hover:bg-obsidian"
            >
              <Plus aria-hidden="true" />
              TẠO VOUCHER ĐẦU TIÊN
            </Button>
          </div>
        ) : (
          <ul aria-label="Danh sách voucher" className="divide-y divide-border border border-border bg-card">
            {vouchers.map((voucher) => (
              <li key={voucher.id} className="p-4 sm:p-5">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-mono text-base font-semibold tracking-wide sm:text-lg">{voucher.code}</h3>
                      <span
                        className={`inline-flex min-h-6 items-center border px-2 text-xs ${
                          voucher.isActive
                            ? "border-forest/30 bg-forest/10 text-forest"
                            : "border-border bg-muted text-muted-foreground"
                        }`}
                      >
                        {voucher.isActive ? "Đang bật" : "Đang tắt"}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-muted-foreground">
                      Giảm <span className="font-mono text-foreground">{voucher.discountPercent}%</span>
                      {" · "}Đơn tối thiểu <span className="font-mono text-foreground">{formatVND(voucher.minSubtotal)}</span>
                      {voucher.maxDiscount !== null ? (
                        <> · Trần <span className="font-mono text-foreground">{formatVND(voucher.maxDiscount)}</span></>
                      ) : null}
                    </p>
                    <p className="mt-1 font-mono text-[0.65rem] text-muted-foreground">
                      Đã dùng {voucher.usageCount.toLocaleString("vi-VN")}
                      {voucher.usageLimit !== null ? `/${voucher.usageLimit.toLocaleString("vi-VN")}` : ""} lượt
                      {voucher.startsAt ? ` · Từ ${formatDateTime(voucher.startsAt)}` : ""}
                      {voucher.endsAt ? ` · Đến ${formatDateTime(voucher.endsAt)}` : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 border-t border-border/70 pt-3 sm:min-w-max sm:justify-end sm:border-t-0 sm:pt-0">
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={voucher.isActive}
                        onCheckedChange={() => handleToggle(voucher)}
                        disabled={pending}
                        aria-label={`${voucher.isActive ? "Tắt" : "Bật"} voucher ${voucher.code}`}
                      />
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => openForm(voucher)}
                      disabled={pending}
                      className="min-h-10 rounded-none px-3 text-xs"
                    >
                      <Pencil aria-hidden="true" />
                      Sửa
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => handleDelete(voucher)}
                      disabled={pending}
                      aria-label={`Xóa voucher ${voucher.code}`}
                      className="min-h-10 rounded-none border-destructive/40 px-3 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
                    >
                      {pending ? <LoaderCircle aria-hidden="true" className="animate-spin" /> : <Trash2 aria-hidden="true" />}
                      Xóa
                    </Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Dialog open={dialogOpen} onOpenChange={(open) => { if (!pending) setDialogOpen(open); }}>
        <DialogContent className="max-h-[min(90vh,48rem)] overflow-y-auto rounded-none border border-border bg-background p-0 sm:max-w-2xl">
          <form onSubmit={handleSubmit} noValidate>
            <DialogHeader className="border-b border-border px-5 py-5 sm:px-7">
              <p className="font-mono text-[0.62rem] tracking-[0.18em] text-forest">
                {active ? "CHỈNH SỬA VOUCHER" : "VOUCHER MỚI"}
              </p>
              <DialogTitle className="font-display text-3xl font-medium">
                {active ? `Voucher ${active.code}` : "Thêm voucher"}
              </DialogTitle>
              <DialogDescription className="leading-6">
                Mã chỉ gồm chữ hoa, chữ thường và số (3–20 ký tự), sẽ được tự động
                chuyển thành chữ hoa.
              </DialogDescription>
            </DialogHeader>

            {lockNote ? (
              <p role="note" className="mx-5 mt-4 border-l-2 border-champagne bg-champagne/10 px-3 py-2.5 text-sm leading-6 sm:mx-7">
                {lockNote}
              </p>
            ) : null}

            <div className="grid gap-4 px-5 py-5 sm:grid-cols-2 sm:gap-5 sm:px-7">
              <div>
                <label htmlFor="voucher-code" className={labelClassName}>MÃ VOUCHER</label>
                <Input
                  id="voucher-code"
                  value={code}
                  onChange={(event) => {
                    setCode(event.target.value);
                    setFieldErrors((current) => ({ ...current, code: [] }));
                  }}
                  autoComplete="off"
                  required
                  maxLength={20}
                  disabled={locked}
                  placeholder="TET2026"
                  aria-invalid={Boolean(fieldErrors.code?.length)}
                  aria-describedby={fieldErrors.code?.length ? "voucher-code-error" : undefined}
                  className={`${inputClassName} font-mono uppercase`}
                />
                {fieldErrors.code?.[0] ? <p id="voucher-code-error" className="mt-1 text-xs text-destructive">{fieldErrors.code[0]}</p> : null}
              </div>
              <div>
                <label htmlFor="voucher-discount" className={labelClassName}>PHẦN TRĂM GIẢM (%)</label>
                <Input
                  id="voucher-discount"
                  type="number"
                  min={1}
                  max={100}
                  step={1}
                  value={discountPercent}
                  onChange={(event) => {
                    setDiscountPercent(event.target.value);
                    setFieldErrors((current) => ({ ...current, discountPercent: [] }));
                  }}
                  required
                  disabled={locked}
                  aria-invalid={Boolean(fieldErrors.discountPercent?.length)}
                  aria-describedby={fieldErrors.discountPercent?.length ? "voucher-discount-error" : undefined}
                  className={`${inputClassName} font-mono`}
                />
                {fieldErrors.discountPercent?.[0] ? <p id="voucher-discount-error" className="mt-1 text-xs text-destructive">{fieldErrors.discountPercent[0]}</p> : null}
              </div>
              <div>
                <label htmlFor="voucher-min-subtotal" className={labelClassName}>ĐƠN TỐI THIỂU (VND)</label>
                <Input
                  id="voucher-min-subtotal"
                  type="number"
                  min={0}
                  step={1}
                  value={minSubtotal}
                  onChange={(event) => {
                    setMinSubtotal(event.target.value);
                    setFieldErrors((current) => ({ ...current, minSubtotal: [] }));
                  }}
                  required
                  disabled={locked}
                  aria-invalid={Boolean(fieldErrors.minSubtotal?.length)}
                  aria-describedby={fieldErrors.minSubtotal?.length ? "voucher-min-subtotal-error" : undefined}
                  className={`${inputClassName} font-mono`}
                />
                {fieldErrors.minSubtotal?.[0] ? <p id="voucher-min-subtotal-error" className="mt-1 text-xs text-destructive">{fieldErrors.minSubtotal[0]}</p> : null}
              </div>
              <div>
                <label htmlFor="voucher-max-discount" className={labelClassName}>TRẦN GIẢM GIẢ (VND) <span className="font-normal normal-case tracking-normal text-muted-foreground">(tùy chọn)</span></label>
                <Input
                  id="voucher-max-discount"
                  type="number"
                  min={1}
                  step={1}
                  value={maxDiscount}
                  onChange={(event) => {
                    setMaxDiscount(event.target.value);
                    setFieldErrors((current) => ({ ...current, maxDiscount: [] }));
                  }}
                  disabled={locked}
                  placeholder="Không giới hạn"
                  aria-invalid={Boolean(fieldErrors.maxDiscount?.length)}
                  aria-describedby={fieldErrors.maxDiscount?.length ? "voucher-max-discount-error" : undefined}
                  className={`${inputClassName} font-mono`}
                />
                {fieldErrors.maxDiscount?.[0] ? <p id="voucher-max-discount-error" className="mt-1 text-xs text-destructive">{fieldErrors.maxDiscount[0]}</p> : null}
              </div>
              <div>
                <label htmlFor="voucher-usage-limit" className={labelClassName}>GIỚI HẠN LƯỢT DÙNG <span className="font-normal normal-case tracking-normal text-muted-foreground">(tùy chọn)</span></label>
                <Input
                  id="voucher-usage-limit"
                  type="number"
                  min={1}
                  step={1}
                  value={usageLimit}
                  onChange={(event) => {
                    setUsageLimit(event.target.value);
                    setFieldErrors((current) => ({ ...current, usageLimit: [] }));
                  }}
                  disabled={locked}
                  placeholder="Không giới hạn"
                  aria-invalid={Boolean(fieldErrors.usageLimit?.length)}
                  aria-describedby={fieldErrors.usageLimit?.length ? "voucher-usage-limit-error" : undefined}
                  className={`${inputClassName} font-mono`}
                />
                {fieldErrors.usageLimit?.[0] ? <p id="voucher-usage-limit-error" className="mt-1 text-xs text-destructive">{fieldErrors.usageLimit[0]}</p> : null}
              </div>
              <div className="flex items-end justify-between gap-4 border border-border bg-background px-4 py-2.5">
                <label htmlFor="voucher-is-active" className="cursor-pointer text-sm font-medium">
                  Bật voucher
                </label>
                <Switch
                  id="voucher-is-active"
                  checked={isActive}
                  onCheckedChange={(checked) => setIsActive(checked)}
                  disabled={pending}
                />
              </div>
              <div>
                <label htmlFor="voucher-starts-at" className={labelClassName}>BẮT ĐẦU <span className="font-normal normal-case tracking-normal text-muted-foreground">(tùy chọn)</span></label>
                <Input
                  id="voucher-starts-at"
                  type="datetime-local"
                  value={startsAt}
                  onChange={(event) => {
                    setStartsAt(event.target.value);
                    setFieldErrors((current) => ({ ...current, startsAt: [], endsAt: [] }));
                  }}
                  aria-invalid={Boolean(fieldErrors.startsAt?.length)}
                  aria-describedby={fieldErrors.startsAt?.length ? "voucher-starts-at-error" : undefined}
                  className={`${inputClassName} font-mono`}
                />
                {fieldErrors.startsAt?.[0] ? <p id="voucher-starts-at-error" className="mt-1 text-xs text-destructive">{fieldErrors.startsAt[0]}</p> : null}
              </div>
              <div>
                <label htmlFor="voucher-ends-at" className={labelClassName}>KẾT THÚC <span className="font-normal normal-case tracking-normal text-muted-foreground">(tùy chọn)</span></label>
                <Input
                  id="voucher-ends-at"
                  type="datetime-local"
                  value={endsAt}
                  onChange={(event) => {
                    setEndsAt(event.target.value);
                    setFieldErrors((current) => ({ ...current, startsAt: [], endsAt: [] }));
                  }}
                  aria-invalid={Boolean(fieldErrors.endsAt?.length)}
                  aria-describedby={fieldErrors.endsAt?.length ? "voucher-ends-at-error" : undefined}
                  className={`${inputClassName} font-mono`}
                />
                {fieldErrors.endsAt?.[0] ? <p id="voucher-ends-at-error" className="mt-1 text-xs text-destructive">{fieldErrors.endsAt[0]}</p> : null}
              </div>
            </div>

            <DialogFooter className="flex-col-reverse gap-2 border-t border-border bg-muted/30 px-5 py-4 sm:flex-row sm:px-7">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                disabled={pending}
                className="min-h-11 w-full rounded-none sm:w-auto"
              >
                Hủy
              </Button>
              <Button
                type="submit"
                disabled={pending}
                className="min-h-11 w-full rounded-none bg-forest px-5 text-ivory hover:bg-obsidian sm:w-auto"
              >
                {pending ? <LoaderCircle aria-hidden="true" className="animate-spin" /> : null}
                {pending ? "Đang lưu…" : active ? "LƯU THAY ĐỔI" : "TẠO VOUCHER"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
