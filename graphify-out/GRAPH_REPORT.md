# Graph Report - project  (2026-12-26)

## Corpus Check
- 236 files · ~174,821 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 2, .example 1, .jsonc 1)

## Summary
- 1665 nodes · 4140 edges · 101 communities (76 shown, 25 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 48 edges (avg confidence: 0.93)
- Token cost: 117,618 input · 7,065 output

## Graph Freshness
- Built from commit: `bbb3718f`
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
- new/page.tsx
- admin-orders.ts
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
- CheckoutForm
- dropdown-menu.tsx
- Admin Catalog Actions
- checkout-form.tsx
- react
- actions/auth.ts
- helpers/orders.ts
- account/orders/page.tsx
- category-manager.tsx
- site-header.tsx
- formatVND
- @supabase/ssr
- helpers/auth.ts
- auth-account.spec.ts
- payment-method-selector.tsx
- toDatetimeLocal
- scripts
- shop-filters.tsx
- safeMediaUrl
- select.tsx
- AddToCartForm
- utils.ts
- Boss Agent
- settings-form.tsx
- eslint.config.mjs
- checkout/page.tsx
- content.ts
- validators/checkout.ts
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
- Skeleton

## God Nodes (most connected - your core abstractions)
1. `next` - 90 edges
2. `react` - 68 edges
3. `lucide-react` - 58 edges
4. `createClient()` - 57 edges
5. `Button()` - 40 edges
6. `formatVND()` - 35 edges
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
  src/components/admin/category-manager.tsx → src/server/actions/upload.ts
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

## Communities (101 total, 25 thin omitted)

### Community 0 - "use-cart.ts"
Cohesion: 0.08
Nodes (39): CartPage(), metadata, CartLineItem(), adjustQuantity(), getStockLimitMessage(), updateFromInput(), CartLineItemProps, CartProviderProps (+31 more)

### Community 1 - "queries/admin.ts"
Cohesion: 0.07
Nodes (28): AdminBannerRow, adminBannerRowSchema, adminBrandRowSchema, adminBrandsSchema, adminCategoriesSchema, adminCategoryRowSchema, adminEditorialRowSchema, adminFeaturedGroupRowSchema (+20 more)

### Community 2 - "202612220001_schema.sql"
Cohesion: 0.06
Nodes (59): brands_name_idx, brands_set_updated_at, categories_set_updated_at, categories_sort_order_idx, on_auth_user_created, order_items_order_id_idx, order_items_product_id_idx, orders_client_token_key (+51 more)

### Community 3 - "helpers.ts"
Cohesion: 0.07
Nodes (55): vitest, CompositeTypes, Constants, Database, DatabaseWithoutInternals, DefaultSchema, Enums, Json (+47 more)

### Community 4 - "upload.ts"
Cohesion: 0.11
Nodes (22): detectImageType(), getFileExtension(), IMAGE_TYPE_BY_EXTENSION, IMAGE_TYPE_BY_MIME, IMAGE_TYPE_EXTENSION, IMAGE_TYPE_MIME, ImageExtension, ImageType (+14 more)

### Community 5 - "brand-manager.tsx"
Cohesion: 0.10
Nodes (36): sonner, AdminBanner, BannerManager(), handleSubmit(), FieldErrors, getFieldErrors(), BrandLogo(), BrandManager() (+28 more)

### Community 6 - "admin-products.ts"
Cohesion: 0.07
Nodes (54): AdminProductsContent(), AdminProductSearchParams, AdminProductsPage(), metadata, Pagination(), ProductCard(), ProductFilters, ProductImage() (+46 more)

### Community 7 - "queries/public.ts"
Cohesion: 0.11
Nodes (35): createPublicClient(), DEFAULT_SITE_SETTINGS, HOME_LIMITS, ORDER_CODE_REGEX, PAGINATION, getMediaUrl(), BrandRow, CatalogProductRow (+27 more)

### Community 8 - "shop/page.tsx"
Cohesion: 0.10
Nodes (27): filtersKey(), hasActiveFilterValues(), ShopPage(), ShopPageProps, ShopResults(), ShopResultsSkeleton(), stripEmptySearchParams(), EmptyState() (+19 more)

### Community 9 - "common.ts"
Cohesion: 0.22
Nodes (14): zod, passwordSchema, optionalLogoPathSchema, emptyStringToNull(), optionalNullableText(), emailSchema, fullNameSchema, normalizePhone() (+6 more)

### Community 10 - "new/page.tsx"
Cohesion: 0.29
Nodes (9): AdminBrandsContent(), AdminBrandsPage(), BrandsLoading(), metadata, AdminNewProductContent(), AdminNewProductPage(), metadata, NewProductLoading() (+1 more)

### Community 11 - "admin-orders.ts"
Cohesion: 0.26
Nodes (16): adminOrderStatusResponseSchema, adminPaymentStatusResponseSchema, forbiddenFailure(), getAdminActionResult(), internalFailure(), invalidStatusFailure(), invalidTransitionFailure(), logUnexpectedError() (+8 more)

### Community 12 - "Button"
Cohesion: 0.12
Nodes (9): @base-ui/react, cn, AlertDialogAction(), AlertDialogCancel(), AlertDialogContent(), AlertDialogOverlay(), AlertDialogPortal(), Button() (+1 more)

### Community 13 - "domain.ts"
Cohesion: 0.16
Nodes (16): AdminOrderDetailContent(), AdminOrderDetailPage(), AdminOrderDetailPageProps, metadata, OrderDetailLoading(), PaymentStatusBadge(), paymentStatusStyles, PAYMENT_STATUS_OPTIONS (+8 more)

### Community 14 - "createClient"
Cohesion: 0.07
Nodes (74): AccountPage(), FieldError(), ProfileForm(), handleSubmit(), handleDelete(), handleDelete(), handleDelete(), handleDelete() (+66 more)

### Community 15 - "product-form.tsx"
Cohesion: 0.10
Nodes (28): createInitialImages(), createInitialSpecRows(), createInitialState(), FIELD_ELEMENT_IDS, FIELD_ORDER, FieldError(), FieldErrors, parseIntegerInput() (+20 more)

### Community 16 - "lookup-order-form.tsx"
Cohesion: 0.13
Nodes (16): AccountOrderPage(), AccountOrderPageProps, LookupOrderFallback(), LookupOrderSection(), TrackOrderPage(), TrackOrderPageProps, FieldErrors, LookupField (+8 more)

### Community 17 - "[slug]/page.tsx"
Cohesion: 0.14
Nodes (22): buildProductDescription(), generateMetadata(), getDiscountPercent(), MISSING_PRODUCT_METADATA, parseProductSlug(), ProductPage(), ProductPageProps, truncateText() (+14 more)

### Community 18 - "actions/orders.ts"
Cohesion: 0.24
Nodes (11): createAdminClient(), amountSchema, logUnexpectedError(), lookupOrder(), notFound(), orderItemRowSchema, orderLookupRowSchema, validationFailure() (+3 more)

### Community 19 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 20 - "package.json"
Cohesion: 0.13
Nodes (20): devDependencies, @playwright/test@^1.66.1, supabase@^3.7.0, tailwindcss@4.3.3, @tailwindcss/turbopack@4.3.3, @types/node@^22.20.8, @types/react@^19, @types/react-dom@^19 (+12 more)

### Community 21 - "account.ts"
Cohesion: 0.14
Nodes (18): server-only, adminOrderFiltersSchema, orderStatusSchema, paymentMethodSchema, paymentStatusSchema, updateOrderStatusSchema, updatePaymentStatusSchema, amountSchema (+10 more)

### Community 22 - "next"
Cohesion: 0.07
Nodes (12): nextConfig, next, metadata, ErrorBoundaryProps, ShopErrorProps, alt, contentType, size (+4 more)

### Community 23 - "admin/page.tsx"
Cohesion: 0.21
Nodes (15): AdminFeaturedContent(), AdminFeaturedPage(), FeaturedLoading(), metadata, ensureAdmin(), getAdminFeaturedGroups(), getAdminOrderById(), getAdminOrders() (+7 more)

### Community 24 - "actions/checkout.ts"
Cohesion: 0.14
Nodes (23): configurationFailure(), createOrder(), CreateOrderFailure, createOrderFailureSchema, createOrderResponseSchema, createOrderSuccessSchema, internalFailure(), logUnexpectedError() (+15 more)

### Community 25 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 26 - "dependencies"
Cohesion: 0.11
Nodes (19): dependencies, @base-ui/react@^1.10.0, cn@^0.5.2, lucide-react@^1.94.0, next@16.5.3, next-themes@^0.4.6, react@19.3.1, react-dom@19.3.1 (+11 more)

### Community 27 - "admin/orders/page.tsx"
Cohesion: 0.12
Nodes (20): AdminOrderQuery, AdminOrdersContent(), AdminOrderSearchParams, AdminOrdersPage(), firstString(), metadata, OrdersLoading(), Pagination() (+12 more)

### Community 28 - "next"
Cohesion: 0.14
Nodes (20): AboutSection(), brandPillars, CollectionsSection(), EditorialSection(), FeaturedSection(), HeroFallback(), HeroSection(), HomePage() (+12 more)

### Community 29 - "shop.ts"
Cohesion: 0.46
Nodes (6): firstValue(), parseNonNegativeInteger(), parsePositiveInteger(), parseShopParams(), parseSlug(), SORT_OPTIONS

### Community 30 - "vitest"
Cohesion: 0.09
Nodes (15): envPath, isCI, projectRoot, testOverrides, testServiceRoleKey, testUrl, useTestEnv, child (+7 more)

### Community 31 - "order-status-actions.tsx"
Cohesion: 0.24
Nodes (11): ACTION_LABELS, ActionIcon(), OrderStatusActions(), handleAction(), OrderStatusActionsProps, canTransition(), getNextStatuses(), ORDER_STATUS_TRANSITIONS (+3 more)

### Community 32 - "CheckoutForm"
Cohesion: 0.19
Nodes (16): CheckoutBodySkeleton(), CheckoutForm(), applyOrderFailure(), clearSubmitError(), focusField(), handleMockOutcomeChange(), handlePaymentMethodChange(), handleRetryPreview() (+8 more)

### Community 34 - "Admin Catalog Actions"
Cohesion: 0.13
Nodes (14): Admin Brands Page, Admin Categories Page, Admin Orders Page, Admin Dashboard Page, New Product Page, Admin Products Page, Admin Settings Page, Brand Validator (+6 more)

### Community 35 - "checkout-form.tsx"
Cohesion: 0.14
Nodes (14): CheckoutFormProps, CheckoutLineRow(), FIELD_IDS, FORM_FIELDS, FormErrors, FormField, FormValues, getInvalidLineMessage() (+6 more)

### Community 36 - "react"
Cohesion: 0.15
Nodes (9): lucide-react, react, FilterBar(), ProductFilters(), ProductFiltersProps, ProductStatus, AddToCartFormProps, Feedback (+1 more)

### Community 37 - "actions/auth.ts"
Cohesion: 0.07
Nodes (45): AdminGuard(), AdminLayout(), metadata, LoginContent(), LoginFallback(), LoginPage(), LoginSearchParams, RegisterContent() (+37 more)

### Community 38 - "helpers/orders.ts"
Cohesion: 0.11
Nodes (29): getOrderStatus(), expect, assertNoError(), buildTestCustomer(), CleanupSummary, cleanupTestOrders(), COD_MARKER, COD_PHONE (+21 more)

### Community 39 - "account/orders/page.tsx"
Cohesion: 0.50
Nodes (4): AccountOrdersPage(), OrdersPageProps, getMyOrders(), mapOrderSummary()

### Community 40 - "category-manager.tsx"
Cohesion: 0.12
Nodes (21): AdminEditorialNewPage(), metadata, handleNameChange(), CategoryImage(), CategoryManager(), handleNameChange(), handleSubmit(), handleUpload() (+13 more)

### Community 41 - "site-header.tsx"
Cohesion: 0.15
Nodes (19): ShopLayout(), CartCount(), CartProvider(), CategoryMegaMenu(), CategoryMenu, footerNavigation, SiteFooter(), navigation (+11 more)

### Community 42 - "formatVND"
Cohesion: 0.12
Nodes (26): AdminDashboardPage(), metadata, orderStatusStyles, paymentStatusStyles, metadata, OrderPage(), OrderPageProps, OrdersList() (+18 more)

### Community 44 - "helpers/auth.ts"
Cohesion: 0.21
Nodes (15): accountFromEnv(), AdminUserSummary, attemptLogin(), E2EAccountSpec, E2ERole, ensureAccountWithSpec(), EnsuredAccount, ensureE2EAccount() (+7 more)

### Community 45 - "auth-account.spec.ts"
Cohesion: 0.15
Nodes (22): buildEmail(), createConfirmedCustomer(), expect, expectEmptyScope(), expectRootNotFound(), loginWithCredentials(), assertNoError(), AuthUserSummary (+14 more)

### Community 46 - "payment-method-selector.tsx"
Cohesion: 0.20
Nodes (9): BankInfo, BankTransferPanel(), MOCK_OUTCOME_OPTIONS, MockOnlineOutcome, MockOnlinePanel(), PAYMENT_OPTIONS, PaymentMethodSelector(), PaymentMethodSelectorProps (+1 more)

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

### Community 54 - "AddToCartForm"
Cohesion: 0.50
Nodes (7): AddToCartForm(), applyClampedQuantity(), handleDecrease(), handleIncrease(), handleQuantityBlur(), handleSubmit(), parseQuantity()

### Community 56 - "utils.ts"
Cohesion: 0.10
Nodes (12): display, GlobalErrorProps, mono, sans, display, metadata, mono, sans (+4 more)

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

### Community 62 - "content.ts"
Cohesion: 0.21
Nodes (8): BannerInput, bannerInputSchema, EditorialPostInput, editorialPostInputSchema, FeaturedGroupInput, featuredGroupInputSchema, optionalIso, banner

### Community 63 - "validators/checkout.ts"
Cohesion: 0.16
Nodes (13): cartItemSchema, cartItemsSchema, checkoutSchema, lookupOrderSchema, optionalEmailSchema, optionalNoteSchema, optionalVoucherSchema, optionalIso (+5 more)

### Community 66 - "domain.ts"
Cohesion: 0.14
Nodes (13): StatCard, AdminBrandItem, AdminEditorialPost, AdminOrderRow, AuthUser, BannerItem, DashboardStats, EditorialCard (+5 more)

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
Nodes (6): EditorialBody(), EditorialPage(), EditorialPageProps, generateMetadata(), MarkdownBody(), renderInline()

### Community 88 - "settings.ts"
Cohesion: 0.22
Nodes (8): isSafeInternalPath(), hrefSchema, bankAccountNumberSchema, bankQrUrlSchema, optionalEmailSchema, promoNavHrefSchema, siteSettingsSchema, settings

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
Cohesion: 0.11
Nodes (18): handleUpload(), handleUpload(), ACCEPTED_TYPES, ImageUploader(), handleFileChange(), uploadQueue(), ImageUploaderProps, MAX_PRODUCT_IMAGES (+10 more)

### Community 97 - "sanitizeSearchQuery"
Cohesion: 0.90
Nodes (3): escapeIlike(), escapePostgrestOrValue(), sanitizeSearchQuery()

### Community 98 - "badge.tsx"
Cohesion: 0.50
Nodes (4): class-variance-authority@^0.7.1, class-variance-authority, Badge(), badgeVariants

### Community 100 - "Skeleton"
Cohesion: 0.60
Nodes (3): ProductLoading(), ShopLoading(), Skeleton()

## Knowledge Gaps
- **22 isolated node(s):** `Admin Brands Page`, `Admin Categories Page`, `Admin Orders Page`, `Admin Dashboard Page`, `New Product Page` (+17 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 579 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **25 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `use-cart.ts`, `queries/admin.ts`, `brand-manager.tsx`, `admin-products.ts`, `queries/public.ts`, `shop/page.tsx`, `new/page.tsx`, `admin-orders.ts`, `domain.ts`, `createClient`, `product-form.tsx`, `lookup-order-form.tsx`, `[slug]/page.tsx`, `package.json`, `account.ts`, `admin/page.tsx`, `actions/checkout.ts`, `dependencies`, `admin/orders/page.tsx`, `next`, `order-status-actions.tsx`, `checkout-form.tsx`, `react`, `actions/auth.ts`, `category-manager.tsx`, `site-header.tsx`, `formatVND`, `shop-filters.tsx`, `safeMediaUrl`, `utils.ts`, `settings-form.tsx`, `checkout/page.tsx`, `editorial/[slug]/page.tsx`, `products/[id]/page.tsx`, `banners/page.tsx`, `editorial/page.tsx`, `vouchers/page.tsx`, `upload.ts`?**
  _High betweenness centrality (0.187) - this node is a cross-community bridge._
- **What connects `Admin Brands Page`, `Admin Categories Page`, `Admin Orders Page` to the rest of the system?**
  _22 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `use-cart.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07767722473604827 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `use-cart.ts`, `brand-manager.tsx`, `admin-products.ts`, `shop/page.tsx`, `new/page.tsx`, `Button`, `domain.ts`, `createClient`, `product-form.tsx`, `lookup-order-form.tsx`, `[slug]/page.tsx`, `package.json`, `next`, `admin/page.tsx`, `dependencies`, `admin/orders/page.tsx`, `next`, `order-status-actions.tsx`, `dropdown-menu.tsx`, `checkout-form.tsx`, `actions/auth.ts`, `category-manager.tsx`, `site-header.tsx`, `shop-filters.tsx`, `select.tsx`, `card.tsx`, `settings-form.tsx`, `checkout/page.tsx`, `table.tsx`, `editorial/[slug]/page.tsx`, `products/[id]/page.tsx`, `banners/page.tsx`, `editorial/page.tsx`, `vouchers/page.tsx`, `upload.ts`?**
  _High betweenness centrality (0.111) - this node is a cross-community bridge._
- **Should `queries/admin.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07142857142857142 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `common.ts` to `queries/admin.ts`, `helpers.ts`, `admin-products.ts`, `queries/public.ts`, `admin-orders.ts`, `createClient`, `product-form.tsx`, `actions/orders.ts`, `package.json`, `account.ts`, `actions/checkout.ts`, `dependencies`, `admin/orders/page.tsx`, `actions/auth.ts`, `settings-form.tsx`, `content.ts`, `validators/checkout.ts`, `settings.ts`, `upload.ts`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **Should `202612220001_schema.sql` be split into smaller, more focused modules?**
  _Cohesion score 0.06202950918398073 - nodes in this community are weakly interconnected._