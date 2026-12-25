# Graph Report - project  (2026-12-26)

## Corpus Check
- 234 files · ~172,359 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 2, .example 1, .jsonc 1)

## Summary
- 1669 nodes · 4126 edges · 111 communities (84 shown, 27 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 47 edges (avg confidence: 0.94)
- Token cost: 117,618 input · 7,065 output

## Graph Freshness
- Built from commit: `e55b049a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- use-cart.ts
- queries/admin.ts
- 202612220001_schema.sql
- helpers.ts
- upload.ts
- brand-manager.tsx
- admin-products.ts
- queries/public.ts
- src_lib_utils_cn
- common.ts
- new/page.tsx
- public.orders
- Button
- domain.ts
- createClient
- product-form.tsx
- lookup-order-form.tsx
- [slug]/page.tsx
- actions/orders.ts
- components.json
- package.json
- account.ts
- src/proxy.ts
- admin/page.tsx
- actions/checkout.ts
- compilerOptions
- dependencies
- admin/orders/page.tsx
- next
- shop/page.tsx
- vitest
- order-status-actions.tsx
- CheckoutForm
- dropdown-menu.tsx
- Admin Catalog Actions
- global-error.tsx
- react
- actions/auth.ts
- helpers/orders.ts
- sonner.tsx
- category-manager.tsx
- site-header.tsx
- formatVND
- getSiteSettings
- helpers/auth.ts
- auth-account.spec.ts
- payment-method-selector.tsx
- cart-provider.tsx
- scripts
- shop-filters.tsx
- safeMediaUrl
- select.tsx
- 202612260001_phase7_content_vouchers.sql
- AddToCartForm
- public.admin_upsert_product
- utils.ts
- Boss Agent
- settings-form.tsx
- eslint.config.mjs
- checkout/page.tsx
- public.create_order
- content.ts
- validators/checkout.ts
- voucher-manager.tsx
- domain.ts
- order-access.ts
- T-404 — Admin product actions
- docs/ARCHITECTURE.md
- admin-order-cancel.spec.ts
- env.ts
- Admin Layout
- Product Validator
- admin-products.spec.ts
- editorial/[slug]/page.tsx
- settings.ts
- order-code.ts
- products/[id]/page.tsx
- banners/page.tsx
- editorial/page.tsx
- pricing.ts
- Ponytail (aimbot edition)
- vouchers/page.tsx
- upload.ts
- sanitizeSearchQuery
- badge.tsx
- public.profiles
- Skeleton
- opengraph-image.tsx
- CartContextValue
- queries/orders.ts
- app/error.tsx
- (shop)/error.tsx

## God Nodes (most connected - your core abstractions)
1. `next` - 89 edges
2. `react` - 67 edges
3. `createClient()` - 57 edges
4. `lucide-react` - 57 edges
5. `Button()` - 40 edges
6. `formatVND()` - 35 edges
7. `getCurrentUser()` - 32 edges
8. `Input()` - 31 edges
9. `zod` - 31 edges
10. `sonner` - 28 edges

## Surprising Connections (you probably didn't know these)
- `Backend Agent` --references--> `supabase/migrations/`  [INFERRED]
  .opencode/agents/backend.md → docs/ARCHITECTURE.md
- `handleDelete()` --calls--> `deleteBanner()`  [EXTRACTED]
  src/components/admin/banner-manager.tsx → src/server/actions/admin-content.ts
- `handleUpload()` --calls--> `uploadMedia()`  [EXTRACTED]
  src/components/admin/editorial-form.tsx → src/server/actions/upload.ts
- `handleDelete()` --calls--> `deleteEditorialPost()`  [EXTRACTED]
  src/components/admin/editorial-form.tsx → src/server/actions/admin-content.ts
- `handleDelete()` --calls--> `deleteFeaturedGroup()`  [EXTRACTED]
  src/components/admin/featured-group-manager.tsx → src/server/actions/admin-content.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Next.js 16 Implementation Pattern** — src_proxy, docs_architecture_md, docs_decisions_md [INFERRED 0.90]
- **Admin Backend Infrastructure** — docs_tasks_archive__ref__src_server_queries_admin, docs_tasks_archive__ref__src_server_actions_admin_catalog, docs_tasks_archive__ref__src_server_actions_admin_orders, docs_tasks_archive__ref__src_server_actions_admin_settings [INFERRED 1.00]
- **Admin Frontend Pages** — docs_tasks_archive__ref__src_app_admin_page, docs_tasks_archive__ref__src_app_admin_products_page, docs_tasks_archive__ref__src_app_admin_categories_page, docs_tasks_archive__ref__src_app_admin_brands_page, docs_tasks_archive__ref__src_app_admin_orders_page, docs_tasks_archive__ref__src_app_admin_settings_page [INFERRED 1.00]
- **Agent Orchestration Flow** — opencode_agents_boss, opencode_agents_architect, opencode_agents_backend, opencode_agents_frontend, opencode_agents_qa, opencode_agents_devops [INFERRED 1.00]
- **Supabase Integration & Testing Flow** — docs_decisions_d032, docs_tasks_t404, docs_tasks_t503, docs_tasks_t506 [INFERRED 1.00]

## Communities (111 total, 27 thin omitted)

### Community 0 - "use-cart.ts"
Cohesion: 0.22
Nodes (19): AddCartItem, addItem(), applySnapshot(), clearCart(), commitCart(), getCurrentCart(), getServerSnapshot(), isCartLine() (+11 more)

### Community 1 - "queries/admin.ts"
Cohesion: 0.06
Nodes (31): AdminBannerRow, adminBannerRowSchema, adminBrandRowSchema, adminBrandsSchema, adminCategoriesSchema, adminCategoryRowSchema, adminEditorialRowSchema, adminFeaturedGroupRowSchema (+23 more)

### Community 2 - "202612220001_schema.sql"
Cohesion: 0.21
Nodes (20): brands_name_idx, brands_set_updated_at, categories_set_updated_at, categories_sort_order_idx, orders_set_updated_at, product_images_product_idx, products_active_created_idx, products_active_featured_idx (+12 more)

### Community 3 - "helpers.ts"
Cohesion: 0.07
Nodes (54): vitest, CompositeTypes, Constants, Database, DatabaseWithoutInternals, DefaultSchema, Enums, Json (+46 more)

### Community 4 - "upload.ts"
Cohesion: 0.11
Nodes (22): detectImageType(), getFileExtension(), IMAGE_TYPE_BY_EXTENSION, IMAGE_TYPE_BY_MIME, IMAGE_TYPE_EXTENSION, IMAGE_TYPE_MIME, ImageExtension, ImageType (+14 more)

### Community 5 - "brand-manager.tsx"
Cohesion: 0.10
Nodes (33): sonner, AdminBanner, BannerManager(), handleDelete(), handleSubmit(), openForm(), FieldErrors, getFieldErrors() (+25 more)

### Community 6 - "admin-products.ts"
Cohesion: 0.07
Nodes (54): AdminProductsContent(), AdminProductSearchParams, AdminProductsPage(), metadata, Pagination(), ProductCard(), ProductFilters, ProductImage() (+46 more)

### Community 7 - "queries/public.ts"
Cohesion: 0.11
Nodes (34): server-only, createPublicClient(), DEFAULT_SITE_SETTINGS, HOME_LIMITS, ORDER_CODE_REGEX, PAGINATION, BrandRow, CatalogProductRow (+26 more)

### Community 8 - "src_lib_utils_cn"
Cohesion: 0.13
Nodes (18): FeaturedTab, FeaturedTabs(), focusTab(), onKeyNav(), currentPriceSizeClasses, originalPriceSizeClasses, Price(), PriceProps (+10 more)

### Community 9 - "common.ts"
Cohesion: 0.24
Nodes (12): zod, passwordSchema, optionalLogoPathSchema, emptyStringToNull(), optionalNullableText(), emailSchema, fullNameSchema, normalizePhone() (+4 more)

### Community 10 - "new/page.tsx"
Cohesion: 0.29
Nodes (9): AdminBrandsContent(), AdminBrandsPage(), BrandsLoading(), metadata, AdminNewProductContent(), AdminNewProductPage(), metadata, NewProductLoading() (+1 more)

### Community 11 - "public.orders"
Cohesion: 0.11
Nodes (13): order_items_order_id_idx, order_items_product_id_idx, orders_client_token_key, orders_created_idx, orders_payment_status_idx, orders_status_created_idx, orders_user_id_created_idx, public.order_items (+5 more)

### Community 12 - "Button"
Cohesion: 0.09
Nodes (12): @base-ui/react, cn, MAX_SPEC_ROWS, SpecRowsValidation, SpecsEditorProps, AlertDialogAction(), AlertDialogCancel(), AlertDialogContent() (+4 more)

### Community 13 - "domain.ts"
Cohesion: 0.14
Nodes (18): AdminOrderDetailContent(), AdminOrderDetailPage(), AdminOrderDetailPageProps, metadata, OrderDetailLoading(), PaymentStatusBadge(), paymentStatusStyles, PAYMENT_STATUS_OPTIONS (+10 more)

### Community 14 - "createClient"
Cohesion: 0.07
Nodes (73): AccountPage(), FieldError(), ProfileForm(), handleSubmit(), handleDelete(), handleDelete(), handleSubmit(), createClient() (+65 more)

### Community 15 - "product-form.tsx"
Cohesion: 0.12
Nodes (25): createInitialImages(), createInitialSpecRows(), createInitialState(), FIELD_ELEMENT_IDS, FIELD_ORDER, FieldError(), FieldErrors, parseIntegerInput() (+17 more)

### Community 16 - "lookup-order-form.tsx"
Cohesion: 0.11
Nodes (23): AccountOrderPage(), AccountOrderPageProps, metadata, OrderPage(), OrderPageProps, LookupOrderFallback(), LookupOrderSection(), TrackOrderPage() (+15 more)

### Community 17 - "[slug]/page.tsx"
Cohesion: 0.16
Nodes (21): buildProductDescription(), generateMetadata(), getDiscountPercent(), MISSING_PRODUCT_METADATA, parseProductSlug(), ProductPage(), ProductPageProps, truncateText() (+13 more)

### Community 18 - "actions/orders.ts"
Cohesion: 0.26
Nodes (10): createAdminClient(), amountSchema, logUnexpectedError(), lookupOrder(), notFound(), orderItemRowSchema, orderLookupRowSchema, validationFailure() (+2 more)

### Community 19 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 20 - "package.json"
Cohesion: 0.13
Nodes (20): devDependencies, @playwright/test@^1.66.1, supabase@^3.7.0, tailwindcss@4.3.3, @tailwindcss/turbopack@4.3.3, @types/node@^22.20.8, @types/react@^19, @types/react-dom@^19 (+12 more)

### Community 21 - "account.ts"
Cohesion: 0.16
Nodes (16): AccountOrdersPage(), OrdersPageProps, pageSchema, uuidSchema, adminOrderFiltersSchema, orderStatusSchema, paymentMethodSchema, paymentStatusSchema (+8 more)

### Community 22 - "src/proxy.ts"
Cohesion: 0.22
Nodes (6): @supabase/ssr@^0.12.7, @supabase/ssr, CACHE_HEADERS, updateSession(), config, proxy()

### Community 23 - "admin/page.tsx"
Cohesion: 0.21
Nodes (15): AdminFeaturedContent(), AdminFeaturedPage(), FeaturedLoading(), metadata, ensureAdmin(), getAdminFeaturedGroups(), getAdminOrderById(), getAdminOrders() (+7 more)

### Community 24 - "actions/checkout.ts"
Cohesion: 0.13
Nodes (24): configurationFailure(), createOrder(), CreateOrderFailure, createOrderFailureSchema, createOrderResponseSchema, createOrderSuccessSchema, internalFailure(), logUnexpectedError() (+16 more)

### Community 25 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 26 - "dependencies"
Cohesion: 0.12
Nodes (17): dependencies, @base-ui/react@^1.10.0, cn@^0.5.2, lucide-react@^1.94.0, next@16.5.3, react@19.3.1, react-dom@19.3.1, server-only@^0.0.1 (+9 more)

### Community 27 - "admin/orders/page.tsx"
Cohesion: 0.12
Nodes (20): AdminOrderQuery, AdminOrdersContent(), AdminOrderSearchParams, AdminOrdersPage(), firstString(), metadata, OrdersLoading(), Pagination() (+12 more)

### Community 28 - "next"
Cohesion: 0.11
Nodes (21): nextConfig, lucide-react, next, AboutSection(), brandPillars, CollectionsSection(), EditorialSection(), FeaturedSection() (+13 more)

### Community 29 - "shop/page.tsx"
Cohesion: 0.16
Nodes (18): filtersKey(), hasActiveFilterValues(), ShopPage(), ShopPageProps, ShopResults(), ShopResultsSkeleton(), stripEmptySearchParams(), buildShopHref() (+10 more)

### Community 30 - "vitest"
Cohesion: 0.09
Nodes (15): envPath, isCI, projectRoot, testOverrides, testServiceRoleKey, testUrl, useTestEnv, child (+7 more)

### Community 31 - "order-status-actions.tsx"
Cohesion: 0.24
Nodes (11): ACTION_LABELS, ActionIcon(), OrderStatusActions(), handleAction(), OrderStatusActionsProps, canTransition(), getNextStatuses(), ORDER_STATUS_TRANSITIONS (+3 more)

### Community 32 - "CheckoutForm"
Cohesion: 0.10
Nodes (30): CheckoutBodySkeleton(), CheckoutForm(), applyOrderFailure(), clearSubmitError(), focusField(), handleMockOutcomeChange(), handlePaymentMethodChange(), handleRetryPreview() (+22 more)

### Community 34 - "Admin Catalog Actions"
Cohesion: 0.13
Nodes (14): Admin Brands Page, Admin Categories Page, Admin Orders Page, Admin Dashboard Page, New Product Page, Admin Products Page, Admin Settings Page, Brand Validator (+6 more)

### Community 35 - "global-error.tsx"
Cohesion: 0.22
Nodes (4): display, GlobalErrorProps, mono, sans

### Community 36 - "react"
Cohesion: 0.12
Nodes (13): react, metadata, FilterBar(), ACCEPTED_TYPES, ImageUploaderProps, MAX_PRODUCT_IMAGES, ProductImageItem, ProductFilters() (+5 more)

### Community 37 - "actions/auth.ts"
Cohesion: 0.07
Nodes (45): AdminGuard(), AdminLayout(), metadata, LoginContent(), LoginFallback(), LoginPage(), LoginSearchParams, RegisterContent() (+37 more)

### Community 38 - "helpers/orders.ts"
Cohesion: 0.11
Nodes (29): getOrderStatus(), expect, assertNoError(), buildTestCustomer(), CleanupSummary, cleanupTestOrders(), COD_MARKER, COD_PHONE (+21 more)

### Community 40 - "category-manager.tsx"
Cohesion: 0.11
Nodes (23): AdminEditorialNewPage(), metadata, handleNameChange(), CategoryImage(), CategoryManager(), handleNameChange(), handleSubmit(), handleUpload() (+15 more)

### Community 41 - "site-header.tsx"
Cohesion: 0.26
Nodes (14): navigation, SiteHeader(), DropdownMenu(), DropdownMenuItem(), DropdownMenuTrigger(), Sheet(), SheetClose(), SheetContent() (+6 more)

### Community 42 - "formatVND"
Cohesion: 0.13
Nodes (20): AdminDashboardPage(), metadata, orderStatusStyles, paymentStatusStyles, OrdersList(), OrdersListProps, paymentStatusStyles, StatCard (+12 more)

### Community 43 - "getSiteSettings"
Cohesion: 0.22
Nodes (11): CartPage(), metadata, CartLineItem(), adjustQuantity(), getStockLimitMessage(), updateFromInput(), CartLoadingSkeleton(), CartView() (+3 more)

### Community 44 - "helpers/auth.ts"
Cohesion: 0.21
Nodes (15): accountFromEnv(), AdminUserSummary, attemptLogin(), E2EAccountSpec, E2ERole, ensureAccountWithSpec(), EnsuredAccount, ensureE2EAccount() (+7 more)

### Community 45 - "auth-account.spec.ts"
Cohesion: 0.15
Nodes (22): buildEmail(), createConfirmedCustomer(), expect, expectEmptyScope(), expectRootNotFound(), loginWithCredentials(), assertNoError(), AuthUserSummary (+14 more)

### Community 46 - "payment-method-selector.tsx"
Cohesion: 0.22
Nodes (8): BankInfo, BankTransferPanel(), MOCK_OUTCOME_OPTIONS, MockOnlineOutcome, MockOnlinePanel(), PAYMENT_OPTIONS, PaymentMethodSelector(), PaymentMethodSelectorProps

### Community 47 - "cart-provider.tsx"
Cohesion: 0.27
Nodes (8): ShopLayout(), CartCount(), CartProvider(), CartProviderProps, footerNavigation, SiteFooter(), CartContext, useCart()

### Community 48 - "scripts"
Cohesion: 0.18
Nodes (11): scripts, build, dev, graphify:update, lint, start, supabase, test (+3 more)

### Community 49 - "shop-filters.tsx"
Cohesion: 0.24
Nodes (10): firstFieldValue(), hasActiveFilterValues(), ParsedPriceInput, parsePriceInput(), ShopFilters(), handleSubmit(), ShopFiltersProps, SORT_OPTIONS (+2 more)

### Community 50 - "safeMediaUrl"
Cohesion: 0.25
Nodes (8): AdminEditorialEditPage(), metadata, getAdminEditorialPostById(), mapAdminEditorialPost(), mapAdminProductRow(), mapProductAdminRow(), mapSpecs(), safeMediaUrl()

### Community 51 - "select.tsx"
Cohesion: 0.24
Nodes (3): SelectContent(), SelectScrollDownButton(), SelectScrollUpButton()

### Community 52 - "202612260001_phase7_content_vouchers.sql"
Cohesion: 0.21
Nodes (16): editorial_posts_published_idx, editorial_posts_set_updated_at, featured_group_products_order_idx, featured_groups_active_idx, featured_groups_set_updated_at, home_banners_active_idx, home_banners_set_updated_at, public.editorial_posts (+8 more)

### Community 54 - "AddToCartForm"
Cohesion: 0.50
Nodes (7): AddToCartForm(), applyClampedQuantity(), handleDecrease(), handleIncrease(), handleQuantityBlur(), handleSubmit(), parseQuantity()

### Community 55 - "public.admin_upsert_product"
Cohesion: 0.29
Nodes (4): public.handle_new_user(), public.admin_dashboard_stats(), public.admin_upsert_product(), public.admin_upsert_product()

### Community 56 - "utils.ts"
Cohesion: 0.20
Nodes (9): display, metadata, mono, sans, robots(), CATALOG_PARAMS, sitemap(), getSiteUrl() (+1 more)

### Community 57 - "Boss Agent"
Cohesion: 0.29
Nodes (7): Architect Agent, Backend Agent, Boss Agent, DevOps Agent, Frontend Agent, QA Agent, supabase/migrations/

### Community 58 - "settings-form.tsx"
Cohesion: 0.15
Nodes (17): AdminSettingsContent(), AdminSettingsPage(), metadata, SettingsLoading(), FieldErrors, FieldKey, FormState, parseVnd() (+9 more)

### Community 59 - "eslint.config.mjs"
Cohesion: 0.33
Nodes (5): eslintConfig, eslint@^10, eslint-config-next@16.5.3, eslint, eslint-config-next

### Community 60 - "checkout/page.tsx"
Cohesion: 0.47
Nodes (5): CheckoutBodyFallback(), CheckoutContent(), CheckoutPage(), metadata, CheckoutPrefill

### Community 61 - "public.create_order"
Cohesion: 0.23
Nodes (3): public.admin_upsert_featured_group(), public.create_order(), public.create_order()

### Community 62 - "content.ts"
Cohesion: 0.19
Nodes (9): BannerInput, bannerInputSchema, EditorialPostInput, editorialPostInputSchema, FeaturedGroupInput, featuredGroupInputSchema, hrefSchema, optionalIso (+1 more)

### Community 63 - "validators/checkout.ts"
Cohesion: 0.27
Nodes (8): cartItemSchema, cartItemsSchema, checkoutSchema, lookupOrderSchema, optionalEmailSchema, optionalNoteSchema, optionalVoucherSchema, checkout

### Community 65 - "voucher-manager.tsx"
Cohesion: 0.14
Nodes (26): FieldErrors, getFieldErrors(), toDatetimeLocal(), VoucherManager(), handleDelete(), handleSubmit(), handleToggle(), openForm() (+18 more)

### Community 66 - "domain.ts"
Cohesion: 0.16
Nodes (13): CartLineItemProps, CartViewProps, CheckedCartLine, AuthUser, BannerItem, CartLine, EditorialCard, OrderDetail (+5 more)

### Community 67 - "order-access.ts"
Cohesion: 0.47
Nodes (7): getSecret(), ORDER_ACCESS_COOKIE, signOrderAccessToken(), signPayload(), toUnixSeconds(), verifyOrderAccessToken(), FIXED_NOW

### Community 69 - "docs/ARCHITECTURE.md"
Cohesion: 0.22
Nodes (6): Thiết lập Supabase hosted, aimbot — Product Requirements Document, T-316 — /checkout, T-506 — Push migration fix 202612240001, public.admin_upsert_product, public.create_order

### Community 70 - "admin-order-cancel.spec.ts"
Cohesion: 0.27
Nodes (7): buildCustomer(), Customer, expect, openAdminOrder(), placeCodOrder(), newE2EId(), T502_PREFIX

### Community 76 - "env.ts"
Cohesion: 0.24
Nodes (9): getAccountSpec(), AUTH_OPTIONS, E2EEnvironmentError, E2EServiceClient, EXPECTED_TEST_PROJECT_REF, getProjectRef(), HOSTED_PROJECT_REF, readEnv() (+1 more)

### Community 85 - "admin-products.spec.ts"
Cohesion: 0.29
Nodes (5): expect, FIXTURE_PNG, runId, state, @playwright/test

### Community 87 - "editorial/[slug]/page.tsx"
Cohesion: 0.43
Nodes (7): EditorialBody(), EditorialPage(), EditorialPageProps, generateMetadata(), MarkdownBody(), renderInline(), getEditorialPost()

### Community 88 - "settings.ts"
Cohesion: 0.24
Nodes (7): isSafeInternalPath(), bankAccountNumberSchema, bankQrUrlSchema, optionalEmailSchema, promoNavHrefSchema, siteSettingsSchema, settings

### Community 89 - "order-code.ts"
Cohesion: 0.48
Nodes (4): buildOrderCode(), generateOrderSuffix(), ORDER_CODE_ALPHABET, ORDER_CODE_REGEX

### Community 90 - "products/[id]/page.tsx"
Cohesion: 0.24
Nodes (11): AdminCategoriesContent(), AdminCategoriesPage(), CategoriesLoading(), metadata, AdminEditProductContent(), AdminEditProductPage(), AdminEditProductPageProps, EditProductLoading() (+3 more)

### Community 91 - "banners/page.tsx"
Cohesion: 0.53
Nodes (5): AdminBannersContent(), AdminBannersPage(), BannersLoading(), metadata, getAdminBanners()

### Community 92 - "editorial/page.tsx"
Cohesion: 0.53
Nodes (5): AdminEditorialContent(), AdminEditorialPage(), EditorialLoading(), metadata, getAdminEditorialPosts()

### Community 93 - "pricing.ts"
Cohesion: 0.43
Nodes (5): computeShippingFee(), DEFAULT_SITE_SETTINGS, effectivePrice(), PriceFields, ShippingSettings

### Community 94 - "Ponytail (aimbot edition)"
Cohesion: 0.33
Nodes (5): Không bao giờ cắt (aimbot), Phạm vi & cách dùng, Ponytail (aimbot edition), Thay đổi nhỏ nhất đủ chạy, Trước khi viết

### Community 95 - "vouchers/page.tsx"
Cohesion: 0.53
Nodes (5): AdminVouchersContent(), AdminVouchersPage(), metadata, VouchersLoading(), getAdminVouchers()

### Community 96 - "upload.ts"
Cohesion: 0.16
Nodes (14): handleUpload(), handleUpload(), ImageUploader(), handleFileChange(), uploadQueue(), fieldErrorFailure(), forbiddenFailure(), getErrorName() (+6 more)

### Community 97 - "sanitizeSearchQuery"
Cohesion: 0.90
Nodes (3): escapeIlike(), escapePostgrestOrValue(), sanitizeSearchQuery()

### Community 98 - "badge.tsx"
Cohesion: 0.50
Nodes (4): class-variance-authority@^0.7.1, class-variance-authority, Badge(), badgeVariants

### Community 99 - "public.profiles"
Cohesion: 0.50
Nodes (3): on_auth_user_created, profiles_set_updated_at, public.profiles

### Community 100 - "Skeleton"
Cohesion: 0.60
Nodes (3): ProductLoading(), ShopLoading(), Skeleton()

### Community 101 - "opengraph-image.tsx"
Cohesion: 0.40
Nodes (3): alt, contentType, size

### Community 103 - "queries/orders.ts"
Cohesion: 0.50
Nodes (4): amountSchema, getOrderForConfirmation(), mapOrderDetail(), orderDetailRowSchema

## Knowledge Gaps
- **22 isolated node(s):** `Admin Brands Page`, `Admin Categories Page`, `Admin Orders Page`, `Admin Dashboard Page`, `New Product Page` (+17 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 579 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **27 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `queries/admin.ts`, `brand-manager.tsx`, `admin-products.ts`, `queries/public.ts`, `src_lib_utils_cn`, `new/page.tsx`, `domain.ts`, `createClient`, `product-form.tsx`, `lookup-order-form.tsx`, `[slug]/page.tsx`, `package.json`, `src/proxy.ts`, `admin/page.tsx`, `actions/checkout.ts`, `dependencies`, `admin/orders/page.tsx`, `shop/page.tsx`, `order-status-actions.tsx`, `CheckoutForm`, `global-error.tsx`, `react`, `actions/auth.ts`, `category-manager.tsx`, `site-header.tsx`, `formatVND`, `getSiteSettings`, `cart-provider.tsx`, `shop-filters.tsx`, `safeMediaUrl`, `utils.ts`, `settings-form.tsx`, `checkout/page.tsx`, `voucher-manager.tsx`, `domain.ts`, `editorial/[slug]/page.tsx`, `products/[id]/page.tsx`, `banners/page.tsx`, `editorial/page.tsx`, `vouchers/page.tsx`, `opengraph-image.tsx`, `queries/orders.ts`, `app/error.tsx`, `(shop)/error.tsx`?**
  _High betweenness centrality (0.155) - this node is a cross-community bridge._
- **What connects `Admin Brands Page`, `Admin Categories Page`, `Admin Orders Page` to the rest of the system?**
  _22 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `queries/admin.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0625 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `use-cart.ts`, `brand-manager.tsx`, `admin-products.ts`, `src_lib_utils_cn`, `new/page.tsx`, `Button`, `domain.ts`, `createClient`, `product-form.tsx`, `lookup-order-form.tsx`, `[slug]/page.tsx`, `package.json`, `admin/page.tsx`, `dependencies`, `admin/orders/page.tsx`, `next`, `shop/page.tsx`, `order-status-actions.tsx`, `CheckoutForm`, `dropdown-menu.tsx`, `actions/auth.ts`, `category-manager.tsx`, `site-header.tsx`, `cart-provider.tsx`, `shop-filters.tsx`, `select.tsx`, `card.tsx`, `settings-form.tsx`, `checkout/page.tsx`, `table.tsx`, `voucher-manager.tsx`, `domain.ts`, `editorial/[slug]/page.tsx`, `products/[id]/page.tsx`, `banners/page.tsx`, `editorial/page.tsx`, `vouchers/page.tsx`?**
  _High betweenness centrality (0.096) - this node is a cross-community bridge._
- **Should `helpers.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07142857142857142 - nodes in this community are weakly interconnected._
- **Why does `@playwright/test` connect `admin-products.spec.ts` to `package.json`, `vitest`, `helpers/orders.ts`, `helpers/auth.ts`, `auth-account.spec.ts`, `admin-order-cancel.spec.ts`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Should `upload.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1076923076923077 - nodes in this community are weakly interconnected._