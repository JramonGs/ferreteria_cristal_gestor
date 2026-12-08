create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'cashier' check (role in ('admin', 'cashier')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.products (
  id text primary key,
  sku text not null unique,
  name text not null,
  category text not null,
  brand text not null,
  location text not null,
  stock integer not null check (stock >= 0),
  price numeric(12, 2) not null check (price >= 0),
  updated_at timestamptz not null default now()
);

create table public.sales (
  id uuid primary key default gen_random_uuid(),
  folio text not null unique,
  cashier_id uuid not null references public.profiles (id) on delete restrict,
  cashier_name text not null,
  subtotal numeric(12, 2) not null check (subtotal >= 0),
  iva numeric(12, 2) not null check (iva >= 0),
  total numeric(12, 2) not null check (total > 0),
  payment_method text not null
    check (payment_method in ('Efectivo', 'Tarjeta', 'Transferencia')),
  payment_reference text,
  amount_received numeric(12, 2) not null check (amount_received >= total),
  change_amount numeric(12, 2) not null check (change_amount >= 0),
  created_at timestamptz not null default now(),
  constraint sales_total_matches_amounts check (total = subtotal + iva),
  constraint sales_payment_matches_change check (
    (payment_method = 'Efectivo' and change_amount = amount_received - total)
    or (payment_method <> 'Efectivo' and amount_received = total and change_amount = 0)
  )
);

create table public.sale_items (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null references public.sales (id) on delete restrict,
  product_id text not null references public.products (id) on delete restrict,
  sku text not null,
  product_name text not null,
  product_category text not null,
  brand text not null,
  location text not null,
  quantity integer not null check (quantity > 0),
  unit_price numeric(12, 2) not null check (unit_price >= 0),
  line_total numeric(12, 2) not null check (line_total >= 0),
  constraint sale_items_line_matches check (line_total = unit_price * quantity)
);

create index sales_created_at_idx on public.sales (created_at desc);
create index sale_items_sale_id_idx on public.sale_items (sale_id);

create table public.cart_items (
  user_id uuid not null references auth.users (id) on delete cascade,
  product_id text not null references public.products (id) on delete restrict,
  quantity integer not null check (quantity > 0),
  product_snapshot jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

insert into public.products (
  id, sku, name, category, brand, location, stock, price
) values
  ('prod-001', 'HER-TAL-001', 'Taladro percutor 1/2"', 'Herramientas Eléctricas', 'Truper', 'Pasillo A Estante 03 Nivel 2', 12, 1899),
  ('prod-002', 'HER-MAR-002', 'Martillo uña 16 oz', 'Herramientas Manuales', 'Pretul', 'Pasillo A Estante 01 Nivel 1', 25, 219),
  ('prod-003', 'MAT-CEM-003', 'Cemento gris 50 kg', 'Materiales de Construcción', 'Cruz Azul', 'Patio Zona C Tarima 04', 4, 249),
  ('prod-004', 'PIN-VIN-004', 'Pintura vinílica blanca 19 L', 'Pinturas y Acabados', 'Comex', 'Pasillo C Estante 06 Nivel 1', 7, 1690),
  ('prod-005', 'FIJ-TOR-005', 'Caja de tornillos 1"', 'Fijaciones', 'Fiero', 'Pasillo B Gaveta 12 Nivel 3', 0, 145),
  ('prod-006', 'HER-PIN-006', 'Pinzas de electricista 8"', 'Herramientas Manuales', 'Klein Tools', 'Pasillo A Estante 04 Nivel 2', 9, 385),
  ('prod-007', 'MED-CIN-007', 'Cinta métrica 5 m', 'Medición', 'Stanley', 'Pasillo A Estante 05 Nivel 1', 18, 179),
  ('prod-008', 'HER-LLA-008', 'Llave ajustable 10"', 'Herramientas Manuales', 'Urrea', 'Pasillo A Estante 02 Nivel 2', 3, 429);

create function public.is_active_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.active
      and p.role in ('admin', 'cashier')
  );
$$;

create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.active
      and p.role = 'admin'
  );
$$;

revoke all on function public.is_active_staff() from public, anon;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_active_staff() to authenticated;
grant execute on function public.is_admin() to authenticated;

alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.sales enable row level security;
alter table public.sale_items enable row level security;
alter table public.cart_items enable row level security;

create policy "Staff can read own profile and admins can read profiles"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));

create policy "Active staff can read products"
  on public.products for select to authenticated
  using ((select public.is_active_staff()));

create policy "Admins can insert products"
  on public.products for insert to authenticated
  with check ((select public.is_admin()));

create policy "Admins can update products"
  on public.products for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Admins can delete products"
  on public.products for delete to authenticated
  using ((select public.is_admin()));

create policy "Active staff can read sales"
  on public.sales for select to authenticated
  using ((select public.is_active_staff()));

