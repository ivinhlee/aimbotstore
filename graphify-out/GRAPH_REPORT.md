# Graph Report - project  (2026-12-26)

## Corpus Check
- 240 files · ~177,938 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 2, .example 1, .jsonc 1)

## Summary
- 1681 nodes · 4190 edges · 100 communities (75 shown, 25 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 48 edges (avg confidence: 0.93)
- Token cost: 117,618 input · 7,065 output

## Graph Freshness
- Built from commit: `2bb0950e`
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
- Button
- domain.ts
- admin-catalog.ts
- product-form.tsx
- lookup-order-form.tsx
- [slug]/page.tsx
- actions/orders.ts
- components.json
- package.json
- getCurrentUser
- next
- admin/page.tsx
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
- react
- actions/auth.ts
- helpers/orders.ts
- account.ts
- category-manager.tsx
- src_lib_utils_cn
- orders-list.tsx
- src/proxy.ts
- helpers/auth.ts
- auth-account.spec.ts
- upload.ts
- toDatetimeLocal
- scripts
- shop-filters.tsx
- safeMediaUrl
- select.tsx
- global-error.tsx
- createClient
- opengraph-image.tsx
- Input
- Boss Agent
- settings-form.tsx
- eslint.config.mjs
- account/layout.tsx
- admin/layout.tsx
- content.ts
- validators/checkout.ts
- admin/orders/[id]/page.tsx
- formatVND
- getAdminCategories
- T-404 — Admin product actions
- docs/ARCHITECTURE.md
- admin-order-cancel.spec.ts
- sonner.tsx
- Admin Layout
- Product Validator
- editorial/[slug]/page.tsx
- settings.ts
- products/[id]/page.tsx
- banners/page.tsx
- editorial/page.tsx
- Ponytail (aimbot edition)
- vouchers/page.tsx
- sanitizeSearchQuery
- badge.tsx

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
10. `sonner` - 28 edges

## Surprising Connections (you probably didn't know these)
- `Backend Agent` --references--> `supabase/migrations/`  [INFERRED]
  .opencode/agents/backend.md → docs/ARCHITECTURE.md
- `handleAction()` --calls--> `updateOrderStatus()`  [EXTRACTED]
  src/components/admin/order-status-actions.tsx → src/server/actions/admin-orders.ts
- `handleSubmit()` --calls--> `updatePaymentStatus()`  [EXTRACTED]
  src/components/admin/payment-status-select.tsx → src/server/actions/admin-orders.ts
- `handleUpload()` --calls--> `uploadMedia()`  [EXTRACTED]
  src/components/admin/brand-manager.tsx → src/server/actions/upload.ts
- `handleUpload()` --calls--> `uploadMedia()`  [EXTRACTED]
  src/components/admin/category-manager.tsx → src/server/actions/upload.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Next.js 16 Implementation Pattern** — src_proxy, docs_architecture_md, docs_decisions_md [INFERRED 0.90]
- **Admin Backend Infrastructure** — docs_tasks_archive__ref__src_server_queries_admin, docs_tasks_archive__ref__src_server_actions_admin_catalog, docs_tasks_archive__ref__src_server_actions_admin_orders, docs_tasks_archive__ref__src_server_actions_admin_settings [INFERRED 1.00]
- **Admin Frontend Pages** — docs_tasks_archive__ref__src_app_admin_page, docs_tasks_archive__ref__src_app_admin_products_page, docs_tasks_archive__ref__src_app_admin_categories_page, docs_tasks_archive__ref__src_app_admin_brands_page, docs_tasks_archive__ref__src_app_admin_orders_page, docs_tasks_archive__ref__src_app_admin_settings_page [INFERRED 1.00]
- **Agent Orchestration Flow** — opencode_agents_boss, opencode_agents_architect, opencode_agents_backend, opencode_agents_frontend, opencode_agents_qa, opencode_agents_devops [INFERRED 1.00]
- **Supabase Integration & Testing Flow** — docs_decisions_d032, docs_tasks_t404, docs_tasks_t503, docs_tasks_t506 [INFERRED 1.00]

## Communities (100 total, 25 thin omitted)

### Community 0 - "use-cart.ts"
Cohesion: 0.05
Nodes (61): CartPage(), metadata, ShopLayout(), CartLineItem(), adjustQuantity(), getStockLimitMessage(), updateFromInput(), CartLineItemProps (+53 more)

### Community 1 - "queries/admin.ts"
Cohesion: 0.06
Nodes (30): AdminBannerRow, adminBannerRowSchema, adminBrandRowSchema, adminBrandsSchema, adminCategoriesSchema, adminCategoryRowSchema, adminEditorialRowSchema, adminFeaturedGroupRowSchema (+22 more)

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
Cohesion: 0.10
Nodes (37): sonner, AdminBanner, BannerManager(), handleSubmit(), FieldErrors, getFieldErrors(), BrandLogo(), BrandManager() (+29 more)

### Community 6 - "admin-products.ts"
Cohesion: 0.07
Nodes (54): AdminProductsContent(), AdminProductSearchParams, AdminProductsPage(), metadata, Pagination(), ProductCard(), ProductFilters, ProductImage() (+46 more)

### Community 7 - "queries/public.ts"
Cohesion: 0.10
Nodes (37): createPublicClient(), DEFAULT_SITE_SETTINGS, HOME_LIMITS, ORDER_CODE_REGEX, PAGINATION, bannerWindowFilter(), BrandRow, CatalogProductRow (+29 more)

### Community 8 - "shop/page.tsx"
Cohesion: 0.17
Nodes (16): ProductLoading(), ShopLoading(), filtersKey(), hasActiveFilterValues(), ShopPage(), ShopPageProps, ShopResults(), ShopResultsSkeleton() (+8 more)

### Community 9 - "common.ts"
Cohesion: 0.16
Nodes (19): zod, loginSchema, passwordSchema, registerSchema, brandInputSchema, optionalLogoPathSchema, categoryInputSchema, emptyStringToNull() (+11 more)

### Community 10 - "products/new/page.tsx"
Cohesion: 0.29
Nodes (9): AdminBrandsContent(), AdminBrandsPage(), BrandsLoading(), metadata, AdminNewProductContent(), AdminNewProductPage(), metadata, NewProductLoading() (+1 more)

### Community 11 - "admin-orders.ts"
Cohesion: 0.22
Nodes (18): updateOrderStatusSchema, updatePaymentStatusSchema, adminOrderStatusResponseSchema, adminPaymentStatusResponseSchema, forbiddenFailure(), getAdminActionResult(), internalFailure(), invalidStatusFailure() (+10 more)

### Community 12 - "Button"
Cohesion: 0.19
Nodes (6): AlertDialogAction(), AlertDialogCancel(), AlertDialogContent(), AlertDialogOverlay(), AlertDialogPortal(), Button()

### Community 13 - "domain.ts"
Cohesion: 0.14
Nodes (19): buildOrderQuery(), ORDER_STATUS_OPTIONS, handleSubmit(), OrderFiltersProps, PAYMENT_METHOD_OPTIONS, PAYMENT_STATUS_OPTIONS, PAYMENT_STATUS_OPTIONS, PAYMENT_WORKFLOW_HINTS (+11 more)

### Community 14 - "admin-catalog.ts"
Cohesion: 0.21
Nodes (24): handleDelete(), handleDelete(), brandRecordSchema, CatalogEntity, categoryRecordSchema, deleteBrand(), deleteCategory(), forbiddenFailure() (+16 more)

### Community 15 - "product-form.tsx"
Cohesion: 0.11
Nodes (26): ACCEPTED_TYPES, ImageUploaderProps, MAX_PRODUCT_IMAGES, ProductImageItem, createInitialImages(), createInitialSpecRows(), createInitialState(), FIELD_ELEMENT_IDS (+18 more)

### Community 16 - "lookup-order-form.tsx"
Cohesion: 0.13
Nodes (16): AccountOrderPage(), AccountOrderPageProps, LookupOrderFallback(), LookupOrderSection(), TrackOrderPage(), TrackOrderPageProps, FieldErrors, LookupField (+8 more)

### Community 17 - "[slug]/page.tsx"
Cohesion: 0.16
Nodes (21): buildProductDescription(), generateMetadata(), getDiscountPercent(), MISSING_PRODUCT_METADATA, parseProductSlug(), ProductPage(), ProductPageProps, truncateText() (+13 more)

### Community 18 - "actions/orders.ts"
Cohesion: 0.30
Nodes (9): amountSchema, logUnexpectedError(), lookupOrder(), notFound(), orderItemRowSchema, orderLookupRowSchema, validationFailure(), maskEmail() (+1 more)

### Community 19 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 20 - "package.json"
Cohesion: 0.14
Nodes (19): devDependencies, supabase@^3.7.0, tailwindcss@4.3.3, @tailwindcss/turbopack@4.3.3, @types/node@^22.20.8, @types/react@^19, @types/react-dom@^19, typescript@^5 (+11 more)

### Community 21 - "getCurrentUser"
Cohesion: 0.14
Nodes (21): LoginContent(), LoginFallback(), LoginPage(), LoginSearchParams, RegisterContent(), RegisterFallback(), RegisterPage(), AccountPage() (+13 more)

### Community 22 - "next"
Cohesion: 0.07
Nodes (15): nextConfig, next, metadata, ErrorBoundaryProps, display, metadata, mono, sans (+7 more)

### Community 23 - "admin/page.tsx"
Cohesion: 0.24
Nodes (13): AdminFeaturedContent(), AdminFeaturedPage(), FeaturedLoading(), metadata, ensureAdmin(), getAdminFeaturedGroups(), getAdminOrders(), getAdminProducts() (+5 more)

### Community 24 - "actions/checkout.ts"
Cohesion: 0.06
Nodes (47): @supabase/supabase-js@^2.121.0, server-only, @supabase/supabase-js, createAdminClient(), configurationFailure(), createOrder(), CreateOrderFailure, createOrderFailureSchema (+39 more)

### Community 25 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 26 - "dependencies"
Cohesion: 0.13
Nodes (15): dependencies, @base-ui/react@^1.10.0, cn@^0.5.2, lucide-react@^1.94.0, next@16.5.3, react@19.3.1, react-dom@19.3.1, server-only@^0.0.1 (+7 more)

### Community 27 - "admin/orders/page.tsx"
Cohesion: 0.15
Nodes (17): AdminOrderQuery, AdminOrdersContent(), AdminOrderSearchParams, AdminOrdersPage(), firstString(), metadata, OrdersLoading(), Pagination() (+9 more)

### Community 28 - "next"
Cohesion: 0.15
Nodes (19): lucide-react, AboutSection(), brandPillars, CollectionsSection(), EditorialSection(), FeaturedSection(), HeroFallback(), HeroSection() (+11 more)

### Community 29 - "shop.ts"
Cohesion: 0.46
Nodes (6): firstValue(), parseNonNegativeInteger(), parsePositiveInteger(), parseShopParams(), parseSlug(), SORT_OPTIONS

### Community 30 - "vitest"
Cohesion: 0.09
Nodes (15): envPath, isCI, projectRoot, testOverrides, testServiceRoleKey, testUrl, useTestEnv, child (+7 more)

### Community 31 - "order-status-actions.tsx"
Cohesion: 0.24
Nodes (11): ACTION_LABELS, ActionIcon(), OrderStatusActions(), handleAction(), OrderStatusActionsProps, canTransition(), getNextStatuses(), ORDER_STATUS_TRANSITIONS (+3 more)

### Community 32 - "checkout-form.tsx"
Cohesion: 0.06
Nodes (51): CheckoutBodyFallback(), CheckoutContent(), CheckoutPage(), metadata, AddToCartForm(), applyClampedQuantity(), handleDecrease(), handleIncrease() (+43 more)

### Community 34 - "Admin Catalog Actions"
Cohesion: 0.13
Nodes (14): Admin Brands Page, Admin Categories Page, Admin Orders Page, Admin Dashboard Page, New Product Page, Admin Products Page, Admin Settings Page, Brand Validator (+6 more)

### Community 35 - "admin-vouchers.ts"
Cohesion: 0.29
Nodes (15): handleDelete(), handleToggle(), countRedemptions(), deleteVoucher(), failure(), idActiveInputSchema, idInputSchema, internalFailure() (+7 more)

### Community 36 - "react"
Cohesion: 0.15
Nodes (7): @base-ui/react, cn, react, FilterBar(), ProductFilters(), ProductFiltersProps, ProductStatus

### Community 37 - "actions/auth.ts"
Cohesion: 0.20
Nodes (18): AuthRedirect, FieldError(), LoginForm(), handleSubmit(), AuthRedirect, FieldError(), RegisterForm(), handleSubmit() (+10 more)

### Community 38 - "helpers/orders.ts"
Cohesion: 0.10
Nodes (32): getOrderStatus(), expect, expect, ORDER_MARKER, E2EServiceClient, assertNoError(), buildTestCustomer(), CleanupSummary (+24 more)

### Community 39 - "account.ts"
Cohesion: 0.25
Nodes (9): AccountOrdersPage(), OrdersPageProps, OrdersList(), amountSchema, getMyOrders(), mapOrderSummary(), orderDetailRowSchema, orderSummaryRowSchema (+1 more)

### Community 40 - "category-manager.tsx"
Cohesion: 0.11
Nodes (23): AdminEditorialNewPage(), metadata, handleNameChange(), CategoryImage(), CategoryManager(), handleNameChange(), handleSubmit(), handleUpload() (+15 more)

### Community 41 - "src_lib_utils_cn"
Cohesion: 0.11
Nodes (21): CategoryMegaMenu(), CategoryMenu, FeaturedTab, FeaturedTabs(), focusTab(), onKeyNav(), currentPriceSizeClasses, originalPriceSizeClasses (+13 more)

### Community 42 - "orders-list.tsx"
Cohesion: 0.19
Nodes (10): OrdersListProps, paymentStatusStyles, OrderStatusBadgeProps, statusStyles, dateFormatter, dateTimeFormatter, formatDate(), toValidDate() (+2 more)

### Community 43 - "src/proxy.ts"
Cohesion: 0.22
Nodes (6): @supabase/ssr@^0.12.7, @supabase/ssr, CACHE_HEADERS, updateSession(), config, proxy()

### Community 44 - "helpers/auth.ts"
Cohesion: 0.14
Nodes (23): accountFromEnv(), AdminUserSummary, attemptLogin(), E2EAccountSpec, E2ERole, ensureAccountWithSpec(), EnsuredAccount, ensureE2EAccount() (+15 more)

### Community 45 - "auth-account.spec.ts"
Cohesion: 0.11
Nodes (27): expect, FIXTURE_PNG, runId, state, buildEmail(), createConfirmedCustomer(), expect, expectEmptyScope() (+19 more)

### Community 46 - "upload.ts"
Cohesion: 0.16
Nodes (14): handleUpload(), ImageUploader(), handleFileChange(), uploadQueue(), fieldErrorFailure(), forbiddenFailure(), getErrorName(), internalFailure() (+6 more)

### Community 48 - "scripts"
Cohesion: 0.18
Nodes (11): scripts, build, dev, graphify:update, lint, start, supabase, test (+3 more)

### Community 49 - "shop-filters.tsx"
Cohesion: 0.27
Nodes (9): firstFieldValue(), hasActiveFilterValues(), ParsedPriceInput, parsePriceInput(), ShopFilters(), handleSubmit(), ShopFiltersProps, SORT_OPTIONS (+1 more)

### Community 50 - "safeMediaUrl"
Cohesion: 0.33
Nodes (6): AdminEditorialEditPage(), metadata, getAdminEditorialPostById(), mapAdminEditorialPost(), mapAdminProductRow(), safeMediaUrl()

### Community 51 - "select.tsx"
Cohesion: 0.24
Nodes (3): SelectContent(), SelectScrollDownButton(), SelectScrollUpButton()

### Community 52 - "global-error.tsx"
Cohesion: 0.22
Nodes (4): display, GlobalErrorProps, mono, sans

### Community 54 - "createClient"
Cohesion: 0.37
Nodes (17): handleDelete(), handleDelete(), createClient(), deleteBanner(), deleteEditorialPost(), deleteFeaturedGroup(), failure(), idInputSchema (+9 more)

### Community 55 - "opengraph-image.tsx"
Cohesion: 0.40
Nodes (3): alt, contentType, size

### Community 56 - "Input"
Cohesion: 0.15
Nodes (10): OrderFilters(), getNextRowId(), MAX_SPEC_ROWS, SpecRow, SpecRowsValidation, SpecsEditor(), addRow(), SpecsEditorProps (+2 more)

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
Cohesion: 0.28
Nodes (9): AccountGuard(), AccountLayout(), metadata, AccountLoading(), AccountShell(), handleSignOut(), AccountSkeleton(), signOut() (+1 more)

### Community 61 - "admin/layout.tsx"
Cohesion: 0.27
Nodes (9): AdminGuard(), AdminLayout(), metadata, adminLinks, AdminShell(), handleSignOut(), isLinkActive(), AdminShellSkeleton() (+1 more)

### Community 62 - "content.ts"
Cohesion: 0.21
Nodes (8): BannerInput, bannerInputSchema, EditorialPostInput, editorialPostInputSchema, FeaturedGroupInput, featuredGroupInputSchema, optionalIso, banner

### Community 63 - "validators/checkout.ts"
Cohesion: 0.16
Nodes (13): cartItemSchema, cartItemsSchema, checkoutSchema, lookupOrderSchema, optionalEmailSchema, optionalNoteSchema, optionalVoucherSchema, optionalIso (+5 more)

### Community 65 - "admin/orders/[id]/page.tsx"
Cohesion: 0.24
Nodes (11): AdminOrderDetailContent(), AdminOrderDetailPage(), AdminOrderDetailPageProps, metadata, OrderDetailLoading(), PaymentStatusBadge(), paymentStatusStyles, PaymentStatusSelect() (+3 more)

### Community 66 - "formatVND"
Cohesion: 0.18
Nodes (16): AdminDashboardPage(), metadata, orderStatusStyles, paymentStatusStyles, metadata, OrderPage(), OrderPageProps, StatCard (+8 more)

### Community 67 - "getAdminCategories"
Cohesion: 0.53
Nodes (5): AdminCategoriesContent(), AdminCategoriesPage(), CategoriesLoading(), metadata, getAdminCategories()

### Community 69 - "docs/ARCHITECTURE.md"
Cohesion: 0.22
Nodes (6): Thiết lập Supabase hosted, aimbot — Product Requirements Document, T-316 — /checkout, T-506 — Push migration fix 202612240001, public.admin_upsert_product, public.create_order

### Community 70 - "admin-order-cancel.spec.ts"
Cohesion: 0.24
Nodes (8): buildCustomer(), Customer, expect, openAdminOrder(), placeCodOrder(), newE2EId(), @playwright/test@^1.66.1, @playwright/test

### Community 87 - "editorial/[slug]/page.tsx"
Cohesion: 0.43
Nodes (7): EditorialBody(), EditorialPage(), EditorialPageProps, generateMetadata(), MarkdownBody(), renderInline(), getEditorialPost()

### Community 88 - "settings.ts"
Cohesion: 0.22
Nodes (8): isSafeInternalPath(), hrefSchema, bankAccountNumberSchema, bankQrUrlSchema, optionalEmailSchema, promoNavHrefSchema, siteSettingsSchema, settings

### Community 90 - "products/[id]/page.tsx"
Cohesion: 0.31
Nodes (8): AdminEditProductContent(), AdminEditProductPage(), AdminEditProductPageProps, EditProductLoading(), metadata, getAdminProductById(), mapProductAdminRow(), mapSpecs()

### Community 91 - "banners/page.tsx"
Cohesion: 0.53
Nodes (5): AdminBannersContent(), AdminBannersPage(), BannersLoading(), metadata, getAdminBanners()

### Community 92 - "editorial/page.tsx"
Cohesion: 0.53
Nodes (5): AdminEditorialContent(), AdminEditorialPage(), EditorialLoading(), metadata, getAdminEditorialPosts()

### Community 94 - "Ponytail (aimbot edition)"
Cohesion: 0.33
Nodes (5): Không bao giờ cắt (aimbot), Phạm vi & cách dùng, Ponytail (aimbot edition), Thay đổi nhỏ nhất đủ chạy, Trước khi viết

### Community 95 - "vouchers/page.tsx"
Cohesion: 0.53
Nodes (5): AdminVouchersContent(), AdminVouchersPage(), metadata, VouchersLoading(), getAdminVouchers()

### Community 97 - "sanitizeSearchQuery"
Cohesion: 0.90
Nodes (3): escapeIlike(), escapePostgrestOrValue(), sanitizeSearchQuery()

### Community 98 - "badge.tsx"
Cohesion: 0.50
Nodes (4): class-variance-authority@^0.7.1, class-variance-authority, Badge(), badgeVariants

## Knowledge Gaps
- **22 isolated node(s):** `Admin Brands Page`, `Admin Categories Page`, `Admin Orders Page`, `Admin Dashboard Page`, `New Product Page` (+17 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 589 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **25 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `use-cart.ts`, `queries/admin.ts`, `brand-manager.tsx`, `admin-products.ts`, `queries/public.ts`, `shop/page.tsx`, `products/new/page.tsx`, `admin-orders.ts`, `domain.ts`, `admin-catalog.ts`, `product-form.tsx`, `lookup-order-form.tsx`, `[slug]/page.tsx`, `package.json`, `getCurrentUser`, `admin/page.tsx`, `actions/checkout.ts`, `dependencies`, `admin/orders/page.tsx`, `next`, `order-status-actions.tsx`, `checkout-form.tsx`, `admin-vouchers.ts`, `react`, `actions/auth.ts`, `category-manager.tsx`, `src_lib_utils_cn`, `orders-list.tsx`, `src/proxy.ts`, `shop-filters.tsx`, `safeMediaUrl`, `global-error.tsx`, `createClient`, `opengraph-image.tsx`, `settings-form.tsx`, `account/layout.tsx`, `admin/layout.tsx`, `admin/orders/[id]/page.tsx`, `formatVND`, `getAdminCategories`, `editorial/[slug]/page.tsx`, `products/[id]/page.tsx`, `banners/page.tsx`, `editorial/page.tsx`, `vouchers/page.tsx`?**
  _High betweenness centrality (0.166) - this node is a cross-community bridge._
- **What connects `Admin Brands Page`, `Admin Categories Page`, `Admin Orders Page` to the rest of the system?**
  _22 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `use-cart.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.050286058416139714 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `use-cart.ts`, `brand-manager.tsx`, `admin-products.ts`, `shop/page.tsx`, `products/new/page.tsx`, `Button`, `domain.ts`, `product-form.tsx`, `lookup-order-form.tsx`, `[slug]/page.tsx`, `package.json`, `getCurrentUser`, `next`, `admin/page.tsx`, `dependencies`, `admin/orders/page.tsx`, `next`, `order-status-actions.tsx`, `checkout-form.tsx`, `dropdown-menu.tsx`, `actions/auth.ts`, `category-manager.tsx`, `src_lib_utils_cn`, `shop-filters.tsx`, `select.tsx`, `card.tsx`, `settings-form.tsx`, `account/layout.tsx`, `admin/layout.tsx`, `table.tsx`, `admin/orders/[id]/page.tsx`, `getAdminCategories`, `editorial/[slug]/page.tsx`, `products/[id]/page.tsx`, `banners/page.tsx`, `editorial/page.tsx`, `vouchers/page.tsx`?**
  _High betweenness centrality (0.094) - this node is a cross-community bridge._
- **Should `queries/admin.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06451612903225806 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `next` to `use-cart.ts`, `brand-manager.tsx`, `admin-products.ts`, `shop/page.tsx`, `products/new/page.tsx`, `domain.ts`, `product-form.tsx`, `lookup-order-form.tsx`, `[slug]/page.tsx`, `package.json`, `next`, `dependencies`, `admin/orders/page.tsx`, `order-status-actions.tsx`, `checkout-form.tsx`, `dropdown-menu.tsx`, `react`, `category-manager.tsx`, `src_lib_utils_cn`, `orders-list.tsx`, `shop-filters.tsx`, `select.tsx`, `Input`, `settings-form.tsx`, `admin/layout.tsx`, `admin/orders/[id]/page.tsx`, `formatVND`, `sonner.tsx`, `products/[id]/page.tsx`, `editorial/page.tsx`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Should `202612220001_schema.sql` be split into smaller, more focused modules?**
  _Cohesion score 0.06202950918398073 - nodes in this community are weakly interconnected._