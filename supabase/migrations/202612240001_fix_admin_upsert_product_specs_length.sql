-- T-503 / D-029 fix: Postgres has no jsonb_object_length(jsonb); count spec keys explicitly.
-- Recreates admin_upsert_product unchanged except the specs key-count check.
-- Do not edit already-applied migrations.

begin;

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
      'salePrice', 'stock', 'specs', 'isFeatured', 'isActive', 'images'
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
  v_stock := (p_product ->> 'stock')::integer;

  -- Serialize edits to an existing product and report missing IDs before mutation.
  if p_product ? 'id' then
    select p.* into v_product
    from public.products as p
    where p.id = v_product_id
    for update;
    if not found then
      return jsonb_build_object('ok', false, 'code', 'NOT_FOUND', 'message', 'Không tìm thấy sản phẩm.');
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
          specs = p_product -> 'specs',
          is_featured = (p_product ->> 'isFeatured')::boolean,
          is_active = (p_product ->> 'isActive')::boolean
      where p.id = v_product_id;
    else
      insert into public.products (
        id, name, slug, description, category_id, brand_id, price, sale_price,
        stock, specs, is_featured, is_active
      ) values (
        v_product_id, v_name, v_slug, v_description, v_category_id, v_brand_id, v_price,
        v_sale_price, v_stock, p_product -> 'specs',
        (p_product ->> 'isFeatured')::boolean, (p_product ->> 'isActive')::boolean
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

  exception
    when unique_violation then
      get stacked diagnostics v_constraint_name = constraint_name;
      if v_constraint_name = 'products_slug_key' then
        return jsonb_build_object('ok', false, 'code', 'SLUG_TAKEN', 'message', 'Slug đã được sử dụng.');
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

commit;
