create table if not exists categorias (
  id bigint primary key generated always as identity,
  nombre text not null,
  slug text unique not null
);

create table if not exists productos (
  id bigint primary key generated always as identity,
  nombre text not null,
  categoria text,
  marca text,
  modelo text,
  precio numeric not null,
  stock integer default 0,
  atributos jsonb default '{}',
  imagen_url text,
  activo boolean default true,
  creado_en timestamp default now()
);

create table if not exists imagenes_productos (
  id bigint primary key generated always as identity,
  producto_id bigint references productos(id) on delete cascade,
  url text not null,
  orden integer default 0
);

create table if not exists pedidos (
  id bigint primary key generated always as identity,
  cliente_nombre text not null,
  cliente_telefono text not null,
  total numeric not null,
  estado text default 'pendiente',
  creado_en timestamp default now()
);

create table if not exists detalle_pedidos (
  id bigint primary key generated always as identity,
  pedido_id bigint references pedidos(id) on delete cascade,
  producto_id bigint references productos(id),
  cantidad integer not null,
  precio_unitario numeric not null
);
