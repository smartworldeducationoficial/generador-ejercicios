-- =============================================================
--  Base de datos del Generador de ejercicios
--  Cópialo completo en Supabase > SQL Editor > New query > Run.
--  Se puede ejecutar una sola vez en un proyecto nuevo.
-- =============================================================

-- Perfil de cada usuario (se crea solo al registrarse)
create table public.perfiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  nombre text,
  telefono text,
  plan text,
  pagado_hasta timestamptz,
  descargas_gratis int not null default 0,
  es_admin boolean not null default false,
  creado timestamptz not null default now()
);

-- Registro de pagos que activas desde el panel
create table public.pagos (
  id bigint generated always as identity primary key,
  usuario uuid references public.perfiles(id) on delete set null,
  email text,
  plan text,
  monto numeric(10,2) not null default 0,
  dias int not null,
  fecha timestamptz not null default now()
);

alter table public.perfiles enable row level security;
alter table public.pagos enable row level security;

-- ¿El usuario actual es administradora?
create or replace function public.es_admin() returns boolean
language sql security definer stable set search_path = public as $$
  select coalesce((select es_admin from public.perfiles where id = auth.uid()), false);
$$;

-- Cada usuario ve solo su perfil; la administradora ve todos.
-- Nadie puede modificar su perfil directamente (solo mediante las funciones de abajo).
create policy "ver perfil propio o admin" on public.perfiles
  for select using (id = auth.uid() or public.es_admin());

create policy "solo admin ve pagos" on public.pagos
  for select using (public.es_admin());

-- Crear el perfil automáticamente al registrarse
create or replace function public.nuevo_usuario() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.perfiles (id, email, nombre, telefono)
  values (new.id, new.email, new.raw_user_meta_data->>'nombre', new.raw_user_meta_data->>'telefono');
  return new;
end; $$;

create trigger al_registrar after insert on auth.users
  for each row execute function public.nuevo_usuario();

-- Se llama antes de cada descarga: permite si el plan está activo
-- o si aún quedan descargas gratis (y descuenta una).
create or replace function public.usar_descarga() returns boolean
language plpgsql security definer set search_path = public as $$
declare
  p public.perfiles;
  limite int := 3;  -- descargas gratis; igual que PRUEBAS_GRATIS en config.js
begin
  select * into p from public.perfiles where id = auth.uid() for update;
  if not found then return false; end if;
  if p.pagado_hasta is not null and p.pagado_hasta > now() then return true; end if;
  if p.descargas_gratis < limite then
    update public.perfiles set descargas_gratis = descargas_gratis + 1 where id = p.id;
    return true;
  end if;
  return false;
end; $$;

-- Panel: activar o extender el acceso de un usuario y anotar el pago
create or replace function public.activar_acceso(usuario uuid, dias int, nombre_plan text, monto numeric)
returns timestamptz
language plpgsql security definer set search_path = public as $$
declare nuevo timestamptz; correo text;
begin
  if not public.es_admin() then raise exception 'No autorizado'; end if;
  update public.perfiles
     set pagado_hasta = greatest(coalesce(pagado_hasta, now()), now()) + make_interval(days => dias),
         plan = nombre_plan
   where id = usuario
   returning pagado_hasta, email into nuevo, correo;
  insert into public.pagos (usuario, email, plan, monto, dias) values (usuario, correo, nombre_plan, monto, dias);
  return nuevo;
end; $$;

-- Panel: quitar el acceso (por ejemplo, si un pago no llegó)
create or replace function public.quitar_acceso(usuario uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.es_admin() then raise exception 'No autorizado'; end if;
  update public.perfiles set pagado_hasta = now() where id = usuario;
end; $$;

revoke execute on function public.usar_descarga() from public, anon;
revoke execute on function public.activar_acceso(uuid, int, text, numeric) from public, anon;
revoke execute on function public.quitar_acceso(uuid) from public, anon;
grant execute on function public.usar_descarga() to authenticated;
grant execute on function public.activar_acceso(uuid, int, text, numeric) to authenticated;
grant execute on function public.quitar_acceso(uuid) to authenticated;

-- =============================================================
--  DESPUÉS de crear tu propia cuenta en la app, conviértete en
--  administradora ejecutando esto (cambia el correo por el tuyo):
--
--  update public.perfiles set es_admin = true where email = 'tu-correo@gmail.com';
-- =============================================================
