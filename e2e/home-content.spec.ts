import path from "node:path";
import { test, expect as baseExpect, type Locator, type Page } from "@playwright/test";
import { loginAs } from "./helpers/auth";
import {
  createE2EServiceClient,
  newE2EId,
  requireE2EEnv,
  type E2EServiceClient,
} from "./helpers/env";
import {
  cleanupT502Data,
  countT502Remaining,
  createT502TestProduct,
} from "./helpers/t502";

const expect = baseExpect.configure({ timeout: 20_000 });

const FIXTURE_PNG = path.join(
  process.cwd(),
  "e2e",
  "fixtures",
  "sample-product.png",
);
const MEDIA_BUCKET = "media";
const BANNER_TITLE_PREFIX = "T715 Banner ";
const FEATURED_NAME_PREFIX = "T715 Group ";
const EDITORIAL_SLUG_PREFIX = "t715-home-";
const PRODUCT_SCOPE = "t502-t715-";
const SAFE_MEDIA_PATH = /^(banners|editorial)\/[A-Za-z0-9._-]+$/;

const runId = newE2EId();

const state = {
  /** 2 banner hero, sort_order 0/1 để A luôn đứng trước B (prefix chung `T715 Banner `). */
  banners: [
    {
      title: `${BANNER_TITLE_PREFIX}A ${runId}`,
      subtitle: `Phụ đề banner A T715 ${runId}`,
      sortOrder: 0,
    },
    {
      title: `${BANNER_TITLE_PREFIX}B ${runId}`,
      subtitle: `Phụ đề banner B T715 ${runId}`,
      sortOrder: 1,
    },
  ],
  /** 2 nhóm nổi bật, sort_order 0/1 để A luôn đứng trước B (prefix chung `T715 Group `). */
  featuredGroups: [
    {
      name: `${FEATURED_NAME_PREFIX}A ${runId}`,
      description: `Mô tả nhóm A T715 ${runId}`,
      sortOrder: 0,
    },
    {
      name: `${FEATURED_NAME_PREFIX}B ${runId}`,
      description: `Mô tả nhóm B T715 ${runId}`,
      sortOrder: 1,
    },
  ],
  draftTitle: `T715 Nháp ${runId}`,
  draftSlug: `${EDITORIAL_SLUG_PREFIX}nhap-${runId}`,
  draftExcerpt: `Tóm tắt bài nháp T715 ${runId}`,
  draftBody: `## Ghi chú nháp\n\nNội dung nháp T715 ${runId}.`,
  publishedTitle: `T715 Xuất bản ${runId}`,
  publishedSlug: `${EDITORIAL_SLUG_PREFIX}xuat-ban-${runId}`,
  publishedExcerpt: `Tóm tắt bài viết T715 ${runId}`,
  publishedBody: `## Nội dung chính\n\nBài viết T715 ${runId} cho kiểm thử xuất bản.\n\n- **Chính xác**\n- Ổn định`,
  /** Mọi storage path do spec này tạo (kể cả khi lưu DB thất bại). */
  mediaPaths: new Set<string>(),
  removedPaths: new Set<string>(),
};

function assertNoError(error: { message: string } | null, context: string): void {
  if (error) {
    throw new Error(`${context}: ${error.message}`);
  }
}

type BannerRecord = {
  id: string;
  title: string;
  subtitle: string | null;
  image_path: string;
  href: string | null;
  sort_order: number;
  is_active: boolean;
};

async function getBannerByTitle(
  service: E2EServiceClient,
  title: string,
): Promise<BannerRecord | null> {
  const { data, error } = await service
    .from("home_banners")
    .select("id, title, subtitle, image_path, href, sort_order, is_active")
    .eq("title", title)
    .maybeSingle();
  assertNoError(error, "Đọc banner T-715");
  return data;
}

type EditorialRecord = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  body: string;
  cover_path: string | null;
  status: string;
  published_at: string | null;
};

async function getEditorialBySlug(
  service: E2EServiceClient,
  slug: string,
): Promise<EditorialRecord | null> {
  const { data, error } = await service
    .from("editorial_posts")
    .select("id, slug, title, excerpt, body, cover_path, status, published_at")
    .eq("slug", slug)
    .maybeSingle();
  assertNoError(error, `Đọc bài viết T-715 theo slug "${slug}"`);
  return data;
}

type FeaturedGroupRecord = {
  id: string;
  name: string;
  description: string | null;
  sort_order: number;
  is_active: boolean;
  products: { product_id: string; sort_order: number }[];
};

