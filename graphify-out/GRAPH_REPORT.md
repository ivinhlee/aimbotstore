# Graph Report - project  (2026-12-28)

## Corpus Check
- 256 files · ~205,176 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: .toml 6, (none) 2, .rules 1)

## Summary
- 1812 nodes · 4479 edges · 112 communities (86 shown, 26 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 49 edges (avg confidence: 0.93)
- Token cost: 117,618 input · 7,065 output

## Graph Freshness
- Built from commit: `1995fbab`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- cart-view.tsx
- queries/admin.ts
- 202612220001_schema.sql
- helpers.ts
- upload.ts
- brand-manager.tsx
- admin-products.ts
- queries/public.ts
- shop/page.tsx
- common.ts
- next
- admin-orders.ts
- button.tsx
- domain.ts
- admin-catalog.ts
- product-form.tsx
- order-summary.tsx
- [slug]/page.tsx
- public.create_order
- components.json
- package.json
- getCurrentUser
- app/error.tsx
- product-options-editor.tsx
- actions/checkout.ts
- compilerOptions
- dependencies
- admin/orders/page.tsx
- next
- shop.ts
- vitest
- order-status-actions.tsx
- CheckoutForm
- dropdown-menu.tsx
- Admin Catalog Actions
- admin-vouchers.ts
- use-cart.ts
- actions/auth.ts
- helpers/orders.ts
- account.ts
- react
- src_lib_utils_cn
- editorial/page.tsx
- src/proxy.ts
- helpers/auth.ts
- auth-account.spec.ts
- upload.ts
- 202612260001_phase7_content_vouchers.sql
- scripts
- shop-filters.tsx
- public.admin_upsert_product
- select.tsx
- global-error.tsx
- public.admin_upsert_product
- createClient
- opengraph-image.tsx
- brand-manager.tsx
- Boss Agent
- settings-form.tsx
- eslint.config.mjs
- account/layout.tsx
- admin-settings.ts
- home-content.spec.ts
- public.create_order
- payment-method-selector.tsx
- order-access.ts
- products/new/page.tsx
- T-404 — Admin product actions
- docs/ARCHITECTURE.md
- admin-order-cancel.spec.ts
- safeMediaUrl
- Admin Layout
- Product Validator
- product-detail-purchase.tsx
- editorial/[slug]/page.tsx
- product-filters.tsx
- settings.ts
- products/[id]/page.tsx
- Ponytail (aimbot edition)
- banners/page.tsx
- ensureAdmin
- Ponytail (aimbot edition)
- order-code.ts
- (shop)/error.tsx
- vouchers/page.tsx
- admin/orders/[id]/page.tsx
- sanitizeSearchQuery
- 202612220002_rls_functions.sql
- pricing.ts
- checkout/page.tsx
- badge.tsx
- server/checkout.test.ts
- sonner.tsx

## God Nodes (most connected - your core abstractions)
1. `next` - 91 edges
2. `react` - 70 edges
3. `lucide-react` - 59 edges
4. `createClient()` - 57 edges
5. `Button()` - 42 edges
6. `formatVND()` - 38 edges
7. `Input()` - 33 edges
8. `getCurrentUser()` - 32 edges
9. `vitest` - 32 edges
10. `zod` - 31 edges

## Surprising Connections (you probably didn't know these)
- `Backend Agent` --references--> `supabase/migrations/`  [INFERRED]
  .opencode/agents/backend.md → docs/ARCHITECTURE.md
- `public.create_order()` --writes_to--> `strict`  [EXTRACTED]
  supabase/migrations/202612280001_product_variants.sql → tsconfig.json
- `public.admin_update_order_status()` --writes_to--> `strict`  [EXTRACTED]
  supabase/migrations/202612280001_product_variants.sql → tsconfig.json
- `public.admin_update_order_status()` --writes_to--> `strict`  [EXTRACTED]
  supabase/migrations/202612280003_product_variant_edit_guard.sql → tsconfig.json
- `handleUpload()` --calls--> `uploadMedia()`  [EXTRACTED]
  src/components/admin/editorial-form.tsx → src/server/actions/upload.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Next.js 16 Implementation Pattern** — src_proxy, docs_architecture_md, docs_decisions_md [INFERRED 0.90]
- **Admin Backend Infrastructure** — docs_tasks_archive__ref__src_server_queries_admin, docs_tasks_archive__ref__src_server_actions_admin_catalog, docs_tasks_archive__ref__src_server_actions_admin_orders, docs_tasks_archive__ref__src_server_actions_admin_settings [INFERRED 1.00]
- **Admin Frontend Pages** — docs_tasks_archive__ref__src_app_admin_page, docs_tasks_archive__ref__src_app_admin_products_page, docs_tasks_archive__ref__src_app_admin_categories_page, docs_tasks_archive__ref__src_app_admin_brands_page, docs_tasks_archive__ref__src_app_admin_orders_page, docs_tasks_archive__ref__src_app_admin_settings_page [INFERRED 1.00]
- **Agent Orchestration Flow** — opencode_agents_boss, opencode_agents_architect, opencode_agents_backend, opencode_agents_frontend, opencode_agents_qa, opencode_agents_devops [INFERRED 1.00]
- **Supabase Integration & Testing Flow** — docs_decisions_d032, docs_tasks_t404, docs_tasks_t503, docs_tasks_t506 [INFERRED 1.00]

## Communities (112 total, 26 thin omitted)

### Community 0 - "cart-view.tsx"
Cohesion: 0.11
Nodes (27): lucide-react, AdminDashboardPage(), metadata, orderStatusStyles, paymentStatusStyles, CartPage(), metadata, StatCard (+19 more)

### Community 1 - "queries/admin.ts"
Cohesion: 0.06
Nodes (30): AdminBannerRow, adminBannerRowSchema, adminBrandRowSchema, adminBrandsSchema, adminCategoriesSchema, adminCategoryRowSchema, adminEditorialRowSchema, adminFeaturedGroupRowSchema (+22 more)

### Community 2 - "202612220001_schema.sql"
Cohesion: 0.14
Nodes (28): brands_name_idx, brands_set_updated_at, categories_set_updated_at, categories_sort_order_idx, on_auth_user_created, orders_client_token_key, orders_created_idx, orders_payment_status_idx (+20 more)

### Community 3 - "helpers.ts"
Cohesion: 0.07
Nodes (60): vitest, CompositeTypes, Constants, Database, DatabaseWithoutInternals, DefaultSchema, Enums, Json (+52 more)

### Community 4 - "upload.ts"
Cohesion: 0.11
Nodes (22): detectImageType(), getFileExtension(), IMAGE_TYPE_BY_EXTENSION, IMAGE_TYPE_BY_MIME, IMAGE_TYPE_EXTENSION, IMAGE_TYPE_MIME, ImageExtension, ImageType (+14 more)

### Community 5 - "brand-manager.tsx"
Cohesion: 0.09
Nodes (40): sonner, AdminBanner, BannerManager(), handleSubmit(), openForm(), FieldErrors, getFieldErrors(), toDatetimeLocal() (+32 more)

### Community 6 - "admin-products.ts"
Cohesion: 0.06
Nodes (60): AdminProductsContent(), AdminProductSearchParams, AdminProductsPage(), metadata, Pagination(), ProductCard(), ProductFilters, ProductImage() (+52 more)

### Community 7 - "queries/public.ts"
Cohesion: 0.10
Nodes (34): server-only, createPublicClient(), DEFAULT_SITE_SETTINGS, HOME_LIMITS, ORDER_CODE_REGEX, PAGINATION, bannerWindowFilter(), BrandRow (+26 more)

### Community 8 - "shop/page.tsx"
Cohesion: 0.15
Nodes (18): ProductLoading(), ShopLoading(), filtersKey(), hasActiveFilterValues(), ShopPage(), ShopPageProps, ShopResults(), ShopResultsSkeleton() (+10 more)

### Community 9 - "common.ts"
Cohesion: 0.09
Nodes (32): zod, loginSchema, passwordSchema, registerSchema, brandInputSchema, optionalLogoPathSchema, categoryInputSchema, emptyStringToNull() (+24 more)

### Community 10 - "next"
Cohesion: 0.12
Nodes (7): nextConfig, next, metadata, adminLinks, SectionHeadingAction, SectionHeadingProps, EditorialCard

### Community 11 - "admin-orders.ts"
Cohesion: 0.15
Nodes (24): handleAction(), PAYMENT_STATUS_OPTIONS, PAYMENT_WORKFLOW_HINTS, PaymentStatusSelect(), handleSubmit(), PaymentStatusSelectProps, updateOrderStatusSchema, updatePaymentStatusSchema (+16 more)

### Community 12 - "button.tsx"
Cohesion: 0.11
Nodes (8): @base-ui/react, AlertDialogAction(), AlertDialogCancel(), AlertDialogContent(), AlertDialogOverlay(), AlertDialogPortal(), Button(), buttonVariants

### Community 13 - "domain.ts"
Cohesion: 0.12
Nodes (23): OrdersListProps, paymentStatusStyles, ORDER_STATUS_OPTIONS, OrderFiltersProps, OrderFiltersState, PAYMENT_METHOD_OPTIONS, PAYMENT_STATUS_OPTIONS, OrderStatusBadgeProps (+15 more)

### Community 14 - "admin-catalog.ts"
Cohesion: 0.12
Nodes (34): handleDelete(), handleDelete(), createAdminClient(), brandRecordSchema, CatalogEntity, categoryRecordSchema, deleteBrand(), deleteCategory() (+26 more)

### Community 15 - "product-form.tsx"
Cohesion: 0.10
Nodes (28): createInitialImages(), createInitialSpecRows(), createInitialState(), FIELD_ELEMENT_IDS, FIELD_ORDER, FieldError(), FieldErrors, parseIntegerInput() (+20 more)

### Community 16 - "order-summary.tsx"
Cohesion: 0.11
Nodes (22): AccountOrderPage(), AccountOrderPageProps, metadata, OrderPage(), OrderPageProps, LookupOrderFallback(), LookupOrderSection(), TrackOrderPage() (+14 more)

### Community 17 - "[slug]/page.tsx"
Cohesion: 0.22
Nodes (16): buildProductDescription(), generateMetadata(), getDiscountPercent(), MISSING_PRODUCT_METADATA, parseProductSlug(), ProductPage(), ProductPageProps, truncateText() (+8 more)

### Community 18 - "public.create_order"
Cohesion: 0.15
Nodes (9): order_items_order_id_idx, order_items_product_id_idx, public.order_items, order_items_variant_id_idx, public.admin_update_order_status(), public.create_order(), public.product_variants, public.admin_update_order_status() (+1 more)

### Community 19 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 20 - "package.json"
Cohesion: 0.13
Nodes (20): devDependencies, @playwright/test@^1.66.1, supabase@^3.7.0, tailwindcss@4.3.3, @tailwindcss/turbopack@4.3.3, @types/node@^22.20.8, @types/react@^19, @types/react-dom@^19 (+12 more)

### Community 21 - "getCurrentUser"
Cohesion: 0.20
Nodes (14): RegisterContent(), RegisterFallback(), RegisterPage(), AccountPage(), FieldError(), ProfileForm(), handleSubmit(), logUnexpectedError() (+6 more)

### Community 23 - "product-options-editor.tsx"
Cohesion: 0.16
Nodes (17): buildVariants(), comboKey(), GalleryImage, ProductOptionsEditor(), addGroup(), addValue(), removeValue(), sameValueIds() (+9 more)

### Community 24 - "actions/checkout.ts"
Cohesion: 0.13
Nodes (25): configurationFailure(), createOrder(), CreateOrderFailure, createOrderFailureSchema, createOrderResponseSchema, createOrderSuccessSchema, internalFailure(), logUnexpectedError() (+17 more)

### Community 25 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+9 more)

### Community 26 - "dependencies"
Cohesion: 0.12
Nodes (17): dependencies, @base-ui/react@^1.10.0, cn@^0.5.2, lucide-react@^1.94.0, next@16.5.3, react@19.3.1, react-dom@19.3.1, server-only@^0.0.1 (+9 more)

### Community 27 - "admin/orders/page.tsx"
Cohesion: 0.11
Nodes (24): AdminOrderQuery, AdminOrdersContent(), AdminOrderSearchParams, AdminOrdersPage(), firstString(), metadata, OrdersLoading(), Pagination() (+16 more)

### Community 28 - "next"
Cohesion: 0.13
Nodes (24): AboutSection(), brandPillars, CollectionsSection(), EditorialSection(), FeaturedSection(), HeroFallback(), HeroSection(), HomePage() (+16 more)

### Community 29 - "shop.ts"
Cohesion: 0.46
Nodes (6): firstValue(), parseNonNegativeInteger(), parsePositiveInteger(), parseShopParams(), parseSlug(), SORT_OPTIONS

### Community 30 - "vitest"
Cohesion: 0.09
Nodes (16): envPath, isCI, projectRoot, testOverrides, testServiceRoleKey, testUrl, useTestEnv, @playwright/test (+8 more)

### Community 31 - "order-status-actions.tsx"
Cohesion: 0.27
Nodes (10): ACTION_LABELS, ActionIcon(), OrderStatusActions(), OrderStatusActionsProps, canTransition(), getNextStatuses(), ORDER_STATUS_TRANSITIONS, ORDER_STATUSES (+2 more)

### Community 32 - "CheckoutForm"
Cohesion: 0.10
Nodes (31): CheckoutBodySkeleton(), CheckoutForm(), applyOrderFailure(), clearSubmitError(), focusField(), handleMockOutcomeChange(), handlePaymentMethodChange(), handleRetryPreview() (+23 more)

### Community 34 - "Admin Catalog Actions"
Cohesion: 0.13
Nodes (14): Admin Brands Page, Admin Categories Page, Admin Orders Page, Admin Dashboard Page, New Product Page, Admin Products Page, Admin Settings Page, Brand Validator (+6 more)

### Community 35 - "admin-vouchers.ts"
Cohesion: 0.16
Nodes (20): handleDelete(), handleToggle(), countRedemptions(), deleteVoucher(), failure(), idActiveInputSchema, idInputSchema, internalFailure() (+12 more)

### Community 36 - "use-cart.ts"
Cohesion: 0.08
Nodes (40): ShopLayout(), CartCount(), CartProvider(), CartProviderProps, CategoryMegaMenu(), footerNavigation, SiteFooter(), navigation (+32 more)

### Community 37 - "actions/auth.ts"
Cohesion: 0.15
Nodes (23): LoginContent(), LoginFallback(), LoginPage(), LoginSearchParams, AuthRedirect, FieldError(), LoginForm(), handleSubmit() (+15 more)

### Community 38 - "helpers/orders.ts"
Cohesion: 0.10
Nodes (32): getOrderStatus(), expect, expect, ORDER_MARKER, E2EServiceClient, assertNoError(), buildTestCustomer(), CleanupSummary (+24 more)

### Community 39 - "account.ts"
Cohesion: 0.23
Nodes (11): AccountOrdersPage(), OrdersPageProps, requireUser(), amountSchema, getMyOrderById(), getMyOrders(), mapOrderDetail(), mapOrderSummary() (+3 more)

### Community 40 - "react"
Cohesion: 0.12
Nodes (11): cn, react, AdminEditorialNewPage(), metadata, EditorialForm(), handleSubmit(), handleTitleChange(), handleUpload() (+3 more)

### Community 41 - "src_lib_utils_cn"
Cohesion: 0.11
Nodes (17): robots(), CATALOG_PARAMS, sitemap(), AddToCartFormProps, Feedback, CategoryMenu, currentPriceSizeClasses, originalPriceSizeClasses (+9 more)

### Community 42 - "editorial/page.tsx"
Cohesion: 0.53
Nodes (5): AdminEditorialContent(), AdminEditorialPage(), EditorialLoading(), metadata, getAdminEditorialPosts()

### Community 43 - "src/proxy.ts"
Cohesion: 0.22
Nodes (6): @supabase/ssr@^0.12.7, @supabase/ssr, CACHE_HEADERS, updateSession(), config, proxy()

### Community 44 - "helpers/auth.ts"
Cohesion: 0.14
Nodes (23): accountFromEnv(), AdminUserSummary, attemptLogin(), E2EAccountSpec, E2ERole, ensureAccountWithSpec(), EnsuredAccount, ensureE2EAccount() (+15 more)

### Community 45 - "auth-account.spec.ts"
Cohesion: 0.11
Nodes (25): expect, FIXTURE_PNG, runId, state, buildEmail(), createConfirmedCustomer(), expect, expectEmptyScope() (+17 more)

### Community 46 - "upload.ts"
Cohesion: 0.11
Nodes (18): handleUpload(), ACCEPTED_TYPES, ImageUploader(), handleFileChange(), uploadQueue(), ImageUploaderProps, MAX_PRODUCT_IMAGES, ProductImageItem (+10 more)

### Community 47 - "202612260001_phase7_content_vouchers.sql"
Cohesion: 0.21
Nodes (16): editorial_posts_published_idx, editorial_posts_set_updated_at, featured_group_products_order_idx, featured_groups_active_idx, featured_groups_set_updated_at, home_banners_active_idx, home_banners_set_updated_at, public.editorial_posts (+8 more)

### Community 48 - "scripts"
Cohesion: 0.18
Nodes (11): scripts, build, dev, graphify:update, lint, start, supabase, test (+3 more)

### Community 49 - "shop-filters.tsx"
Cohesion: 0.27
Nodes (9): firstFieldValue(), hasActiveFilterValues(), ParsedPriceInput, parsePriceInput(), ShopFilters(), handleSubmit(), ShopFiltersProps, SORT_OPTIONS (+1 more)

### Community 50 - "public.admin_upsert_product"
Cohesion: 0.20
Nodes (3): public.admin_upsert_product(), public.admin_upsert_product(), public.admin_upsert_product()

### Community 51 - "select.tsx"
Cohesion: 0.24
Nodes (3): SelectContent(), SelectScrollDownButton(), SelectScrollUpButton()

### Community 52 - "global-error.tsx"
Cohesion: 0.13
Nodes (8): display, GlobalErrorProps, mono, sans, display, metadata, mono, sans

### Community 53 - "public.admin_upsert_product"
Cohesion: 0.27
Nodes (5): public.handle_new_user(), public.admin_dashboard_stats(), public.admin_upsert_product(), public.admin_upsert_product(), public.admin_upsert_featured_group()

### Community 54 - "createClient"
Cohesion: 0.16
Nodes (26): handleDelete(), handleDelete(), handleDelete(), createClient(), deleteBanner(), deleteEditorialPost(), deleteFeaturedGroup(), failure() (+18 more)

### Community 55 - "opengraph-image.tsx"
Cohesion: 0.40
Nodes (3): alt, contentType, size

### Community 56 - "brand-manager.tsx"
Cohesion: 0.20
Nodes (12): BrandLogo(), BrandManager(), handleNameChange(), handleSubmit(), handleUpload(), openForm(), BrandManagerProps, FieldErrors (+4 more)

### Community 57 - "Boss Agent"
Cohesion: 0.29
Nodes (7): Architect Agent, Backend Agent, Boss Agent, DevOps Agent, Frontend Agent, QA Agent, supabase/migrations/

### Community 58 - "settings-form.tsx"
Cohesion: 0.15
Nodes (17): AdminSettingsContent(), AdminSettingsPage(), metadata, SettingsLoading(), FieldErrors, FieldKey, FormState, parseVnd() (+9 more)

### Community 59 - "eslint.config.mjs"
Cohesion: 0.33
Nodes (5): eslintConfig, eslint@^10, eslint-config-next@16.5.3, eslint, eslint-config-next

### Community 60 - "account/layout.tsx"
Cohesion: 0.16
Nodes (16): AdminGuard(), AdminLayout(), metadata, AccountGuard(), AccountLayout(), metadata, AccountLoading(), AccountShell() (+8 more)

### Community 61 - "admin-settings.ts"
Cohesion: 0.23
Nodes (8): bankAccountNumberSchema, bankQrUrlSchema, optionalEmailSchema, siteSettingsSchema, logUnexpectedError(), updateSiteSettings(), validationFailure(), settings

### Community 62 - "home-content.spec.ts"
Cohesion: 0.13
Nodes (19): cleanupT502Data(), assertNoError(), BannerRecord, captureUploadedMediaPath(), cleanupHomeContent(), createBannerViaAdmin(), createFeaturedGroupViaAdmin(), EditorialRecord (+11 more)

### Community 63 - "public.create_order"
Cohesion: 0.36
Nodes (4): public.site_settings, public.create_order(), public.create_order(), public.create_order()

### Community 65 - "payment-method-selector.tsx"
Cohesion: 0.22
Nodes (8): BankInfo, BankTransferPanel(), MOCK_OUTCOME_OPTIONS, MockOnlineOutcome, MockOnlinePanel(), PAYMENT_OPTIONS, PaymentMethodSelector(), PaymentMethodSelectorProps

### Community 66 - "order-access.ts"
Cohesion: 0.47
Nodes (7): getSecret(), ORDER_ACCESS_COOKIE, signOrderAccessToken(), signPayload(), toUnixSeconds(), verifyOrderAccessToken(), FIXED_NOW

### Community 67 - "products/new/page.tsx"
Cohesion: 0.29
Nodes (9): AdminBrandsContent(), AdminBrandsPage(), BrandsLoading(), metadata, AdminNewProductContent(), AdminNewProductPage(), metadata, NewProductLoading() (+1 more)

### Community 69 - "docs/ARCHITECTURE.md"
Cohesion: 0.22
Nodes (6): Thiết lập Supabase hosted, aimbot — Product Requirements Document, T-316 — /checkout, T-506 — Push migration fix 202612240001, public.admin_upsert_product, public.create_order

### Community 70 - "admin-order-cancel.spec.ts"
Cohesion: 0.27
Nodes (7): buildCustomer(), Customer, expect, openAdminOrder(), placeCodOrder(), newE2EId(), T502TestProduct

### Community 76 - "safeMediaUrl"
Cohesion: 0.25
Nodes (8): AdminEditorialEditPage(), metadata, getAdminEditorialPostById(), mapAdminEditorialPost(), mapAdminProductRow(), mapProductAdminRow(), mapSpecs(), safeMediaUrl()

### Community 85 - "product-detail-purchase.tsx"
Cohesion: 0.13
Nodes (20): AddToCartForm(), applyClampedQuantity(), handleDecrease(), handleIncrease(), handleQuantityBlur(), handleSubmit(), parseQuantity(), getSellable() (+12 more)

### Community 87 - "editorial/[slug]/page.tsx"
Cohesion: 0.36
Nodes (8): EditorialBody(), EditorialPage(), EditorialPageProps, generateMetadata(), MarkdownBody(), renderInline(), getEditorialPost(), mapEditorialCard()

### Community 88 - "product-filters.tsx"
Cohesion: 0.28
Nodes (5): FilterBar(), ProductFilters(), ProductFiltersProps, ProductStatus, AdminCategoryItem

### Community 89 - "settings.ts"
Cohesion: 0.17
Nodes (11): isSafeInternalPath(), BannerInput, bannerInputSchema, EditorialPostInput, editorialPostInputSchema, FeaturedGroupInput, featuredGroupInputSchema, hrefSchema (+3 more)

### Community 90 - "products/[id]/page.tsx"
Cohesion: 0.24
Nodes (11): AdminCategoriesContent(), AdminCategoriesPage(), CategoriesLoading(), metadata, AdminEditProductContent(), AdminEditProductPage(), AdminEditProductPageProps, EditProductLoading() (+3 more)

### Community 91 - "Ponytail (aimbot edition)"
Cohesion: 0.33
Nodes (5): Không bao giờ cắt (aimbot), Phạm vi & cách dùng, Ponytail (aimbot edition), Thay đổi nhỏ nhất đủ chạy, Trước khi viết

### Community 92 - "banners/page.tsx"
Cohesion: 0.53
Nodes (5): AdminBannersContent(), AdminBannersPage(), BannersLoading(), metadata, getAdminBanners()

### Community 93 - "ensureAdmin"
Cohesion: 0.21
Nodes (15): AdminFeaturedContent(), AdminFeaturedPage(), FeaturedLoading(), metadata, ensureAdmin(), getAdminFeaturedGroups(), getAdminOrderById(), getAdminOrders() (+7 more)

### Community 94 - "Ponytail (aimbot edition)"
Cohesion: 0.33
Nodes (5): Không bao giờ cắt (aimbot), Phạm vi & cách dùng, Ponytail (aimbot edition), Thay đổi nhỏ nhất đủ chạy, Trước khi viết

### Community 95 - "order-code.ts"
Cohesion: 0.48
Nodes (4): buildOrderCode(), generateOrderSuffix(), ORDER_CODE_ALPHABET, ORDER_CODE_REGEX

### Community 97 - "vouchers/page.tsx"
Cohesion: 0.53
Nodes (5): AdminVouchersContent(), AdminVouchersPage(), metadata, VouchersLoading(), getAdminVouchers()

### Community 98 - "admin/orders/[id]/page.tsx"
Cohesion: 0.20
Nodes (13): AdminOrderDetailContent(), AdminOrderDetailPage(), AdminOrderDetailPageProps, metadata, OrderDetailLoading(), PaymentStatusBadge(), paymentStatusStyles, OrdersList() (+5 more)

### Community 99 - "sanitizeSearchQuery"
Cohesion: 0.90
Nodes (3): escapeIlike(), escapePostgrestOrValue(), sanitizeSearchQuery()

### Community 100 - "202612220002_rls_functions.sql"
Cohesion: 0.40
Nodes (3): public.admin_update_order_status(), public.admin_update_payment_status(), public.is_admin()

### Community 101 - "pricing.ts"
Cohesion: 0.36
Nodes (6): computeShippingFee(), DEFAULT_SITE_SETTINGS, effectivePrice(), PriceFields, ShippingSettings, SiteSettings

### Community 102 - "checkout/page.tsx"
Cohesion: 0.47
Nodes (5): CheckoutBodyFallback(), CheckoutContent(), CheckoutPage(), metadata, CheckoutPrefill

### Community 103 - "badge.tsx"
Cohesion: 0.50
Nodes (4): class-variance-authority@^0.7.1, class-variance-authority, Badge(), badgeVariants

### Community 104 - "server/checkout.test.ts"
Cohesion: 0.40
Nodes (3): item, { mockProductQuery, mockVoucherQuery, mockAdminClient }, product

## Knowledge Gaps
- **22 isolated node(s):** `Admin Brands Page`, `Admin Categories Page`, `Admin Orders Page`, `Admin Dashboard Page`, `New Product Page` (+17 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 647 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **26 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `cart-view.tsx`, `queries/admin.ts`, `brand-manager.tsx`, `admin-products.ts`, `queries/public.ts`, `shop/page.tsx`, `admin-orders.ts`, `domain.ts`, `admin-catalog.ts`, `product-form.tsx`, `order-summary.tsx`, `[slug]/page.tsx`, `package.json`, `getCurrentUser`, `app/error.tsx`, `product-options-editor.tsx`, `actions/checkout.ts`, `dependencies`, `admin/orders/page.tsx`, `next`, `order-status-actions.tsx`, `CheckoutForm`, `admin-vouchers.ts`, `use-cart.ts`, `actions/auth.ts`, `react`, `src_lib_utils_cn`, `editorial/page.tsx`, `src/proxy.ts`, `upload.ts`, `shop-filters.tsx`, `global-error.tsx`, `createClient`, `opengraph-image.tsx`, `brand-manager.tsx`, `settings-form.tsx`, `account/layout.tsx`, `admin-settings.ts`, `products/new/page.tsx`, `safeMediaUrl`, `product-detail-purchase.tsx`, `editorial/[slug]/page.tsx`, `product-filters.tsx`, `products/[id]/page.tsx`, `banners/page.tsx`, `ensureAdmin`, `(shop)/error.tsx`, `vouchers/page.tsx`, `admin/orders/[id]/page.tsx`, `checkout/page.tsx`?**
  _High betweenness centrality (0.116) - this node is a cross-community bridge._
- **What connects `Admin Brands Page`, `Admin Categories Page`, `Admin Orders Page` to the rest of the system?**
  _22 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `cart-view.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1111111111111111 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `cart-view.tsx`, `brand-manager.tsx`, `admin-products.ts`, `shop/page.tsx`, `next`, `admin-orders.ts`, `button.tsx`, `domain.ts`, `product-form.tsx`, `order-summary.tsx`, `[slug]/page.tsx`, `package.json`, `getCurrentUser`, `product-options-editor.tsx`, `dependencies`, `admin/orders/page.tsx`, `next`, `order-status-actions.tsx`, `CheckoutForm`, `dropdown-menu.tsx`, `use-cart.ts`, `actions/auth.ts`, `src_lib_utils_cn`, `editorial/page.tsx`, `upload.ts`, `shop-filters.tsx`, `select.tsx`, `brand-manager.tsx`, `settings-form.tsx`, `account/layout.tsx`, `table.tsx`, `products/new/page.tsx`, `product-detail-purchase.tsx`, `editorial/[slug]/page.tsx`, `product-filters.tsx`, `products/[id]/page.tsx`, `banners/page.tsx`, `ensureAdmin`, `vouchers/page.tsx`, `admin/orders/[id]/page.tsx`, `checkout/page.tsx`?**
  _High betweenness centrality (0.090) - this node is a cross-community bridge._
- **Should `queries/admin.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06451612903225806 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `common.ts` to `queries/admin.ts`, `helpers.ts`, `admin-products.ts`, `queries/public.ts`, `admin-orders.ts`, `admin-catalog.ts`, `product-form.tsx`, `package.json`, `getCurrentUser`, `actions/checkout.ts`, `dependencies`, `admin/orders/page.tsx`, `admin-vouchers.ts`, `actions/auth.ts`, `account.ts`, `upload.ts`, `createClient`, `settings-form.tsx`, `admin-settings.ts`, `settings.ts`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Should `202612220001_schema.sql` be split into smaller, more focused modules?**
  _Cohesion score 0.1425287356321839 - nodes in this community are weakly interconnected._