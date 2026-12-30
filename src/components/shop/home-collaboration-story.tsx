import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { getFeaturedCampaign } from "@/server/queries/featured-campaign";

export async function HomeCollaborationStory() {
  const campaign = await getFeaturedCampaign();
  const title = campaign.title.includes("×") ? campaign.title.split("×") : null;
  return (
    <section aria-labelledby="home-collaboration-title" data-home-story className="border-b border-neutral-200 bg-white py-16 text-[#111111] sm:py-24">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-16 lg:px-10">
        <div data-home-reveal>
          <h2 id="home-collaboration-title" className="max-w-xl font-display text-5xl leading-[0.98] tracking-[-0.035em] sm:text-6xl">
            {title ? <>{title[0]?.trim()} <span className="text-[#f36b2b]">×</span> {title.slice(1).join("×").trim()}</> : campaign.title}
          </h2>
          <p className="mt-5 max-w-lg text-base leading-7 text-neutral-700">{campaign.description || "Gear được tuyển chọn cho những chuyển động chính xác."}</p>
          <Link href="/featured" className="mt-7 inline-flex min-h-12 items-center gap-3 border border-[#111111] px-5 text-sm font-semibold transition-colors hover:bg-[#111111] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f36b2b]">
            Khám phá bộ sưu tập <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
        <div data-home-reveal role={campaign.imageUrl ? "img" : undefined} aria-label={campaign.imageUrl ? campaign.title : undefined} className="relative flex min-h-64 items-center justify-center overflow-hidden border border-[#f36b2b]/50 bg-neutral-50 px-6 py-12 text-center sm:min-h-80">
          {campaign.imageUrl ? <Image src={campaign.imageUrl} alt="" fill unoptimized sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover" /> : <><span aria-hidden="true" className="absolute inset-3 border border-neutral-200" /><p className="relative text-sm font-semibold tracking-wider text-neutral-700">Hình ảnh bộ sưu tập sẽ được cập nhật</p></>}
        </div>
      </div>
    </section>
  );
}
