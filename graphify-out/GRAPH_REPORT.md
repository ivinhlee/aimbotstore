# Graph Report - project  (2026-12-26)

## Corpus Check
- 206 files · ~151,240 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 2, .example 1, .jsonc 1)

## Summary
- 1469 nodes · 3464 edges · 98 communities (77 shown, 21 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 45 edges (avg confidence: 0.94)
- Token cost: 117,618 input · 7,065 output

## Graph Freshness
- Built from commit: `4fc6e0e2`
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
- settings-form.tsx
- Button
- order-filters.tsx
- admin-catalog.ts
- product-form.tsx
- lookup-order-form.tsx
- [slug]/page.tsx
- actions/orders.ts
- components.json
- package.json
- createClient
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
- lucide-react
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
- products/page.tsx
- AddToCartForm
- shop.ts
- Boss Agent
- order-code.ts
- eslint.config.mjs
- checkout/page.tsx
- utils.ts
- domain.ts
- badge.tsx
- playwright.config.ts
- @supabase/ssr
- app/error.tsx
- (shop)/error.tsx
- T-404 — Admin product actions
- docs/ARCHITECTURE.md
- admin-order-cancel.spec.ts
- ensureAdmin
- Admin Layout
- Product Validator
- admin-products.spec.ts
- admin-shell.tsx
- queries/orders.ts
- settings.ts
- products/[id]/page.tsx
- settings/page.tsx
- src/proxy.ts
- pricing.ts
- Ponytail (aimbot edition)
- getAdminCategories
- ImageUploader
- sanitizeSearchQuery

## God Nodes (most connected - your core abstractions)
1. `next` - 74 edges
2. `react` - 55 edges
3. `lucide-react` - 50 edges
4. `createClient()` - 41 edges
5. `formatVND()` - 33 edges
6. `Button()` - 32 edges
7. `getCurrentUser()` - 28 edges
8. `zod` - 27 edges
9. `ProductForm()` - 27 edges
10. `CategoryManager()` - 23 edges

## Surprising Connections (you probably didn't know these)
- `Backend Agent` --references--> `supabase/migrations/`  [INFERRED]
  .opencode/agents/backend.md → docs/ARCHITECTURE.md
- `handleAction()` --calls--> `updateOrderStatus()`  [EXTRACTED]
  src/components/admin/order-status-actions.tsx → src/server/actions/admin-orders.ts
- `Boss Agent` --calls--> `Architect Agent`  [INFERRED]
  .opencode/agents/boss.md → .opencode/agents/architect.md
- `Boss Agent` --calls--> `Backend Agent`  [INFERRED]
  .opencode/agents/boss.md → .opencode/agents/backend.md
- `Boss Agent` --calls--> `DevOps Agent`  [INFERRED]
  .opencode/agents/boss.md → .opencode/agents/devops.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Next.js 16 Implementation Pattern** — src_proxy, docs_architecture_md, docs_decisions_md [INFERRED 0.90]
- **Admin Backend Infrastructure** — docs_tasks_archive__ref__src_server_queries_admin, docs_tasks_archive__ref__src_server_actions_admin_catalog, docs_tasks_archive__ref__src_server_actions_admin_orders, docs_tasks_archive__ref__src_server_actions_admin_settings [INFERRED 1.00]
- **Admin Frontend Pages** — docs_tasks_archive__ref__src_app_admin_page, docs_tasks_archive__ref__src_app_admin_products_page, docs_tasks_archive__ref__src_app_admin_categories_page, docs_tasks_archive__ref__src_app_admin_brands_page, docs_tasks_archive__ref__src_app_admin_orders_page, docs_tasks_archive__ref__src_app_admin_settings_page [INFERRED 1.00]
- **Agent Orchestration Flow** — opencode_agents_boss, opencode_agents_architect, opencode_agents_backend, opencode_agents_frontend, opencode_agents_qa, opencode_agents_devops [INFERRED 1.00]
- **Supabase Integration & Testing Flow** — docs_decisions_d032, docs_tasks_t404, docs_tasks_t503, docs_tasks_t506 [INFERRED 1.00]

## Communities (98 total, 21 thin omitted)

### Community 0 - "formatVND"
Cohesion: 0.06
Nodes (55): ShopLayout(), CartLineItem(), adjustQuantity(), getStockLimitMessage(), updateFromInput(), CartLineItemProps, CartCount(), CartProvider() (+47 more)

### Community 1 - "queries/admin.ts"
Cohesion: 0.09
Nodes (24): adminBrandRowSchema, adminBrandsSchema, adminCategoriesSchema, adminCategoryRowSchema, adminOrderRowSchema, adminOrderRowsSchema, adminProductRowSchema, adminProductRowsSchema (+16 more)

### Community 2 - "202612220001_schema.sql"
Cohesion: 0.06
Nodes (58): brands_name_idx, brands_set_updated_at, categories_set_updated_at, categories_sort_order_idx, on_auth_user_created, order_items_order_id_idx, order_items_product_id_idx, orders_client_token_key (+50 more)

### Community 3 - "helpers.ts"
Cohesion: 0.09
Nodes (44): Database, Json, Tables, env, image(), imagesByProductId(), productInput(), productRowBySlug() (+36 more)

### Community 4 - "upload.ts"
Cohesion: 0.08
Nodes (34): handleUpload(), handleUpload(), fieldErrorFailure(), forbiddenFailure(), getErrorName(), internalFailure(), logUnexpectedError(), UploadedMedia (+26 more)

### Community 5 - "react"
Cohesion: 0.11
Nodes (30): react, BrandLogo(), BrandManager(), handleNameChange(), handleSubmit(), openForm(), BrandManagerProps, FieldErrors (+22 more)

### Community 6 - "admin-products.ts"
Cohesion: 0.09
Nodes (42): AdminProductRowActions(), removeProduct(), toggleActive(), AdminProductRowActionsProps, adminProductFiltersSchema, cleanProductFilters(), filterStatusSchema, isRecord() (+34 more)

### Community 7 - "queries/public.ts"
Cohesion: 0.14
Nodes (28): server-only, createPublicClient(), DEFAULT_SITE_SETTINGS, HOME_LIMITS, ORDER_CODE_REGEX, PAGINATION, BrandRow, CatalogProductRow (+20 more)

### Community 8 - "src_lib_utils_cn"
Cohesion: 0.13
Nodes (19): brandPillars, HomePage(), metadata, currentPriceSizeClasses, originalPriceSizeClasses, Price(), PriceProps, PriceSize (+11 more)

### Community 9 - "common.ts"
Cohesion: 0.12
Nodes (27): zod, loginSchema, passwordSchema, registerSchema, brandInputSchema, optionalLogoPathSchema, categoryInputSchema, emptyStringToNull() (+19 more)

### Community 10 - "new/page.tsx"
Cohesion: 0.29
Nodes (9): AdminBrandsContent(), AdminBrandsPage(), BrandsLoading(), metadata, AdminNewProductContent(), AdminNewProductPage(), metadata, NewProductLoading() (+1 more)

### Community 11 - "settings-form.tsx"
Cohesion: 0.22
Nodes (12): FieldErrors, FieldKey, FormState, parseVnd(), SettingsForm(), handleSubmit(), SettingsFormProps, shippingFeePreview() (+4 more)

### Community 12 - "Button"
Cohesion: 0.12
Nodes (9): @base-ui/react, cn, AlertDialogAction(), AlertDialogCancel(), AlertDialogContent(), AlertDialogOverlay(), AlertDialogPortal(), Button() (+1 more)

### Community 13 - "order-filters.tsx"
Cohesion: 0.11
Nodes (21): AccountOrdersPage(), OrdersPageProps, OrdersList(), OrdersListProps, paymentStatusStyles, buildOrderQuery(), ORDER_STATUS_OPTIONS, handleSubmit() (+13 more)

### Community 14 - "admin-catalog.ts"
Cohesion: 0.21
Nodes (24): handleDelete(), handleDelete(), brandRecordSchema, CatalogEntity, categoryRecordSchema, deleteBrand(), deleteCategory(), forbiddenFailure() (+16 more)

### Community 15 - "product-form.tsx"
Cohesion: 0.10
Nodes (29): createInitialImages(), createInitialSpecRows(), createInitialState(), FIELD_ELEMENT_IDS, FIELD_ORDER, FieldError(), FieldErrors, parseIntegerInput() (+21 more)

### Community 16 - "lookup-order-form.tsx"
Cohesion: 0.12
Nodes (22): AccountOrderPage(), AccountOrderPageProps, metadata, OrderPage(), OrderPageProps, LookupOrderFallback(), LookupOrderSection(), TrackOrderPage() (+14 more)

### Community 17 - "[slug]/page.tsx"
Cohesion: 0.15
Nodes (21): buildProductDescription(), generateMetadata(), getDiscountPercent(), MISSING_PRODUCT_METADATA, parseProductSlug(), ProductPage(), ProductPageProps, truncateText() (+13 more)

### Community 18 - "actions/orders.ts"
Cohesion: 0.27
Nodes (10): amountSchema, logUnexpectedError(), lookupOrder(), notFound(), orderItemRowSchema, orderLookupRowSchema, validationFailure(), maskEmail() (+2 more)

### Community 19 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 20 - "package.json"
Cohesion: 0.14
Nodes (19): devDependencies, supabase@^3.7.0, tailwindcss@4.3.3, @tailwindcss/turbopack@4.3.3, @types/node@^22.20.8, @types/react@^19, @types/react-dom@^19, typescript@^5 (+11 more)

### Community 21 - "createClient"
Cohesion: 0.14
Nodes (24): AccountPage(), FieldError(), ProfileForm(), handleSubmit(), createClient(), logUnexpectedError(), updateSiteSettings(), validationFailure() (+16 more)

### Community 22 - "next"
Cohesion: 0.13
Nodes (6): nextConfig, next, metadata, alt, contentType, size

### Community 23 - "admin/page.tsx"
Cohesion: 0.23
Nodes (11): AdminDashboardPage(), metadata, orderStatusStyles, paymentStatusStyles, StatsCards(), dateFormatter, dateTimeFormatter, formatDate() (+3 more)

### Community 24 - "actions/checkout.ts"
Cohesion: 0.17
Nodes (19): configurationFailure(), createOrder(), CreateOrderFailure, createOrderFailureSchema, createOrderResponseSchema, createOrderSuccessSchema, internalFailure(), logUnexpectedError() (+11 more)

### Community 25 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 26 - "dependencies"
Cohesion: 0.11
Nodes (19): dependencies, @base-ui/react@^1.10.0, cn@^0.5.2, lucide-react@^1.94.0, next@16.5.3, next-themes@^0.4.6, react@19.3.1, react-dom@19.3.1 (+11 more)

### Community 27 - "admin/orders/page.tsx"
Cohesion: 0.17
Nodes (14): AdminOrderQuery, AdminOrdersContent(), AdminOrderSearchParams, AdminOrdersPage(), firstString(), metadata, OrdersLoading(), Pagination() (+6 more)

### Community 28 - "admin-orders.ts"
Cohesion: 0.14
Nodes (25): PAYMENT_STATUS_OPTIONS, PAYMENT_WORKFLOW_HINTS, PaymentStatusSelect(), handleSubmit(), PaymentStatusSelectProps, orderStatusSchema, paymentStatusSchema, updateOrderStatusSchema (+17 more)

### Community 29 - "shop/page.tsx"
Cohesion: 0.15
Nodes (17): ProductLoading(), ShopLoading(), filtersKey(), hasActiveFilterValues(), ShopPage(), ShopPageProps, ShopResults(), ShopResultsSkeleton() (+9 more)

### Community 30 - "vitest"
Cohesion: 0.16
Nodes (9): vitest, child, cliEntry, envPath, projectRoot, FIXTURE_PATH, PNG_SIGNATURE, envPath (+1 more)

### Community 31 - "order-status-actions.tsx"
Cohesion: 0.24
Nodes (11): ACTION_LABELS, ActionIcon(), OrderStatusActions(), handleAction(), OrderStatusActionsProps, canTransition(), getNextStatuses(), ORDER_STATUS_TRANSITIONS (+3 more)

### Community 32 - "CheckoutForm"
Cohesion: 0.19
Nodes (16): CheckoutBodySkeleton(), CheckoutForm(), applyOrderFailure(), clearSubmitError(), focusField(), handleMockOutcomeChange(), handlePaymentMethodChange(), handleRetryPreview() (+8 more)

### Community 34 - "Admin Catalog Actions"
Cohesion: 0.13
Nodes (14): Admin Brands Page, Admin Categories Page, Admin Orders Page, Admin Dashboard Page, New Product Page, Admin Products Page, Admin Settings Page, Brand Validator (+6 more)

### Community 35 - "global-error.tsx"
Cohesion: 0.22
Nodes (4): display, GlobalErrorProps, mono, sans

### Community 36 - "Input"
Cohesion: 0.17
Nodes (9): FilterBar(), OrderFilters(), ProductFilters(), ProductFiltersProps, ProductStatus, AddToCartFormProps, Feedback, Input() (+1 more)

### Community 37 - "actions/auth.ts"
Cohesion: 0.16
Nodes (21): RegisterContent(), RegisterFallback(), RegisterPage(), AuthRedirect, FieldError(), LoginForm(), handleSubmit(), AuthRedirect (+13 more)

### Community 38 - "helpers/orders.ts"
Cohesion: 0.11
Nodes (29): getOrderStatus(), expect, assertNoError(), buildTestCustomer(), CleanupSummary, cleanupTestOrders(), COD_MARKER, COD_PHONE (+21 more)

### Community 39 - "lucide-react"
Cohesion: 0.17
Nodes (6): lucide-react, sonner, ACCEPTED_TYPES, ImageUploaderProps, MAX_PRODUCT_IMAGES, ProductImageItem

### Community 40 - "checkout-form.tsx"
Cohesion: 0.17
Nodes (12): CheckoutFormProps, CheckoutLineRow(), FIELD_IDS, FORM_FIELDS, FormErrors, FormField, FormValues, getInvalidLineMessage() (+4 more)

### Community 41 - "admin/layout.tsx"
Cohesion: 0.48
Nodes (5): AdminGuard(), AdminLayout(), metadata, AdminShellSkeleton(), requireAdmin()

### Community 42 - "admin/orders/[id]/page.tsx"
Cohesion: 0.36
Nodes (7): AdminOrderDetailContent(), AdminOrderDetailPage(), AdminOrderDetailPageProps, metadata, OrderDetailLoading(), PaymentStatusBadge(), paymentStatusStyles

### Community 43 - "account/layout.tsx"
Cohesion: 0.43
Nodes (5): AccountGuard(), AccountLayout(), metadata, AccountLoading(), AccountSkeleton()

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
Cohesion: 0.42
Nodes (7): getSecret(), ORDER_ACCESS_COOKIE, signOrderAccessToken(), signPayload(), toUnixSeconds(), verifyOrderAccessToken(), FIXED_NOW

### Community 50 - "login/page.tsx"
Cohesion: 0.60
Nodes (4): LoginContent(), LoginFallback(), LoginPage(), LoginSearchParams

### Community 51 - "select.tsx"
Cohesion: 0.24
Nodes (3): SelectContent(), SelectScrollDownButton(), SelectScrollUpButton()

### Community 52 - "products/page.tsx"
Cohesion: 0.26
Nodes (12): AdminProductsContent(), AdminProductSearchParams, AdminProductsPage(), metadata, Pagination(), ProductCard(), ProductFilters, ProductImage() (+4 more)

### Community 54 - "AddToCartForm"
Cohesion: 0.50
Nodes (7): AddToCartForm(), applyClampedQuantity(), handleDecrease(), handleIncrease(), handleQuantityBlur(), handleSubmit(), parseQuantity()

### Community 56 - "shop.ts"
Cohesion: 0.46
Nodes (6): firstValue(), parseNonNegativeInteger(), parsePositiveInteger(), parseShopParams(), parseSlug(), SORT_OPTIONS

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
Cohesion: 0.25
Nodes (8): CartPage(), metadata, CheckoutBodyFallback(), CheckoutContent(), CheckoutPage(), metadata, CheckoutPrefill, getSiteSettings()

### Community 61 - "utils.ts"
Cohesion: 0.20
Nodes (9): display, metadata, mono, sans, robots(), CATALOG_PARAMS, sitemap(), getSiteUrl() (+1 more)

### Community 62 - "domain.ts"
Cohesion: 0.15
Nodes (12): StatCard, AdminOrderRow, AuthUser, BannerItem, DashboardStats, EditorialCard, EditorialPost, ErrorCode (+4 more)

### Community 63 - "badge.tsx"
Cohesion: 0.50
Nodes (4): class-variance-authority@^0.7.1, class-variance-authority, Badge(), badgeVariants

### Community 64 - "playwright.config.ts"
Cohesion: 0.18
Nodes (7): envPath, isCI, projectRoot, testOverrides, testServiceRoleKey, testUrl, useTestEnv

### Community 69 - "docs/ARCHITECTURE.md"
Cohesion: 0.22
Nodes (6): Thiết lập Supabase hosted, aimbot — Product Requirements Document, T-316 — /checkout, T-506 — Push migration fix 202612240001, public.admin_upsert_product, public.create_order

### Community 70 - "admin-order-cancel.spec.ts"
Cohesion: 0.27
Nodes (7): buildCustomer(), Customer, expect, openAdminOrder(), placeCodOrder(), newE2EId(), T502_PREFIX

### Community 76 - "ensureAdmin"
Cohesion: 0.27
Nodes (10): ensureAdmin(), getAdminOrderById(), getAdminOrders(), getAdminProducts(), getRecentOrders(), mapAdminOrderRow(), mapAdminProductRow(), mapOrderDetail() (+2 more)

### Community 85 - "admin-products.spec.ts"
Cohesion: 0.22
Nodes (7): expect, FIXTURE_PNG, runId, state, E2EServiceClient, @playwright/test@^1.66.1, @playwright/test

### Community 87 - "admin-shell.tsx"
Cohesion: 0.36
Nodes (7): AccountShell(), handleSignOut(), adminLinks, AdminShell(), handleSignOut(), isLinkActive(), signOut()

### Community 88 - "queries/orders.ts"
Cohesion: 0.36
Nodes (6): createAdminClient(), amountSchema, getOrderForConfirmation(), mapOrderDetail(), orderDetailRowSchema, OrderDetail

### Community 89 - "settings.ts"
Cohesion: 0.29
Nodes (5): bankAccountNumberSchema, bankQrUrlSchema, optionalEmailSchema, siteSettingsSchema, settings

### Community 90 - "products/[id]/page.tsx"
Cohesion: 0.43
Nodes (6): AdminEditProductContent(), AdminEditProductPage(), AdminEditProductPageProps, EditProductLoading(), metadata, getAdminProductById()

### Community 91 - "settings/page.tsx"
Cohesion: 0.43
Nodes (5): AdminSettingsContent(), AdminSettingsPage(), metadata, SettingsLoading(), getAdminSettings()

### Community 92 - "src/proxy.ts"
Cohesion: 0.38
Nodes (4): CACHE_HEADERS, updateSession(), config, proxy()

### Community 93 - "pricing.ts"
Cohesion: 0.43
Nodes (5): computeShippingFee(), DEFAULT_SITE_SETTINGS, effectivePrice(), PriceFields, ShippingSettings

### Community 94 - "Ponytail (aimbot edition)"
Cohesion: 0.33
Nodes (5): Không bao giờ cắt (aimbot), Phạm vi & cách dùng, Ponytail (aimbot edition), Thay đổi nhỏ nhất đủ chạy, Trước khi viết

### Community 95 - "getAdminCategories"
Cohesion: 0.53
Nodes (5): AdminCategoriesContent(), AdminCategoriesPage(), CategoriesLoading(), metadata, getAdminCategories()

### Community 96 - "ImageUploader"
Cohesion: 0.40
Nodes (3): ImageUploader(), handleFileChange(), uploadQueue()

### Community 97 - "sanitizeSearchQuery"
Cohesion: 0.90
Nodes (3): escapeIlike(), escapePostgrestOrValue(), sanitizeSearchQuery()

## Knowledge Gaps
- **22 isolated node(s):** `Admin Brands Page`, `Admin Categories Page`, `Admin Orders Page`, `Admin Dashboard Page`, `New Product Page` (+17 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 515 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **21 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `formatVND`, `queries/admin.ts`, `react`, `admin-products.ts`, `queries/public.ts`, `src_lib_utils_cn`, `new/page.tsx`, `settings-form.tsx`, `order-filters.tsx`, `admin-catalog.ts`, `product-form.tsx`, `lookup-order-form.tsx`, `[slug]/page.tsx`, `package.json`, `createClient`, `admin/page.tsx`, `actions/checkout.ts`, `dependencies`, `admin/orders/page.tsx`, `admin-orders.ts`, `shop/page.tsx`, `order-status-actions.tsx`, `global-error.tsx`, `Input`, `actions/auth.ts`, `lucide-react`, `checkout-form.tsx`, `admin/layout.tsx`, `admin/orders/[id]/page.tsx`, `account/layout.tsx`, `shop-filters.tsx`, `login/page.tsx`, `products/page.tsx`, `checkout/page.tsx`, `utils.ts`, `app/error.tsx`, `(shop)/error.tsx`, `admin-shell.tsx`, `queries/orders.ts`, `products/[id]/page.tsx`, `settings/page.tsx`, `src/proxy.ts`, `getAdminCategories`?**
  _High betweenness centrality (0.153) - this node is a cross-community bridge._
- **What connects `Admin Brands Page`, `Admin Categories Page`, `Admin Orders Page` to the rest of the system?**
  _22 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `formatVND` be split into smaller, more focused modules?**
  _Cohesion score 0.05974124809741248 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `formatVND`, `admin-products.ts`, `new/page.tsx`, `settings-form.tsx`, `Button`, `order-filters.tsx`, `product-form.tsx`, `lookup-order-form.tsx`, `[slug]/page.tsx`, `package.json`, `createClient`, `next`, `dependencies`, `admin/orders/page.tsx`, `admin-orders.ts`, `shop/page.tsx`, `order-status-actions.tsx`, `dropdown-menu.tsx`, `Input`, `actions/auth.ts`, `lucide-react`, `checkout-form.tsx`, `admin/layout.tsx`, `admin/orders/[id]/page.tsx`, `account/layout.tsx`, `shop-filters.tsx`, `login/page.tsx`, `select.tsx`, `products/page.tsx`, `table.tsx`, `card.tsx`, `checkout/page.tsx`, `admin-shell.tsx`, `products/[id]/page.tsx`, `settings/page.tsx`, `getAdminCategories`?**
  _High betweenness centrality (0.100) - this node is a cross-community bridge._
- **Should `queries/admin.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08666666666666667 - nodes in this community are weakly interconnected._
- **Why does `@playwright/test` connect `admin-products.spec.ts` to `package.json`, `helpers/orders.ts`, `helpers/auth.ts`, `auth-account.spec.ts`, `playwright.config.ts`, `admin-order-cancel.spec.ts`?**
  _High betweenness centrality (0.094) - this node is a cross-community bridge._
- **Should `202612220001_schema.sql` be split into smaller, more focused modules?**
  _Cohesion score 0.05949367088607595 - nodes in this community are weakly interconnected._