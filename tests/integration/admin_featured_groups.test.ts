import { describe, expect, it } from "vitest";
import { assertTestProjectSafe, createServiceClient, readTestEnv } from "./helpers";

const env = readTestEnv();

describe.skipIf(env === null)("read-only admin featured groups query", () => {
  it("selects products with their product_images without referencing a missing column", async () => {
    const service = createServiceClient(env!);
    assertTestProjectSafe(env!);
    const { error: groupError } = await service
      .from("featured_groups")
      .select(
        "id, name, description, sort_order, is_active, featured_group_products(product_id, sort_order, products(name, slug, product_images(storage_path, sort_order)))",
      )
      .order("sort_order", { ascending: true })
      .order("id", { ascending: true });

    expect(groupError, "featured-group nested query").toBeNull();

    const { data, error: productsError } = await service
      .from("catalog_products")
      .select(
        "id, name, slug, primary_image_path, price, sale_price, stock, category_id, category_name, is_active, is_featured, updated_at",
      )
      .order("updated_at", { ascending: false })
      .order("id", { ascending: false })
      .range(0, 11);

    expect(productsError, "admin product-list query").toBeNull();
    expect(data).toBeTruthy();
  });
});