async function getFeaturedGroupByName(
  service: E2EServiceClient,
  name: string,
): Promise<FeaturedGroupRecord | null> {
  const { data: group, error } = await service
    .from("featured_groups")
    .select("id, name, description, sort_order, is_active")
    .eq("name", name)
    .maybeSingle();
  assertNoError(error, "Đọc nhóm nổi bật T-715");
  if (!group) return null;

  const { data: links, error: linksError } = await service
    .from("featured_group_products")
    .select("product_id, sort_order")
    .eq("group_id", group.id)
    .order("sort_order", { ascending: true });
  assertNoError(linksError, "Đọc sản phẩm của nhóm nổi bật T-715");

  return {
    ...group,
    products: (links ?? []).map((link) => ({
      product_id: link.product_id,
      sort_order: link.sort_order,
    })),
  };
}

function extractMediaPath(src: string): string | null {
  let candidate = src;
  try {
    const parsed = new URL(src, "http://e2e.local");
    const innerUrl = parsed.searchParams.get("url");
    if (innerUrl) candidate = innerUrl;
  } catch {
    return null;
  }

  try {
    const pathname = new URL(candidate, "http://e2e.local").pathname;
    const marker = `/storage/v1/object/public/${MEDIA_BUCKET}/`;
    const markerIndex = pathname.indexOf(marker);
    if (markerIndex === -1) return null;
    const decoded = decodeURIComponent(pathname.slice(markerIndex + marker.length));
    return SAFE_MEDIA_PATH.test(decoded) ? decoded : null;
  } catch {
    return null;
  }
}

async function captureUploadedMediaPath(locator: Locator, label: string): Promise<string> {
  await expect(locator).toBeVisible();
  const src = await locator.getAttribute("src");
  const mediaPath = src ? extractMediaPath(src) : null;
  if (!mediaPath) {
    throw new Error(`Không đọc được storage path từ ảnh xem trước ${label}.`);
  }
  state.mediaPaths.add(mediaPath);
  return mediaPath;
}

async function storageObjectExists(
  service: E2EServiceClient,
  mediaPath: string,
): Promise<boolean> {
  const { data } = await service.storage.from(MEDIA_BUCKET).exists(mediaPath);
  return data;
}

