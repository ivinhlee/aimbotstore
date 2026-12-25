# Graph Report - project  (2026-12-26)

## Corpus Check
- 214 files · ~160,672 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 2, .example 1, .jsonc 1)

## Summary
- 1554 nodes · 3710 edges · 100 communities (83 shown, 17 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 46 edges (avg confidence: 0.94)
- Token cost: 117,618 input · 7,065 output

## Graph Freshness
- Built from commit: `30e0c777`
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
- admin-catalog.ts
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
- react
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
- createClient
- scripts
- products/page.tsx
- getCurrentUser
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
- register-form.tsx
- admin-vouchers.ts
- domain.ts
- product.ts
- T-404 — Admin product actions
- docs/ARCHITECTURE.md
- admin-order-cancel.spec.ts
- env.ts
- Admin Layout
- Product Validator
- admin-products.spec.ts
- package.json
- settings.ts
- specs-editor.tsx
- products/[id]/page.tsx
- settings/page.tsx
- shop.ts
- pricing.ts
- Ponytail (aimbot edition)
- track-order/page.tsx
- ImageUploader
- sanitizeSearchQuery
- badge.tsx
- public.profiles

## God Nodes (most connected - your core abstractions)
1. `next` - 76 edges
2. `react` - 55 edges
3. `createClient()` - 52 edges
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
- `AlertDialogAction()` --calls--> `Button()`  [EXTRACTED]
  src/components/ui/alert-dialog.tsx → src/components/ui/button.tsx
- `AlertDialogCancel()` --calls--> `Button()`  [EXTRACTED]
  src/components/ui/alert-dialog.tsx → src/components/ui/button.tsx
- `handleSubmit()` --calls--> `signUp()`  [EXTRACTED]
  src/components/auth/register-form.tsx → src/server/actions/auth.ts
- `handleSignOut()` --calls--> `signOut()`  [EXTRACTED]
  src/components/admin/admin-shell.tsx → src/server/actions/auth.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Next.js 16 Implementation Pattern** — src_proxy, docs_architecture_md, docs_decisions_md [INFERRED 0.90]
- **Admin Backend Infrastructure** — docs_tasks_archive__ref__src_server_queries_admin, docs_tasks_archive__ref__src_server_actions_admin_catalog, docs_tasks_archive__ref__src_server_actions_admin_orders, docs_tasks_archive__ref__src_server_actions_admin_settings [INFERRED 1.00]
- **Admin Frontend Pages** — docs_tasks_archive__ref__src_app_admin_page, docs_tasks_archive__ref__src_app_admin_products_page, docs_tasks_archive__ref__src_app_admin_categories_page, docs_tasks_archive__ref__src_app_admin_brands_page, docs_tasks_archive__ref__src_app_admin_orders_page, docs_tasks_archive__ref__src_app_admin_settings_page [INFERRED 1.00]
- **Agent Orchestration Flow** — opencode_agents_boss, opencode_agents_architect, opencode_agents_backend, opencode_agents_frontend, opencode_agents_qa, opencode_agents_devops [INFERRED 1.00]
- **Supabase Integration & Testing Flow** — docs_decisions_d032, docs_tasks_t404, docs_tasks_t503, docs_tasks_t506 [INFERRED 1.00]

## Communities (100 total, 17 thin omitted)

### Community 0 - "formatVND"
Cohesion: 0.05
Nodes (58): CartPage(), metadata, ShopLayout(), StatCard, CartLineItem(), adjustQuantity(), getStockLimitMessage(), updateFromInput() (+50 more)

### Community 1 - "queries/admin.ts"
Cohesion: 0.07
Nodes (29): adminBrandRowSchema, adminBrandsSchema, adminCategoriesSchema, adminCategoryRowSchema, adminOrderRowSchema, adminOrderRowsSchema, adminProductRowSchema, adminProductRowsSchema (+21 more)

### Community 2 - "202612220001_schema.sql"
Cohesion: 0.21
Nodes (20): brands_name_idx, brands_set_updated_at, categories_set_updated_at, categories_sort_order_idx, orders_set_updated_at, product_images_product_idx, products_active_created_idx, products_active_featured_idx (+12 more)

### Community 3 - "helpers.ts"
Cohesion: 0.06
Nodes (65): vitest, getSecret(), ORDER_ACCESS_COOKIE, signOrderAccessToken(), signPayload(), toUnixSeconds(), verifyOrderAccessToken(), buildOrderCode() (+57 more)

### Community 4 - "upload.ts"
Cohesion: 0.08
Nodes (34): handleUpload(), handleUpload(), fieldErrorFailure(), forbiddenFailure(), getErrorName(), internalFailure(), logUnexpectedError(), UploadedMedia (+26 more)

### Community 5 - "react"
Cohesion: 0.13
Nodes (28): BrandLogo(), BrandManager(), handleNameChange(), handleSubmit(), openForm(), BrandManagerProps, FieldErrors, getBrandLogoPath() (+20 more)

### Community 6 - "admin-products.ts"
Cohesion: 0.13
Nodes (33): AdminProductRowActions(), removeProduct(), toggleActive(), AdminProductRowActionsProps, AdminUpsertRpcFailureCode, adminUpsertRpcFailureCodeSchema, adminUpsertRpcResponseSchema, deleteProduct() (+25 more)

### Community 7 - "queries/public.ts"
Cohesion: 0.12
Nodes (33): createPublicClient(), DEFAULT_SITE_SETTINGS, HOME_LIMITS, ORDER_CODE_REGEX, PAGINATION, BrandRow, CatalogProductRow, CategoryRow (+25 more)

### Community 8 - "src_lib_utils_cn"
Cohesion: 0.13
Nodes (19): brandPillars, HomePage(), metadata, currentPriceSizeClasses, originalPriceSizeClasses, Price(), PriceProps, PriceSize (+11 more)

### Community 9 - "common.ts"
Cohesion: 0.22
Nodes (15): zod, optionalLogoPathSchema, emptyStringToNull(), optionalNullableText(), emailSchema, fullNameSchema, isSafeInternalPath(), normalizePhone() (+7 more)

### Community 10 - "new/page.tsx"
Cohesion: 0.29
Nodes (9): AdminBrandsContent(), AdminBrandsPage(), BrandsLoading(), metadata, AdminNewProductContent(), AdminNewProductPage(), metadata, NewProductLoading() (+1 more)

### Community 11 - "public.orders"
Cohesion: 0.11
Nodes (13): order_items_order_id_idx, order_items_product_id_idx, orders_client_token_key, orders_created_idx, orders_payment_status_idx, orders_status_created_idx, orders_user_id_created_idx, public.order_items (+5 more)

### Community 12 - "Button"
Cohesion: 0.11
Nodes (7): @base-ui/react, cn, AlertDialogAction(), AlertDialogCancel(), AlertDialogContent(), AlertDialogOverlay(), AlertDialogPortal()

### Community 13 - "domain.ts"
Cohesion: 0.16
Nodes (13): OrdersList(), OrdersListProps, paymentStatusStyles, PAYMENT_STATUS_OPTIONS, PAYMENT_WORKFLOW_HINTS, PaymentStatusSelectProps, OrderStatusBadgeProps, statusStyles (+5 more)

### Community 14 - "admin-catalog.ts"
Cohesion: 0.19
Nodes (26): handleDelete(), handleDelete(), brandInputSchema, categoryInputSchema, brandRecordSchema, CatalogEntity, categoryRecordSchema, deleteBrand() (+18 more)

### Community 15 - "product-form.tsx"
Cohesion: 0.14
Nodes (24): createInitialImages(), createInitialSpecRows(), createInitialState(), FIELD_ELEMENT_IDS, FIELD_ORDER, FieldError(), FieldErrors, parseIntegerInput() (+16 more)

### Community 16 - "lookup-order-form.tsx"
Cohesion: 0.14
Nodes (19): AccountOrderPage(), AccountOrderPageProps, metadata, OrderPage(), OrderPageProps, FieldErrors, LookupField, LookupOrderForm() (+11 more)

### Community 17 - "[slug]/page.tsx"
Cohesion: 0.15
Nodes (22): buildProductDescription(), generateMetadata(), getDiscountPercent(), MISSING_PRODUCT_METADATA, parseProductSlug(), ProductPage(), ProductPageProps, truncateText() (+14 more)

### Community 18 - "actions/orders.ts"
Cohesion: 0.30
Nodes (9): amountSchema, logUnexpectedError(), lookupOrder(), notFound(), orderItemRowSchema, orderLookupRowSchema, validationFailure(), maskEmail() (+1 more)

### Community 19 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 20 - "package.json"
Cohesion: 0.13
Nodes (15): devDependencies, @playwright/test@^1.66.1, tailwindcss@4.3.3, @tailwindcss/turbopack@4.3.3, @types/node@^22.20.8, @types/react@^19, @types/react-dom@^19, typescript@^5 (+7 more)

### Community 21 - "account.ts"
Cohesion: 0.12
Nodes (21): server-only, AccountOrdersPage(), OrdersPageProps, createAdminClient(), adminOrderFiltersSchema, orderStatusSchema, paymentMethodSchema, paymentStatusSchema (+13 more)

### Community 22 - "next"
Cohesion: 0.06
Nodes (14): nextConfig, @supabase/ssr@^0.12.7, next, @supabase/ssr, metadata, ErrorBoundaryProps, ShopErrorProps, alt (+6 more)

### Community 23 - "admin/page.tsx"
Cohesion: 0.20
Nodes (14): AdminDashboardPage(), metadata, orderStatusStyles, paymentStatusStyles, StatsCards(), ensureAdmin(), getAdminOrderById(), getAdminOrders() (+6 more)

### Community 24 - "actions/checkout.ts"
Cohesion: 0.13
Nodes (24): configurationFailure(), createOrder(), CreateOrderFailure, createOrderFailureSchema, createOrderResponseSchema, createOrderSuccessSchema, internalFailure(), logUnexpectedError() (+16 more)

### Community 25 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 26 - "dependencies"
Cohesion: 0.13
Nodes (15): dependencies, @base-ui/react@^1.10.0, cn@^0.5.2, lucide-react@^1.94.0, next@16.5.3, react@19.3.1, react-dom@19.3.1, server-only@^0.0.1 (+7 more)

### Community 27 - "admin/orders/page.tsx"
Cohesion: 0.12
Nodes (21): AdminOrderQuery, AdminOrdersContent(), AdminOrderSearchParams, AdminOrdersPage(), firstString(), metadata, OrdersLoading(), Pagination() (+13 more)

### Community 28 - "admin-orders.ts"
Cohesion: 0.19
Nodes (21): ActionIcon(), OrderStatusActions(), handleAction(), PaymentStatusSelect(), handleSubmit(), adminOrderStatusResponseSchema, adminPaymentStatusResponseSchema, forbiddenFailure() (+13 more)

### Community 29 - "shop/page.tsx"
Cohesion: 0.15
Nodes (17): ProductLoading(), ShopLoading(), filtersKey(), hasActiveFilterValues(), ShopPage(), ShopPageProps, ShopResults(), ShopResultsSkeleton() (+9 more)

### Community 30 - "vitest"
Cohesion: 0.09
Nodes (15): envPath, isCI, projectRoot, testOverrides, testServiceRoleKey, testUrl, useTestEnv, child (+7 more)

### Community 31 - "order-status-actions.tsx"
Cohesion: 0.31
Nodes (8): ACTION_LABELS, OrderStatusActionsProps, canTransition(), getNextStatuses(), ORDER_STATUS_TRANSITIONS, ORDER_STATUSES, OrderStatus, validTransitions

### Community 32 - "CheckoutForm"
Cohesion: 0.19
Nodes (16): CheckoutBodySkeleton(), CheckoutForm(), applyOrderFailure(), clearSubmitError(), focusField(), handleMockOutcomeChange(), handlePaymentMethodChange(), handleRetryPreview() (+8 more)

### Community 34 - "Admin Catalog Actions"
Cohesion: 0.13
Nodes (14): Admin Brands Page, Admin Categories Page, Admin Orders Page, Admin Dashboard Page, New Product Page, Admin Products Page, Admin Settings Page, Brand Validator (+6 more)

### Community 35 - "global-error.tsx"
Cohesion: 0.22
Nodes (4): display, GlobalErrorProps, mono, sans

### Community 36 - "react"
Cohesion: 0.08
Nodes (19): react, FilterBar(), ProductFilters(), ProductFiltersProps, ProductStatus, AddToCartFormProps, Feedback, firstFieldValue() (+11 more)

### Community 37 - "actions/auth.ts"
Cohesion: 0.20
Nodes (16): AuthRedirect, FieldError(), LoginForm(), handleSubmit(), loginSchema, passwordSchema, registerSchema, AuthRedirect (+8 more)

### Community 38 - "helpers/orders.ts"
Cohesion: 0.11
Nodes (29): getOrderStatus(), expect, assertNoError(), buildTestCustomer(), CleanupSummary, cleanupTestOrders(), COD_MARKER, COD_PHONE (+21 more)

### Community 39 - "lucide-react"
Cohesion: 0.20
Nodes (6): lucide-react, sonner, ACCEPTED_TYPES, ImageUploaderProps, MAX_PRODUCT_IMAGES, ProductImageItem

### Community 40 - "checkout-form.tsx"
Cohesion: 0.17
Nodes (12): CheckoutFormProps, CheckoutLineRow(), FIELD_IDS, FORM_FIELDS, FormErrors, FormField, FormValues, getInvalidLineMessage() (+4 more)

### Community 41 - "admin/layout.tsx"
Cohesion: 0.27
Nodes (9): AdminGuard(), AdminLayout(), metadata, adminLinks, AdminShell(), handleSignOut(), isLinkActive(), AdminShellSkeleton() (+1 more)

### Community 42 - "admin/orders/[id]/page.tsx"
Cohesion: 0.23
Nodes (11): AdminOrderDetailContent(), AdminOrderDetailPage(), AdminOrderDetailPageProps, metadata, OrderDetailLoading(), PaymentStatusBadge(), paymentStatusStyles, dateFormatter (+3 more)

### Community 43 - "account/layout.tsx"
Cohesion: 0.28
Nodes (9): AccountGuard(), AccountLayout(), metadata, AccountLoading(), AccountShell(), handleSignOut(), AccountSkeleton(), signOut() (+1 more)

### Community 44 - "helpers/auth.ts"
Cohesion: 0.21
Nodes (15): accountFromEnv(), AdminUserSummary, attemptLogin(), E2EAccountSpec, E2ERole, ensureAccountWithSpec(), EnsuredAccount, ensureE2EAccount() (+7 more)

### Community 45 - "auth-account.spec.ts"
Cohesion: 0.15
Nodes (22): buildEmail(), createConfirmedCustomer(), expect, expectEmptyScope(), expectRootNotFound(), loginWithCredentials(), assertNoError(), AuthUserSummary (+14 more)

### Community 46 - "payment-method-selector.tsx"
Cohesion: 0.20
Nodes (9): BankInfo, BankTransferPanel(), MOCK_OUTCOME_OPTIONS, MockOnlineOutcome, MockOnlinePanel(), PAYMENT_OPTIONS, PaymentMethodSelector(), PaymentMethodSelectorProps (+1 more)

### Community 47 - "createClient"
Cohesion: 0.46
Nodes (15): createClient(), deleteBanner(), deleteEditorialPost(), deleteFeaturedGroup(), failure(), idInputSchema, internalFailure(), logUnexpectedError() (+7 more)

### Community 48 - "scripts"
Cohesion: 0.18
Nodes (11): scripts, build, dev, graphify:update, lint, start, supabase, test (+3 more)

### Community 49 - "products/page.tsx"
Cohesion: 0.25
Nodes (13): AdminProductsContent(), AdminProductSearchParams, AdminProductsPage(), metadata, Pagination(), ProductCard(), ProductFilters, ProductImage() (+5 more)

### Community 50 - "getCurrentUser"
Cohesion: 0.16
Nodes (19): LoginContent(), LoginFallback(), LoginPage(), LoginSearchParams, AccountPage(), FieldError(), ProfileForm(), handleSubmit() (+11 more)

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
Cohesion: 0.22
Nodes (12): FieldErrors, FieldKey, FormState, parseVnd(), SettingsForm(), handleSubmit(), SettingsFormProps, shippingFeePreview() (+4 more)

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
Cohesion: 0.16
Nodes (13): cartItemSchema, cartItemsSchema, checkoutSchema, lookupOrderSchema, optionalEmailSchema, optionalNoteSchema, optionalVoucherSchema, optionalIso (+5 more)

### Community 64 - "register-form.tsx"
Cohesion: 0.36
Nodes (7): RegisterContent(), RegisterFallback(), RegisterPage(), AuthRedirect, FieldError(), RegisterForm(), handleSubmit()

### Community 65 - "admin-vouchers.ts"
Cohesion: 0.32
Nodes (14): countRedemptions(), deleteVoucher(), failure(), idActiveInputSchema, idInputSchema, internalFailure(), isVoucherRow(), logUnexpectedError() (+6 more)

### Community 66 - "domain.ts"
Cohesion: 0.22
Nodes (11): AuthUser, BannerItem, EditorialCard, EditorialPost, FeaturedGroupCard, OrderDetail, OrderItemSnapshot, PaymentMethod (+3 more)

### Community 67 - "product.ts"
Cohesion: 0.24
Nodes (9): adminProductFiltersSchema, cleanProductFilters(), filterStatusSchema, isRecord(), optionalDescriptionSchema, productImageInputSchema, productInputSchema, specsSchema (+1 more)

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

### Community 87 - "package.json"
Cohesion: 0.20
Nodes (9): next-themes@^0.4.6, shadcn@^4.24.1, supabase@^3.7.0, name, private, version, next-themes, shadcn (+1 more)

### Community 88 - "settings.ts"
Cohesion: 0.29
Nodes (5): bankAccountNumberSchema, bankQrUrlSchema, optionalEmailSchema, siteSettingsSchema, settings

### Community 89 - "specs-editor.tsx"
Cohesion: 0.18
Nodes (7): getNextRowId(), MAX_SPEC_ROWS, SpecRow, SpecRowsValidation, SpecsEditor(), addRow(), SpecsEditorProps

### Community 90 - "products/[id]/page.tsx"
Cohesion: 0.24
Nodes (11): AdminCategoriesContent(), AdminCategoriesPage(), CategoriesLoading(), metadata, AdminEditProductContent(), AdminEditProductPage(), AdminEditProductPageProps, EditProductLoading() (+3 more)

### Community 91 - "settings/page.tsx"
Cohesion: 0.43
Nodes (5): AdminSettingsContent(), AdminSettingsPage(), metadata, SettingsLoading(), getAdminSettings()

### Community 92 - "shop.ts"
Cohesion: 0.46
Nodes (6): firstValue(), parseNonNegativeInteger(), parsePositiveInteger(), parseShopParams(), parseSlug(), SORT_OPTIONS

### Community 93 - "pricing.ts"
Cohesion: 0.43
Nodes (5): computeShippingFee(), DEFAULT_SITE_SETTINGS, effectivePrice(), PriceFields, ShippingSettings

### Community 94 - "Ponytail (aimbot edition)"
Cohesion: 0.33
Nodes (5): Không bao giờ cắt (aimbot), Phạm vi & cách dùng, Ponytail (aimbot edition), Thay đổi nhỏ nhất đủ chạy, Trước khi viết

### Community 95 - "track-order/page.tsx"
Cohesion: 0.47
Nodes (4): LookupOrderFallback(), LookupOrderSection(), TrackOrderPage(), TrackOrderPageProps

### Community 96 - "ImageUploader"
Cohesion: 0.40
Nodes (3): ImageUploader(), handleFileChange(), uploadQueue()

### Community 97 - "sanitizeSearchQuery"
Cohesion: 0.90
Nodes (3): escapeIlike(), escapePostgrestOrValue(), sanitizeSearchQuery()

### Community 98 - "badge.tsx"
Cohesion: 0.50
Nodes (4): class-variance-authority@^0.7.1, class-variance-authority, Badge(), badgeVariants

### Community 99 - "public.profiles"
Cohesion: 0.50
Nodes (3): on_auth_user_created, profiles_set_updated_at, public.profiles

## Knowledge Gaps
- **22 isolated node(s):** `Admin Brands Page`, `Admin Categories Page`, `Admin Orders Page`, `Admin Dashboard Page`, `New Product Page` (+17 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 547 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `formatVND`, `queries/admin.ts`, `react`, `admin-products.ts`, `queries/public.ts`, `src_lib_utils_cn`, `new/page.tsx`, `domain.ts`, `admin-catalog.ts`, `product-form.tsx`, `lookup-order-form.tsx`, `[slug]/page.tsx`, `account.ts`, `admin/page.tsx`, `actions/checkout.ts`, `dependencies`, `admin/orders/page.tsx`, `admin-orders.ts`, `shop/page.tsx`, `order-status-actions.tsx`, `global-error.tsx`, `react`, `actions/auth.ts`, `lucide-react`, `checkout-form.tsx`, `admin/layout.tsx`, `admin/orders/[id]/page.tsx`, `account/layout.tsx`, `createClient`, `products/page.tsx`, `getCurrentUser`, `utils.ts`, `settings-form.tsx`, `checkout/page.tsx`, `register-form.tsx`, `admin-vouchers.ts`, `package.json`, `products/[id]/page.tsx`, `settings/page.tsx`, `track-order/page.tsx`?**
  _High betweenness centrality (0.165) - this node is a cross-community bridge._
- **What connects `Admin Brands Page`, `Admin Categories Page`, `Admin Orders Page` to the rest of the system?**
  _22 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `formatVND` be split into smaller, more focused modules?**
  _Cohesion score 0.054945054945054944 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `lucide-react` to `formatVND`, `react`, `admin-products.ts`, `src_lib_utils_cn`, `new/page.tsx`, `Button`, `domain.ts`, `product-form.tsx`, `lookup-order-form.tsx`, `[slug]/page.tsx`, `next`, `admin/page.tsx`, `dependencies`, `admin/orders/page.tsx`, `shop/page.tsx`, `order-status-actions.tsx`, `dropdown-menu.tsx`, `react`, `checkout-form.tsx`, `admin/layout.tsx`, `admin/orders/[id]/page.tsx`, `payment-method-selector.tsx`, `products/page.tsx`, `select.tsx`, `settings-form.tsx`, `checkout/page.tsx`, `package.json`, `specs-editor.tsx`, `products/[id]/page.tsx`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **Should `queries/admin.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0735632183908046 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `formatVND`, `react`, `admin-products.ts`, `new/page.tsx`, `Button`, `domain.ts`, `product-form.tsx`, `lookup-order-form.tsx`, `[slug]/page.tsx`, `next`, `dependencies`, `admin/orders/page.tsx`, `shop/page.tsx`, `order-status-actions.tsx`, `dropdown-menu.tsx`, `actions/auth.ts`, `lucide-react`, `checkout-form.tsx`, `admin/layout.tsx`, `admin/orders/[id]/page.tsx`, `account/layout.tsx`, `products/page.tsx`, `getCurrentUser`, `select.tsx`, `card.tsx`, `settings-form.tsx`, `checkout/page.tsx`, `register-form.tsx`, `package.json`, `products/[id]/page.tsx`, `settings/page.tsx`, `track-order/page.tsx`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **Should `helpers.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0560126582278481 - nodes in this community are weakly interconnected._