# Graph Report - project  (2026-12-29)

## Corpus Check
- 256 files · ~205,705 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: .toml 6, (none) 2, .rules 1)

## Summary
- 1811 nodes · 4477 edges · 125 communities (97 shown, 28 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 49 edges (avg confidence: 0.93)
- Token cost: 117,618 input · 7,065 output

## Graph Freshness
- Built from commit: `374319b7`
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
- formatVND
- public.admin_upsert_product
- select.tsx
- global-error.tsx
- public.admin_upsert_product
- createClient
- opengraph-image.tsx
- brand-manager.tsx
- Boss Agent
- settings-form.tsx
- validators/checkout.ts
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
- AddToCartForm
- editorial/[slug]/page.tsx
- react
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
- site-header.tsx
- checkout-form.tsx
- [code]/page.tsx
- category-manager.tsx
- cart-provider.tsx
- register-form.tsx
- account/layout.tsx
- admin-vouchers-upsert.test.ts
- settings/page.tsx
- admin-content-upsert.test.ts
- server-only
- CartContextValue
- ImageUploaderProps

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
- `handleAction()` --calls--> `updateOrderStatus()`  [EXTRACTED]
  src/components/admin/order-status-actions.tsx → src/server/actions/admin-orders.ts
- `handleSubmit()` --calls--> `updatePaymentStatus()`  [EXTRACTED]
  src/components/admin/payment-status-select.tsx → src/server/actions/admin-orders.ts
- `handleSubmit()` --calls--> `signUp()`  [EXTRACTED]
  src/components/auth/register-form.tsx → src/server/actions/auth.ts
- `handleTitleChange()` --calls--> `slugify()`  [EXTRACTED]
  src/components/admin/editorial-form.tsx → src/lib/validators/common.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Next.js 16 Implementation Pattern** — src_proxy, docs_architecture_md, docs_decisions_md [INFERRED 0.90]
- **Admin Backend Infrastructure** — docs_tasks_archive__ref__src_server_queries_admin, docs_tasks_archive__ref__src_server_actions_admin_catalog, docs_tasks_archive__ref__src_server_actions_admin_orders, docs_tasks_archive__ref__src_server_actions_admin_settings [INFERRED 1.00]
- **Admin Frontend Pages** — docs_tasks_archive__ref__src_app_admin_page, docs_tasks_archive__ref__src_app_admin_products_page, docs_tasks_archive__ref__src_app_admin_categories_page, docs_tasks_archive__ref__src_app_admin_brands_page, docs_tasks_archive__ref__src_app_admin_orders_page, docs_tasks_archive__ref__src_app_admin_settings_page [INFERRED 1.00]
- **Agent Orchestration Flow** — opencode_agents_boss, opencode_agents_architect, opencode_agents_backend, opencode_agents_frontend, opencode_agents_qa, opencode_agents_devops [INFERRED 1.00]
- **Supabase Integration & Testing Flow** — docs_decisions_d032, docs_tasks_t404, docs_tasks_t503, docs_tasks_t506 [INFERRED 1.00]

## Communities (125 total, 28 thin omitted)

### Community 0 - "cart-view.tsx"
Cohesion: 0.13
Nodes (18): CartPage(), metadata, CartLineItem(), adjustQuantity(), getStockLimitMessage(), updateFromInput(), CartLineItemProps, CartSummary() (+10 more)

### Community 1 - "queries/admin.ts"
Cohesion: 0.06
Nodes (31): AdminBannerRow, adminBannerRowSchema, adminBrandRowSchema, adminBrandsSchema, adminCategoriesSchema, adminCategoryRowSchema, adminEditorialRowSchema, adminFeaturedGroupRowSchema (+23 more)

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
Nodes (28): @base-ui/react, cn, AdminBanner, BannerManager(), handleSubmit(), openForm(), FieldErrors, getFieldErrors() (+20 more)

### Community 6 - "admin-products.ts"
Cohesion: 0.06
Nodes (58): AdminProductsContent(), AdminProductSearchParams, AdminProductsPage(), metadata, Pagination(), ProductCard(), ProductFilters, ProductImage() (+50 more)

### Community 7 - "queries/public.ts"
Cohesion: 0.09
Nodes (38): createPublicClient(), DEFAULT_SITE_SETTINGS, HOME_LIMITS, ORDER_CODE_REGEX, PAGINATION, bannerWindowFilter(), BrandRow, CatalogProductRow (+30 more)

### Community 8 - "shop/page.tsx"
Cohesion: 0.16
Nodes (17): ProductLoading(), ShopLoading(), filtersKey(), hasActiveFilterValues(), ShopPage(), ShopPageProps, ShopResults(), ShopResultsSkeleton() (+9 more)

### Community 9 - "common.ts"
Cohesion: 0.19
Nodes (16): zod, passwordSchema, brandInputSchema, optionalLogoPathSchema, categoryInputSchema, emptyStringToNull(), optionalNullableText(), emailSchema (+8 more)

### Community 10 - "next"
Cohesion: 0.11
Nodes (10): nextConfig, lucide-react, next, sonner, metadata, AdminProductRowActionsProps, adminLinks, PAYMENT_STATUS_OPTIONS (+2 more)

### Community 11 - "admin-orders.ts"
Cohesion: 0.26
Nodes (16): adminOrderStatusResponseSchema, adminPaymentStatusResponseSchema, forbiddenFailure(), getAdminActionResult(), internalFailure(), invalidStatusFailure(), invalidTransitionFailure(), logUnexpectedError() (+8 more)

### Community 12 - "button.tsx"
Cohesion: 0.19
Nodes (6): AlertDialogAction(), AlertDialogCancel(), AlertDialogContent(), AlertDialogOverlay(), AlertDialogPortal(), Button()

### Community 13 - "domain.ts"
Cohesion: 0.15
Nodes (18): ORDER_STATUS_OPTIONS, OrderFiltersProps, OrderFiltersState, PAYMENT_METHOD_OPTIONS, PAYMENT_STATUS_OPTIONS, OrderStatusBadgeProps, statusStyles, BadgeVariant (+10 more)

### Community 14 - "admin-catalog.ts"
Cohesion: 0.21
Nodes (24): handleDelete(), handleDelete(), brandRecordSchema, CatalogEntity, categoryRecordSchema, deleteBrand(), deleteCategory(), forbiddenFailure() (+16 more)

### Community 15 - "product-form.tsx"
Cohesion: 0.10
Nodes (30): createInitialImages(), createInitialSpecRows(), createInitialState(), FIELD_ELEMENT_IDS, FIELD_ORDER, FieldError(), FieldErrors, parseIntegerInput() (+22 more)

### Community 16 - "order-summary.tsx"
Cohesion: 0.11
Nodes (21): LookupOrderFallback(), LookupOrderSection(), TrackOrderPage(), TrackOrderPageProps, FieldErrors, LookupField, LookupOrderForm(), handleSubmit() (+13 more)

### Community 17 - "[slug]/page.tsx"
Cohesion: 0.11
Nodes (30): buildProductDescription(), generateMetadata(), getDiscountPercent(), MISSING_PRODUCT_METADATA, parseProductSlug(), ProductPage(), ProductPageProps, truncateText() (+22 more)

### Community 18 - "public.create_order"
Cohesion: 0.15
Nodes (9): order_items_order_id_idx, order_items_product_id_idx, public.order_items, order_items_variant_id_idx, public.admin_update_order_status(), public.create_order(), public.product_variants, public.admin_update_order_status() (+1 more)

### Community 19 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 20 - "package.json"
Cohesion: 0.10
Nodes (25): eslintConfig, devDependencies, eslint@^10, eslint-config-next@16.5.3, @playwright/test@^1.66.1, supabase@^3.7.0, tailwindcss@4.3.3, @tailwindcss/turbopack@4.3.3 (+17 more)

### Community 21 - "getCurrentUser"
Cohesion: 0.21
Nodes (14): AccountPage(), FieldError(), ProfileForm(), handleSubmit(), updateSiteSettings(), validationFailure(), logUnexpectedError(), updateProfile() (+6 more)

### Community 23 - "product-options-editor.tsx"
Cohesion: 0.33
Nodes (11): ProductOptionsEditor(), addGroup(), addValue(), removeValue(), sameValueIds(), setValueImage(), setValueName(), updateGroup() (+3 more)

### Community 24 - "actions/checkout.ts"
Cohesion: 0.13
Nodes (25): configurationFailure(), createOrder(), CreateOrderFailure, createOrderFailureSchema, createOrderResponseSchema, createOrderSuccessSchema, internalFailure(), logUnexpectedError() (+17 more)

### Community 25 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+9 more)

### Community 26 - "dependencies"
Cohesion: 0.12
Nodes (16): dependencies, @base-ui/react@^1.10.0, cn@^0.5.2, lucide-react@^1.94.0, next@16.5.3, next-themes@^0.4.6, react@19.3.1, react-dom@19.3.1 (+8 more)

### Community 27 - "admin/orders/page.tsx"
Cohesion: 0.12
Nodes (21): AdminOrderQuery, AdminOrdersContent(), AdminOrderSearchParams, AdminOrdersPage(), firstString(), metadata, OrdersLoading(), Pagination() (+13 more)

### Community 28 - "next"
Cohesion: 0.14
Nodes (21): AboutSection(), brandPillars, CollectionsSection(), EditorialSection(), FeaturedSection(), HeroFallback(), HeroSection(), HomePage() (+13 more)

### Community 29 - "shop.ts"
Cohesion: 0.21
Nodes (11): robots(), CATALOG_PARAMS, sitemap(), getSiteUrl(), firstValue(), parseNonNegativeInteger(), parsePositiveInteger(), parseShopParams() (+3 more)

### Community 30 - "vitest"
Cohesion: 0.09
Nodes (16): envPath, isCI, projectRoot, testOverrides, testServiceRoleKey, testUrl, useTestEnv, @playwright/test (+8 more)

### Community 31 - "order-status-actions.tsx"
Cohesion: 0.24
Nodes (11): ACTION_LABELS, ActionIcon(), OrderStatusActions(), handleAction(), OrderStatusActionsProps, canTransition(), getNextStatuses(), ORDER_STATUS_TRANSITIONS (+3 more)

### Community 32 - "CheckoutForm"
Cohesion: 0.18
Nodes (17): CheckoutBodySkeleton(), CheckoutForm(), applyOrderFailure(), clearSubmitError(), focusField(), handleMockOutcomeChange(), handlePaymentMethodChange(), handleRetryPreview() (+9 more)

### Community 34 - "Admin Catalog Actions"
Cohesion: 0.13
Nodes (14): Admin Brands Page, Admin Categories Page, Admin Orders Page, Admin Dashboard Page, New Product Page, Admin Products Page, Admin Settings Page, Brand Validator (+6 more)

### Community 35 - "admin-vouchers.ts"
Cohesion: 0.22
Nodes (18): getFieldErrors(), handleDelete(), handleSubmit(), handleToggle(), countRedemptions(), deleteVoucher(), failure(), idActiveInputSchema (+10 more)

### Community 36 - "use-cart.ts"
Cohesion: 0.22
Nodes (19): AddCartItem, addItem(), applySnapshot(), clearCart(), commitCart(), getCurrentCart(), getServerSnapshot(), isCartLine() (+11 more)

### Community 37 - "actions/auth.ts"
Cohesion: 0.17
Nodes (20): LoginContent(), LoginFallback(), LoginPage(), LoginSearchParams, AuthRedirect, FieldError(), LoginForm(), handleSubmit() (+12 more)

### Community 38 - "helpers/orders.ts"
Cohesion: 0.10
Nodes (32): getOrderStatus(), expect, expect, ORDER_MARKER, E2EServiceClient, assertNoError(), buildTestCustomer(), CleanupSummary (+24 more)

### Community 39 - "account.ts"
Cohesion: 0.17
Nodes (14): AccountOrdersPage(), OrdersPageProps, OrdersList(), OrdersListProps, paymentStatusStyles, amountSchema, getMyOrderById(), getMyOrders() (+6 more)

### Community 40 - "react"
Cohesion: 0.24
Nodes (9): AdminEditorialNewPage(), metadata, EditorialForm(), handleSubmit(), handleTitleChange(), handleUpload(), FieldErrors, getFieldErrors() (+1 more)

### Community 41 - "src_lib_utils_cn"
Cohesion: 0.13
Nodes (17): CategoryMenu, EmptyStateProps, currentPriceSizeClasses, originalPriceSizeClasses, Price(), PriceProps, PriceSize, getDiscountPercent() (+9 more)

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
Cohesion: 0.13
Nodes (17): handleUpload(), ACCEPTED_TYPES, ImageUploader(), handleFileChange(), uploadQueue(), MAX_PRODUCT_IMAGES, ProductImageItem, fieldErrorFailure() (+9 more)

### Community 47 - "202612260001_phase7_content_vouchers.sql"
Cohesion: 0.21
Nodes (16): editorial_posts_published_idx, editorial_posts_set_updated_at, featured_group_products_order_idx, featured_groups_active_idx, featured_groups_set_updated_at, home_banners_active_idx, home_banners_set_updated_at, public.editorial_posts (+8 more)

### Community 48 - "scripts"
Cohesion: 0.18
Nodes (11): scripts, build, dev, graphify:update, lint, start, supabase, test (+3 more)

### Community 49 - "formatVND"
Cohesion: 0.16
Nodes (17): AdminDashboardPage(), metadata, orderStatusStyles, paymentStatusStyles, StatCard, StatsCards(), OrderItemsList(), OrderSummaryProps (+9 more)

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
Cohesion: 0.24
Nodes (21): handleDelete(), handleDelete(), handleDelete(), createClient(), deleteBanner(), deleteEditorialPost(), deleteFeaturedGroup(), failure() (+13 more)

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
Cohesion: 0.22
Nodes (12): FieldErrors, FieldKey, FormState, parseVnd(), SettingsForm(), handleSubmit(), SettingsFormProps, shippingFeePreview() (+4 more)

### Community 59 - "validators/checkout.ts"
Cohesion: 0.15
Nodes (15): CartItem, cartItemKey(), cartItemSchema, cartItemsSchema, checkoutSchema, lookupOrderSchema, optionalEmailSchema, optionalNoteSchema (+7 more)

### Community 60 - "account/layout.tsx"
Cohesion: 0.24
Nodes (11): AdminGuard(), AdminLayout(), metadata, AccountShell(), handleSignOut(), AdminShell(), handleSignOut(), isLinkActive() (+3 more)

### Community 61 - "admin-settings.ts"
Cohesion: 0.22
Nodes (8): isSafeInternalPath(), hrefSchema, bankAccountNumberSchema, bankQrUrlSchema, optionalEmailSchema, promoNavHrefSchema, siteSettingsSchema, settings

### Community 62 - "home-content.spec.ts"
Cohesion: 0.13
Nodes (19): cleanupT502Data(), assertNoError(), BannerRecord, captureUploadedMediaPath(), cleanupHomeContent(), createBannerViaAdmin(), createFeaturedGroupViaAdmin(), EditorialRecord (+11 more)

### Community 63 - "public.create_order"
Cohesion: 0.36
Nodes (4): public.site_settings, public.create_order(), public.create_order(), public.create_order()

### Community 65 - "payment-method-selector.tsx"
Cohesion: 0.20
Nodes (9): BankInfo, BankTransferPanel(), MOCK_OUTCOME_OPTIONS, MockOnlineOutcome, MockOnlinePanel(), PAYMENT_OPTIONS, PaymentMethodSelector(), PaymentMethodSelectorProps (+1 more)

### Community 66 - "order-access.ts"
Cohesion: 0.33
Nodes (9): getSecret(), ORDER_ACCESS_COOKIE, signOrderAccessToken(), signPayload(), toUnixSeconds(), verifyOrderAccessToken(), amountSchema, orderDetailRowSchema (+1 more)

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

### Community 85 - "AddToCartForm"
Cohesion: 0.50
Nodes (7): AddToCartForm(), applyClampedQuantity(), handleDecrease(), handleIncrease(), handleQuantityBlur(), handleSubmit(), parseQuantity()

### Community 87 - "editorial/[slug]/page.tsx"
Cohesion: 0.43
Nodes (7): EditorialBody(), EditorialPage(), EditorialPageProps, generateMetadata(), MarkdownBody(), renderInline(), getEditorialPost()

### Community 88 - "react"
Cohesion: 0.11
Nodes (19): react, FilterBar(), ProductFilters(), ProductFiltersProps, ProductStatus, buildVariants(), comboKey(), GalleryImage (+11 more)

### Community 89 - "settings.ts"
Cohesion: 0.21
Nodes (8): BannerInput, bannerInputSchema, EditorialPostInput, editorialPostInputSchema, FeaturedGroupInput, featuredGroupInputSchema, optionalIso, banner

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
Cohesion: 0.29
Nodes (9): AdminOrderDetailContent(), AdminOrderDetailPage(), AdminOrderDetailPageProps, metadata, OrderDetailLoading(), PaymentStatusBadge(), paymentStatusStyles, PaymentStatusSelect() (+1 more)

### Community 99 - "sanitizeSearchQuery"
Cohesion: 0.90
Nodes (3): escapeIlike(), escapePostgrestOrValue(), sanitizeSearchQuery()

### Community 100 - "202612220002_rls_functions.sql"
Cohesion: 0.40
Nodes (3): public.admin_update_order_status(), public.admin_update_payment_status(), public.is_admin()

### Community 101 - "pricing.ts"
Cohesion: 0.43
Nodes (5): computeShippingFee(), DEFAULT_SITE_SETTINGS, effectivePrice(), PriceFields, ShippingSettings

### Community 102 - "checkout/page.tsx"
Cohesion: 0.47
Nodes (5): CheckoutBodyFallback(), CheckoutContent(), CheckoutPage(), metadata, CheckoutPrefill

### Community 103 - "badge.tsx"
Cohesion: 0.50
Nodes (4): class-variance-authority@^0.7.1, class-variance-authority, Badge(), badgeVariants

### Community 104 - "server/checkout.test.ts"
Cohesion: 0.40
Nodes (3): item, { mockProductQuery, mockVoucherQuery, mockAdminClient }, product

### Community 105 - "site-header.tsx"
Cohesion: 0.27
Nodes (12): CategoryMegaMenu(), navigation, SiteHeader(), Sheet(), SheetClose(), SheetContent(), SheetDescription(), SheetHeader() (+4 more)

### Community 112 - "checkout-form.tsx"
Cohesion: 0.15
Nodes (13): CheckoutFormProps, CheckoutLineRow(), FIELD_IDS, FORM_FIELDS, FormErrors, FormField, FormValues, getInvalidLineMessage() (+5 more)

### Community 113 - "[code]/page.tsx"
Cohesion: 0.29
Nodes (10): AccountOrderPage(), AccountOrderPageProps, metadata, OrderPage(), OrderPageProps, OrderStatusBadge(), OrderSummary(), toOrderView() (+2 more)

### Community 114 - "category-manager.tsx"
Cohesion: 0.21
Nodes (10): CategoryImage(), CategoryManager(), handleSubmit(), handleUpload(), openForm(), CategoryManagerProps, FieldErrors, getCategoryImagePath() (+2 more)

### Community 115 - "cart-provider.tsx"
Cohesion: 0.27
Nodes (8): ShopLayout(), CartCount(), CartProvider(), CartProviderProps, footerNavigation, SiteFooter(), CartContext, useCart()

### Community 116 - "register-form.tsx"
Cohesion: 0.36
Nodes (7): RegisterContent(), RegisterFallback(), RegisterPage(), AuthRedirect, FieldError(), RegisterForm(), handleSubmit()

### Community 117 - "account/layout.tsx"
Cohesion: 0.39
Nodes (6): AccountGuard(), AccountLayout(), metadata, AccountLoading(), AccountSkeleton(), requireUser()

### Community 119 - "admin-vouchers-upsert.test.ts"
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

### Community 120 - "settings/page.tsx"
Cohesion: 0.43
Nodes (5): AdminSettingsContent(), AdminSettingsPage(), metadata, SettingsLoading(), getAdminSettings()

### Community 121 - "admin-content-upsert.test.ts"
Cohesion: 0.29
Nodes (5): bannerInput, bannerValues, groupInput, groupPayload, {
  mockGetCurrentUser,
  mockFrom,
  mockUpdate,
  mockInsert,
  mockEq,
  mockWriteResult,
  mockRpc,
  mockUpdateTag,
}

### Community 122 - "server-only"
Cohesion: 0.40
Nodes (4): server-only@^0.0.1, @supabase/supabase-js@^2.121.0, server-only, @supabase/supabase-js

## Knowledge Gaps
- **22 isolated node(s):** `Admin Brands Page`, `Admin Categories Page`, `Admin Orders Page`, `Admin Dashboard Page`, `New Product Page` (+17 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 647 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **28 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `cart-view.tsx`, `queries/admin.ts`, `brand-manager.tsx`, `admin-products.ts`, `queries/public.ts`, `shop/page.tsx`, `admin-orders.ts`, `domain.ts`, `admin-catalog.ts`, `product-form.tsx`, `order-summary.tsx`, `[slug]/page.tsx`, `package.json`, `getCurrentUser`, `app/error.tsx`, `actions/checkout.ts`, `dependencies`, `admin/orders/page.tsx`, `next`, `shop.ts`, `order-status-actions.tsx`, `admin-vouchers.ts`, `actions/auth.ts`, `account.ts`, `react`, `src_lib_utils_cn`, `editorial/page.tsx`, `src/proxy.ts`, `upload.ts`, `formatVND`, `global-error.tsx`, `createClient`, `opengraph-image.tsx`, `brand-manager.tsx`, `settings-form.tsx`, `account/layout.tsx`, `order-access.ts`, `products/new/page.tsx`, `safeMediaUrl`, `editorial/[slug]/page.tsx`, `react`, `products/[id]/page.tsx`, `banners/page.tsx`, `ensureAdmin`, `(shop)/error.tsx`, `vouchers/page.tsx`, `admin/orders/[id]/page.tsx`, `checkout/page.tsx`, `site-header.tsx`, `checkout-form.tsx`, `[code]/page.tsx`, `category-manager.tsx`, `cart-provider.tsx`, `register-form.tsx`, `account/layout.tsx`, `settings/page.tsx`?**
  _High betweenness centrality (0.148) - this node is a cross-community bridge._
- **What connects `Admin Brands Page`, `Admin Categories Page`, `Admin Orders Page` to the rest of the system?**
  _22 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `cart-view.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `cart-view.tsx`, `brand-manager.tsx`, `admin-products.ts`, `shop/page.tsx`, `next`, `button.tsx`, `domain.ts`, `product-form.tsx`, `order-summary.tsx`, `[slug]/page.tsx`, `package.json`, `getCurrentUser`, `dependencies`, `admin/orders/page.tsx`, `next`, `order-status-actions.tsx`, `dropdown-menu.tsx`, `use-cart.ts`, `actions/auth.ts`, `react`, `src_lib_utils_cn`, `editorial/page.tsx`, `upload.ts`, `select.tsx`, `brand-manager.tsx`, `settings-form.tsx`, `account/layout.tsx`, `table.tsx`, `products/new/page.tsx`, `editorial/[slug]/page.tsx`, `products/[id]/page.tsx`, `banners/page.tsx`, `ensureAdmin`, `vouchers/page.tsx`, `admin/orders/[id]/page.tsx`, `checkout/page.tsx`, `site-header.tsx`, `checkout-form.tsx`, `category-manager.tsx`, `cart-provider.tsx`, `register-form.tsx`, `account/layout.tsx`, `card.tsx`, `settings/page.tsx`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Should `queries/admin.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0625 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `helpers.ts` to `upload.ts`, `admin-products.ts`, `queries/public.ts`, `common.ts`, `order-summary.tsx`, `package.json`, `shop.ts`, `vitest`, `order-status-actions.tsx`, `upload.ts`, `createClient`, `validators/checkout.ts`, `admin-settings.ts`, `order-access.ts`, `settings.ts`, `order-code.ts`, `sanitizeSearchQuery`, `pricing.ts`, `server/checkout.test.ts`, `admin-vouchers-upsert.test.ts`, `admin-content-upsert.test.ts`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Should `202612220001_schema.sql` be split into smaller, more focused modules?**
  _Cohesion score 0.1425287356321839 - nodes in this community are weakly interconnected._