# Graph Report - project  (2026-12-26)

## Corpus Check
- 212 files · ~156,322 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 2, .example 1, .jsonc 1)

## Summary
- 1540 nodes · 3664 edges · 98 communities (75 shown, 23 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 46 edges (avg confidence: 0.94)
- Token cost: 117,618 input · 7,065 output

## Graph Freshness
- Built from commit: `64346ca8`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- formatVND
- queries/admin.ts
- 202612220001_schema.sql
- helpers.ts
- upload.ts
- react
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
- next
- admin/page.tsx
- actions/checkout.ts
- compilerOptions
- dependencies
- admin/orders/page.tsx
- admin-orders.ts
- shop/page.tsx
- vitest
- order-status-actions.tsx
- CheckoutForm
- dropdown-menu.tsx
- Admin Catalog Actions
- global-error.tsx
- Input
- actions/auth.ts
- helpers/orders.ts
- sonner.tsx
- checkout-form.tsx
- admin/layout.tsx
- admin/orders/[id]/page.tsx
- account/layout.tsx
- helpers/auth.ts
- auth-account.spec.ts
- payment-method-selector.tsx
- shop-filters.tsx
- scripts
- order-access.ts
- login/page.tsx
- select.tsx
- 202612260001_phase7_content_vouchers.sql
- cn
- AddToCartForm
- public.admin_upsert_product
- utils.ts
- Boss Agent
- order-code.ts
- eslint.config.mjs
- checkout/page.tsx
- public.create_order
- content.ts
- validators/checkout.ts
- register-form.tsx
- @supabase/ssr
- app/error.tsx
- (shop)/error.tsx
- T-404 — Admin product actions
- docs/ARCHITECTURE.md
- admin-order-cancel.spec.ts
- uuidSchema
- Admin Layout
- Product Validator
- admin-products.spec.ts
- voucher.ts
- opengraph-image.tsx
- SpecsEditorProps
- products/[id]/page.tsx
- settings/page.tsx
- react-dom@19.3.1
- pricing.ts
- Ponytail (aimbot edition)
- getAdminCategories
- upload.ts
- sanitizeSearchQuery

## God Nodes (most connected - your core abstractions)
1. `next` - 76 edges
2. `react` - 55 edges
3. `createClient()` - 53 edges
4. `lucide-react` - 50 edges
5. `formatVND()` - 33 edges
6. `Button()` - 32 edges
7. `getCurrentUser()` - 32 edges
8. `zod` - 31 edges
9. `ProductForm()` - 27 edges
10. `Input()` - 23 edges

## Surprising Connections (you probably didn't know these)
- `Backend Agent` --references--> `supabase/migrations/`  [INFERRED]
  .opencode/agents/backend.md → docs/ARCHITECTURE.md
- `hrefSchema` --calls--> `isSafeInternalPath()`  [EXTRACTED]
  src/lib/validators/content.ts → src/lib/validators/common.ts
- `handleSubmit()` --calls--> `signIn()`  [EXTRACTED]
  src/components/auth/login-form.tsx → src/server/actions/auth.ts
- `handleSubmit()` --calls--> `signUp()`  [EXTRACTED]
  src/components/auth/register-form.tsx → src/server/actions/auth.ts
- `public.is_admin()` --reads_from--> `public.profiles`  [EXTRACTED]
  supabase/migrations/202612220002_rls_functions.sql → supabase/migrations/202612220001_schema.sql

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Next.js 16 Implementation Pattern** — src_proxy, docs_architecture_md, docs_decisions_md [INFERRED 0.90]
- **Admin Backend Infrastructure** — docs_tasks_archive__ref__src_server_queries_admin, docs_tasks_archive__ref__src_server_actions_admin_catalog, docs_tasks_archive__ref__src_server_actions_admin_orders, docs_tasks_archive__ref__src_server_actions_admin_settings [INFERRED 1.00]
- **Admin Frontend Pages** — docs_tasks_archive__ref__src_app_admin_page, docs_tasks_archive__ref__src_app_admin_products_page, docs_tasks_archive__ref__src_app_admin_categories_page, docs_tasks_archive__ref__src_app_admin_brands_page, docs_tasks_archive__ref__src_app_admin_orders_page, docs_tasks_archive__ref__src_app_admin_settings_page [INFERRED 1.00]
- **Agent Orchestration Flow** — opencode_agents_boss, opencode_agents_architect, opencode_agents_backend, opencode_agents_frontend, opencode_agents_qa, opencode_agents_devops [INFERRED 1.00]
- **Supabase Integration & Testing Flow** — docs_decisions_d032, docs_tasks_t404, docs_tasks_t503, docs_tasks_t506 [INFERRED 1.00]

## Communities (98 total, 23 thin omitted)

### Community 0 - "formatVND"
Cohesion: 0.06
Nodes (55): ShopLayout(), CartLineItem(), adjustQuantity(), getStockLimitMessage(), updateFromInput(), CartLineItemProps, CartCount(), CartProvider() (+47 more)

### Community 1 - "queries/admin.ts"
Cohesion: 0.08
Nodes (28): adminBrandRowSchema, adminBrandsSchema, adminCategoriesSchema, adminCategoryRowSchema, adminOrderRowSchema, adminOrderRowsSchema, adminProductRowSchema, adminProductRowsSchema (+20 more)

### Community 2 - "202612220001_schema.sql"
Cohesion: 0.20
Nodes (21): brands_name_idx, brands_set_updated_at, categories_set_updated_at, categories_sort_order_idx, orders_set_updated_at, product_images_product_idx, products_active_created_idx, products_active_featured_idx (+13 more)

### Community 3 - "helpers.ts"
Cohesion: 0.09
Nodes (45): vitest, Database, Json, Tables, env, image(), imagesByProductId(), productInput() (+37 more)

### Community 4 - "upload.ts"
Cohesion: 0.11
Nodes (22): detectImageType(), getFileExtension(), IMAGE_TYPE_BY_EXTENSION, IMAGE_TYPE_BY_MIME, IMAGE_TYPE_EXTENSION, IMAGE_TYPE_MIME, ImageExtension, ImageType (+14 more)

### Community 5 - "react"
Cohesion: 0.12
Nodes (28): BrandLogo(), BrandManager(), handleNameChange(), handleSubmit(), openForm(), BrandManagerProps, FieldErrors, getBrandLogoPath() (+20 more)

### Community 6 - "admin-products.ts"
Cohesion: 0.07
Nodes (54): sonner, AdminProductsContent(), AdminProductSearchParams, AdminProductsPage(), metadata, Pagination(), ProductCard(), ProductFilters (+46 more)

### Community 7 - "queries/public.ts"
Cohesion: 0.09
Nodes (40): server-only, CartPage(), metadata, createPublicClient(), DEFAULT_SITE_SETTINGS, HOME_LIMITS, ORDER_CODE_REGEX, PAGINATION (+32 more)

### Community 8 - "src_lib_utils_cn"
Cohesion: 0.13
Nodes (19): brandPillars, HomePage(), metadata, currentPriceSizeClasses, originalPriceSizeClasses, Price(), PriceProps, PriceSize (+11 more)

### Community 9 - "common.ts"
Cohesion: 0.35
Nodes (10): emailSchema, fullNameSchema, isSafeInternalPath(), normalizePhone(), orderCodeSchema, pageSchema, phoneSchema, safeRedirectPath() (+2 more)

### Community 10 - "new/page.tsx"
Cohesion: 0.29
Nodes (9): AdminBrandsContent(), AdminBrandsPage(), BrandsLoading(), metadata, AdminNewProductContent(), AdminNewProductPage(), metadata, NewProductLoading() (+1 more)

### Community 11 - "public.orders"
Cohesion: 0.11
Nodes (13): order_items_order_id_idx, order_items_product_id_idx, orders_client_token_key, orders_created_idx, orders_payment_status_idx, orders_status_created_idx, orders_user_id_created_idx, public.order_items (+5 more)

### Community 12 - "Button"
Cohesion: 0.17
Nodes (8): @base-ui/react, AlertDialogAction(), AlertDialogCancel(), AlertDialogContent(), AlertDialogOverlay(), AlertDialogPortal(), Button(), buttonVariants

### Community 13 - "domain.ts"
Cohesion: 0.14
Nodes (19): OrdersListProps, paymentStatusStyles, PAYMENT_STATUS_OPTIONS, PAYMENT_WORKFLOW_HINTS, PaymentStatusSelectProps, OrderStatusBadgeProps, statusStyles, BadgeVariant (+11 more)

### Community 14 - "createClient"
Cohesion: 0.05
Nodes (90): zod, AccountPage(), FieldError(), ProfileForm(), handleSubmit(), handleDelete(), handleDelete(), FieldErrors (+82 more)

### Community 15 - "product-form.tsx"
Cohesion: 0.10
Nodes (30): createInitialImages(), createInitialSpecRows(), createInitialState(), FIELD_ELEMENT_IDS, FIELD_ORDER, FieldError(), FieldErrors, parseIntegerInput() (+22 more)

### Community 16 - "lookup-order-form.tsx"
Cohesion: 0.12
Nodes (20): metadata, OrderPage(), OrderPageProps, LookupOrderFallback(), LookupOrderSection(), TrackOrderPage(), TrackOrderPageProps, FieldErrors (+12 more)

### Community 17 - "[slug]/page.tsx"
Cohesion: 0.15
Nodes (22): buildProductDescription(), generateMetadata(), getDiscountPercent(), MISSING_PRODUCT_METADATA, parseProductSlug(), ProductPage(), ProductPageProps, truncateText() (+14 more)

### Community 18 - "actions/orders.ts"
Cohesion: 0.18
Nodes (15): adminOrderFiltersSchema, orderStatusSchema, paymentMethodSchema, paymentStatusSchema, updateOrderStatusSchema, updatePaymentStatusSchema, amountSchema, logUnexpectedError() (+7 more)

### Community 19 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 20 - "package.json"
Cohesion: 0.14
Nodes (19): devDependencies, supabase@^3.7.0, tailwindcss@4.3.3, @tailwindcss/turbopack@4.3.3, @types/node@^22.20.8, @types/react@^19, @types/react-dom@^19, typescript@^5 (+11 more)

### Community 21 - "account.ts"
Cohesion: 0.19
Nodes (12): AccountOrderPage(), AccountOrderPageProps, AccountOrdersPage(), OrdersPageProps, amountSchema, getMyOrderById(), getMyOrders(), mapOrderDetail() (+4 more)

### Community 22 - "next"
Cohesion: 0.14
Nodes (7): nextConfig, next, metadata, CACHE_HEADERS, updateSession(), config, proxy()

### Community 23 - "admin/page.tsx"
Cohesion: 0.18
Nodes (14): AdminDashboardPage(), metadata, orderStatusStyles, paymentStatusStyles, StatCard, StatsCards(), ensureAdmin(), getAdminOrders() (+6 more)

### Community 24 - "actions/checkout.ts"
Cohesion: 0.14
Nodes (23): configurationFailure(), createOrder(), CreateOrderFailure, createOrderFailureSchema, createOrderResponseSchema, createOrderSuccessSchema, internalFailure(), logUnexpectedError() (+15 more)

### Community 25 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 26 - "dependencies"
Cohesion: 0.12
Nodes (17): dependencies, @base-ui/react@^1.10.0, class-variance-authority@^0.7.1, cn@^0.5.2, lucide-react@^1.94.0, next@16.5.3, react@19.3.1, server-only@^0.0.1 (+9 more)

### Community 27 - "admin/orders/page.tsx"
Cohesion: 0.12
Nodes (20): AdminOrderQuery, AdminOrdersContent(), AdminOrderSearchParams, AdminOrdersPage(), firstString(), metadata, OrdersLoading(), Pagination() (+12 more)

### Community 28 - "admin-orders.ts"
Cohesion: 0.16
Nodes (23): ACTION_LABELS, ActionIcon(), OrderStatusActions(), handleAction(), OrderStatusActionsProps, PaymentStatusSelect(), handleSubmit(), adminOrderStatusResponseSchema (+15 more)

### Community 29 - "shop/page.tsx"
Cohesion: 0.15
Nodes (17): ProductLoading(), ShopLoading(), filtersKey(), hasActiveFilterValues(), ShopPage(), ShopPageProps, ShopResults(), ShopResultsSkeleton() (+9 more)

### Community 30 - "vitest"
Cohesion: 0.09
Nodes (15): envPath, isCI, projectRoot, testOverrides, testServiceRoleKey, testUrl, useTestEnv, child (+7 more)

### Community 31 - "order-status-actions.tsx"
Cohesion: 0.43
Nodes (6): canTransition(), getNextStatuses(), ORDER_STATUS_TRANSITIONS, ORDER_STATUSES, OrderStatus, validTransitions

### Community 32 - "CheckoutForm"
Cohesion: 0.19
Nodes (16): CheckoutBodySkeleton(), CheckoutForm(), applyOrderFailure(), clearSubmitError(), focusField(), handleMockOutcomeChange(), handlePaymentMethodChange(), handleRetryPreview() (+8 more)

### Community 34 - "Admin Catalog Actions"
Cohesion: 0.13
Nodes (14): Admin Brands Page, Admin Categories Page, Admin Orders Page, Admin Dashboard Page, New Product Page, Admin Products Page, Admin Settings Page, Brand Validator (+6 more)

### Community 35 - "global-error.tsx"
Cohesion: 0.13
Nodes (8): display, GlobalErrorProps, mono, sans, display, metadata, mono, sans

### Community 36 - "Input"
Cohesion: 0.12
Nodes (14): lucide-react, react, FilterBar(), ACCEPTED_TYPES, ImageUploaderProps, MAX_PRODUCT_IMAGES, ProductImageItem, ProductFilters() (+6 more)

### Community 37 - "actions/auth.ts"
Cohesion: 0.29
Nodes (12): loginSchema, passwordSchema, registerSchema, AuthRedirect, emailConfirmationFailure(), internalFailure(), isEmailAlreadyRegistered(), isEmailUnconfirmed() (+4 more)

### Community 38 - "helpers/orders.ts"
Cohesion: 0.11
Nodes (29): getOrderStatus(), expect, assertNoError(), buildTestCustomer(), CleanupSummary, cleanupTestOrders(), COD_MARKER, COD_PHONE (+21 more)

### Community 40 - "checkout-form.tsx"
Cohesion: 0.14
Nodes (14): CheckoutFormProps, CheckoutLineRow(), FIELD_IDS, FORM_FIELDS, FormErrors, FormField, FormValues, getInvalidLineMessage() (+6 more)

### Community 41 - "admin/layout.tsx"
Cohesion: 0.24
Nodes (11): AdminGuard(), AdminLayout(), metadata, handleSignOut(), adminLinks, AdminShell(), handleSignOut(), isLinkActive() (+3 more)

### Community 42 - "admin/orders/[id]/page.tsx"
Cohesion: 0.18
Nodes (15): AdminOrderDetailContent(), AdminOrderDetailPage(), AdminOrderDetailPageProps, metadata, OrderDetailLoading(), PaymentStatusBadge(), paymentStatusStyles, OrdersList() (+7 more)

### Community 43 - "account/layout.tsx"
Cohesion: 0.33
Nodes (7): AccountGuard(), AccountLayout(), metadata, AccountLoading(), AccountShell(), AccountSkeleton(), requireUser()

### Community 44 - "helpers/auth.ts"
Cohesion: 0.14
Nodes (23): accountFromEnv(), AdminUserSummary, attemptLogin(), E2EAccountSpec, E2ERole, ensureAccountWithSpec(), EnsuredAccount, ensureE2EAccount() (+15 more)

### Community 45 - "auth-account.spec.ts"
Cohesion: 0.15
Nodes (22): buildEmail(), createConfirmedCustomer(), expect, expectEmptyScope(), expectRootNotFound(), loginWithCredentials(), assertNoError(), AuthUserSummary (+14 more)

### Community 46 - "payment-method-selector.tsx"
Cohesion: 0.20
Nodes (9): BankInfo, BankTransferPanel(), MOCK_OUTCOME_OPTIONS, MockOnlineOutcome, MockOnlinePanel(), PAYMENT_OPTIONS, PaymentMethodSelector(), PaymentMethodSelectorProps (+1 more)

### Community 47 - "shop-filters.tsx"
Cohesion: 0.24
Nodes (10): firstFieldValue(), hasActiveFilterValues(), ParsedPriceInput, parsePriceInput(), ShopFilters(), handleSubmit(), ShopFiltersProps, SORT_OPTIONS (+2 more)

### Community 48 - "scripts"
Cohesion: 0.18
Nodes (11): scripts, build, dev, graphify:update, lint, start, supabase, test (+3 more)

### Community 49 - "order-access.ts"
Cohesion: 0.47
Nodes (7): getSecret(), ORDER_ACCESS_COOKIE, signOrderAccessToken(), signPayload(), toUnixSeconds(), verifyOrderAccessToken(), FIXED_NOW

### Community 50 - "login/page.tsx"
Cohesion: 0.31
Nodes (8): LoginContent(), LoginFallback(), LoginPage(), LoginSearchParams, AuthRedirect, FieldError(), LoginForm(), handleSubmit()

### Community 51 - "select.tsx"
Cohesion: 0.24
Nodes (3): SelectContent(), SelectScrollDownButton(), SelectScrollUpButton()

### Community 52 - "202612260001_phase7_content_vouchers.sql"
Cohesion: 0.21
Nodes (16): editorial_posts_published_idx, editorial_posts_set_updated_at, featured_group_products_order_idx, featured_groups_active_idx, featured_groups_set_updated_at, home_banners_active_idx, home_banners_set_updated_at, public.editorial_posts (+8 more)

### Community 53 - "cn"
Cohesion: 0.08
Nodes (3): cn, Badge(), badgeVariants

### Community 54 - "AddToCartForm"
Cohesion: 0.50
Nodes (7): AddToCartForm(), applyClampedQuantity(), handleDecrease(), handleIncrease(), handleQuantityBlur(), handleSubmit(), parseQuantity()

### Community 55 - "public.admin_upsert_product"
Cohesion: 0.23
Nodes (6): on_auth_user_created, public.handle_new_user(), public.profiles, public.admin_dashboard_stats(), public.admin_upsert_product(), public.admin_upsert_product()

### Community 56 - "utils.ts"
Cohesion: 0.21
Nodes (11): robots(), CATALOG_PARAMS, sitemap(), getSiteUrl(), firstValue(), parseNonNegativeInteger(), parsePositiveInteger(), parseShopParams() (+3 more)

### Community 57 - "Boss Agent"
Cohesion: 0.29
Nodes (7): Architect Agent, Backend Agent, Boss Agent, DevOps Agent, Frontend Agent, QA Agent, supabase/migrations/

### Community 58 - "order-code.ts"
Cohesion: 0.48
Nodes (4): buildOrderCode(), generateOrderSuffix(), ORDER_CODE_ALPHABET, ORDER_CODE_REGEX

### Community 59 - "eslint.config.mjs"
Cohesion: 0.33
Nodes (5): eslintConfig, eslint@^10, eslint-config-next@16.5.3, eslint, eslint-config-next

### Community 60 - "checkout/page.tsx"
Cohesion: 0.47
Nodes (5): CheckoutBodyFallback(), CheckoutContent(), CheckoutPage(), metadata, CheckoutPrefill

### Community 62 - "content.ts"
Cohesion: 0.19
Nodes (9): BannerInput, bannerInputSchema, EditorialPostInput, editorialPostInputSchema, FeaturedGroupInput, featuredGroupInputSchema, hrefSchema, optionalIso (+1 more)

### Community 63 - "validators/checkout.ts"
Cohesion: 0.27
Nodes (8): cartItemSchema, cartItemsSchema, checkoutSchema, lookupOrderSchema, optionalEmailSchema, optionalNoteSchema, optionalVoucherSchema, checkout

### Community 64 - "register-form.tsx"
Cohesion: 0.36
Nodes (7): RegisterContent(), RegisterFallback(), RegisterPage(), AuthRedirect, FieldError(), RegisterForm(), handleSubmit()

### Community 69 - "docs/ARCHITECTURE.md"
Cohesion: 0.22
Nodes (6): Thiết lập Supabase hosted, aimbot — Product Requirements Document, T-316 — /checkout, T-506 — Push migration fix 202612240001, public.admin_upsert_product, public.create_order

### Community 70 - "admin-order-cancel.spec.ts"
Cohesion: 0.27
Nodes (7): buildCustomer(), Customer, expect, openAdminOrder(), placeCodOrder(), newE2EId(), T502_PREFIX

### Community 76 - "uuidSchema"
Cohesion: 0.29
Nodes (6): brandInputSchema, optionalLogoPathSchema, categoryInputSchema, emptyStringToNull(), optionalNullableText(), uuidSchema

### Community 85 - "admin-products.spec.ts"
Cohesion: 0.22
Nodes (7): expect, FIXTURE_PNG, runId, state, E2EServiceClient, @playwright/test@^1.66.1, @playwright/test

### Community 87 - "voucher.ts"
Cohesion: 0.38
Nodes (5): optionalIso, VoucherAdminInput, voucherAdminSchema, voucherCodeSchema, base

### Community 88 - "opengraph-image.tsx"
Cohesion: 0.40
Nodes (3): alt, contentType, size

### Community 90 - "products/[id]/page.tsx"
Cohesion: 0.43
Nodes (6): AdminEditProductContent(), AdminEditProductPage(), AdminEditProductPageProps, EditProductLoading(), metadata, getAdminProductById()

### Community 91 - "settings/page.tsx"
Cohesion: 0.43
Nodes (5): AdminSettingsContent(), AdminSettingsPage(), metadata, SettingsLoading(), getAdminSettings()

### Community 93 - "pricing.ts"
Cohesion: 0.43
Nodes (5): computeShippingFee(), DEFAULT_SITE_SETTINGS, effectivePrice(), PriceFields, ShippingSettings

### Community 94 - "Ponytail (aimbot edition)"
Cohesion: 0.33
Nodes (5): Không bao giờ cắt (aimbot), Phạm vi & cách dùng, Ponytail (aimbot edition), Thay đổi nhỏ nhất đủ chạy, Trước khi viết

### Community 95 - "getAdminCategories"
Cohesion: 0.53
Nodes (5): AdminCategoriesContent(), AdminCategoriesPage(), CategoriesLoading(), metadata, getAdminCategories()

### Community 96 - "upload.ts"
Cohesion: 0.15
Nodes (15): handleUpload(), handleUpload(), ImageUploader(), handleFileChange(), uploadQueue(), fieldErrorFailure(), forbiddenFailure(), getErrorName() (+7 more)

### Community 97 - "sanitizeSearchQuery"
Cohesion: 0.90
Nodes (3): escapeIlike(), escapePostgrestOrValue(), sanitizeSearchQuery()

## Knowledge Gaps
- **22 isolated node(s):** `Admin Brands Page`, `Admin Categories Page`, `Admin Orders Page`, `Admin Dashboard Page`, `New Product Page` (+17 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 542 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **23 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `formatVND`, `queries/admin.ts`, `react`, `admin-products.ts`, `queries/public.ts`, `src_lib_utils_cn`, `new/page.tsx`, `domain.ts`, `createClient`, `product-form.tsx`, `lookup-order-form.tsx`, `[slug]/page.tsx`, `package.json`, `account.ts`, `admin/page.tsx`, `actions/checkout.ts`, `dependencies`, `admin/orders/page.tsx`, `admin-orders.ts`, `shop/page.tsx`, `global-error.tsx`, `Input`, `checkout-form.tsx`, `admin/layout.tsx`, `admin/orders/[id]/page.tsx`, `account/layout.tsx`, `shop-filters.tsx`, `login/page.tsx`, `utils.ts`, `checkout/page.tsx`, `register-form.tsx`, `app/error.tsx`, `(shop)/error.tsx`, `opengraph-image.tsx`, `products/[id]/page.tsx`, `settings/page.tsx`, `getAdminCategories`?**
  _High betweenness centrality (0.187) - this node is a cross-community bridge._
- **What connects `Admin Brands Page`, `Admin Categories Page`, `Admin Orders Page` to the rest of the system?**
  _22 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `formatVND` be split into smaller, more focused modules?**
  _Cohesion score 0.05974124809741248 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `createClient` to `queries/admin.ts`, `helpers.ts`, `admin-products.ts`, `queries/public.ts`, `common.ts`, `product-form.tsx`, `actions/orders.ts`, `package.json`, `account.ts`, `actions/checkout.ts`, `dependencies`, `admin/orders/page.tsx`, `admin-orders.ts`, `actions/auth.ts`, `content.ts`, `validators/checkout.ts`, `uuidSchema`, `voucher.ts`, `upload.ts`?**
  _High betweenness centrality (0.082) - this node is a cross-community bridge._
- **Should `queries/admin.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07881773399014778 - nodes in this community are weakly interconnected._
- **Why does `@playwright/test` connect `admin-products.spec.ts` to `package.json`, `vitest`, `helpers/orders.ts`, `helpers/auth.ts`, `auth-account.spec.ts`, `admin-order-cancel.spec.ts`?**
  _High betweenness centrality (0.082) - this node is a cross-community bridge._
- **Should `helpers.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08748114630467571 - nodes in this community are weakly interconnected._