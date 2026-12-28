-- Admin product editing also needs disabled variants and hidden products.
create policy product_variants_admin_read
  on public.product_variants for select to authenticated using (public.is_admin());
