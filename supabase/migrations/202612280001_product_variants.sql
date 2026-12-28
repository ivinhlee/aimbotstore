-- T-803 — Product variants and inventory-aware order transactions.
begin;

alter table public.products
  add column option_groups jsonb not null default '[]'::jsonb
    check (jsonb_typeof(option_groups) = 'array' and jsonb_array_length(option_groups) <= 2),
  drop constraint products_stock_check,
  add constraint products_stock_check check (stock >= 0);

create table public.product_variants (
  id uuid primary key,
  product_id uuid not null references public.products(id) on delete cascade,
  value_ids uuid[] not null check (cardinality(value_ids) between 1 and 2),
  stock integer not null check (stock >= 0),
  is_active boolean not null default true,
  image_path text,
  unique (product_id, id),
  unique (product_id, value_ids)
);

alter table public.order_items
  add column variant_id uuid,
  add column variant_label text,
  add constraint order_items_variant_fkey foreign key (product_id, variant_id)
    references public.product_variants(product_id, id) on delete restrict,
  add constraint order_items_variant_snapshot_check check ((variant_id is null) = (variant_label is null));

create index order_items_variant_id_idx on public.order_items(variant_id) where variant_id is not null;

alter table public.product_variants enable row level security;
revoke all on table public.product_variants from public, anon, authenticated;
grant select on table public.product_variants to anon, authenticated;

create policy product_variants_public_read
  on public.product_variants for select to anon, authenticated
  using (
    is_active and exists (
      select 1 from public.products as p where p.id = product_id and p.is_active
    )
  );
