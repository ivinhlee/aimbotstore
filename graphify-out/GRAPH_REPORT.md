# Graph Report - project  (2026-12-27)

## Corpus Check
- 246 files · ~189,176 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 2, .example 1, .jsonc 1)

## Summary
- 1725 nodes · 4267 edges · 110 communities (83 shown, 27 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 48 edges (avg confidence: 0.93)
- Token cost: 117,618 input · 7,065 output

## Graph Freshness
- Built from commit: `13c13d38`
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
- lookup-order-form.tsx
- [slug]/page.tsx
- actions/orders.ts
- components.json
- package.json
- getCurrentUser
- app/error.tsx
- formatVND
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
- account/orders/page.tsx
- react
- src_lib_utils_cn
- formatDateTime
- server.ts
- helpers/auth.ts
- auth-account.spec.ts
- upload.ts
- zod
- scripts
- shop-filters.tsx
- utils.ts
- select.tsx
- global-error.tsx
- site-header.tsx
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
- order-access.ts
- register-form.tsx
- T-404 — Admin product actions
- docs/ARCHITECTURE.md
- admin-order-cancel.spec.ts
- [code]/page.tsx
- Admin Layout
- Product Validator
- AddToCartForm
- editorial/[slug]/page.tsx
- product.ts
- settings.ts
- CategoryManager
- cart-provider.tsx
- admin-vouchers-upsert.test.ts
- featured/page.tsx
- Ponytail (aimbot edition)
- order-code.ts
- (shop)/error.tsx
- server-only
- admin/orders/[id]/page.tsx
- CartContextValue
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
9. `vitest` - 31 edges
10. `zod` - 31 edges

## Surprising Connections (you probably didn't know these)
- `Backend Agent` --references--> `supabase/migrations/`  [INFERRED]
  .opencode/agents/backend.md → docs/ARCHITECTURE.md
- `AlertDialogAction()` --calls--> `Button()`  [EXTRACTED]
  src/components/ui/alert-dialog.tsx → src/components/ui/button.tsx
- `AlertDialogCancel()` --calls--> `Button()`  [EXTRACTED]
  src/components/ui/alert-dialog.tsx → src/components/ui/button.tsx
- `handleSubmit()` --calls--> `signUp()`  [EXTRACTED]
  src/components/auth/register-form.tsx → src/server/actions/auth.ts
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

## Communities (110 total, 27 thin omitted)

### Community 0 - "cart-view.tsx"
Cohesion: 0.13
Nodes (18): CartPage(), metadata, CartLineItem(), adjustQuantity(), getStockLimitMessage(), updateFromInput(), CartLineItemProps, CartSummary() (+10 more)

### Community 1 - "queries/admin.ts"
Cohesion: 0.06
Nodes (67): AdminEditorialEditPage(), metadata, AdminEditProductContent(), AdminEditProductPage(), AdminEditProductPageProps, EditProductLoading(), metadata, AdminNewProductContent() (+59 more)

### Community 2 - "202612220001_schema.sql"
Cohesion: 0.06
Nodes (59): brands_name_idx, brands_set_updated_at, categories_set_updated_at, categories_sort_order_idx, on_auth_user_created, order_items_order_id_idx, order_items_product_id_idx, orders_client_token_key (+51 more)

### Community 3 - "helpers.ts"
Cohesion: 0.06
Nodes (63): vitest, CompositeTypes, Constants, Database, DatabaseWithoutInternals, DefaultSchema, Enums, Json (+55 more)

### Community 4 - "upload.ts"
Cohesion: 0.11
Nodes (22): detectImageType(), getFileExtension(), IMAGE_TYPE_BY_EXTENSION, IMAGE_TYPE_BY_MIME, IMAGE_TYPE_EXTENSION, IMAGE_TYPE_MIME, ImageExtension, ImageType (+14 more)

### Community 5 - "brand-manager.tsx"
Cohesion: 0.10
Nodes (37): lucide-react, sonner, AdminBanner, BannerManager(), openForm(), FieldErrors, toDatetimeLocal(), BrandLogo() (+29 more)

### Community 6 - "admin-products.ts"
Cohesion: 0.09
Nodes (45): AdminProductsContent(), AdminProductSearchParams, AdminProductsPage(), metadata, Pagination(), ProductCard(), ProductFilters, ProductImage() (+37 more)

### Community 7 - "queries/public.ts"
Cohesion: 0.08
Nodes (25): DEFAULT_SITE_SETTINGS, HOME_LIMITS, ORDER_CODE_REGEX, PAGINATION, bannerWindowFilter(), BrandRow, CatalogProductRow, CategoryRow (+17 more)

### Community 8 - "shop/page.tsx"
Cohesion: 0.16
Nodes (18): ProductLoading(), ShopLoading(), filtersKey(), hasActiveFilterValues(), ShopPage(), ShopPageProps, ShopResults(), ShopResultsSkeleton() (+10 more)

### Community 9 - "common.ts"
Cohesion: 0.22
Nodes (13): passwordSchema, optionalLogoPathSchema, emptyStringToNull(), optionalNullableText(), emailSchema, fullNameSchema, normalizePhone(), orderCodeSchema (+5 more)

### Community 10 - "next"
Cohesion: 0.10
Nodes (15): nextConfig, next, AdminBannersContent(), AdminBannersPage(), BannersLoading(), metadata, AdminBrandsContent(), AdminBrandsPage() (+7 more)

### Community 11 - "admin-orders.ts"
Cohesion: 0.20
Nodes (20): OrderStatusActions(), handleAction(), PaymentStatusSelect(), handleSubmit(), adminOrderStatusResponseSchema, adminPaymentStatusResponseSchema, forbiddenFailure(), getAdminActionResult() (+12 more)

### Community 12 - "button.tsx"
Cohesion: 0.11
Nodes (7): @base-ui/react, cn, AlertDialogAction(), AlertDialogCancel(), AlertDialogContent(), AlertDialogOverlay(), AlertDialogPortal()

### Community 13 - "domain.ts"
Cohesion: 0.11
Nodes (26): OrdersListProps, paymentStatusStyles, PAYMENT_STATUS_OPTIONS, PAYMENT_WORKFLOW_HINTS, PaymentStatusSelectProps, OrderStatusBadgeProps, statusStyles, OrderSummaryProps (+18 more)

### Community 14 - "admin-catalog.ts"
Cohesion: 0.19
Nodes (26): handleDelete(), handleDelete(), brandInputSchema, categoryInputSchema, brandRecordSchema, CatalogEntity, categoryRecordSchema, deleteBrand() (+18 more)

### Community 15 - "product-form.tsx"
Cohesion: 0.10
Nodes (29): createInitialImages(), createInitialSpecRows(), createInitialState(), FIELD_ELEMENT_IDS, FIELD_ORDER, FieldError(), FieldErrors, parseIntegerInput() (+21 more)

### Community 16 - "lookup-order-form.tsx"
Cohesion: 0.17
Nodes (11): LookupOrderFallback(), LookupOrderSection(), TrackOrderPage(), TrackOrderPageProps, FieldErrors, LookupField, LookupOrderForm(), handleSubmit() (+3 more)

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
Cohesion: 0.14
Nodes (19): devDependencies, supabase@^3.7.0, tailwindcss@4.3.3, @tailwindcss/turbopack@4.3.3, @types/node@^22.20.8, @types/react@^19, @types/react-dom@^19, typescript@^5 (+11 more)

### Community 21 - "getCurrentUser"
Cohesion: 0.25
Nodes (12): AccountPage(), FieldError(), ProfileForm(), handleSubmit(), logUnexpectedError(), updateProfile(), validationFailure(), AuthUser (+4 more)

### Community 23 - "formatVND"
Cohesion: 0.27
Nodes (9): AdminDashboardPage(), metadata, orderStatusStyles, paymentStatusStyles, StatCard, StatsCards(), formatVND(), vndFormatter (+1 more)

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
Cohesion: 0.21
Nodes (12): AdminOrderQuery, AdminOrdersContent(), AdminOrderSearchParams, AdminOrdersPage(), firstString(), metadata, OrdersLoading(), Pagination() (+4 more)

### Community 28 - "next"
Cohesion: 0.14
Nodes (26): AboutSection(), brandPillars, CollectionsSection(), EditorialSection(), FeaturedSection(), HeroFallback(), HeroSection(), HomePage() (+18 more)

### Community 29 - "shop.ts"
Cohesion: 0.46
Nodes (6): firstValue(), parseNonNegativeInteger(), parsePositiveInteger(), parseShopParams(), parseSlug(), SORT_OPTIONS

### Community 30 - "vitest"
Cohesion: 0.09
Nodes (15): envPath, isCI, projectRoot, testOverrides, testServiceRoleKey, testUrl, useTestEnv, child (+7 more)

### Community 31 - "order-status-actions.tsx"
Cohesion: 0.27
Nodes (9): ACTION_LABELS, ActionIcon(), OrderStatusActionsProps, canTransition(), getNextStatuses(), ORDER_STATUS_TRANSITIONS, ORDER_STATUSES, OrderStatus (+1 more)

### Community 32 - "CheckoutForm"
Cohesion: 0.10
Nodes (31): CheckoutBodySkeleton(), CheckoutForm(), applyOrderFailure(), clearSubmitError(), focusField(), handleMockOutcomeChange(), handlePaymentMethodChange(), handleRetryPreview() (+23 more)

### Community 34 - "Admin Catalog Actions"
Cohesion: 0.13
Nodes (14): Admin Brands Page, Admin Categories Page, Admin Orders Page, Admin Dashboard Page, New Product Page, Admin Products Page, Admin Settings Page, Brand Validator (+6 more)

### Community 35 - "admin-vouchers.ts"
Cohesion: 0.29
Nodes (15): handleDelete(), handleToggle(), countRedemptions(), deleteVoucher(), failure(), idActiveInputSchema, idInputSchema, internalFailure() (+7 more)

### Community 36 - "use-cart.ts"
Cohesion: 0.24
Nodes (18): AddCartItem, addItem(), applySnapshot(), clearCart(), commitCart(), getCurrentCart(), getServerSnapshot(), isCartLine() (+10 more)

### Community 37 - "actions/auth.ts"
Cohesion: 0.17
Nodes (20): LoginContent(), LoginFallback(), LoginPage(), LoginSearchParams, AuthRedirect, FieldError(), LoginForm(), handleSubmit() (+12 more)

### Community 38 - "helpers/orders.ts"
Cohesion: 0.10
Nodes (32): getOrderStatus(), expect, expect, ORDER_MARKER, E2EServiceClient, assertNoError(), buildTestCustomer(), CleanupSummary (+24 more)

### Community 39 - "account/orders/page.tsx"
Cohesion: 0.47
Nodes (5): AccountOrdersPage(), OrdersPageProps, OrdersList(), getMyOrders(), mapOrderSummary()

### Community 40 - "react"
Cohesion: 0.11
Nodes (19): react, AdminEditorialNewPage(), metadata, EditorialForm(), handleDelete(), handleSubmit(), handleUpload(), FieldErrors (+11 more)

### Community 41 - "src_lib_utils_cn"
Cohesion: 0.11
Nodes (21): CategoryMenu, EmptyStateProps, FeaturedTab, FeaturedTabs(), focusTab(), onKeyNav(), currentPriceSizeClasses, originalPriceSizeClasses (+13 more)

### Community 42 - "formatDateTime"
Cohesion: 0.29
Nodes (9): AdminEditorialContent(), AdminEditorialPage(), EditorialLoading(), metadata, dateFormatter, dateTimeFormatter, formatDate(), formatDateTime() (+1 more)

### Community 44 - "helpers/auth.ts"
Cohesion: 0.14
Nodes (23): accountFromEnv(), AdminUserSummary, attemptLogin(), E2EAccountSpec, E2ERole, ensureAccountWithSpec(), EnsuredAccount, ensureE2EAccount() (+15 more)

### Community 45 - "auth-account.spec.ts"
Cohesion: 0.11
Nodes (27): expect, FIXTURE_PNG, runId, state, buildEmail(), createConfirmedCustomer(), expect, expectEmptyScope() (+19 more)

### Community 46 - "upload.ts"
Cohesion: 0.11
Nodes (19): handleUpload(), handleUpload(), ACCEPTED_TYPES, ImageUploader(), handleFileChange(), uploadQueue(), ImageUploaderProps, MAX_PRODUCT_IMAGES (+11 more)

### Community 47 - "zod"
Cohesion: 0.19
Nodes (13): zod, adminOrderFiltersSchema, orderStatusSchema, paymentMethodSchema, paymentStatusSchema, updateOrderStatusSchema, updatePaymentStatusSchema, amountSchema (+5 more)

### Community 48 - "scripts"
Cohesion: 0.18
Nodes (11): scripts, build, dev, graphify:update, lint, start, supabase, test (+3 more)

### Community 49 - "shop-filters.tsx"
Cohesion: 0.31
Nodes (8): firstFieldValue(), hasActiveFilterValues(), ParsedPriceInput, parsePriceInput(), ShopFilters(), handleSubmit(), ShopFiltersProps, SORT_OPTIONS

### Community 50 - "utils.ts"
Cohesion: 0.18
Nodes (9): display, metadata, mono, sans, robots(), CATALOG_PARAMS, sitemap(), getSiteUrl() (+1 more)

### Community 51 - "select.tsx"
Cohesion: 0.24
Nodes (3): SelectContent(), SelectScrollDownButton(), SelectScrollUpButton()

### Community 52 - "global-error.tsx"
Cohesion: 0.22
Nodes (4): display, GlobalErrorProps, mono, sans

### Community 53 - "site-header.tsx"
Cohesion: 0.27
Nodes (12): CategoryMegaMenu(), navigation, SiteHeader(), Sheet(), SheetClose(), SheetContent(), SheetDescription(), SheetHeader() (+4 more)

### Community 54 - "createClient"
Cohesion: 0.17
Nodes (25): handleDelete(), handleSubmit(), getFieldErrors(), handleDelete(), handleSubmit(), getFieldErrors(), bannerInputSchema, editorialPostInputSchema (+17 more)

### Community 55 - "opengraph-image.tsx"
Cohesion: 0.40
Nodes (3): alt, contentType, size

### Community 56 - "order-filters.tsx"
Cohesion: 0.25
Nodes (7): buildOrderQuery(), ORDER_STATUS_OPTIONS, handleSubmit(), OrderFiltersProps, OrderFiltersState, PAYMENT_METHOD_OPTIONS, PAYMENT_STATUS_OPTIONS

### Community 57 - "Boss Agent"
Cohesion: 0.29
Nodes (7): Architect Agent, Backend Agent, Boss Agent, DevOps Agent, Frontend Agent, QA Agent, supabase/migrations/

### Community 58 - "settings-form.tsx"
Cohesion: 0.16
Nodes (17): FieldErrors, FieldKey, FormState, parseVnd(), SettingsForm(), handleSubmit(), SettingsFormProps, shippingFeePreview() (+9 more)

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
Cohesion: 0.13
Nodes (19): cleanupT502Data(), assertNoError(), BannerRecord, captureUploadedMediaPath(), cleanupHomeContent(), createBannerViaAdmin(), createFeaturedGroupViaAdmin(), EditorialRecord (+11 more)

### Community 63 - "validators/checkout.ts"
Cohesion: 0.16
Nodes (13): cartItemSchema, cartItemsSchema, checkoutSchema, lookupOrderSchema, optionalEmailSchema, optionalNoteSchema, optionalVoucherSchema, optionalIso (+5 more)

### Community 65 - "payment-method-selector.tsx"
Cohesion: 0.22
Nodes (8): BankInfo, BankTransferPanel(), MOCK_OUTCOME_OPTIONS, MockOnlineOutcome, MockOnlinePanel(), PAYMENT_OPTIONS, PaymentMethodSelector(), PaymentMethodSelectorProps

### Community 66 - "order-access.ts"
Cohesion: 0.47
Nodes (7): getSecret(), ORDER_ACCESS_COOKIE, signOrderAccessToken(), signPayload(), toUnixSeconds(), verifyOrderAccessToken(), FIXED_NOW

### Community 67 - "register-form.tsx"
Cohesion: 0.36
Nodes (7): RegisterContent(), RegisterFallback(), RegisterPage(), AuthRedirect, FieldError(), RegisterForm(), handleSubmit()

### Community 69 - "docs/ARCHITECTURE.md"
Cohesion: 0.14
Nodes (10): Thiết lập Supabase hosted, aimbot — Product Requirements Document, T-316 — /checkout, T-506 — Push migration fix 202612240001, public.admin_upsert_product, public.create_order, CACHE_HEADERS, updateSession() (+2 more)

### Community 70 - "admin-order-cancel.spec.ts"
Cohesion: 0.27
Nodes (7): buildCustomer(), Customer, expect, openAdminOrder(), placeCodOrder(), newE2EId(), T502TestProduct

### Community 76 - "[code]/page.tsx"
Cohesion: 0.24
Nodes (11): AccountOrderPage(), AccountOrderPageProps, metadata, OrderPage(), OrderPageProps, OrderSummary(), toOrderView(), getMyOrderById() (+3 more)

### Community 85 - "AddToCartForm"
Cohesion: 0.50
Nodes (7): AddToCartForm(), applyClampedQuantity(), handleDecrease(), handleIncrease(), handleQuantityBlur(), handleSubmit(), parseQuantity()

### Community 87 - "editorial/[slug]/page.tsx"
Cohesion: 0.36
Nodes (8): EditorialBody(), EditorialPage(), EditorialPageProps, generateMetadata(), MarkdownBody(), renderInline(), getEditorialPost(), mapEditorialCard()

### Community 88 - "product.ts"
Cohesion: 0.24
Nodes (9): adminProductFiltersSchema, cleanProductFilters(), filterStatusSchema, isRecord(), optionalDescriptionSchema, productImageInputSchema, productInputSchema, specsSchema (+1 more)

### Community 89 - "settings.ts"
Cohesion: 0.15
Nodes (10): isSafeInternalPath(), BannerInput, EditorialPostInput, FeaturedGroupInput, hrefSchema, optionalIso, bankAccountNumberSchema, bankQrUrlSchema (+2 more)

### Community 90 - "CategoryManager"
Cohesion: 0.15
Nodes (15): AdminCategoriesContent(), AdminCategoriesPage(), CategoriesLoading(), metadata, handleNameChange(), CategoryImage(), CategoryManager(), handleNameChange() (+7 more)

### Community 91 - "cart-provider.tsx"
Cohesion: 0.27
Nodes (8): ShopLayout(), CartCount(), CartProvider(), CartProviderProps, footerNavigation, SiteFooter(), CartContext, useCart()

### Community 92 - "admin-vouchers-upsert.test.ts"
Cohesion: 0.25
Nodes (5): existingVoucher, {
  mockGetCurrentUser,
  mockFrom,
  mockLookup,
  mockCount,
  mockUpdate,
  mockInsert,
  mockEq,
  mockWriteResult,
  mockUpdateTag,
}, updateInput, voucherInput, voucherValues

### Community 93 - "featured/page.tsx"
Cohesion: 0.60
Nodes (4): AdminFeaturedContent(), AdminFeaturedPage(), FeaturedLoading(), metadata

### Community 94 - "Ponytail (aimbot edition)"
Cohesion: 0.33
Nodes (5): Không bao giờ cắt (aimbot), Phạm vi & cách dùng, Ponytail (aimbot edition), Thay đổi nhỏ nhất đủ chạy, Trước khi viết

### Community 95 - "order-code.ts"
Cohesion: 0.48
Nodes (4): buildOrderCode(), generateOrderSuffix(), ORDER_CODE_ALPHABET, ORDER_CODE_REGEX

### Community 97 - "server-only"
Cohesion: 0.40
Nodes (4): server-only@^0.0.1, @supabase/supabase-js@^2.121.0, server-only, @supabase/supabase-js

### Community 98 - "admin/orders/[id]/page.tsx"
Cohesion: 0.27
Nodes (10): AdminOrderDetailContent(), AdminOrderDetailPage(), AdminOrderDetailPageProps, metadata, OrderDetailLoading(), PaymentStatusBadge(), paymentStatusStyles, OrderStatusBadge() (+2 more)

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
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 615 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **27 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `cart-view.tsx`, `queries/admin.ts`, `brand-manager.tsx`, `admin-products.ts`, `queries/public.ts`, `shop/page.tsx`, `admin-orders.ts`, `domain.ts`, `admin-catalog.ts`, `product-form.tsx`, `lookup-order-form.tsx`, `[slug]/page.tsx`, `package.json`, `getCurrentUser`, `app/error.tsx`, `formatVND`, `actions/checkout.ts`, `dependencies`, `admin/orders/page.tsx`, `next`, `order-status-actions.tsx`, `CheckoutForm`, `admin-vouchers.ts`, `actions/auth.ts`, `react`, `src_lib_utils_cn`, `formatDateTime`, `server.ts`, `upload.ts`, `zod`, `shop-filters.tsx`, `utils.ts`, `global-error.tsx`, `site-header.tsx`, `createClient`, `opengraph-image.tsx`, `order-filters.tsx`, `settings-form.tsx`, `account/layout.tsx`, `admin/layout.tsx`, `register-form.tsx`, `docs/ARCHITECTURE.md`, `[code]/page.tsx`, `editorial/[slug]/page.tsx`, `CategoryManager`, `cart-provider.tsx`, `featured/page.tsx`, `(shop)/error.tsx`, `admin/orders/[id]/page.tsx`, `checkout/page.tsx`?**
  _High betweenness centrality (0.147) - this node is a cross-community bridge._
- **What connects `Admin Brands Page`, `Admin Categories Page`, `Admin Orders Page` to the rest of the system?**
  _22 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `cart-view.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `cart-view.tsx`, `queries/admin.ts`, `brand-manager.tsx`, `admin-products.ts`, `shop/page.tsx`, `next`, `button.tsx`, `domain.ts`, `product-form.tsx`, `lookup-order-form.tsx`, `[slug]/page.tsx`, `package.json`, `getCurrentUser`, `dependencies`, `admin/orders/page.tsx`, `next`, `order-status-actions.tsx`, `CheckoutForm`, `dropdown-menu.tsx`, `use-cart.ts`, `actions/auth.ts`, `src_lib_utils_cn`, `formatDateTime`, `upload.ts`, `shop-filters.tsx`, `select.tsx`, `site-header.tsx`, `order-filters.tsx`, `settings-form.tsx`, `account/layout.tsx`, `admin/layout.tsx`, `table.tsx`, `register-form.tsx`, `editorial/[slug]/page.tsx`, `CategoryManager`, `cart-provider.tsx`, `featured/page.tsx`, `admin/orders/[id]/page.tsx`, `card.tsx`, `checkout/page.tsx`?**
  _High betweenness centrality (0.094) - this node is a cross-community bridge._
- **Should `queries/admin.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.055855855855855854 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `helpers.ts` to `queries/admin.ts`, `upload.ts`, `queries/public.ts`, `common.ts`, `actions/orders.ts`, `package.json`, `shop.ts`, `vitest`, `order-status-actions.tsx`, `upload.ts`, `createClient`, `settings-form.tsx`, `validators/checkout.ts`, `order-access.ts`, `product.ts`, `admin-vouchers-upsert.test.ts`, `order-code.ts`, `pricing.ts`, `server/checkout.test.ts`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Should `202612220001_schema.sql` be split into smaller, more focused modules?**
  _Cohesion score 0.06202950918398073 - nodes in this community are weakly interconnected._