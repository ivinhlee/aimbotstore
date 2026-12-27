# Graph Report - project  (2026-12-27)

## Corpus Check
- 244 files · ~185,389 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 2, .example 1, .jsonc 1)

## Summary
- 1707 nodes · 4241 edges · 110 communities (85 shown, 25 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 48 edges (avg confidence: 0.93)
- Token cost: 117,618 input · 7,065 output

## Graph Freshness
- Built from commit: `b5fbc579`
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
- products/new/page.tsx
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
- ensureAdmin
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
- brand-manager.tsx
- actions/auth.ts
- helpers/orders.ts
- account.ts
- react
- src_lib_utils_cn
- date.ts
- src/proxy.ts
- helpers/auth.ts
- auth-account.spec.ts
- upload.ts
- checkout-form.tsx
- scripts
- shop-filters.tsx
- utils.ts
- select.tsx
- global-error.tsx
- content.ts
- createClient
- opengraph-image.tsx
- order-filters.tsx
- Boss Agent
- settings-form.tsx
- eslint.config.mjs
- account/layout.tsx
- admin/layout.tsx
- home-content.spec.ts
- validators/checkout.ts
- payment-method-selector.tsx
- queries/orders.ts
- getCurrentUser
- T-404 — Admin product actions
- docs/ARCHITECTURE.md
- admin-order-cancel.spec.ts
- sonner
- Admin Layout
- Product Validator
- AddToCartForm
- editorial/[slug]/page.tsx
- settings/page.tsx
- settings.ts
- products/[id]/page.tsx
- banners/page.tsx
- editorial/page.tsx
- featured/page.tsx
- Ponytail (aimbot edition)
- vouchers/page.tsx
- (shop)/error.tsx
- sanitizeSearchQuery
- admin/orders/[id]/page.tsx
- EditorialForm
- pricing.ts
- checkout/page.tsx
- badge.tsx
- server/checkout.test.ts

## God Nodes (most connected - your core abstractions)
1. `next` - 90 edges
2. `react` - 68 edges
3. `lucide-react` - 58 edges
4. `createClient()` - 57 edges
5. `Button()` - 40 edges
6. `formatVND()` - 36 edges
7. `getCurrentUser()` - 32 edges
8. `Input()` - 31 edges
9. `zod` - 31 edges
10. `vitest` - 29 edges

## Surprising Connections (you probably didn't know these)
- `Backend Agent` --references--> `supabase/migrations/`  [INFERRED]
  .opencode/agents/backend.md → docs/ARCHITECTURE.md
- `handleSubmit()` --calls--> `updatePaymentStatus()`  [EXTRACTED]
  src/components/admin/payment-status-select.tsx → src/server/actions/admin-orders.ts
- `handleUpload()` --calls--> `uploadMedia()`  [EXTRACTED]
  src/components/admin/brand-manager.tsx → src/server/actions/upload.ts
- `handleTitleChange()` --calls--> `slugify()`  [EXTRACTED]
  src/components/admin/editorial-form.tsx → src/lib/validators/common.ts
- `getOrderStatus()` --calls--> `getOrderByCode()`  [EXTRACTED]
  e2e/admin-order-cancel.spec.ts → e2e/helpers/orders.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Next.js 16 Implementation Pattern** — src_proxy, docs_architecture_md, docs_decisions_md [INFERRED 0.90]
- **Admin Backend Infrastructure** — docs_tasks_archive__ref__src_server_queries_admin, docs_tasks_archive__ref__src_server_actions_admin_catalog, docs_tasks_archive__ref__src_server_actions_admin_orders, docs_tasks_archive__ref__src_server_actions_admin_settings [INFERRED 1.00]
- **Admin Frontend Pages** — docs_tasks_archive__ref__src_app_admin_page, docs_tasks_archive__ref__src_app_admin_products_page, docs_tasks_archive__ref__src_app_admin_categories_page, docs_tasks_archive__ref__src_app_admin_brands_page, docs_tasks_archive__ref__src_app_admin_orders_page, docs_tasks_archive__ref__src_app_admin_settings_page [INFERRED 1.00]
- **Agent Orchestration Flow** — opencode_agents_boss, opencode_agents_architect, opencode_agents_backend, opencode_agents_frontend, opencode_agents_qa, opencode_agents_devops [INFERRED 1.00]
- **Supabase Integration & Testing Flow** — docs_decisions_d032, docs_tasks_t404, docs_tasks_t503, docs_tasks_t506 [INFERRED 1.00]

## Communities (110 total, 25 thin omitted)

### Community 0 - "use-cart.ts"
Cohesion: 0.05
Nodes (59): CartPage(), metadata, ShopLayout(), CartLineItem(), adjustQuantity(), getStockLimitMessage(), updateFromInput(), CartLineItemProps (+51 more)

### Community 1 - "queries/admin.ts"
Cohesion: 0.06
Nodes (31): AdminBannerRow, adminBannerRowSchema, adminBrandRowSchema, adminBrandsSchema, adminCategoriesSchema, adminCategoryRowSchema, adminEditorialRowSchema, adminFeaturedGroupRowSchema (+23 more)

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
Cohesion: 0.11
Nodes (29): AdminBanner, BannerManager(), handleSubmit(), openForm(), FieldErrors, getFieldErrors(), toDatetimeLocal(), AdminFeaturedGroup (+21 more)

### Community 6 - "admin-products.ts"
Cohesion: 0.07
Nodes (54): AdminProductsContent(), AdminProductSearchParams, AdminProductsPage(), metadata, Pagination(), ProductCard(), ProductFilters, ProductImage() (+46 more)

### Community 7 - "queries/public.ts"
Cohesion: 0.08
Nodes (41): server-only@^0.0.1, @supabase/supabase-js@^2.121.0, server-only, @supabase/supabase-js, createPublicClient(), DEFAULT_SITE_SETTINGS, HOME_LIMITS, ORDER_CODE_REGEX (+33 more)

### Community 8 - "shop/page.tsx"
Cohesion: 0.15
Nodes (17): ProductLoading(), ShopLoading(), filtersKey(), hasActiveFilterValues(), ShopPage(), ShopPageProps, ShopResults(), ShopResultsSkeleton() (+9 more)

### Community 9 - "common.ts"
Cohesion: 0.18
Nodes (17): zod, passwordSchema, brandInputSchema, optionalLogoPathSchema, categoryInputSchema, emptyStringToNull(), optionalNullableText(), emailSchema (+9 more)

### Community 10 - "products/new/page.tsx"
Cohesion: 0.29
Nodes (9): AdminBrandsContent(), AdminBrandsPage(), BrandsLoading(), metadata, AdminNewProductContent(), AdminNewProductPage(), metadata, NewProductLoading() (+1 more)

### Community 11 - "admin-orders.ts"
Cohesion: 0.23
Nodes (18): OrderStatusActions(), handleAction(), adminOrderStatusResponseSchema, adminPaymentStatusResponseSchema, forbiddenFailure(), getAdminActionResult(), internalFailure(), invalidStatusFailure() (+10 more)

### Community 12 - "button.tsx"
Cohesion: 0.11
Nodes (9): @base-ui/react, cn, AlertDialogAction(), AlertDialogCancel(), AlertDialogContent(), AlertDialogOverlay(), AlertDialogPortal(), Button() (+1 more)

### Community 13 - "domain.ts"
Cohesion: 0.12
Nodes (22): metadata, orderStatusStyles, paymentStatusStyles, OrdersListProps, paymentStatusStyles, StatCard, StatsCards(), OrderStatusBadgeProps (+14 more)

### Community 14 - "admin-catalog.ts"
Cohesion: 0.21
Nodes (24): handleDelete(), handleDelete(), brandRecordSchema, CatalogEntity, categoryRecordSchema, deleteBrand(), deleteCategory(), forbiddenFailure() (+16 more)

### Community 15 - "product-form.tsx"
Cohesion: 0.12
Nodes (25): createInitialImages(), createInitialSpecRows(), createInitialState(), FIELD_ELEMENT_IDS, FIELD_ORDER, FieldError(), FieldErrors, parseIntegerInput() (+17 more)

### Community 16 - "lookup-order-form.tsx"
Cohesion: 0.12
Nodes (20): metadata, OrderPage(), OrderPageProps, LookupOrderFallback(), LookupOrderSection(), TrackOrderPage(), TrackOrderPageProps, FieldErrors (+12 more)

### Community 17 - "[slug]/page.tsx"
Cohesion: 0.15
Nodes (22): buildProductDescription(), generateMetadata(), getDiscountPercent(), MISSING_PRODUCT_METADATA, parseProductSlug(), ProductPage(), ProductPageProps, truncateText() (+14 more)

### Community 18 - "actions/orders.ts"
Cohesion: 0.26
Nodes (10): createAdminClient(), amountSchema, logUnexpectedError(), lookupOrder(), notFound(), orderItemRowSchema, orderLookupRowSchema, validationFailure() (+2 more)

### Community 19 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 20 - "package.json"
Cohesion: 0.13
Nodes (20): devDependencies, @playwright/test@^1.66.1, supabase@^3.7.0, tailwindcss@4.3.3, @tailwindcss/turbopack@4.3.3, @types/node@^22.20.8, @types/react@^19, @types/react-dom@^19 (+12 more)

### Community 21 - "getCurrentUser"
Cohesion: 0.38
Nodes (7): AccountPage(), FieldError(), ProfileForm(), handleSubmit(), logUnexpectedError(), updateProfile(), validationFailure()

### Community 23 - "ensureAdmin"
Cohesion: 0.24
Nodes (11): AdminEditorialEditPage(), metadata, AdminDashboardPage(), ensureAdmin(), getAdminEditorialPostById(), getAdminOrderById(), getDashboardStats(), getRecentOrders() (+3 more)

### Community 24 - "actions/checkout.ts"
Cohesion: 0.13
Nodes (25): configurationFailure(), createOrder(), CreateOrderFailure, createOrderFailureSchema, createOrderResponseSchema, createOrderSuccessSchema, internalFailure(), logUnexpectedError() (+17 more)

### Community 25 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 26 - "dependencies"
Cohesion: 0.12
Nodes (16): dependencies, @base-ui/react@^1.10.0, cn@^0.5.2, lucide-react@^1.94.0, next@16.5.3, next-themes@^0.4.6, react@19.3.1, react-dom@19.3.1 (+8 more)

### Community 27 - "admin/orders/page.tsx"
Cohesion: 0.13
Nodes (19): AdminOrderQuery, AdminOrdersContent(), AdminOrderSearchParams, AdminOrdersPage(), firstString(), metadata, OrdersLoading(), Pagination() (+11 more)

### Community 28 - "next"
Cohesion: 0.10
Nodes (19): nextConfig, next, metadata, AboutSection(), brandPillars, CollectionsSection(), EditorialSection(), FeaturedSection() (+11 more)

### Community 29 - "shop.ts"
Cohesion: 0.46
Nodes (6): firstValue(), parseNonNegativeInteger(), parsePositiveInteger(), parseShopParams(), parseSlug(), SORT_OPTIONS

### Community 30 - "vitest"
Cohesion: 0.09
Nodes (16): envPath, isCI, projectRoot, testOverrides, testServiceRoleKey, testUrl, useTestEnv, @playwright/test (+8 more)

### Community 31 - "order-status-actions.tsx"
Cohesion: 0.27
Nodes (9): ACTION_LABELS, ActionIcon(), OrderStatusActionsProps, canTransition(), getNextStatuses(), ORDER_STATUS_TRANSITIONS, ORDER_STATUSES, OrderStatus (+1 more)

### Community 32 - "CheckoutForm"
Cohesion: 0.18
Nodes (17): CheckoutBodySkeleton(), CheckoutForm(), applyOrderFailure(), clearSubmitError(), focusField(), handleMockOutcomeChange(), handlePaymentMethodChange(), handleRetryPreview() (+9 more)

### Community 34 - "Admin Catalog Actions"
Cohesion: 0.13
Nodes (14): Admin Brands Page, Admin Categories Page, Admin Orders Page, Admin Dashboard Page, New Product Page, Admin Products Page, Admin Settings Page, Brand Validator (+6 more)

### Community 35 - "admin-vouchers.ts"
Cohesion: 0.29
Nodes (15): handleDelete(), handleToggle(), countRedemptions(), deleteVoucher(), failure(), idActiveInputSchema, idInputSchema, internalFailure() (+7 more)

### Community 36 - "brand-manager.tsx"
Cohesion: 0.18
Nodes (13): BrandLogo(), BrandManager(), handleNameChange(), handleSubmit(), handleUpload(), openForm(), BrandManagerProps, FieldErrors (+5 more)

### Community 37 - "actions/auth.ts"
Cohesion: 0.17
Nodes (20): AuthRedirect, FieldError(), LoginForm(), handleSubmit(), AuthRedirect, FieldError(), RegisterForm(), handleSubmit() (+12 more)

### Community 38 - "helpers/orders.ts"
Cohesion: 0.11
Nodes (31): expect, expect, ORDER_MARKER, E2EServiceClient, assertNoError(), buildTestCustomer(), CleanupSummary, cleanupTestOrders() (+23 more)

### Community 39 - "account.ts"
Cohesion: 0.18
Nodes (14): AccountOrderPage(), AccountOrderPageProps, AccountOrdersPage(), OrdersPageProps, OrdersList(), requireUser(), amountSchema, getMyOrderById() (+6 more)

### Community 40 - "react"
Cohesion: 0.09
Nodes (24): lucide-react, react, CategoryImage(), CategoryManager(), handleSubmit(), handleUpload(), openForm(), CategoryManagerProps (+16 more)

### Community 41 - "src_lib_utils_cn"
Cohesion: 0.13
Nodes (19): CategoryMenu, FeaturedTab, FeaturedTabs(), focusTab(), onKeyNav(), currentPriceSizeClasses, originalPriceSizeClasses, Price() (+11 more)

### Community 42 - "date.ts"
Cohesion: 0.50
Nodes (4): dateFormatter, dateTimeFormatter, formatDate(), toValidDate()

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

### Community 47 - "checkout-form.tsx"
Cohesion: 0.14
Nodes (14): CheckoutFormProps, CheckoutLineRow(), FIELD_IDS, FORM_FIELDS, FormErrors, FormField, FormValues, getInvalidLineMessage() (+6 more)

### Community 48 - "scripts"
Cohesion: 0.18
Nodes (11): scripts, build, dev, graphify:update, lint, start, supabase, test (+3 more)

### Community 49 - "shop-filters.tsx"
Cohesion: 0.27
Nodes (9): firstFieldValue(), hasActiveFilterValues(), ParsedPriceInput, parsePriceInput(), ShopFilters(), handleSubmit(), ShopFiltersProps, SORT_OPTIONS (+1 more)

### Community 50 - "utils.ts"
Cohesion: 0.20
Nodes (9): display, metadata, mono, sans, robots(), CATALOG_PARAMS, sitemap(), getSiteUrl() (+1 more)

### Community 51 - "select.tsx"
Cohesion: 0.24
Nodes (3): SelectContent(), SelectScrollDownButton(), SelectScrollUpButton()

### Community 52 - "global-error.tsx"
Cohesion: 0.22
Nodes (4): display, GlobalErrorProps, mono, sans

### Community 53 - "content.ts"
Cohesion: 0.21
Nodes (8): BannerInput, bannerInputSchema, EditorialPostInput, editorialPostInputSchema, FeaturedGroupInput, featuredGroupInputSchema, optionalIso, banner

### Community 54 - "createClient"
Cohesion: 0.26
Nodes (20): handleDelete(), handleDelete(), createClient(), deleteBanner(), deleteEditorialPost(), deleteFeaturedGroup(), failure(), idInputSchema (+12 more)

### Community 55 - "opengraph-image.tsx"
Cohesion: 0.40
Nodes (3): alt, contentType, size

### Community 56 - "order-filters.tsx"
Cohesion: 0.22
Nodes (8): buildOrderQuery(), ORDER_STATUS_OPTIONS, OrderFilters(), handleSubmit(), OrderFiltersProps, OrderFiltersState, PAYMENT_METHOD_OPTIONS, PAYMENT_STATUS_OPTIONS

### Community 57 - "Boss Agent"
Cohesion: 0.29
Nodes (7): Architect Agent, Backend Agent, Boss Agent, DevOps Agent, Frontend Agent, QA Agent, supabase/migrations/

### Community 58 - "settings-form.tsx"
Cohesion: 0.22
Nodes (12): FieldErrors, FieldKey, FormState, parseVnd(), SettingsForm(), handleSubmit(), SettingsFormProps, shippingFeePreview() (+4 more)

### Community 59 - "eslint.config.mjs"
Cohesion: 0.33
Nodes (5): eslintConfig, eslint@^10, eslint-config-next@16.5.3, eslint, eslint-config-next

### Community 60 - "account/layout.tsx"
Cohesion: 0.30
Nodes (8): AccountGuard(), AccountLayout(), metadata, AccountLoading(), AccountShell(), handleSignOut(), AccountSkeleton(), signOut()

### Community 61 - "admin/layout.tsx"
Cohesion: 0.27
Nodes (9): AdminGuard(), AdminLayout(), metadata, adminLinks, AdminShell(), handleSignOut(), isLinkActive(), AdminShellSkeleton() (+1 more)

### Community 62 - "home-content.spec.ts"
Cohesion: 0.15
Nodes (17): cleanupT502Data(), assertNoError(), BannerRecord, captureUploadedMediaPath(), cleanupHomeContent(), createFeaturedGroupViaAdmin(), EditorialRecord, expect (+9 more)

### Community 63 - "validators/checkout.ts"
Cohesion: 0.16
Nodes (13): cartItemSchema, cartItemsSchema, checkoutSchema, lookupOrderSchema, optionalEmailSchema, optionalNoteSchema, optionalVoucherSchema, optionalIso (+5 more)

### Community 65 - "payment-method-selector.tsx"
Cohesion: 0.22
Nodes (8): BankInfo, BankTransferPanel(), MOCK_OUTCOME_OPTIONS, MockOnlineOutcome, MockOnlinePanel(), PAYMENT_OPTIONS, PaymentMethodSelector(), PaymentMethodSelectorProps

### Community 66 - "queries/orders.ts"
Cohesion: 0.17
Nodes (16): paymentMethodSchema, getSecret(), ORDER_ACCESS_COOKIE, signOrderAccessToken(), signPayload(), toUnixSeconds(), verifyOrderAccessToken(), buildOrderCode() (+8 more)

### Community 67 - "getCurrentUser"
Cohesion: 0.19
Nodes (14): LoginContent(), LoginFallback(), LoginPage(), LoginSearchParams, RegisterContent(), RegisterFallback(), RegisterPage(), logUnexpectedError() (+6 more)

### Community 69 - "docs/ARCHITECTURE.md"
Cohesion: 0.22
Nodes (6): Thiết lập Supabase hosted, aimbot — Product Requirements Document, T-316 — /checkout, T-506 — Push migration fix 202612240001, public.admin_upsert_product, public.create_order

### Community 70 - "admin-order-cancel.spec.ts"
Cohesion: 0.27
Nodes (7): buildCustomer(), Customer, expect, getOrderStatus(), openAdminOrder(), placeCodOrder(), newE2EId()

### Community 76 - "sonner"
Cohesion: 0.29
Nodes (4): sonner, PAYMENT_STATUS_OPTIONS, PAYMENT_WORKFLOW_HINTS, PaymentStatusSelectProps

### Community 85 - "AddToCartForm"
Cohesion: 0.50
Nodes (7): AddToCartForm(), applyClampedQuantity(), handleDecrease(), handleIncrease(), handleQuantityBlur(), handleSubmit(), parseQuantity()

### Community 87 - "editorial/[slug]/page.tsx"
Cohesion: 0.43
Nodes (7): EditorialBody(), EditorialPage(), EditorialPageProps, generateMetadata(), MarkdownBody(), renderInline(), getEditorialPost()

### Community 88 - "settings/page.tsx"
Cohesion: 0.43
Nodes (5): AdminSettingsContent(), AdminSettingsPage(), metadata, SettingsLoading(), getAdminSettings()

### Community 89 - "settings.ts"
Cohesion: 0.22
Nodes (8): isSafeInternalPath(), hrefSchema, bankAccountNumberSchema, bankQrUrlSchema, optionalEmailSchema, promoNavHrefSchema, siteSettingsSchema, settings

### Community 90 - "products/[id]/page.tsx"
Cohesion: 0.24
Nodes (11): AdminCategoriesContent(), AdminCategoriesPage(), CategoriesLoading(), metadata, AdminEditProductContent(), AdminEditProductPage(), AdminEditProductPageProps, EditProductLoading() (+3 more)

### Community 91 - "banners/page.tsx"
Cohesion: 0.53
Nodes (5): AdminBannersContent(), AdminBannersPage(), BannersLoading(), metadata, getAdminBanners()

### Community 92 - "editorial/page.tsx"
Cohesion: 0.53
Nodes (5): AdminEditorialContent(), AdminEditorialPage(), EditorialLoading(), metadata, getAdminEditorialPosts()

### Community 93 - "featured/page.tsx"
Cohesion: 0.31
Nodes (9): AdminFeaturedContent(), AdminFeaturedPage(), FeaturedLoading(), metadata, getAdminFeaturedGroups(), getAdminProducts(), mapAdminEditorialPost(), mapAdminProductRow() (+1 more)

### Community 94 - "Ponytail (aimbot edition)"
Cohesion: 0.33
Nodes (5): Không bao giờ cắt (aimbot), Phạm vi & cách dùng, Ponytail (aimbot edition), Thay đổi nhỏ nhất đủ chạy, Trước khi viết

### Community 95 - "vouchers/page.tsx"
Cohesion: 0.53
Nodes (5): AdminVouchersContent(), AdminVouchersPage(), metadata, VouchersLoading(), getAdminVouchers()

### Community 97 - "sanitizeSearchQuery"
Cohesion: 0.90
Nodes (3): escapeIlike(), escapePostgrestOrValue(), sanitizeSearchQuery()

### Community 98 - "admin/orders/[id]/page.tsx"
Cohesion: 0.29
Nodes (9): AdminOrderDetailContent(), AdminOrderDetailPage(), AdminOrderDetailPageProps, metadata, OrderDetailLoading(), PaymentStatusBadge(), paymentStatusStyles, PaymentStatusSelect() (+1 more)

### Community 99 - "EditorialForm"
Cohesion: 0.29
Nodes (7): AdminEditorialNewPage(), metadata, EditorialForm(), handleDelete(), handleSubmit(), handleTitleChange(), getFieldErrors()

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
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 601 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **25 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `use-cart.ts`, `queries/admin.ts`, `brand-manager.tsx`, `admin-products.ts`, `queries/public.ts`, `shop/page.tsx`, `products/new/page.tsx`, `admin-orders.ts`, `domain.ts`, `admin-catalog.ts`, `product-form.tsx`, `lookup-order-form.tsx`, `[slug]/page.tsx`, `package.json`, `getCurrentUser`, `app/error.tsx`, `ensureAdmin`, `actions/checkout.ts`, `dependencies`, `admin/orders/page.tsx`, `order-status-actions.tsx`, `admin-vouchers.ts`, `brand-manager.tsx`, `actions/auth.ts`, `account.ts`, `react`, `src_lib_utils_cn`, `src/proxy.ts`, `upload.ts`, `checkout-form.tsx`, `shop-filters.tsx`, `utils.ts`, `global-error.tsx`, `createClient`, `opengraph-image.tsx`, `order-filters.tsx`, `settings-form.tsx`, `account/layout.tsx`, `admin/layout.tsx`, `queries/orders.ts`, `getCurrentUser`, `sonner`, `editorial/[slug]/page.tsx`, `settings/page.tsx`, `products/[id]/page.tsx`, `banners/page.tsx`, `editorial/page.tsx`, `featured/page.tsx`, `vouchers/page.tsx`, `(shop)/error.tsx`, `admin/orders/[id]/page.tsx`, `EditorialForm`, `checkout/page.tsx`?**
  _High betweenness centrality (0.155) - this node is a cross-community bridge._
- **What connects `Admin Brands Page`, `Admin Categories Page`, `Admin Orders Page` to the rest of the system?**
  _22 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `use-cart.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05443037974683544 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `use-cart.ts`, `brand-manager.tsx`, `admin-products.ts`, `shop/page.tsx`, `products/new/page.tsx`, `button.tsx`, `product-form.tsx`, `lookup-order-form.tsx`, `[slug]/page.tsx`, `package.json`, `getCurrentUser`, `dependencies`, `admin/orders/page.tsx`, `next`, `order-status-actions.tsx`, `dropdown-menu.tsx`, `brand-manager.tsx`, `actions/auth.ts`, `src_lib_utils_cn`, `upload.ts`, `checkout-form.tsx`, `shop-filters.tsx`, `select.tsx`, `order-filters.tsx`, `settings-form.tsx`, `account/layout.tsx`, `admin/layout.tsx`, `table.tsx`, `getCurrentUser`, `sonner`, `editorial/[slug]/page.tsx`, `settings/page.tsx`, `products/[id]/page.tsx`, `banners/page.tsx`, `editorial/page.tsx`, `featured/page.tsx`, `vouchers/page.tsx`, `admin/orders/[id]/page.tsx`, `card.tsx`, `checkout/page.tsx`?**
  _High betweenness centrality (0.087) - this node is a cross-community bridge._
- **Should `queries/admin.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06451612903225806 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `common.ts` to `queries/admin.ts`, `helpers.ts`, `admin-products.ts`, `queries/public.ts`, `admin-orders.ts`, `admin-catalog.ts`, `product-form.tsx`, `actions/orders.ts`, `package.json`, `getCurrentUser`, `actions/checkout.ts`, `dependencies`, `admin/orders/page.tsx`, `admin-vouchers.ts`, `actions/auth.ts`, `account.ts`, `upload.ts`, `content.ts`, `createClient`, `settings-form.tsx`, `validators/checkout.ts`, `queries/orders.ts`, `getCurrentUser`, `settings.ts`?**
  _High betweenness centrality (0.075) - this node is a cross-community bridge._
- **Should `202612220001_schema.sql` be split into smaller, more focused modules?**
  _Cohesion score 0.06202950918398073 - nodes in this community are weakly interconnected._