async function createFeaturedGroupViaAdmin(
  page: Page,
  input: { name: string; description: string; sortOrder: number; productName: string },
): Promise<void> {
  await page.goto("/admin/featured");
  await expect(
    page.getByRole("heading", { level: 1, name: "Nhóm nổi bật", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "THÊM NHÓM", exact: true }).click();
  const featuredDialog = page.getByRole("dialog");
  await expect(featuredDialog).toBeVisible();
  await featuredDialog.locator("#featured-name").fill(input.name);
  await featuredDialog.locator("#featured-description").fill(input.description);
  await featuredDialog.locator("#featured-sort-order").fill(String(input.sortOrder));
  await featuredDialog.locator("#featured-search").fill(input.productName);

  const searchList = featuredDialog.locator('ul[aria-label="Kết quả tìm kiếm sản phẩm"]');
  const productOption = searchList.locator("button").filter({ hasText: input.productName });
  await expect(productOption).toBeVisible();
  await productOption.click();
  await expect(productOption).toHaveAttribute("aria-pressed", "true");

  const selectedList = featuredDialog.locator('ul[aria-label="Sản phẩm đã chọn"]');
  await expect(selectedList.getByText(input.productName, { exact: true })).toBeVisible();
  await featuredDialog.getByRole("button", { name: "TẠO NHÓM", exact: true }).click();
  await expect(featuredDialog).toBeHidden();
}

async function createBannerViaAdmin(
  page: Page,
  input: { title: string; subtitle: string; href: string; sortOrder: number },
): Promise<string> {
  await page.goto("/admin/banners");
  await expect(
    page.getByRole("heading", { level: 1, name: "Banner trang chủ", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "THÊM BANNER", exact: true }).click();
  const bannerDialog = page.getByRole("dialog");
  await expect(bannerDialog).toBeVisible();
  await bannerDialog.locator("#banner-title").fill(input.title);
  await bannerDialog.locator("#banner-subtitle").fill(input.subtitle);
  await bannerDialog.locator("#banner-href").fill(input.href);
  await bannerDialog.locator("#banner-sort-order").fill(String(input.sortOrder));
  await bannerDialog.locator("#banner-image").setInputFiles(FIXTURE_PNG);
  const previewPath = await captureUploadedMediaPath(
    bannerDialog.getByAltText("Xem trước ảnh banner"),
    `banner ${input.title}`,
  );
  const createBannerButton = bannerDialog.getByRole("button", {
    name: "TẠO BANNER",
    exact: true,
  });
  await expect(createBannerButton).toBeEnabled();
  await createBannerButton.click();
  await expect(bannerDialog).toBeHidden();
  return previewPath;
}

/** Slide hero active: `aria-hidden="false"`, không inert; slide ẩn: `aria-hidden="true"` + `inert`. */
async function expectSlideState(slide: Locator, state: "active" | "hidden"): Promise<void> {
  await expect(slide).toHaveAttribute("aria-hidden", state === "active" ? "false" : "true");
  await expect(slide).toHaveJSProperty("inert", state === "hidden");
}

/**
 * Chờ track hero cuộn xong tới slide (scroll-smooth + handleScroll có thể tạm đổi index
 * giữa animation); poll scrollLeft theo đúng công thức `offsetLeft` của hero-banner.tsx.
 */
async function expectHeroSettledOn(slide: Locator): Promise<void> {
  await expect
    .poll(
      async () =>
        slide.evaluate((node) => {
          const track = node.parentElement;
          if (!(track instanceof HTMLElement)) return null;
          const target = (node as HTMLElement).offsetLeft - track.offsetLeft;
          return Math.abs(track.scrollLeft - target) <= 2;
        }),
      { timeout: 10_000, message: "Hero phải cuộn xong tới slide đang active" },
    )
    .toBe(true);
}

/**
 * Regression M1 (T-716): panel active phải nằm trọn trong container `overflow-hidden`.
 * Panel là con của track, track là con của container (panel -> .. -> ..).
 * Poll tới khi transition translateX kết thúc; bug cũ làm panel rộng gấp đôi container.
 */
async function expectPanelWithinContainer(panel: Locator, label: string): Promise<void> {
  const container = panel.locator("xpath=../..");
  await expect
    .poll(
      async () => {
        const [panelBox, containerBox] = await Promise.all([
          panel.boundingBox(),
          container.boundingBox(),
        ]);
        if (!panelBox || !containerBox) return null;
        return {
          leftInside: panelBox.x >= containerBox.x - 1,
          rightInside: panelBox.x + panelBox.width <= containerBox.x + containerBox.width + 1,
          widthMatches: Math.abs(panelBox.width - containerBox.width) <= 2,
        };
      },
      { timeout: 10_000, message: `Panel "${label}" phải nằm trọn trong container` },
    )
    .toEqual({ leftInside: true, rightInside: true, widthMatches: true });
}

/**
 * Dọn đúng dữ liệu của spec này theo marker prefix:
 * - banner có title bắt đầu `T715 Banner `
 * - editorial post có slug bắt đầu `t715-home-`
 * - featured group có name bắt đầu `T715 Group `
 * - sản phẩm/danh mục test có slug bắt đầu `t502-t715-` (helper T-502)
 * - object Storage đã upload trong bucket `media` (banners/, editorial/)
 * Không bao giờ xoá seed hoặc dữ liệu khác.
 */
async function cleanupHomeContent(service: E2EServiceClient): Promise<void> {
  const bannersQuery = await service
    .from("home_banners")
    .select("id, image_path")
    .like("title", `${BANNER_TITLE_PREFIX}%`);
  assertNoError(bannersQuery.error, "Đọc banner T-715 để dọn dữ liệu");
  const banners = bannersQuery.data ?? [];
  for (const banner of banners) {
    if (banner.image_path && SAFE_MEDIA_PATH.test(banner.image_path)) {
      state.mediaPaths.add(banner.image_path);
    }
  }
  if (banners.length > 0) {
    const { error } = await service
      .from("home_banners")
      .delete()
      .in("id", banners.map((banner) => banner.id));
    assertNoError(error, "Xóa banner T-715");
  }

  const postsQuery = await service
    .from("editorial_posts")
    .select("id, cover_path")
    .like("slug", `${EDITORIAL_SLUG_PREFIX}%`);
  assertNoError(postsQuery.error, "Đọc bài viết T-715 để dọn dữ liệu");
  const posts = postsQuery.data ?? [];
  for (const post of posts) {
    if (post.cover_path && SAFE_MEDIA_PATH.test(post.cover_path)) {
      state.mediaPaths.add(post.cover_path);
    }
  }
  if (posts.length > 0) {
    const { error } = await service
      .from("editorial_posts")
      .delete()
      .in("id", posts.map((post) => post.id));
    assertNoError(error, "Xóa bài viết T-715");
  }

  const groupsQuery = await service
    .from("featured_groups")
    .select("id")
    .like("name", `${FEATURED_NAME_PREFIX}%`);
  assertNoError(groupsQuery.error, "Đọc nhóm nổi bật T-715 để dọn dữ liệu");
  const groupIds = (groupsQuery.data ?? []).map((group) => group.id);
  if (groupIds.length > 0) {
    const { error: linksError } = await service
      .from("featured_group_products")
      .delete()
      .in("group_id", groupIds);
    assertNoError(linksError, "Xóa sản phẩm của nhóm nổi bật T-715");
    const { error: groupsError } = await service
      .from("featured_groups")
      .delete()
      .in("id", groupIds);
    assertNoError(groupsError, "Xóa nhóm nổi bật T-715");
  }

  await cleanupT502Data(service, PRODUCT_SCOPE);

  const pendingPaths = [...state.mediaPaths].filter(
    (mediaPath) => !state.removedPaths.has(mediaPath),
  );
  if (pendingPaths.length > 0) {
    const { error } = await service.storage.from(MEDIA_BUCKET).remove(pendingPaths);
    assertNoError(error, "Xóa object Storage media của dữ liệu T-715");
    for (const mediaPath of pendingPaths) {
      if (await storageObjectExists(service, mediaPath)) {
        throw new Error(`Object Storage "${mediaPath}" vẫn tồn tại sau khi xóa.`);
      }
      state.removedPaths.add(mediaPath);
    }
  }
}

test.describe("T-715 — admin CRUD nội dung trang chủ (banner, featured, editorial)", () => {
  test.describe.configure({ mode: "serial" });
  test.use({ navigationTimeout: 60_000, actionTimeout: 20_000 });

  let service: E2EServiceClient | null = null;

  function requireService(): E2EServiceClient {
    if (!service) {
      throw new Error("E2E service client chưa được khởi tạo (beforeAll chưa chạy).");
    }
    return service;
  }

  test.beforeEach(() => {
    test.setTimeout(300_000);
  });

  test.beforeAll(async () => {
    const env = requireE2EEnv();
    service = createE2EServiceClient(env);
    // Dọn dữ liệu còn sót từ lần chạy trước của chính spec này (chỉ theo prefix T-715).
    await cleanupHomeContent(service);
  });

  test.afterAll(async () => {
    if (!service) return;
    await cleanupHomeContent(service);

    const [banners, posts, groups, t502Remaining] = await Promise.all([
      service
        .from("home_banners")
        .select("id", { count: "exact", head: true })
        .like("title", `${BANNER_TITLE_PREFIX}%`),
      service
        .from("editorial_posts")
        .select("id", { count: "exact", head: true })
        .like("slug", `${EDITORIAL_SLUG_PREFIX}%`),
      service
        .from("featured_groups")
        .select("id", { count: "exact", head: true })
        .like("name", `${FEATURED_NAME_PREFIX}%`),
      countT502Remaining(service, PRODUCT_SCOPE),
    ]);
    assertNoError(banners.error, "Đếm banner T-715 còn sót");
    assertNoError(posts.error, "Đếm bài viết T-715 còn sót");
    assertNoError(groups.error, "Đếm nhóm nổi bật T-715 còn sót");

    expect(banners.count ?? 0).toBe(0);
    expect(posts.count ?? 0).toBe(0);
    expect(groups.count ?? 0).toBe(0);
    expect(t502Remaining).toEqual({
      orders: 0,
      products: 0,
      categories: 0,
      brands: 0,
      authUsers: 0,
    });

    const unremovedPaths = [...state.mediaPaths].filter(
      (mediaPath) => !state.removedPaths.has(mediaPath),
    );
    expect(unremovedPaths).toEqual([]);
    for (const mediaPath of state.mediaPaths) {
      expect(await storageObjectExists(service, mediaPath)).toBe(false);
    }
  });

  test("admin tạo 2 banner + featured group + editorial; hero điều hướng next/prev, draft ẩn, tắt cả 2 banner → hero fallback", async ({
    page,
  }) => {
    const db = requireService();

    try {
      // Sản phẩm test riêng (service role, prefix t502-t715-) cho từng nhóm nổi bật.
      const productA = await createT502TestProduct(db, {
        scope: PRODUCT_SCOPE,
        id: `${runId}-a`,
        price: 715_000,
        stock: 7,
      });
      const productB = await createT502TestProduct(db, {
        scope: PRODUCT_SCOPE,
        id: `${runId}-b`,
        price: 716_000,
        stock: 5,
      });
      expect(productA.slug.startsWith(PRODUCT_SCOPE)).toBe(true);
      expect(productB.slug.startsWith(PRODUCT_SCOPE)).toBe(true);

      // --- 1. Editorial draft qua UI admin ---
      await loginAs(page, "admin", { next: "/admin/editorial/new" });
      await expect(
        page.getByRole("heading", { level: 1, name: "Bài viết mới", exact: true }),
      ).toBeVisible();
      await page.locator("#editorial-title").fill(state.draftTitle);
      await page.locator("#editorial-slug").fill(state.draftSlug);
      await page.locator("#editorial-excerpt").fill(state.draftExcerpt);
      await page.locator("#editorial-body").fill(state.draftBody);
      await page.getByRole("button", { name: "LƯU NHÁP", exact: true }).click();
      await page.waitForURL((url) => url.pathname === "/admin/editorial");
      await expect(
        page.getByRole("heading", { level: 1, name: "Bài viết", exact: true }),
      ).toBeVisible();

      await expect
        .poll(async () => (await getEditorialBySlug(db, state.draftSlug))?.status ?? null, {
          timeout: 25_000,
        })
        .toBe("draft");
      const draftPost = await getEditorialBySlug(db, state.draftSlug);
      expect(draftPost).not.toBeNull();
      expect(draftPost).toMatchObject({
        title: state.draftTitle,
        excerpt: state.draftExcerpt,
        body: state.draftBody,
        status: "draft",
        published_at: null,
      });

      const editorialList = page.locator('ul[aria-label="Danh sách bài viết"]');
      const draftItem = editorialList.locator("li").filter({ hasText: state.draftTitle });
      await expect(draftItem).toBeVisible();
      await expect(draftItem.getByText("Nháp", { exact: true })).toBeVisible();

      // --- 2. Editorial published qua UI admin (kèm upload ảnh bìa PNG) ---
      await page.goto("/admin/editorial/new");
      await expect(
        page.getByRole("heading", { level: 1, name: "Bài viết mới", exact: true }),
      ).toBeVisible();
      await page.locator("#editorial-title").fill(state.publishedTitle);
      await page.locator("#editorial-slug").fill(state.publishedSlug);
      await page.locator("#editorial-excerpt").fill(state.publishedExcerpt);
      await page.locator("#editorial-body").fill(state.publishedBody);
      await page.locator("#editorial-cover").setInputFiles(FIXTURE_PNG);
      const coverPreviewPath = await captureUploadedMediaPath(
        page.getByAltText("Xem trước ảnh bìa"),
        "ảnh bìa editorial",
      );
      const publishButton = page.getByRole("button", { name: "XUẤT BẢN", exact: true });
      await expect(publishButton).toBeEnabled();
      await publishButton.click();
      await page.waitForURL((url) => url.pathname === "/admin/editorial");

      await expect
        .poll(async () => (await getEditorialBySlug(db, state.publishedSlug))?.status ?? null, {
          timeout: 25_000,
        })
        .toBe("published");
      const publishedPost = await getEditorialBySlug(db, state.publishedSlug);
      if (!publishedPost) {
        throw new Error(`Không tìm thấy bài viết "${state.publishedSlug}" trong DB sau khi lưu.`);
      }
      expect(publishedPost).toMatchObject({
        title: state.publishedTitle,
        excerpt: state.publishedExcerpt,
        body: state.publishedBody,
        status: "published",
        cover_path: coverPreviewPath,
      });
      expect(publishedPost.published_at).toEqual(expect.any(String));
      expect(coverPreviewPath).toMatch(/^editorial\/[0-9a-f-]+\.png$/);
      expect(publishedPost.cover_path).toMatch(/^editorial\/[0-9a-f-]+\.png$/);
      expect(await storageObjectExists(db, coverPreviewPath)).toBe(true);

      const publishedItem = editorialList.locator("li").filter({ hasText: state.publishedTitle });
      await expect(publishedItem).toBeVisible();
      await expect(publishedItem.getByText("Đã xuất bản", { exact: true })).toBeVisible();

      // --- 3. Hai nhóm nổi bật qua UI admin (sort_order 0/1, mỗi nhóm 1 sản phẩm test) ---
      const featuredFixtures = [
        { ...state.featuredGroups[0], product: productA },
        { ...state.featuredGroups[1], product: productB },
      ];
      for (const fixture of featuredFixtures) {
        await createFeaturedGroupViaAdmin(page, {
          name: fixture.name,
          description: fixture.description,
          sortOrder: fixture.sortOrder,
          productName: fixture.product.name,
        });

        await expect
          .poll(async () => (await getFeaturedGroupByName(db, fixture.name))?.id ?? null, {
            timeout: 25_000,
          })
          .not.toBeNull();
        const savedGroup = await getFeaturedGroupByName(db, fixture.name);
        if (!savedGroup) {
          throw new Error(`Không tìm thấy nhóm "${fixture.name}" trong DB sau khi lưu.`);
        }
        expect(savedGroup).toMatchObject({
          name: fixture.name,
          description: fixture.description,
          sort_order: fixture.sortOrder,
          is_active: true,
        });
        expect(savedGroup.products).toEqual([{ product_id: fixture.product.id, sort_order: 0 }]);
      }

      const groupList = page.locator('ul[aria-label="Danh sách nhóm nổi bật"]');
      for (const group of state.featuredGroups) {
        const groupItem = groupList.locator("li").filter({ hasText: group.name });
        await expect(groupItem).toBeVisible();
        await expect(groupItem.getByText(/1 sản phẩm/)).toBeVisible();
      }

      // --- 4. Trang chủ: hero fallback (chưa có banner), editorial + featured xuất hiện, draft không lộ ---
      await page.goto("/");
      await expect(
        page.getByRole("heading", {
          level: 1,
          name: /Chính xác trong\s+từng chuyển động\./,
        }),
      ).toBeVisible();

      const editorialSection = page.locator('section[aria-labelledby="home-editorial-heading"]');
      await expect(editorialSection).toBeVisible();
      const publishedLink = editorialSection.locator(`a[href="/editorial/${state.publishedSlug}"]`);
      await expect(publishedLink).toBeVisible();
      await expect(
        publishedLink.getByRole("heading", {
          level: 3,
          name: state.publishedTitle,
          exact: true,
        }),
      ).toBeVisible();
      await expect(publishedLink.getByText(state.publishedExcerpt, { exact: true })).toBeVisible();
      await expect(page.getByText(state.draftTitle, { exact: true })).toHaveCount(0);

      const tabList = page.getByRole("tablist", { name: "Nhóm sản phẩm nổi bật" });
      await expect(tabList).toBeVisible();
      const groupA = state.featuredGroups[0];
      const groupB = state.featuredGroups[1];
      const tabA = tabList.getByRole("tab", { name: groupA.name, exact: true });
      const tabB = tabList.getByRole("tab", { name: groupB.name, exact: true });
      await expect(tabA).toBeVisible();
      await expect(tabB).toBeVisible();

      // T-716: panel inactive dùng aria-hidden="true" + inert thay `hidden`; panel active aria-hidden="false".
      const activePanel = page.locator('[role="tabpanel"][aria-hidden="false"]');

      await tabA.click();
      await expect(tabA).toHaveAttribute("aria-selected", "true");
      await expect(tabB).toHaveAttribute("aria-selected", "false");
      await expect(activePanel).toHaveCount(1);
      await expect(activePanel).toContainText(groupA.description);
      await expect(activePanel).not.toContainText(groupB.description);
      const featuredProductLinkA = activePanel.locator(`a[href="/product/${productA.slug}"]`);
      await expect(featuredProductLinkA).toBeVisible();
      await expect(
        featuredProductLinkA.getByRole("heading", { name: productA.name, exact: true }),
      ).toBeVisible();
      await expectPanelWithinContainer(activePanel, "nhóm A");

      await tabB.click();
      await expect(tabB).toHaveAttribute("aria-selected", "true");
      await expect(tabA).toHaveAttribute("aria-selected", "false");
      await expect(activePanel).toHaveCount(1);
      await expect(activePanel).toContainText(groupB.description);
      await expect(activePanel).not.toContainText(groupA.description);
      const featuredProductLinkB = activePanel.locator(`a[href="/product/${productB.slug}"]`);
      await expect(featuredProductLinkB).toBeVisible();
      await expect(
        featuredProductLinkB.getByRole("heading", { name: productB.name, exact: true }),
      ).toBeVisible();
      await expectPanelWithinContainer(activePanel, "nhóm B");

      const panelAId = await tabA.getAttribute("aria-controls");
      if (!panelAId) throw new Error("Tab nhóm A thiếu thuộc tính aria-controls.");
      const hiddenPanelA = page.locator(`[id="${panelAId}"]`);
      await expect(hiddenPanelA).toHaveAttribute("aria-hidden", "true");
      await expect(hiddenPanelA).toHaveJSProperty("inert", true);

      await tabA.click();
      await expect(tabA).toHaveAttribute("aria-selected", "true");
      await expect(tabB).toHaveAttribute("aria-selected", "false");
      await expect(activePanel).toContainText(groupA.description);
      await expect(activePanel).not.toContainText(groupB.description);
      const featuredProductLinkA2 = activePanel.locator(`a[href="/product/${productA.slug}"]`);
      await expect(featuredProductLinkA2).toBeVisible();
      await expect(
        featuredProductLinkA2.getByRole("heading", { name: productA.name, exact: true }),
      ).toBeVisible();
      await expectPanelWithinContainer(activePanel, "nhóm A sau khi quay lại");

      // Trang chi tiết editorial published hiển thị; draft theo slug đoán được vẫn UI 404.
      await publishedLink.click();
      await page.waitForURL((url) => url.pathname === `/editorial/${state.publishedSlug}`);
      await expect(
        page.getByRole("heading", { level: 1, name: state.publishedTitle, exact: true }),
      ).toBeVisible();
      await expect(
        page.getByRole("heading", { level: 2, name: "Nội dung chính", exact: true }),
      ).toBeVisible();
      await expect(
        page.getByText(`Bài viết T715 ${runId} cho kiểm thử xuất bản.`, { exact: true }),
      ).toBeVisible();

      await page.goto(`/editorial/${state.draftSlug}`);
      await expect(page.getByText(/404\s*\/\s*KHÔNG TÌM THẤY/).first()).toBeVisible();
      await expect(
        page.getByRole("heading", {
          level: 1,
          name: "Trang này chưa được tìm thấy.",
          exact: true,
        }),
      ).toBeVisible();
      await expect(page.getByText(state.draftTitle, { exact: true })).toHaveCount(0);

      // --- 5. Hai banner hero qua UI admin (upload PNG) → hiển thị + điều hướng trên trang chủ ---
      const savedBanners: { title: string; imagePath: string }[] = [];
      for (const banner of state.banners) {
        const previewPath = await createBannerViaAdmin(page, {
          title: banner.title,
          subtitle: banner.subtitle,
          href: "/shop",
          sortOrder: banner.sortOrder,
        });

        await expect
          .poll(async () => (await getBannerByTitle(db, banner.title))?.image_path ?? null, {
            timeout: 25_000,
          })
          .not.toBeNull();
        const savedBanner = await getBannerByTitle(db, banner.title);
        if (!savedBanner) {
          throw new Error(`Không tìm thấy banner "${banner.title}" trong DB sau khi lưu.`);
        }
        expect(savedBanner).toMatchObject({
          title: banner.title,
          subtitle: banner.subtitle,
          href: "/shop",
          sort_order: banner.sortOrder,
          is_active: true,
          image_path: previewPath,
        });
        expect(savedBanner.image_path).toMatch(/^banners\/[0-9a-f-]+\.png$/);
        expect(await storageObjectExists(db, savedBanner.image_path)).toBe(true);
        savedBanners.push({ title: banner.title, imagePath: savedBanner.image_path });
      }
      expect(new Set(savedBanners.map((banner) => banner.imagePath)).size).toBe(2);

      const bannerList = page.locator('ul[aria-label="Danh sách banner"]');
      for (const banner of state.banners) {
        const bannerItem = bannerList.locator("li").filter({ hasText: banner.title });
        await expect(bannerItem).toBeVisible();
        await expect(bannerItem.getByText("Đang bật", { exact: true })).toBeVisible();
      }

      await page.goto("/");
      const heroSection = page.locator('section[aria-label="Banner khuyến mãi"]');
      await expect(heroSection).toBeVisible();
      const [bannerA, bannerB] = state.banners;
      const slideA = heroSection.locator("li").filter({ hasText: bannerA.title });
      const slideB = heroSection.locator("li").filter({ hasText: bannerB.title });
      await expect(slideA).toHaveCount(1);
      await expect(slideB).toHaveCount(1);
      for (const banner of state.banners) {
        const slide = heroSection.locator("li").filter({ hasText: banner.title });
        await expect(
          slide.getByRole("heading", { level: 2, name: banner.title, exact: true }),
        ).toBeVisible();
        await expect(slide.getByText(banner.subtitle, { exact: true })).toBeVisible();
        await expect(slide.locator('a[href="/shop"]')).toBeVisible();
        await expect(slide.getByText("Khám phá ngay", { exact: true })).toBeVisible();
      }
      // sort_order 0 đứng trước sort_order 1 trong DOM (chỉ so 2 banner của spec).
      const slideTitles = await heroSection.locator("li h2").allTextContents();
      expect(slideTitles.indexOf(bannerA.title)).toBeGreaterThanOrEqual(0);
      expect(slideTitles.indexOf(bannerA.title)).toBeLessThan(slideTitles.indexOf(bannerB.title));
      await expect(page.locator("#home-title")).toHaveCount(0);

      // Nút điều hướng trong hero (md:flex) — hover để hero tạm dừng auto-rotate 6s.
      const nextButton = heroSection.getByRole("button", { name: "Banner tiếp theo" });
      const prevButton = heroSection.getByRole("button", { name: "Banner trước" });
      await expect(nextButton).toBeVisible();
      await expect(prevButton).toBeVisible();
      await nextButton.hover();

      // Chỉ 1 slide active; đọc slide active ban đầu (không giả định auto-rotate chưa chạy).
      await expect(heroSection.locator('li[aria-hidden="false"]')).toHaveCount(1);
      const aActiveFirst = (await slideA.getAttribute("aria-hidden")) === "false";
      const firstSlide = aActiveFirst ? slideA : slideB;
      const secondSlide = aActiveFirst ? slideB : slideA;
      await expectSlideState(firstSlide, "active");
      await expectSlideState(secondSlide, "hidden");

      await nextButton.click();
      await expectHeroSettledOn(secondSlide);
      await expectSlideState(secondSlide, "active");
      await expectSlideState(firstSlide, "hidden");
      await expect(heroSection.locator('li[aria-hidden="false"]')).toHaveCount(1);

      await prevButton.click();
      await expectHeroSettledOn(firstSlide);
      await expectSlideState(firstSlide, "active");
      await expectSlideState(secondSlide, "hidden");
      await expect(heroSection.locator('li[aria-hidden="false"]')).toHaveCount(1);

      // --- 6. Tắt cả 2 banner qua UI admin → trang chủ quay lại hero fallback ---
      for (const banner of state.banners) {
        await page.goto("/admin/banners");
        await expect(
          page.getByRole("heading", { level: 1, name: "Banner trang chủ", exact: true }),
        ).toBeVisible();
        const editRow = page
          .locator('ul[aria-label="Danh sách banner"] li')
          .filter({ hasText: banner.title });
        await expect(editRow.getByText("Đang bật", { exact: true })).toBeVisible();
        await editRow.getByRole("button", { name: "Sửa", exact: true }).click();
        const editDialog = page.getByRole("dialog");
        await expect(editDialog).toBeVisible();
        await expect(editDialog.locator("#banner-title")).toHaveValue(banner.title);
        const activeSwitch = editDialog.getByRole("switch", { name: "Bật hiển thị" });
        await expect(activeSwitch).toHaveAttribute("aria-checked", "true");
        await activeSwitch.click();
        await expect(activeSwitch).toHaveAttribute("aria-checked", "false");
        await editDialog.getByRole("button", { name: "LƯU THAY ĐỔI", exact: true }).click();
        await expect(editDialog).toBeHidden();

        await expect
          .poll(async () => (await getBannerByTitle(db, banner.title))?.is_active ?? null, {
            timeout: 25_000,
          })
          .toBe(false);
        await expect(editRow.getByText("Đang tắt", { exact: true })).toBeVisible();
      }

      await page.goto("/");
      await expect(
        page.getByRole("heading", {
          level: 1,
          name: /Chính xác trong\s+từng chuyển động\./,
        }),
      ).toBeVisible();
      const fallbackHero = page.locator('section[aria-labelledby="home-title"]');
      await expect(fallbackHero).toBeVisible();
      await expect(
        fallbackHero.getByRole("link", { name: /Khám phá cửa hàng/ }),
      ).toBeVisible();
      await expect(page.locator('section[aria-label="Banner khuyến mãi"]')).toHaveCount(0);
    } finally {
      await cleanupHomeContent(db);
    }
  });
});