create policy "Active staff can read sale items"
  on public.sale_items for select to authenticated
  using ((select public.is_active_staff()));

create policy "Users can read their own cart"
  on public.cart_items for select to authenticated
  using (user_id = (select auth.uid()) and (select public.is_active_staff()));

revoke all on table
  public.profiles,
  public.products,
  public.sales,
  public.sale_items,
  public.cart_items
from public, anon, authenticated;

grant select on public.profiles to authenticated;
grant select, insert, update, delete on public.products to authenticated;
grant select on public.sales, public.sale_items, public.cart_items to authenticated;

create function public.save_cart(p_items jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_item jsonb;
  v_product_id text;
  v_quantity integer;
  v_product public.products%rowtype;
  v_seen_ids text[] := array[]::text[];
begin
  if v_user_id is null or not public.is_active_staff() then
    raise exception 'Se requiere una cuenta activa de cajero o administrador'
      using errcode = '42501';
  end if;

  if p_items is null or jsonb_typeof(p_items) is distinct from 'array' then
    raise exception 'El carrito tiene un formato inválido';
  end if;
  if jsonb_array_length(p_items) > 50 then
    raise exception 'El carrito debe contener como máximo 50 productos';
  end if;

  for v_item in select value from jsonb_array_elements(p_items)
  loop
    if jsonb_typeof(v_item) <> 'object'
      or jsonb_typeof(v_item -> 'product_id') <> 'string'
      or jsonb_typeof(v_item -> 'quantity') <> 'number'
      or (v_item ->> 'quantity') !~ '^[1-9][0-9]*$'
    then
      raise exception 'Una partida del carrito tiene un formato inválido';
    end if;

    v_product_id := v_item ->> 'product_id';
    v_quantity := (v_item ->> 'quantity')::integer;
    if v_product_id = any(v_seen_ids) then
      raise exception 'El carrito contiene productos duplicados';
    end if;
    v_seen_ids := array_append(v_seen_ids, v_product_id);

    select * into v_product
    from public.products p
    where p.id = v_product_id;
    if not found or v_quantity > v_product.stock then
      raise exception 'El producto no existe o no tiene existencias suficientes';
    end if;
  end loop;

  delete from public.cart_items where user_id = v_user_id;

  for v_item in select value from jsonb_array_elements(p_items)
  loop
    v_product_id := v_item ->> 'product_id';
    v_quantity := (v_item ->> 'quantity')::integer;
    select * into v_product
    from public.products p
    where p.id = v_product_id;

    insert into public.cart_items (
      user_id, product_id, quantity, product_snapshot, updated_at
    ) values (
      v_user_id,
      v_product.id,
      v_quantity,
      jsonb_build_object(
        'id', v_product.id,
        'sku', v_product.sku,
        'name', v_product.name,
        'category', v_product.category,
        'brand', v_product.brand,
        'location', v_product.location,
        'stock', v_product.stock,
        'price', v_product.price
      ),
      now()
    );
  end loop;
end;
$$;

revoke all on function public.save_cart(jsonb) from public, anon;
grant execute on function public.save_cart(jsonb) to authenticated;

create function public.checkout_sale(
  p_items jsonb,
  p_payment_method text,
  p_amount_received numeric,
  p_payment_reference text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_user_email text;
  v_sale_id uuid := gen_random_uuid();
  v_folio text;
  v_cashier_name text;
  v_payment_reference text;
  v_created_at timestamptz := now();
  v_subtotal numeric(12, 2) := 0;
  v_iva numeric(12, 2);
  v_total numeric(12, 2);
  v_change numeric(12, 2);
  v_item jsonb;
  v_product_id text;
  v_quantity integer;
  v_seen_ids text[] := array[]::text[];
  v_product public.products%rowtype;
begin
  if v_user_id is null or not public.is_active_staff() then
    raise exception 'Se requiere una cuenta activa de cajero o administrador'
      using errcode = '42501';
  end if;

  if p_items is null or jsonb_typeof(p_items) is distinct from 'array' then
    raise exception 'La venta tiene un formato inválido';
  end if;
  if jsonb_array_length(p_items) = 0 or jsonb_array_length(p_items) > 50 then
    raise exception 'La venta debe contener entre 1 y 50 productos';
  end if;

  if p_payment_method is null
    or p_payment_method not in ('Efectivo', 'Tarjeta', 'Transferencia')
  then
    raise exception 'Método de pago inválido';
  end if;
  if p_amount_received is null or p_amount_received < 0 then
    raise exception 'El importe recibido no es válido';
  end if;
  if p_amount_received <> round(p_amount_received, 2) then
    raise exception 'El importe recibido debe expresarse en centavos';
  end if;
  if p_payment_reference is not null and length(p_payment_reference) > 200 then
    raise exception 'La referencia de pago excede 200 caracteres';
  end if;

  select u.email into v_user_email
  from auth.users u
  where u.id = v_user_id;
  v_cashier_name := coalesce(nullif(v_user_email, ''), 'Cajero');
  v_payment_reference := nullif(trim(p_payment_reference), '');

  for v_item in select value from jsonb_array_elements(p_items)
  loop
    if jsonb_typeof(v_item) <> 'object'
      or jsonb_typeof(v_item -> 'product_id') <> 'string'
      or jsonb_typeof(v_item -> 'quantity') <> 'number'
      or (v_item ->> 'quantity') !~ '^[1-9][0-9]*$'
    then
      raise exception 'Una partida de venta tiene un formato inválido';
    end if;

    v_product_id := v_item ->> 'product_id';
    v_quantity := (v_item ->> 'quantity')::integer;
    if v_product_id = any(v_seen_ids) then
      raise exception 'La venta contiene productos duplicados';
    end if;
    v_seen_ids := array_append(v_seen_ids, v_product_id);
  end loop;

  perform p.id
  from public.products p
  where p.id = any(v_seen_ids)
  order by p.id
  for update;

  for v_item in select value from jsonb_array_elements(p_items)
  loop
    v_product_id := v_item ->> 'product_id';
    v_quantity := (v_item ->> 'quantity')::integer;
    select * into v_product
    from public.products p
    where p.id = v_product_id;
    if not found then
      raise exception 'Un producto del carrito ya no existe';
    end if;
    if v_product.stock < v_quantity then
      raise exception 'Existencias insuficientes para el producto %', v_product.name;
    end if;
    v_subtotal := v_subtotal + round(v_product.price * v_quantity, 2);
  end loop;

  v_subtotal := round(v_subtotal, 2);
  v_iva := round(v_subtotal * 0.16, 2);
  v_total := v_subtotal + v_iva;
  if p_payment_method = 'Efectivo' then
    if p_amount_received < v_total then
      raise exception 'El importe recibido no cubre el total';
    end if;
    v_change := p_amount_received - v_total;
  else
    if p_amount_received <> v_total then
      raise exception 'El importe recibido debe coincidir con el total';
    end if;
    v_change := 0;
  end if;

  v_folio := 'FC-' || to_char(v_created_at at time zone 'UTC', 'YYYYMMDD')
    || '-' || upper(substr(replace(v_sale_id::text, '-', ''), 1, 8));

  insert into public.sales (
    id, folio, cashier_id, cashier_name, subtotal, iva, total,
    payment_method, payment_reference, amount_received, change_amount,
    created_at
  ) values (
    v_sale_id,
    v_folio,
    v_user_id,
    v_cashier_name,
    v_subtotal,
    v_iva,
    v_total,
    p_payment_method,
    v_payment_reference,
    p_amount_received,
    v_change,
    v_created_at
  );

  for v_item in select value from jsonb_array_elements(p_items)
  loop
    v_product_id := v_item ->> 'product_id';
    v_quantity := (v_item ->> 'quantity')::integer;
    select * into v_product
    from public.products p
    where p.id = v_product_id;

    update public.products
    set stock = stock - v_quantity, updated_at = now()
    where id = v_product_id;

    insert into public.sale_items (
      sale_id, product_id, sku, product_name, product_category, brand,
      location, quantity, unit_price, line_total
    ) values (
      v_sale_id,
      v_product.id,
      v_product.sku,
      v_product.name,
      v_product.category,
      v_product.brand,
      v_product.location,
      v_quantity,
      v_product.price,
      round(v_product.price * v_quantity, 2)
    );
  end loop;

  delete from public.cart_items where user_id = v_user_id;
  return jsonb_build_object(
    'id', v_sale_id,
    'folio', v_folio,
    'cashier_id', v_user_id,
    'cashier_name', v_cashier_name,
    'subtotal', v_subtotal,
    'iva', v_iva,
    'total', v_total,
    'payment_method', p_payment_method,
    'payment_reference', v_payment_reference,
    'amount_received', p_amount_received,
    'change_amount', v_change,
    'created_at', v_created_at,
    'items', (
      select jsonb_agg(
        jsonb_build_object(
          'product_id', si.product_id,
          'sku', si.sku,
          'product_name', si.product_name,
          'product_category', si.product_category,
          'brand', si.brand,
          'location', si.location,
          'quantity', si.quantity,
          'unit_price', si.unit_price
        )
        order by si.sku
      )
      from public.sale_items si
      where si.sale_id = v_sale_id
    )
  );
end;
$$;

revoke all on function public.checkout_sale(jsonb, text, numeric, text)
  from public, anon;
grant execute on function public.checkout_sale(jsonb, text, numeric, text)
  to authenticated;

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'products'
  ) then
    alter publication supabase_realtime add table public.products;
  end if;
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'sales'
  ) then
    alter publication supabase_realtime add table public.sales;
  end if;
end;
$$;