create or replace function public.admin_upsert_product(p_product jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_key text;
  v_item jsonb;
  v_image jsonb;
  v_spec_key text;
  v_spec_value jsonb;
  v_product_id uuid;
  v_category_id uuid;
  v_brand_id uuid;
  v_name text;
  v_slug text;
  v_description text;
  v_price bigint;
  v_sale_price bigint;
  v_stock integer;
  v_sort_order integer;
  v_old_slug text;
  v_is_update boolean := false;
  v_existing_paths text[] := array[]::text[];
  v_removed_paths text[] := array[]::text[];
  v_seen_paths text[] := array[]::text[];
  v_path text;
  v_constraint_name text;
  v_product public.products%rowtype;
  v_groups jsonb;
  v_variants jsonb;
  v_group jsonb;
  v_option jsonb;
  v_variant jsonb;
  v_position integer;
  v_value_id uuid;
  v_variant_id uuid;
  v_option_ids uuid[] := array[]::uuid[];
  v_variant_ids uuid[] := array[]::uuid[];
  v_active_stock integer := 0;
  v_uuid_pattern constant text := '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$';
begin
  -- A definer RPC must authorize itself; the server action's role check is not sufficient.
  if not public.is_admin() then
    return jsonb_build_object('ok', false, 'code', 'FORBIDDEN', 'message', 'Bạn không có quyền thực hiện thao tác này.');
  end if;

  -- Validate the complete allowlisted JSON shape before casting or touching rows.
  if p_product is null or jsonb_typeof(p_product) is distinct from 'object' then
    return jsonb_build_object('ok', false, 'code', 'VALIDATION_ERROR', 'message', 'Thông tin sản phẩm không hợp lệ.');
  end if;

  for v_key in select jsonb_object_keys(p_product)
  loop
    if v_key not in (
      'id', 'name', 'slug', 'description', 'categoryId', 'brandId', 'price',
      'salePrice', 'stock', 'specs', 'isFeatured', 'isActive', 'images', 'optionGroups', 'variants'
    ) then
      return jsonb_build_object('ok', false, 'code', 'VALIDATION_ERROR', 'message', 'Thông tin sản phẩm không hợp lệ.');
    end if;
  end loop;

  if not (p_product ?& array[
    'name', 'slug', 'categoryId', 'brandId', 'price', 'salePrice', 'stock',
    'specs', 'isFeatured', 'isActive', 'images'
  ])
    or (p_product ? 'id' and (
      jsonb_typeof(p_product -> 'id') is distinct from 'string'
      or (p_product ->> 'id') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    ))
    or jsonb_typeof(p_product -> 'name') is distinct from 'string'
    or char_length(btrim(p_product ->> 'name')) not between 2 and 120
    or jsonb_typeof(p_product -> 'slug') is distinct from 'string'
    or char_length(p_product ->> 'slug') not between 2 and 120
    or (p_product ->> 'slug') !~ '^[a-z0-9]+(-[a-z0-9]+)*$'
    or (p_product -> 'description' is not null and jsonb_typeof(p_product -> 'description') not in ('string', 'null'))
    or (jsonb_typeof(p_product -> 'description') = 'string' and char_length(p_product ->> 'description') > 5000)
    or jsonb_typeof(p_product -> 'categoryId') is distinct from 'string'
    or (p_product ->> 'categoryId') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    or jsonb_typeof(p_product -> 'brandId') not in ('string', 'null')
    or (jsonb_typeof(p_product -> 'brandId') = 'string' and (p_product ->> 'brandId') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$')
    or jsonb_typeof(p_product -> 'price') is distinct from 'number'
    or (p_product ->> 'price') !~ '^[0-9]{1,9}$'
    or (p_product ->> 'price')::numeric not between 1 and 999999999
    or jsonb_typeof(p_product -> 'salePrice') not in ('number', 'null')
    or (jsonb_typeof(p_product -> 'salePrice') = 'number' and (p_product ->> 'salePrice') !~ '^[0-9]{1,9}$')
    or (jsonb_typeof(p_product -> 'salePrice') = 'number' and (p_product ->> 'salePrice')::numeric not between 1 and 999999999)
    or (jsonb_typeof(p_product -> 'salePrice') = 'number' and (p_product ->> 'salePrice')::numeric >= (p_product ->> 'price')::numeric)
    or jsonb_typeof(p_product -> 'stock') is distinct from 'number'
    or (p_product ->> 'stock') !~ '^[0-9]{1,5}$'
    or (p_product ->> 'stock')::numeric not between 0 and 99999
    or jsonb_typeof(p_product -> 'isFeatured') is distinct from 'boolean'
    or jsonb_typeof(p_product -> 'isActive') is distinct from 'boolean'
    or jsonb_typeof(p_product -> 'specs') is distinct from 'object'
    or (case
          when jsonb_typeof(p_product -> 'specs') = 'object' then
            (select count(*) from jsonb_object_keys(p_product -> 'specs'))
          else null
        end) not between 1 and 30
    or jsonb_typeof(p_product -> 'images') is distinct from 'array'
    or jsonb_array_length(p_product -> 'images') > 8
  then
    return jsonb_build_object('ok', false, 'code', 'VALIDATION_ERROR', 'message', 'Thông tin sản phẩm không hợp lệ.');
  end if;

  for v_spec_key, v_spec_value in
    select key, value from jsonb_each(p_product -> 'specs')
  loop
    if char_length(btrim(v_spec_key)) not between 1 and 60
      or jsonb_typeof(v_spec_value) is distinct from 'string'
      or char_length(btrim(v_spec_value #>> '{}')) > 300
      or exists (
        select 1
        from jsonb_each(p_product -> 'specs') as other_spec(key, value)
        where other_spec.key < v_spec_key
          and btrim(other_spec.key) = btrim(v_spec_key)
      )
    then
      return jsonb_build_object('ok', false, 'code', 'VALIDATION_ERROR', 'message', 'Thông số sản phẩm không hợp lệ.');
    end if;
  end loop;

  for v_image in select value from jsonb_array_elements(p_product -> 'images') as image(value)
  loop
    if jsonb_typeof(v_image) is distinct from 'object'
      or (select count(*) from jsonb_object_keys(v_image)) <> 3
      or not (v_image ?& array['storagePath', 'alt', 'sortOrder'])
      or jsonb_typeof(v_image -> 'storagePath') is distinct from 'string'
      or char_length(v_image ->> 'storagePath') not between 1 and 300
      or (v_image ->> 'storagePath') !~ '^products/[A-Za-z0-9._-]+$'
      or (v_image ->> 'storagePath') like '%..%'
      or jsonb_typeof(v_image -> 'alt') is distinct from 'string'
      or char_length(v_image ->> 'alt') > 150
      or jsonb_typeof(v_image -> 'sortOrder') is distinct from 'number'
      or (v_image ->> 'sortOrder') !~ '^[0-9]{1,10}$'
      or (v_image ->> 'sortOrder')::numeric > 2147483647
    then
      return jsonb_build_object('ok', false, 'code', 'VALIDATION_ERROR', 'message', 'Danh sách ảnh không hợp lệ.');
    end if;

    v_path := v_image ->> 'storagePath';
    if v_path = any(v_seen_paths) then
      return jsonb_build_object('ok', false, 'code', 'IMAGE_PATH_IN_USE', 'message', 'Ảnh bị trùng hoặc đã được sử dụng.');
    end if;
    v_seen_paths := array_append(v_seen_paths, v_path);
  end loop;

  v_groups := coalesce(p_product -> 'optionGroups', '[]'::jsonb);
  v_variants := coalesce(p_product -> 'variants', '[]'::jsonb);
  if jsonb_typeof(v_groups) is distinct from 'array' or jsonb_typeof(v_variants) is distinct from 'array' then
    return jsonb_build_object('ok', false, 'code', 'VALIDATION_ERROR', 'message', 'Thuộc tính và biến thể không hợp lệ.');
  end if;
  if jsonb_array_length(v_groups) > 2 or jsonb_array_length(v_variants) > 100
    or ((jsonb_array_length(v_groups) = 0) <> (jsonb_array_length(v_variants) = 0))
  then
    return jsonb_build_object('ok', false, 'code', 'VALIDATION_ERROR', 'message', 'Cần tối đa hai nhóm thuộc tính và ít nhất một biến thể khi có thuộc tính.');
  end if;

  for v_group in select value from jsonb_array_elements(v_groups)
  loop
    if jsonb_typeof(v_group) is distinct from 'object'
      or jsonb_typeof(v_group -> 'name') is distinct from 'string'
      or char_length(btrim(v_group ->> 'name')) not between 1 and 50
      or jsonb_typeof(v_group -> 'values') is distinct from 'array'
    then
      return jsonb_build_object('ok', false, 'code', 'VALIDATION_ERROR', 'message', 'Nhóm thuộc tính không hợp lệ.');
    end if;
    if jsonb_array_length(v_group -> 'values') not between 1 and 10 then
      return jsonb_build_object('ok', false, 'code', 'VALIDATION_ERROR', 'message', 'Mỗi thuộc tính cần từ 1 đến 10 giá trị.');
    end if;

    for v_option in select value from jsonb_array_elements(v_group -> 'values')
    loop
      if jsonb_typeof(v_option) is distinct from 'object'
        or jsonb_typeof(v_option -> 'id') is distinct from 'string'
        or (v_option ->> 'id') !~* v_uuid_pattern
        or jsonb_typeof(v_option -> 'name') is distinct from 'string'
        or char_length(btrim(v_option ->> 'name')) not between 1 and 50
        or (v_option ->> 'imagePath' is not null and not ((v_option ->> 'imagePath') = any(v_seen_paths)))
      then
        return jsonb_build_object('ok', false, 'code', 'VALIDATION_ERROR', 'message', 'Giá trị thuộc tính hoặc ảnh không hợp lệ.');
      end if;
      v_value_id := (v_option ->> 'id')::uuid;
      if v_value_id = any(v_option_ids) then
        return jsonb_build_object('ok', false, 'code', 'VALIDATION_ERROR', 'message', 'Giá trị thuộc tính bị trùng.');
      end if;
      v_option_ids := array_append(v_option_ids, v_value_id);
    end loop;
  end loop;

  -- Canonicalize fields stored in public product data.
  select coalesce(jsonb_agg(jsonb_build_object(
    'name', btrim(g.data ->> 'name'),
    'values', (
      select jsonb_agg(jsonb_build_object(
        'id', (opt.data ->> 'id')::uuid,
        'name', btrim(opt.data ->> 'name'),
        'imagePath', opt.data ->> 'imagePath'
      ) order by opt.position)
      from jsonb_array_elements(g.data -> 'values') with ordinality as opt(data, position)
    )
  ) order by g.position), '[]'::jsonb) into v_groups
  from jsonb_array_elements(v_groups) with ordinality as g(data, position);

  for v_variant in select value from jsonb_array_elements(v_variants)
  loop
    if jsonb_typeof(v_variant) is distinct from 'object'
      or jsonb_typeof(v_variant -> 'id') is distinct from 'string'
      or (v_variant ->> 'id') !~* v_uuid_pattern
      or jsonb_typeof(v_variant -> 'stock') is distinct from 'number'
      or (v_variant ->> 'stock') !~ '^[0-9]{1,5}$'
      or jsonb_typeof(v_variant -> 'isActive') is distinct from 'boolean'
      or jsonb_typeof(v_variant -> 'valueIds') is distinct from 'array'
      or (v_variant ->> 'imagePath' is not null and not ((v_variant ->> 'imagePath') = any(v_seen_paths)))
    then
      return jsonb_build_object('ok', false, 'code', 'VALIDATION_ERROR', 'message', 'Biến thể hoặc ảnh không hợp lệ.');
    end if;
    if jsonb_array_length(v_variant -> 'valueIds') <> jsonb_array_length(v_groups) then
      return jsonb_build_object('ok', false, 'code', 'VALIDATION_ERROR', 'message', 'Biến thể cần đủ giá trị thuộc tính.');
    end if;

    for v_position in 0..(jsonb_array_length(v_groups) - 1)
    loop
      if not exists (
        select 1 from jsonb_array_elements(v_groups -> v_position -> 'values') as opt(value)
        where (opt.value ->> 'id') = lower(v_variant -> 'valueIds' ->> v_position)
      ) then
        return jsonb_build_object('ok', false, 'code', 'VALIDATION_ERROR', 'message', 'Giá trị của biến thể không thuộc nhóm.');
      end if;
    end loop;
    v_variant_id := (v_variant ->> 'id')::uuid;
    if v_variant_id = any(v_variant_ids) then
      return jsonb_build_object('ok', false, 'code', 'VALIDATION_ERROR', 'message', 'Định danh biến thể bị trùng.');
    end if;
    v_variant_ids := array_append(v_variant_ids, v_variant_id);
    if (v_variant ->> 'isActive')::boolean then
      v_active_stock := v_active_stock + (v_variant ->> 'stock')::integer;
    end if;
  end loop;

  if v_active_stock > 99999 then
    return jsonb_build_object('ok', false, 'code', 'VALIDATION_ERROR', 'message', 'Tổng tồn kho biến thể đang bán vượt 99.999.');
  end if;
  if exists (
    select 1 from jsonb_array_elements(v_variants) as v(data)
    group by lower((v.data -> 'valueIds')::text) having count(*) > 1
  ) then
    return jsonb_build_object('ok', false, 'code', 'VALIDATION_ERROR', 'message', 'Tổ hợp biến thể bị trùng.');
  end if;

  v_product_id := case
    when p_product ? 'id' then (p_product ->> 'id')::uuid
    else gen_random_uuid()
  end;
  v_category_id := (p_product ->> 'categoryId')::uuid;
  v_brand_id := case
    when jsonb_typeof(p_product -> 'brandId') = 'string' then (p_product ->> 'brandId')::uuid
    else null
  end;
  v_name := btrim(p_product ->> 'name');
  v_slug := p_product ->> 'slug';
  v_description := nullif(p_product ->> 'description', '');
  v_price := (p_product ->> 'price')::bigint;
  v_sale_price := case
    when jsonb_typeof(p_product -> 'salePrice') = 'number' then (p_product ->> 'salePrice')::bigint
    else null
  end;
  v_stock := case when v_groups = '[]'::jsonb then (p_product ->> 'stock')::integer else v_active_stock end;

  -- Serialize edits to an existing product and report missing IDs before mutation.
  if p_product ? 'id' then
    select p.* into v_product
    from public.products as p
    where p.id = v_product_id
    for update;
    if not found then
      return jsonb_build_object('ok', false, 'code', 'NOT_FOUND', 'message', 'Không tìm thấy sản phẩm.');
    end if;
    if v_product.option_groups <> '[]'::jsonb and not (p_product ?& array['optionGroups','variants']) then
      return jsonb_build_object('ok', false, 'code', 'VALIDATION_ERROR', 'message', 'Vui lòng tải lại đầy đủ dữ liệu biến thể.');
    end if;
    if v_groups <> '[]'::jsonb and v_product.option_groups = '[]'::jsonb and exists (
      select 1 from public.order_items as oi
      join public.orders as o on o.id = oi.order_id
      where oi.product_id = v_product_id and oi.variant_id is null and o.order_status in ('pending', 'confirmed')
    ) then
      return jsonb_build_object('ok', false, 'code', 'VALIDATION_ERROR', 'message', 'Sản phẩm còn đơn có thể hủy, chưa thể chuyển sang bán theo biến thể.');
    end if;
    if exists (
      select 1 from public.product_variants as pv
      join public.order_items as oi on oi.variant_id = pv.id
      where pv.product_id = v_product_id and not (pv.id = any(v_variant_ids))
    ) then
      return jsonb_build_object('ok', false, 'code', 'VALIDATION_ERROR', 'message', 'Hãy tắt biến thể đã có đơn để giữ lịch sử bán hàng.');
    end if;
    if exists (
      select 1 from jsonb_array_elements(v_variants) as v(data)
      join public.product_variants as pv on pv.id = (v.data ->> 'id')::uuid
      where pv.product_id <> v_product_id
        or not (pv.value_ids @> array(select value::uuid from jsonb_array_elements_text(v.data -> 'valueIds'))
          and pv.value_ids <@ array(select value::uuid from jsonb_array_elements_text(v.data -> 'valueIds')))
    ) then
      return jsonb_build_object('ok', false, 'code', 'VALIDATION_ERROR', 'message', 'Không thể dùng lại định danh cho tổ hợp biến thể khác.');
    end if;
    v_is_update := true;
    v_old_slug := v_product.slug;
    select coalesce(array_agg(pi.storage_path order by pi.sort_order, pi.created_at), array[]::text[])
      into v_existing_paths
    from public.product_images as pi
    where pi.product_id = v_product_id;
  end if;

  -- Preflight referenced rows. KEY SHARE prevents deletion until this transaction ends;
  -- FK checks remain authoritative for concurrent edge cases.
  perform 1 from public.categories as c where c.id = v_category_id for key share;
  if not found then
    return jsonb_build_object('ok', false, 'code', 'CATEGORY_NOT_FOUND', 'message', 'Danh mục không tồn tại.');
  end if;

  if v_brand_id is not null then
    perform 1 from public.brands as b where b.id = v_brand_id for key share;
    if not found then
      return jsonb_build_object('ok', false, 'code', 'BRAND_NOT_FOUND', 'message', 'Thương hiệu không tồn tại.');
    end if;
  end if;

  -- Do not let a path already owned by another product be reassigned.
  if exists (
    select 1
    from public.product_images as pi
    where pi.storage_path = any(v_seen_paths)
      and pi.product_id <> v_product_id
  ) then
    return jsonb_build_object('ok', false, 'code', 'IMAGE_PATH_IN_USE', 'message', 'Ảnh đã được sử dụng cho sản phẩm khác.');
  end if;

  select coalesce(array_agg(path), array[]::text[])
    into v_removed_paths
  from unnest(v_existing_paths) as old_image(path)
  where not (path = any(v_seen_paths));

  -- This exception block is a subtransaction: mapped constraint failures roll back every
  -- product/image write made below before returning a business error.
  begin
    if v_is_update then
      update public.products as p
      set name = v_name,
          slug = v_slug,
          description = v_description,
          category_id = v_category_id,
          brand_id = v_brand_id,
          price = v_price,
          sale_price = v_sale_price,
          stock = v_stock,
          option_groups = v_groups,
          specs = p_product -> 'specs',
          is_featured = (p_product ->> 'isFeatured')::boolean,
          is_active = (p_product ->> 'isActive')::boolean
      where p.id = v_product_id;
    else
      insert into public.products (
        id, name, slug, description, category_id, brand_id, price, sale_price,
        stock, specs, is_featured, is_active, option_groups
      ) values (
        v_product_id, v_name, v_slug, v_description, v_category_id, v_brand_id, v_price,
        v_sale_price, v_stock, p_product -> 'specs',
        (p_product ->> 'isFeatured')::boolean, (p_product ->> 'isActive')::boolean, v_groups
      );
    end if;

    -- Keep rows (and IDs) for retained paths, updating only their metadata.
    update public.product_images as pi
    set alt = image.value ->> 'alt',
        sort_order = (image.value ->> 'sortOrder')::integer
    from jsonb_array_elements(p_product -> 'images') as image(value)
    where pi.product_id = v_product_id
      and pi.storage_path = image.value ->> 'storagePath';

    delete from public.product_images as pi
    where pi.product_id = v_product_id
      and not (pi.storage_path = any(v_seen_paths));

    insert into public.product_images (product_id, storage_path, alt, sort_order)
    select v_product_id,
           image.value ->> 'storagePath',
           image.value ->> 'alt',
           (image.value ->> 'sortOrder')::integer
    from jsonb_array_elements(p_product -> 'images') as image(value)
    where not ((image.value ->> 'storagePath') = any(v_existing_paths));

    delete from public.product_variants as pv
    where pv.product_id = v_product_id and not (pv.id = any(v_variant_ids));

    insert into public.product_variants as pv (id, product_id, value_ids, stock, is_active, image_path)
    select (v.data ->> 'id')::uuid, v_product_id,
           array(select value::uuid from jsonb_array_elements_text(v.data -> 'valueIds')),
           (v.data ->> 'stock')::integer, (v.data ->> 'isActive')::boolean, v.data ->> 'imagePath'
    from jsonb_array_elements(v_variants) as v(data)
    on conflict (id) do update
    set value_ids = excluded.value_ids, stock = excluded.stock, is_active = excluded.is_active, image_path = excluded.image_path
    where pv.product_id = excluded.product_id;
    get diagnostics v_position = row_count;
    if v_position <> jsonb_array_length(v_variants) then
      raise unique_violation using constraint = 'product_variants_pkey';
    end if;

  exception
    when unique_violation then
      get stacked diagnostics v_constraint_name = constraint_name;
      if v_constraint_name = 'products_slug_key' then
        return jsonb_build_object('ok', false, 'code', 'SLUG_TAKEN', 'message', 'Slug đã được sử dụng.');
      elsif v_constraint_name in ('product_variants_pkey', 'product_variants_product_id_value_ids_key') then
        return jsonb_build_object('ok', false, 'code', 'VALIDATION_ERROR', 'message', 'Tổ hợp hoặc định danh biến thể đã được sử dụng.');
      elsif v_constraint_name = 'product_images_storage_path_key' then
        return jsonb_build_object('ok', false, 'code', 'IMAGE_PATH_IN_USE', 'message', 'Ảnh đã được sử dụng cho sản phẩm khác.');
      else
        raise;
      end if;
    when foreign_key_violation then
      get stacked diagnostics v_constraint_name = constraint_name;
      if v_constraint_name = 'products_category_id_fkey' then
        return jsonb_build_object('ok', false, 'code', 'CATEGORY_NOT_FOUND', 'message', 'Danh mục không tồn tại.');
      elsif v_constraint_name = 'products_brand_id_fkey' then
        return jsonb_build_object('ok', false, 'code', 'BRAND_NOT_FOUND', 'message', 'Thương hiệu không tồn tại.');
      else
        raise;
      end if;
  end;

  return jsonb_build_object(
    'ok', true,
    'product_id', v_product_id,
    'slug', v_slug,
    'previous_slug', v_old_slug,
    'removed_storage_paths', to_jsonb(v_removed_paths)
  );
end;
$$;

revoke all on function public.admin_upsert_product(jsonb) from public, anon, authenticated, service_role;
grant execute on function public.admin_upsert_product(jsonb) to authenticated;

create or replace function public.create_order(
  p_items jsonb,
  p_customer_name text,
  p_phone text,
  p_email text default null,
  p_shipping_address text default null,
  p_note text default null,
  p_payment_method text default null,
  p_client_token uuid default null,
  p_voucher_code text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_item jsonb;
  v_product_id uuid;
  v_quantity integer;
  v_variant_id uuid;
  v_variant_ids uuid[] := array[]::uuid[];
  v_option_groups jsonb;
  v_variant_value_ids uuid[];
  v_variant_label text;
  v_ids uuid[] := array[]::uuid[];
  v_quantities integer[] := array[]::integer[];
  v_position integer;
  v_requested integer;
  v_product_name text;
  v_price bigint;
  v_stock integer;
  v_is_active boolean;
  v_subtotal bigint := 0;
  v_shipping_fee bigint := 30000;
  v_free_shipping_threshold bigint := 500000;
  v_setting jsonb;
  v_setting_numeric numeric;
  v_total bigint;
  v_payment_status text;
  v_user_id uuid := auth.uid();
  v_existing public.orders%rowtype;
  v_existing_order_code text;
  v_existing_order_id uuid;
  v_existing_user_id uuid;
  v_order_id uuid;
  v_order_code text;
  v_code_alphabet constant text := '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  v_attempt integer;
  v_constraint_name text;
  v_item_record record;
  v_voucher_code text;
  v_voucher public.vouchers%rowtype;
  v_voucher_id uuid := null;
  v_discount bigint := 0;
begin
  -- Step 1: defense-in-depth validation; no client-supplied prices are accepted.
  if p_items is null or jsonb_typeof(p_items) is distinct from 'array' then
    return jsonb_build_object('ok', false, 'code', 'INVALID_INPUT', 'message', 'Danh sách sản phẩm không hợp lệ.');
  end if;
  if jsonb_array_length(p_items) < 1 or jsonb_array_length(p_items) > 50 then
    return jsonb_build_object('ok', false, 'code', 'INVALID_INPUT', 'message', 'Danh sách sản phẩm không hợp lệ.');
  end if;
  if p_payment_method is null
    or p_payment_method not in ('cod', 'bank_transfer', 'mock_online')
    or p_customer_name is null
    or char_length(btrim(p_customer_name)) not between 2 and 80
    or p_phone is null
    or p_phone !~ '^0[35789][0-9]{8}$'
    or p_shipping_address is null
    or char_length(btrim(p_shipping_address)) not between 5 and 200
    or (p_email is not null and char_length(p_email) > 254)
    or (p_note is not null and char_length(p_note) > 500)
  then
    return jsonb_build_object('ok', false, 'code', 'INVALID_INPUT', 'message', 'Thông tin đặt hàng không hợp lệ.');
  end if;

  for v_item in select value from jsonb_array_elements(p_items) as e(value)
  loop
    if jsonb_typeof(v_item) is distinct from 'object'
      or jsonb_typeof(v_item -> 'product_id') is distinct from 'string'
      or (v_item ->> 'product_id') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      or (v_item ->> 'variant_id' is not null and (
        jsonb_typeof(v_item -> 'variant_id') is distinct from 'string'
        or (v_item ->> 'variant_id') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      ))
      or jsonb_typeof(v_item -> 'quantity') is distinct from 'number'
      or (v_item ->> 'quantity') !~ '^[0-9]+$'
      or char_length(v_item ->> 'quantity') > 2
    then
      return jsonb_build_object('ok', false, 'code', 'INVALID_INPUT', 'message', 'Danh sách sản phẩm không hợp lệ.');
    end if;

    v_product_id := (v_item ->> 'product_id')::uuid;
    v_variant_id := (v_item ->> 'variant_id')::uuid;
    v_quantity := (v_item ->> 'quantity')::integer;
    if v_quantity not between 1 and 99 then
      return jsonb_build_object('ok', false, 'code', 'INVALID_INPUT', 'message', 'Số lượng sản phẩm không hợp lệ.');
    end if;

    select line.position::integer into v_position
    from unnest(v_ids, v_variant_ids) with ordinality as line(product_id, variant_id, position)
    where line.product_id = v_product_id and line.variant_id is not distinct from v_variant_id;
    if v_position is null then
      v_ids := array_append(v_ids, v_product_id);
      v_variant_ids := array_append(v_variant_ids, v_variant_id);
      v_quantities := array_append(v_quantities, v_quantity);
    else
      if v_quantities[v_position] + v_quantity > 99 then
        return jsonb_build_object('ok', false, 'code', 'INVALID_INPUT', 'message', 'Tổng số lượng sản phẩm vượt giới hạn.');
      end if;
      v_quantities[v_position] := v_quantities[v_position] + v_quantity;
    end if;
  end loop;

  -- Serialize retries for the same non-null token before any inventory locks/checks.
  if p_client_token is not null then
    perform pg_catalog.pg_advisory_xact_lock(
      pg_catalog.hashtext('aimbot:create_order'::text),
      pg_catalog.hashtext(p_client_token::text)
    );
  end if;

  -- Step 2: idempotency — runs BEFORE any voucher handling (D-034 §5.8).
  if p_client_token is not null then
    select o.order_code, o.id, o.user_id
      into v_existing_order_code, v_existing_order_id, v_existing_user_id
    from public.orders as o
    where o.client_token = p_client_token;
    if found then
      if v_existing_user_id is not distinct from v_user_id then
        return jsonb_build_object(
          'ok', true,
          'order_code', v_existing_order_code,
          'order_id', v_existing_order_id,
          'idempotent', true
        );
      end if;

      return jsonb_build_object(
        'ok', false,
        'code', 'TOKEN_CONFLICT',
        'message', 'Phiên đặt hàng không hợp lệ, vui lòng tải lại trang và thử lại.'
      );
    end if;
  end if;

  -- Step 3: lock all existing products in deterministic UUID order.
  perform p.id
  from public.products as p
  where p.id = any(v_ids)
  order by p.id
  for update;

  -- Step 4: validate availability and calculate subtotal from authoritative prices.
  for v_item_record in
    select ids.product_id, ids.variant_id, ids.quantity
    from unnest(v_ids, v_variant_ids, v_quantities) as ids(product_id, variant_id, quantity)
    order by ids.product_id, ids.variant_id
  loop
    select p.name, coalesce(p.sale_price, p.price), p.stock, p.is_active, p.option_groups
      into v_product_name, v_price, v_stock, v_is_active, v_option_groups
    from public.products as p
    where p.id = v_item_record.product_id;

    if found and v_is_active and v_item_record.variant_id is not null then
      select pv.stock into v_stock
      from public.product_variants as pv
      where pv.id = v_item_record.variant_id and pv.product_id = v_item_record.product_id and pv.is_active;
      if not found then
        v_is_active := false;
      end if;
    end if;
    if v_is_active is distinct from true
      or ((jsonb_array_length(v_option_groups) > 0) <> (v_item_record.variant_id is not null))
    then
      return jsonb_build_object(
        'ok', false,
        'code', 'PRODUCT_UNAVAILABLE',
        'product_id', v_item_record.product_id,
        'variant_id', v_item_record.variant_id,
        'message', format('Sản phẩm "%s" không còn bán.', coalesce(v_product_name, v_item_record.product_id::text))
      );
    end if;

    v_requested := v_item_record.quantity;
    if v_stock < v_requested then
      return jsonb_build_object(
        'ok', false,
        'code', 'OUT_OF_STOCK',
        'product_id', v_item_record.product_id,
        'variant_id', v_item_record.variant_id,
        'product_name', v_product_name,
        'available', v_stock,
        'requested', v_requested,
        'message', format('Sản phẩm "%s" chỉ còn %s sản phẩm.', v_product_name, v_stock)
      );
    end if;

    v_subtotal := v_subtotal + (v_price * v_requested);
  end loop;

  -- Step 4b: voucher (§5.8 bước 3 — chỉ khi có mã; mọi lỗi return khi chưa ghi gì).
  if p_voucher_code is not null and btrim(p_voucher_code) <> '' then
    v_voucher_code := upper(btrim(p_voucher_code));

    select vo.* into v_voucher
    from public.vouchers as vo
    where vo.code = v_voucher_code
    for update;
    if not found then
      return jsonb_build_object(
        'ok', false,
        'code', 'VOUCHER_NOT_FOUND',
        'message', 'Mã giảm giá không tồn tại.'
      );
    end if;

    if v_voucher.is_active is distinct from true then
      return jsonb_build_object(
        'ok', false,
        'code', 'VOUCHER_INACTIVE',
        'message', 'Mã giảm giá đã bị tắt.'
      );
    end if;

    if (v_voucher.starts_at is not null and v_voucher.starts_at > now())
      or (v_voucher.ends_at is not null and v_voucher.ends_at <= now())
    then
      return jsonb_build_object(
        'ok', false,
        'code', 'VOUCHER_EXPIRED',
        'message', 'Mã giảm giá không trong thời hạn áp dụng.'
      );
    end if;

    if v_subtotal < v_voucher.min_subtotal then
      return jsonb_build_object(
        'ok', false,
        'code', 'VOUCHER_MIN_SUBTOTAL',
        'min_subtotal', v_voucher.min_subtotal,
        'message', 'Đơn hàng chưa đạt giá trị tối thiểu để dùng mã giảm giá.'
      );
    end if;

    if v_voucher.usage_limit is not null and v_voucher.usage_count >= v_voucher.usage_limit then
      return jsonb_build_object(
        'ok', false,
        'code', 'VOUCHER_EXHAUSTED',
        'message', 'Mã giảm giá đã hết lượt sử dụng.'
      );
    end if;

    if v_user_id is not null then
      if exists (
        select 1
        from public.voucher_redemptions as vr
        where vr.voucher_id = v_voucher.id and vr.user_id = v_user_id
      ) then
        return jsonb_build_object(
          'ok', false,
          'code', 'VOUCHER_ALREADY_USED',
          'message', 'Bạn đã sử dụng mã giảm giá này.'
        );
      end if;
    end if;

    v_voucher_id := v_voucher.id;
    v_discount := least(
      floor(v_subtotal * v_voucher.discount_percent / 100)::bigint,
      coalesce(v_voucher.max_discount, v_subtotal),
      v_subtotal
    );

    -- Guard (T-702 Minor 1): discount làm tròn về 0 → mã sạch thay vì CHECK violation.
    if v_discount <= 0 then
      return jsonb_build_object(
        'ok', false,
        'code', 'VOUCHER_MIN_SUBTOTAL',
        'min_subtotal', v_voucher.min_subtotal,
        'message', 'Mã giảm giá không áp dụng được cho đơn hàng này.'
      );
    end if;
  end if;

  -- Step 5: safely read numeric JSON settings; malformed/missing values use defaults.
  begin
    select s.value into v_setting
    from public.site_settings as s
    where s.key = 'shipping_fee';
    if found and jsonb_typeof(v_setting) = 'number' then
      v_setting_numeric := (v_setting #>> '{}')::numeric;
      v_shipping_fee := greatest(0, v_setting_numeric)::bigint;
    end if;
  exception when others then
    v_shipping_fee := 30000;
  end;

  begin
    select s.value into v_setting
    from public.site_settings as s
    where s.key = 'free_shipping_threshold';
    if found and jsonb_typeof(v_setting) = 'number' then
      v_setting_numeric := (v_setting #>> '{}')::numeric;
      v_free_shipping_threshold := greatest(0, v_setting_numeric)::bigint;
    end if;
  exception when others then
    v_free_shipping_threshold := 500000;
  end;

  if v_free_shipping_threshold > 0 and v_subtotal >= v_free_shipping_threshold then
    v_shipping_fee := 0;
  end if;
  v_total := v_subtotal - v_discount + v_shipping_fee;

  -- Step 6: initial payment state is fixed by the payment method.
  v_payment_status := case when p_payment_method = 'mock_online' then 'paid' else 'unpaid' end;

  -- Step 7: insert the order with a generated code, retrying on code collisions.
  for v_attempt in 1..5 loop
    v_order_code := 'AB-' || to_char(now() at time zone 'Asia/Ho_Chi_Minh', 'YYYYMMDD') || '-';
    for v_position in 1..4 loop
      v_order_code := v_order_code || substr(v_code_alphabet, floor(random() * char_length(v_code_alphabet) + 1)::integer, 1);
    end loop;

    begin
      insert into public.orders (
        order_code, client_token, user_id, customer_name, phone, email,
        shipping_address, note, payment_method, payment_status,
        order_status, subtotal, discount_amount, voucher_id, voucher_code,
        voucher_discount_percent, shipping_fee, total
      ) values (
        v_order_code, p_client_token, v_user_id, btrim(p_customer_name), p_phone,
        nullif(btrim(p_email), ''), btrim(p_shipping_address), nullif(btrim(p_note), ''),
        p_payment_method, v_payment_status, 'pending', v_subtotal, v_discount,
        v_voucher_id, case when v_voucher_id is not null then v_voucher_code end,
        case when v_voucher_id is not null then v_voucher.discount_percent end,
        v_shipping_fee, v_total
      ) returning id into v_order_id;
      exit;
    exception when unique_violation then
      get stacked diagnostics v_constraint_name = constraint_name;
      if v_constraint_name = 'orders_client_token_key' and p_client_token is not null then
        select o.* into v_existing
        from public.orders as o
        where o.client_token = p_client_token;
        if found and v_existing.user_id is not distinct from v_user_id then
          return jsonb_build_object(
            'ok', true,
            'order_code', v_existing.order_code,
            'order_id', v_existing.id,
            'idempotent', true
          );
        end if;
        return jsonb_build_object(
          'ok', false,
          'code', 'TOKEN_CONFLICT',
          'message', 'Phiên đặt hàng không hợp lệ, vui lòng tải lại trang và thử lại.'
        );
      elsif v_constraint_name = 'orders_order_code_key' then
        if v_attempt = 5 then
          return jsonb_build_object('ok', false, 'code', 'CODE_GEN_FAILED', 'message', 'Không thể tạo mã đơn hàng, vui lòng thử lại.');
        end if;
      else
        raise;
      end if;
    end;

    exit when v_order_id is not null;
  end loop;

  if v_order_id is null then
    return jsonb_build_object('ok', false, 'code', 'CODE_GEN_FAILED', 'message', 'Không thể tạo mã đơn hàng, vui lòng thử lại.');
  end if;

  -- Step 8: insert immutable item snapshots and decrement stock in product_id order.
  for v_item_record in
    select ids.product_id, ids.variant_id, ids.quantity
    from unnest(v_ids, v_variant_ids, v_quantities) as ids(product_id, variant_id, quantity)
    order by ids.product_id, ids.variant_id
  loop
    select p.name, coalesce(p.sale_price, p.price), p.option_groups
      into v_product_name, v_price, v_option_groups
    from public.products as p
    where p.id = v_item_record.product_id;

    v_variant_label := null;
    if v_item_record.variant_id is not null then
      select pv.value_ids into strict v_variant_value_ids
      from public.product_variants as pv
      where pv.id = v_item_record.variant_id and pv.product_id = v_item_record.product_id;

      select string_agg((g.group_data ->> 'name') || ': ' || (opt.value ->> 'name'), ' · ' order by g.position)
      into v_variant_label
      from jsonb_array_elements(v_option_groups) with ordinality as g(group_data, position)
      cross join lateral jsonb_array_elements(g.group_data -> 'values') as opt(value)
      where (opt.value ->> 'id')::uuid = v_variant_value_ids[g.position::integer];

      update public.product_variants as pv
      set stock = pv.stock - v_item_record.quantity
      where pv.id = v_item_record.variant_id;
    end if;

    insert into public.order_items (
      order_id, product_id, product_name, product_price, quantity, line_total, variant_id, variant_label
    )
    values (
      v_order_id,
      v_item_record.product_id,
      v_product_name,
      v_price,
      v_item_record.quantity,
      v_price * v_item_record.quantity,
      v_item_record.variant_id,
      v_variant_label
    );

    update public.products as p
    set stock = p.stock - v_item_record.quantity
    where p.id = v_item_record.product_id;
  end loop;

  -- Step 9: redemption + usage increment (chỉ khi có voucher, cùng transaction — §5.8 bước 7).
  if v_voucher_id is not null then
    insert into public.voucher_redemptions (voucher_id, order_id, user_id, discount_amount)
    values (v_voucher_id, v_order_id, v_user_id, v_discount);

    update public.vouchers
    set usage_count = usage_count + 1
    where id = v_voucher_id;
  end if;

  -- Step 10: transaction commits with the caller; return the persisted order identity.
  return jsonb_build_object(
    'ok', true,
    'order_code', v_order_code,
    'order_id', v_order_id,
    'discount_amount', v_discount
  );
end;
$$;

revoke all on function public.create_order(jsonb, text, text, text, text, text, text, uuid, text) from public, anon, authenticated, service_role;
grant execute on function public.create_order(jsonb, text, text, text, text, text, text, uuid, text) to anon, authenticated;

create or replace function public.admin_update_order_status(
  p_order_id uuid,
  p_new_status text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_current_status text;
  v_item record;
  v_variant_active boolean;
begin
  if not public.is_admin() then
    return jsonb_build_object('ok', false, 'code', 'FORBIDDEN', 'message', 'Bạn không có quyền thực hiện thao tác này.');
  end if;

  select o.order_status into v_current_status
  from public.orders as o
  where o.id = p_order_id
  for update;
  if not found then
    return jsonb_build_object('ok', false, 'code', 'NOT_FOUND', 'message', 'Không tìm thấy đơn hàng.');
  end if;

  if p_new_status is null
    or p_new_status not in ('pending', 'confirmed', 'shipping', 'delivered', 'cancelled')
  then
    return jsonb_build_object('ok', false, 'code', 'INVALID_STATUS', 'message', 'Trạng thái đơn hàng không hợp lệ.');
  end if;

  if not (
    (v_current_status = 'pending' and p_new_status in ('confirmed', 'cancelled'))
    or (v_current_status = 'confirmed' and p_new_status in ('shipping', 'cancelled'))
    or (v_current_status = 'shipping' and p_new_status = 'delivered')
  ) then
    return jsonb_build_object(
      'ok', false,
      'code', 'INVALID_TRANSITION',
      'current_status', v_current_status,
      'message', 'Không thể chuyển trạng thái đơn hàng.'
    );
  end if;

  if p_new_status = 'cancelled' then
    perform p.id
    from public.products as p
    where p.id in (select oi.product_id from public.order_items as oi where oi.order_id = p_order_id)
    order by p.id
    for update;

    for v_item in
      select oi.product_id, oi.variant_id, sum(oi.quantity)::integer as quantity
      from public.order_items as oi
      where oi.order_id = p_order_id
      group by oi.product_id, oi.variant_id
      order by oi.product_id, oi.variant_id
    loop
      v_variant_active := true;
      if v_item.variant_id is not null then
        update public.product_variants as pv
        set stock = pv.stock + v_item.quantity
        where pv.id = v_item.variant_id and pv.product_id = v_item.product_id
        returning pv.is_active into strict v_variant_active;
      end if;
      if v_variant_active then
        update public.products as p
        set stock = p.stock + v_item.quantity
        where p.id = v_item.product_id;
      end if;
    end loop;
  end if;

  update public.orders as o
  set order_status = p_new_status, updated_at = now()
  where o.id = p_order_id;

  return jsonb_build_object('ok', true, 'order_status', p_new_status);
end;
$$;

commit;
