import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getSiteSettings } from "@/server/queries/public";

const COPYRIGHT_YEAR = 2026;

const footerNavigation = [
  { href: "/shop", label: "Khám phá cửa hàng" },
  { href: "/cart", label: "Giỏ hàng" },
  { href: "/track-order", label: "Theo dõi đơn hàng" },
  { href: "/account", label: "Tài khoản của tôi" },
] as const;

export async function SiteFooter() {
  const settings = await getSiteSettings();
  const telephone = settings.hotline.replace(/[^\d+]/g, "");

  return (
    <footer className="bg-obsidian text-ivory">
      <div className="mx-auto w-full max-w-7xl px-5 pt-14 pb-7 sm:px-8 sm:pt-16 lg:px-10">
        <div className="grid gap-12 border-b border-ivory/15 pb-12 md:grid-cols-[1.2fr_0.8fr_0.8fr_1fr] md:gap-10">
          <div className="max-w-sm">
            <Link
              href="/"
              aria-label={`${settings.siteName} — về trang chủ`}
              className="inline-flex min-h-11 items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-champagne"
            >
              <span aria-hidden="true" className="h-7 w-px bg-champagne" />
              <span className="font-display text-4xl leading-none font-medium tracking-[0.04em]">
                {settings.siteName}
              </span>
            </Link>
            <p className="mt-5 max-w-xs text-sm leading-7 text-ivory/70">
              Gaming gear tinh tuyển, dành cho những người trân trọng hiệu năng
              và độ chính xác trong từng thao tác.
            </p>
          </div>

          <nav aria-label="Liên kết cửa hàng" className="flex flex-col items-start">
            <h2 className="mb-4 font-mono text-[0.65rem] tracking-[0.2em] text-champagne">
              CỬA HÀNG
            </h2>
            {footerNavigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex min-h-10 items-center gap-2 text-sm text-ivory/75 transition-colors hover:text-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne"
              >
                {item.label}
                <ArrowUpRight aria-hidden="true" className="size-3.5" />
              </Link>
            ))}
          </nav>

          <nav aria-label="Hỗ trợ" className="flex flex-col items-start">
            <h2 className="mb-4 font-mono text-[0.65rem] tracking-[0.2em] text-champagne">
              HỖ TRỢ
            </h2>
            <Link
              href="/track-order"
              className="inline-flex min-h-10 items-center gap-2 text-sm text-ivory/75 transition-colors hover:text-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne"
            >
              Tra cứu đơn hàng
              <ArrowUpRight aria-hidden="true" className="size-3.5" />
            </Link>
            <Link
              href="/account"
              className="inline-flex min-h-10 items-center gap-2 text-sm text-ivory/75 transition-colors hover:text-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne"
            >
              Tài khoản
              <ArrowUpRight aria-hidden="true" className="size-3.5" />
            </Link>
          </nav>

          <div>
            <h2 className="mb-4 font-mono text-[0.65rem] tracking-[0.2em] text-champagne">
              KẾT NỐI VỚI CHÚNG TÔI
            </h2>
            <address className="flex flex-col items-start gap-2 not-italic text-sm text-ivory/75">
              {settings.hotline ? (
                <a
                  href={`tel:${telephone}`}
                  className="inline-flex min-h-10 items-center underline-offset-4 hover:text-ivory hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne"
                >
                  Hotline: {settings.hotline}
                </a>
              ) : null}
              {settings.contactEmail ? (
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="inline-flex min-h-10 max-w-full items-center break-all underline-offset-4 hover:text-ivory hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne"
                >
                  {settings.contactEmail}
                </a>
              ) : null}
              {!settings.hotline && !settings.contactEmail ? (
                <p className="max-w-xs leading-6 text-ivory/60">
                  Thông tin liên hệ sẽ được cập nhật sớm.
                </p>
              ) : null}
            </address>
          </div>
        </div>

        <div className="flex flex-col gap-2 pt-5 text-[0.7rem] text-ivory/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© {COPYRIGHT_YEAR} {settings.siteName}. Bảo lưu mọi quyền.</p>
          <p className="font-mono tracking-[0.12em]">THIẾT KẾ CHO SỰ CHÍNH XÁC</p>
        </div>
      </div>
    </footer>
  );
}
