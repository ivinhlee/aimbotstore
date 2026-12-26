# Graph Report - project  (2026-12-26)

## Corpus Check
- 243 files · ~183,008 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 2, .example 1, .jsonc 1)

## Summary
- 1703 nodes · 4236 edges · 104 communities (77 shown, 27 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 48 edges (avg confidence: 0.93)
- Token cost: 117,618 input · 7,065 output

## Graph Freshness
- Built from commit: `51f9315f`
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
- shop/page.tsx
- common.ts
- brands/page.tsx
- admin-orders.ts
- button.tsx
- domain.ts
- admin-catalog.ts
- product-form.tsx
- lookup-order-form.tsx
- [slug]/page.tsx
- actions/orders.ts
- components.json
- package.json
- getCurrentUser
- app/error.tsx
- createClient
- actions/checkout.ts
- compilerOptions
- dependencies
- admin/orders/page.tsx
- next
- shop.ts
- vitest
- order-status-actions.tsx
- checkout-form.tsx
- dropdown-menu.tsx
- Admin Catalog Actions
- admin-vouchers.ts
- product-filters.tsx
- actions/auth.ts
- helpers/orders.ts
- account.ts
- category-manager.tsx
- next
- orders-list.tsx
- src/proxy.ts
- helpers/auth.ts
- auth-account.spec.ts
- upload.ts
- toDatetimeLocal
- scripts
- shop-filters.tsx
- products/page.tsx
- select.tsx
- global-error.tsx
- formatVND
- createClient
- opengraph-image.tsx
- OrderFilters
- Boss Agent
- settings-form.tsx
- eslint.config.mjs
- account/layout.tsx
- admin/layout.tsx
- home-content.spec.ts
- validators/checkout.ts
- product.ts
- [code]/page.tsx
- login/page.tsx
- T-404 — Admin product actions
- docs/ARCHITECTURE.md
- admin-order-cancel.spec.ts
- sonner.tsx
- Admin Layout
- Product Validator
- AddToCartForm
- editorial/[slug]/page.tsx
- settings/page.tsx
- Skeleton
- products/[id]/page.tsx
- banners/page.tsx
- editorial/page.tsx
- featured/page.tsx
- Ponytail (aimbot edition)
- vouchers/page.tsx
- (shop)/error.tsx
- sanitizeSearchQuery
- toDatetimeLocal

## God Nodes (most connected - your core abstractions)
1. `next` - 90 edges
2. `react` - 68 edges
3. `lucide-react` - 58 edges
4. `createClient()` - 57 edges
5. `Button()` - 40 edges
6. `formatVND()` - 38 edges
7. `getCurrentUser()` - 32 edges
8. `Input()` - 31 edges
9. `zod` - 31 edges
10. `vitest` - 28 edges

## Surprising Connections (you probably didn't know these)
- `Backend Agent` --references--> `supabase/migrations/`  [INFERRED]
  .opencode/agents/backend.md → docs/ARCHITECTURE.md
- `handleUpload()` --calls--> `uploadMedia()`  [EXTRACTED]
  src/components/admin/editorial-form.tsx → src/server/actions/upload.ts
- `handleDelete()` --calls--> `deleteEditorialPost()`  [EXTRACTED]
  src/components/admin/editorial-form.tsx → src/server/actions/admin-content.ts
- `handleUpload()` --calls--> `uploadMedia()`  [EXTRACTED]
  src/components/admin/category-manager.tsx → src/server/actions/upload.ts
- `AlertDialogAction()` --calls--> `Button()`  [EXTRACTED]
  src/components/ui/alert-dialog.tsx → src/components/ui/button.tsx

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Next.js 16 Implementation Pattern** — src_proxy, docs_architecture_md, docs_decisions_md [INFERRED 0.90]
- **Admin Backend Infrastructure** — docs_tasks_archive__ref__src_server_queries_admin, docs_tasks_archive__ref__src_server_actions_admin_catalog, docs_tasks_archive__ref__src_server_actions_admin_orders, docs_tasks_archive__ref__src_server_actions_admin_settings [INFERRED 1.00]
- **Admin Frontend Pages** — docs_tasks_archive__ref__src_app_admin_page, docs_tasks_archive__ref__src_app_admin_products_page, docs_tasks_archive__ref__src_app_admin_categories_page, docs_tasks_archive__ref__src_app_admin_brands_page, docs_tasks_archive__ref__src_app_admin_orders_page, docs_tasks_archive__ref__src_app_admin_settings_page [INFERRED 1.00]
- **Agent Orchestration Flow** — opencode_agents_boss, opencode_agents_architect, opencode_agents_backend, opencode_agents_frontend, opencode_agents_qa, opencode_agents_devops [INFERRED 1.00]
- **Supabase Integration & Testing Flow** — docs_decisions_d032, docs_tasks_t404, docs_tasks_t503, docs_tasks_t506 [INFERRED 1.00]

## Communities (104 total, 27 thin omitted)

### Community 0 - "use-cart.ts"
Cohesion: 0.07
Nodes (47): CheckoutBodyFallback(), CheckoutContent(), CheckoutPage(), metadata, ShopLayout(), CartCount(), CartProvider(), CartProviderProps (+39 more)

### Community 1 - "queries/admin.ts"
Cohesion: 0.06
Nodes (33): AdminBannerRow, adminBannerRowSchema, adminBrandRowSchema, adminBrandsSchema, adminCategoriesSchema, adminCategoryRowSchema, adminEditorialRowSchema, adminFeaturedGroupRowSchema (+25 more)

### Community 2 - "202612220001_schema.sql"
Cohesion: 0.06
Nodes (59): brands_name_idx, brands_set_updated_at, categories_set_updated_at, categories_sort_order_idx, on_auth_user_created, order_items_order_id_idx, order_items_product_id_idx, orders_client_token_key (+51 more)

### Community 3 - "helpers.ts"
Cohesion: 0.07
Nodes (56): vitest, CompositeTypes, Constants, Database, DatabaseWithoutInternals, DefaultSchema, Enums, Json (+48 more)

### Community 4 - "upload.ts"
Cohesion: 0.11
Nodes (22): detectImageType(), getFileExtension(), IMAGE_TYPE_BY_EXTENSION, IMAGE_TYPE_BY_MIME, IMAGE_TYPE_EXTENSION, IMAGE_TYPE_MIME, ImageExtension, ImageType (+14 more)

### Community 5 - "brand-manager.tsx"
Cohesion: 0.12
Nodes (34): AdminBanner, BannerManager(), handleSubmit(), FieldErrors, getFieldErrors(), BrandLogo(), BrandManager(), handleSubmit() (+26 more)

### Community 6 - "admin-products.ts"
Cohesion: 0.14
Nodes (30): AdminProductRowActionsProps, AdminUpsertRpcFailureCode, adminUpsertRpcFailureCodeSchema, adminUpsertRpcResponseSchema, deleteProduct(), forbiddenFailure(), getErrorCode(), getErrorMessage() (+22 more)

### Community 7 - "queries/public.ts"
Cohesion: 0.09
Nodes (35): @supabase/supabase-js@^2.121.0, @supabase/supabase-js, createPublicClient(), DEFAULT_SITE_SETTINGS, HOME_LIMITS, ORDER_CODE_REGEX, PAGINATION, bannerWindowFilter() (+27 more)

### Community 8 - "shop/page.tsx"
Cohesion: 0.19
Nodes (16): filtersKey(), hasActiveFilterValues(), ShopPage(), ShopPageProps, ShopResults(), ShopResultsSkeleton(), stripEmptySearchParams(), EmptyState() (+8 more)

### Community 9 - "common.ts"
Cohesion: 0.18
Nodes (17): zod, loginSchema, passwordSchema, registerSchema, optionalLogoPathSchema, categoryInputSchema, emptyStringToNull(), optionalNullableText() (+9 more)

### Community 10 - "brands/page.tsx"
Cohesion: 0.60
Nodes (4): AdminBrandsContent(), AdminBrandsPage(), BrandsLoading(), metadata

### Community 11 - "admin-orders.ts"
Cohesion: 0.23
Nodes (16): handleSubmit(), adminOrderStatusResponseSchema, adminPaymentStatusResponseSchema, forbiddenFailure(), getAdminActionResult(), internalFailure(), invalidStatusFailure(), invalidTransitionFailure() (+8 more)

### Community 12 - "button.tsx"
Cohesion: 0.07
Nodes (12): class-variance-authority@^0.7.1, @base-ui/react, class-variance-authority, cn, AlertDialogAction(), AlertDialogCancel(), AlertDialogContent(), AlertDialogOverlay() (+4 more)

### Community 13 - "domain.ts"
Cohesion: 0.12
Nodes (24): metadata, orderStatusStyles, paymentStatusStyles, ORDER_STATUS_OPTIONS, OrderFiltersProps, PAYMENT_METHOD_OPTIONS, PAYMENT_STATUS_OPTIONS, PAYMENT_STATUS_OPTIONS (+16 more)

### Community 14 - "admin-catalog.ts"
Cohesion: 0.20
Nodes (25): handleDelete(), handleDelete(), brandInputSchema, brandRecordSchema, CatalogEntity, categoryRecordSchema, deleteBrand(), deleteCategory() (+17 more)

### Community 15 - "product-form.tsx"
Cohesion: 0.09
Nodes (29): createInitialImages(), createInitialSpecRows(), createInitialState(), FIELD_ELEMENT_IDS, FIELD_ORDER, FieldError(), FieldErrors, parseIntegerInput() (+21 more)

### Community 16 - "lookup-order-form.tsx"
Cohesion: 0.18
Nodes (10): LookupOrderFallback(), LookupOrderSection(), TrackOrderPage(), TrackOrderPageProps, FieldErrors, LookupField, LookupOrderForm(), handleSubmit() (+2 more)

### Community 17 - "[slug]/page.tsx"
Cohesion: 0.17
Nodes (20): buildProductDescription(), generateMetadata(), getDiscountPercent(), MISSING_PRODUCT_METADATA, parseProductSlug(), ProductPage(), ProductPageProps, truncateText() (+12 more)

### Community 18 - "actions/orders.ts"
Cohesion: 0.27
Nodes (10): amountSchema, logUnexpectedError(), lookupOrder(), notFound(), orderItemRowSchema, orderLookupRowSchema, validationFailure(), maskEmail() (+2 more)

### Community 19 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 20 - "package.json"
Cohesion: 0.13
Nodes (20): devDependencies, @playwright/test@^1.66.1, supabase@^3.7.0, tailwindcss@4.3.3, @tailwindcss/turbopack@4.3.3, @types/node@^22.20.8, @types/react@^19, @types/react-dom@^19 (+12 more)

### Community 21 - "getCurrentUser"
Cohesion: 0.21
Nodes (14): RegisterContent(), RegisterFallback(), RegisterPage(), AccountPage(), FieldError(), ProfileForm(), handleSubmit(), logUnexpectedError() (+6 more)

### Community 23 - "createClient"
Cohesion: 0.32
Nodes (14): createClient(), ensureAdmin(), getAdminBanners(), getAdminBrands(), getAdminFeaturedGroups(), getAdminOrderById(), getAdminOrders(), getAdminVouchers() (+6 more)

### Community 24 - "actions/checkout.ts"
Cohesion: 0.07
Nodes (43): configurationFailure(), createOrder(), CreateOrderFailure, createOrderFailureSchema, createOrderResponseSchema, createOrderSuccessSchema, internalFailure(), logUnexpectedError() (+35 more)

### Community 25 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 26 - "dependencies"
Cohesion: 0.13
Nodes (15): dependencies, @base-ui/react@^1.10.0, cn@^0.5.2, lucide-react@^1.94.0, next@16.5.3, react@19.3.1, react-dom@19.3.1, server-only@^0.0.1 (+7 more)

### Community 27 - "admin/orders/page.tsx"
Cohesion: 0.17
Nodes (14): AdminOrderQuery, AdminOrdersContent(), AdminOrderSearchParams, AdminOrdersPage(), firstString(), metadata, OrdersLoading(), Pagination() (+6 more)

### Community 28 - "next"
Cohesion: 0.17
Nodes (19): AboutSection(), brandPillars, CollectionsSection(), EditorialSection(), FeaturedSection(), HeroFallback(), HeroSection(), HomePage() (+11 more)

### Community 29 - "shop.ts"
Cohesion: 0.46
Nodes (6): firstValue(), parseNonNegativeInteger(), parsePositiveInteger(), parseShopParams(), parseSlug(), SORT_OPTIONS

### Community 30 - "vitest"
Cohesion: 0.09
Nodes (15): envPath, isCI, projectRoot, testOverrides, testServiceRoleKey, testUrl, useTestEnv, child (+7 more)

### Community 31 - "order-status-actions.tsx"
Cohesion: 0.15
Nodes (19): AdminOrderDetailContent(), AdminOrderDetailPage(), AdminOrderDetailPageProps, metadata, OrderDetailLoading(), PaymentStatusBadge(), paymentStatusStyles, ACTION_LABELS (+11 more)

### Community 32 - "checkout-form.tsx"
Cohesion: 0.07
Nodes (41): CheckoutBodySkeleton(), CheckoutForm(), applyOrderFailure(), clearSubmitError(), focusField(), handleMockOutcomeChange(), handlePaymentMethodChange(), handleRetryPreview() (+33 more)

### Community 34 - "Admin Catalog Actions"
Cohesion: 0.13
Nodes (14): Admin Brands Page, Admin Categories Page, Admin Orders Page, Admin Dashboard Page, New Product Page, Admin Products Page, Admin Settings Page, Brand Validator (+6 more)

### Community 35 - "admin-vouchers.ts"
Cohesion: 0.29
Nodes (15): handleDelete(), handleToggle(), countRedemptions(), deleteVoucher(), failure(), idActiveInputSchema, idInputSchema, internalFailure() (+7 more)

### Community 36 - "product-filters.tsx"
Cohesion: 0.28
Nodes (5): FilterBar(), ProductFilters(), ProductFiltersProps, ProductStatus, AdminCategoryItem

### Community 37 - "actions/auth.ts"
Cohesion: 0.28
Nodes (13): AuthRedirect, FieldError(), RegisterForm(), handleSubmit(), AuthRedirect, emailConfirmationFailure(), internalFailure(), isEmailAlreadyRegistered() (+5 more)

### Community 38 - "helpers/orders.ts"
Cohesion: 0.10
Nodes (33): getOrderStatus(), expect, expect, ORDER_MARKER, E2EServiceClient, assertNoError(), buildTestCustomer(), CleanupSummary (+25 more)

### Community 39 - "account.ts"
Cohesion: 0.13
Nodes (18): server-only, AccountOrdersPage(), OrdersPageProps, createAdminClient(), orderStatusSchema, paymentMethodSchema, paymentStatusSchema, updateOrderStatusSchema (+10 more)

### Community 40 - "category-manager.tsx"
Cohesion: 0.09
Nodes (29): react, sonner, AdminCategoriesContent(), AdminCategoriesPage(), CategoriesLoading(), metadata, AdminEditorialNewPage(), metadata (+21 more)

### Community 41 - "next"
Cohesion: 0.08
Nodes (27): nextConfig, lucide-react, next, robots(), CATALOG_PARAMS, sitemap(), AddToCartFormProps, Feedback (+19 more)

### Community 42 - "orders-list.tsx"
Cohesion: 0.22
Nodes (10): OrdersList(), OrdersListProps, paymentStatusStyles, dateFormatter, dateTimeFormatter, formatDate(), formatDateTime(), toValidDate() (+2 more)

### Community 43 - "src/proxy.ts"
Cohesion: 0.22
Nodes (6): @supabase/ssr@^0.12.7, @supabase/ssr, CACHE_HEADERS, updateSession(), config, proxy()

### Community 44 - "helpers/auth.ts"
Cohesion: 0.14
Nodes (23): accountFromEnv(), AdminUserSummary, attemptLogin(), E2EAccountSpec, E2ERole, ensureAccountWithSpec(), EnsuredAccount, ensureE2EAccount() (+15 more)

### Community 45 - "auth-account.spec.ts"
Cohesion: 0.11
Nodes (26): expect, FIXTURE_PNG, runId, state, buildEmail(), createConfirmedCustomer(), expect, expectEmptyScope() (+18 more)

### Community 46 - "upload.ts"
Cohesion: 0.11
Nodes (19): handleUpload(), handleUpload(), ACCEPTED_TYPES, ImageUploader(), handleFileChange(), uploadQueue(), ImageUploaderProps, MAX_PRODUCT_IMAGES (+11 more)

### Community 48 - "scripts"
Cohesion: 0.18
Nodes (11): scripts, build, dev, graphify:update, lint, start, supabase, test (+3 more)

### Community 49 - "shop-filters.tsx"
Cohesion: 0.27
Nodes (9): firstFieldValue(), hasActiveFilterValues(), ParsedPriceInput, parsePriceInput(), ShopFilters(), handleSubmit(), ShopFiltersProps, SORT_OPTIONS (+1 more)

### Community 50 - "products/page.tsx"
Cohesion: 0.19
Nodes (17): AdminProductsContent(), AdminProductSearchParams, AdminProductsPage(), metadata, Pagination(), ProductCard(), ProductFilters, ProductImage() (+9 more)

### Community 51 - "select.tsx"
Cohesion: 0.24
Nodes (3): SelectContent(), SelectScrollDownButton(), SelectScrollUpButton()

### Community 52 - "global-error.tsx"
Cohesion: 0.13
Nodes (8): display, GlobalErrorProps, mono, sans, display, metadata, mono, sans

### Community 53 - "formatVND"
Cohesion: 0.12
Nodes (21): AdminDashboardPage(), CartPage(), metadata, StatCard, StatsCards(), CartLineItem(), adjustQuantity(), getStockLimitMessage() (+13 more)

### Community 54 - "createClient"
Cohesion: 0.15
Nodes (26): handleDelete(), handleDelete(), BannerInput, bannerInputSchema, EditorialPostInput, editorialPostInputSchema, FeaturedGroupInput, featuredGroupInputSchema (+18 more)

### Community 55 - "opengraph-image.tsx"
Cohesion: 0.40
Nodes (3): alt, contentType, size

### Community 56 - "OrderFilters"
Cohesion: 0.50
Nodes (3): buildOrderQuery(), OrderFilters(), handleSubmit()

### Community 57 - "Boss Agent"
Cohesion: 0.29
Nodes (7): Architect Agent, Backend Agent, Boss Agent, DevOps Agent, Frontend Agent, QA Agent, supabase/migrations/

### Community 58 - "settings-form.tsx"
Cohesion: 0.11
Nodes (23): FieldErrors, FieldKey, FormState, parseVnd(), SettingsForm(), handleSubmit(), SettingsFormProps, shippingFeePreview() (+15 more)

### Community 59 - "eslint.config.mjs"
Cohesion: 0.33
Nodes (5): eslintConfig, eslint@^10, eslint-config-next@16.5.3, eslint, eslint-config-next

### Community 60 - "account/layout.tsx"
Cohesion: 0.28
Nodes (9): AccountGuard(), AccountLayout(), metadata, AccountLoading(), AccountShell(), handleSignOut(), AccountSkeleton(), signOut() (+1 more)

### Community 61 - "admin/layout.tsx"
Cohesion: 0.27
Nodes (9): AdminGuard(), AdminLayout(), metadata, adminLinks, AdminShell(), handleSignOut(), isLinkActive(), AdminShellSkeleton() (+1 more)

### Community 62 - "home-content.spec.ts"
Cohesion: 0.16
Nodes (16): cleanupT502Data(), assertNoError(), BannerRecord, captureUploadedMediaPath(), cleanupHomeContent(), EditorialRecord, expect, extractMediaPath() (+8 more)

### Community 63 - "validators/checkout.ts"
Cohesion: 0.16
Nodes (13): cartItemSchema, cartItemsSchema, checkoutSchema, lookupOrderSchema, optionalEmailSchema, optionalNoteSchema, optionalVoucherSchema, optionalIso (+5 more)

### Community 65 - "product.ts"
Cohesion: 0.24
Nodes (9): adminProductFiltersSchema, cleanProductFilters(), filterStatusSchema, isRecord(), optionalDescriptionSchema, productImageInputSchema, productInputSchema, specsSchema (+1 more)

### Community 66 - "[code]/page.tsx"
Cohesion: 0.17
Nodes (16): AccountOrderPage(), AccountOrderPageProps, metadata, OrderPage(), OrderPageProps, OrderStatusBadge(), OrderStatusBadgeProps, statusStyles (+8 more)

### Community 67 - "login/page.tsx"
Cohesion: 0.29
Nodes (9): LoginContent(), LoginFallback(), LoginPage(), LoginSearchParams, AuthRedirect, FieldError(), LoginForm(), handleSubmit() (+1 more)

### Community 69 - "docs/ARCHITECTURE.md"
Cohesion: 0.22
Nodes (6): Thiết lập Supabase hosted, aimbot — Product Requirements Document, T-316 — /checkout, T-506 — Push migration fix 202612240001, public.admin_upsert_product, public.create_order

### Community 70 - "admin-order-cancel.spec.ts"
Cohesion: 0.31
Nodes (6): buildCustomer(), Customer, expect, openAdminOrder(), placeCodOrder(), newE2EId()

### Community 85 - "AddToCartForm"
Cohesion: 0.50
Nodes (7): AddToCartForm(), applyClampedQuantity(), handleDecrease(), handleIncrease(), handleQuantityBlur(), handleSubmit(), parseQuantity()

### Community 87 - "editorial/[slug]/page.tsx"
Cohesion: 0.43
Nodes (7): EditorialBody(), EditorialPage(), EditorialPageProps, generateMetadata(), MarkdownBody(), renderInline(), getEditorialPost()

### Community 88 - "settings/page.tsx"
Cohesion: 0.43
Nodes (5): AdminSettingsContent(), AdminSettingsPage(), metadata, SettingsLoading(), getAdminSettings()

### Community 89 - "Skeleton"
Cohesion: 0.60
Nodes (3): ProductLoading(), ShopLoading(), Skeleton()

### Community 90 - "products/[id]/page.tsx"
Cohesion: 0.24
Nodes (11): AdminEditProductContent(), AdminEditProductPage(), AdminEditProductPageProps, EditProductLoading(), metadata, AdminNewProductContent(), AdminNewProductPage(), metadata (+3 more)

### Community 91 - "banners/page.tsx"
Cohesion: 0.60
Nodes (4): AdminBannersContent(), AdminBannersPage(), BannersLoading(), metadata

### Community 92 - "editorial/page.tsx"
Cohesion: 0.25
Nodes (9): AdminEditorialEditPage(), metadata, AdminEditorialContent(), AdminEditorialPage(), EditorialLoading(), metadata, getAdminEditorialPostById(), getAdminEditorialPosts() (+1 more)

### Community 93 - "featured/page.tsx"
Cohesion: 0.60
Nodes (4): AdminFeaturedContent(), AdminFeaturedPage(), FeaturedLoading(), metadata

### Community 94 - "Ponytail (aimbot edition)"
Cohesion: 0.33
Nodes (5): Không bao giờ cắt (aimbot), Phạm vi & cách dùng, Ponytail (aimbot edition), Thay đổi nhỏ nhất đủ chạy, Trước khi viết

### Community 95 - "vouchers/page.tsx"
Cohesion: 0.60
Nodes (4): AdminVouchersContent(), AdminVouchersPage(), metadata, VouchersLoading()

### Community 97 - "sanitizeSearchQuery"
Cohesion: 0.90
Nodes (3): escapeIlike(), escapePostgrestOrValue(), sanitizeSearchQuery()

## Knowledge Gaps
- **22 isolated node(s):** `Admin Brands Page`, `Admin Categories Page`, `Admin Orders Page`, `Admin Dashboard Page`, `New Product Page` (+17 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 599 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **27 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `use-cart.ts`, `queries/admin.ts`, `brand-manager.tsx`, `admin-products.ts`, `queries/public.ts`, `shop/page.tsx`, `brands/page.tsx`, `admin-orders.ts`, `domain.ts`, `admin-catalog.ts`, `product-form.tsx`, `lookup-order-form.tsx`, `[slug]/page.tsx`, `package.json`, `getCurrentUser`, `app/error.tsx`, `actions/checkout.ts`, `dependencies`, `admin/orders/page.tsx`, `next`, `order-status-actions.tsx`, `checkout-form.tsx`, `admin-vouchers.ts`, `product-filters.tsx`, `actions/auth.ts`, `account.ts`, `category-manager.tsx`, `orders-list.tsx`, `src/proxy.ts`, `upload.ts`, `shop-filters.tsx`, `products/page.tsx`, `global-error.tsx`, `formatVND`, `createClient`, `opengraph-image.tsx`, `settings-form.tsx`, `account/layout.tsx`, `admin/layout.tsx`, `[code]/page.tsx`, `login/page.tsx`, `editorial/[slug]/page.tsx`, `settings/page.tsx`, `products/[id]/page.tsx`, `banners/page.tsx`, `editorial/page.tsx`, `featured/page.tsx`, `vouchers/page.tsx`, `(shop)/error.tsx`?**
  _High betweenness centrality (0.170) - this node is a cross-community bridge._
- **What connects `Admin Brands Page`, `Admin Categories Page`, `Admin Orders Page` to the rest of the system?**
  _22 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `use-cart.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06610259122157588 - nodes in this community are weakly interconnected._
- **Why does `react` connect `category-manager.tsx` to `use-cart.ts`, `brand-manager.tsx`, `admin-products.ts`, `shop/page.tsx`, `brands/page.tsx`, `button.tsx`, `domain.ts`, `product-form.tsx`, `lookup-order-form.tsx`, `[slug]/page.tsx`, `package.json`, `getCurrentUser`, `dependencies`, `admin/orders/page.tsx`, `next`, `order-status-actions.tsx`, `checkout-form.tsx`, `dropdown-menu.tsx`, `product-filters.tsx`, `actions/auth.ts`, `next`, `upload.ts`, `shop-filters.tsx`, `products/page.tsx`, `select.tsx`, `formatVND`, `settings-form.tsx`, `account/layout.tsx`, `admin/layout.tsx`, `table.tsx`, `login/page.tsx`, `editorial/[slug]/page.tsx`, `settings/page.tsx`, `products/[id]/page.tsx`, `banners/page.tsx`, `editorial/page.tsx`, `featured/page.tsx`, `vouchers/page.tsx`?**
  _High betweenness centrality (0.109) - this node is a cross-community bridge._
- **Should `queries/admin.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06060606060606061 - nodes in this community are weakly interconnected._
- **Why does `@playwright/test` connect `helpers/orders.ts` to `package.json`, `vitest`, `helpers/auth.ts`, `auth-account.spec.ts`, `home-content.spec.ts`, `admin-order-cancel.spec.ts`?**
  _High betweenness centrality (0.075) - this node is a cross-community bridge._
- **Should `202612220001_schema.sql` be split into smaller, more focused modules?**
  _Cohesion score 0.06202950918398073 - nodes in this community are weakly interconnected._