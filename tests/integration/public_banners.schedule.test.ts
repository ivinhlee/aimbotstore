import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import {
  assertNoError,
  assertTestProjectSafe,
  createAnonClient,
  createServiceClient,
  readTestEnv,
  shortId,
  type DbClient,
  type TestEnv,
} from "./helpers";
import { bannerWindowFilter } from "@/server/queries/public";

vi.mock("server-only", () => ({}));

const env = readTestEnv();
const prefix = `t711-${shortId()}`;
const projection = "id, title, subtitle, image_path, href, sort_order";

describe.skipIf(env === null)("public home banner schedule query", () => {
  const testEnv = env as TestEnv;
  let service: DbClient | null = null;
  let anon: DbClient | null = null;

  beforeAll(() => {
    assertTestProjectSafe(testEnv);
    service = createServiceClient(testEnv);
    anon = createAnonClient(testEnv);
    if (!anon) throw new Error("SUPABASE_TEST_ANON_KEY is required for public banner integration tests.");
  });

  afterAll(async () => {
    if (!service) return;
    const { error } = await service.from("home_banners").delete().like("title", `${prefix}%`);
    assertNoError(error, "cleanup T-711 test banners");
  });

  it("filters schedule and inactive rows, retains null boundaries, sorts, and exposes only public fields", async () => {
    const now = new Date().toISOString();
    const future = new Date(Date.now() + 60_000).toISOString();
    const past = new Date(Date.now() - 60_000).toISOString();
    const fixtures = [
      { title: `${prefix}-future`, image_path: "banners/t711-future.png", sort_order: 0, is_active: true, starts_at: future, ends_at: null },
      { title: `${prefix}-past-end`, image_path: "banners/t711-past.png", sort_order: 1, is_active: true, starts_at: null, ends_at: past },
      { title: `${prefix}-equal-end`, image_path: "banners/t711-equal.png", sort_order: 2, is_active: true, starts_at: null, ends_at: now },
      { title: `${prefix}-inactive`, image_path: "banners/t711-inactive.png", sort_order: 3, is_active: false, starts_at: null, ends_at: null },
      { title: `${prefix}-window`, image_path: "banners/t711-window.png", sort_order: 5, is_active: true, starts_at: past, ends_at: future },
      { title: `${prefix}-null-start`, image_path: "banners/t711-null-start.png", sort_order: 4, is_active: true, starts_at: null, ends_at: future },
      { title: `${prefix}-null-end`, image_path: "banners/t711-null-end.png", sort_order: 6, is_active: true, starts_at: past, ends_at: null },
    ];
    const { error: insertError } = await service!.from("home_banners").insert(fixtures);
    assertNoError(insertError, "insert T-711 test banners");

    const { data, error } = await service!
      .from("home_banners")
      .select(projection)
      .like("title", `${prefix}%`)
      .eq("is_active", true)
      .or(bannerWindowFilter(now))
      .order("sort_order", { ascending: true })
      .order("id", { ascending: true });
    assertNoError(error, "query T-711 test banner schedule");

    expect(data?.map(({ title }) => title)).toEqual([
      `${prefix}-null-start`,
      `${prefix}-window`,
      `${prefix}-null-end`,
    ]);
    expect(data?.every((row) => Object.keys(row).sort().join(",") === "href,id,image_path,sort_order,subtitle,title")).toBe(true);

    const { data: publicRows, error: publicError } = await anon!
      .from("home_banners")
      .select(projection)
      .like("title", `${prefix}%`)
      .eq("is_active", true)
      .or(bannerWindowFilter(now))
      .order("sort_order", { ascending: true })
      .order("id", { ascending: true });
    assertNoError(publicError, "public RLS T-711 test banner query");
    expect(publicRows?.map(({ title }) => title)).toEqual(data?.map(({ title }) => title));
  });
});
