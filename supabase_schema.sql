-- Diari casteller — esquema complet de Supabase.
-- Inclou: login real + colla (profiles), diades públiques (diada),
-- amics (amistats) i diari personal (assistencia, amb visibilitat
-- pública/privada), amb cerca d'usuaris.
--
-- Executa això sencer a: Supabase → SQL Editor → New query → Run.
-- És idempotent: el pots tornar a executar sense que peti ni dupliqui res.
-- Si ja tenies les taules d'una versió anterior, també et serveix aquest
-- fitxer sencer (no cal cap pas extra).

-- ============================================================
-- 1) PROFILES — un perfil per usuari autenticat (nom, cognom, usuari, colles)
-- ============================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nom text not null,
  cognom text,
  usuari text not null,
  colla_membre text, -- llegat, ja no s'usa; veure colles_membre
  colles_membre text[] not null default '{}',
  colles_seguides text[] not null default '{}',
  creat_el timestamptz not null default now()
);

-- Si la taula ja existia d'una versió anterior:
alter table public.profiles add column if not exists cognom text;
alter table public.profiles add column if not exists usuari text;
alter table public.profiles add column if not exists colles_membre text[] not null default '{}';
alter table public.profiles add column if not exists colles_seguides text[] not null default '{}';

-- Noms d'usuari únics (sense distingir majúscules/minúscules): "Pere" i
-- "pere" es consideren el mateix usuari.
drop index if exists profiles_usuari_unic;
create unique index profiles_usuari_unic on public.profiles (lower(usuari));

alter table public.profiles enable row level security;

-- Qualsevol persona identificada pot cercar/veure nom + colla de tothom
-- (necessari per al cercador d'amics). No exposa correu ni cap altra dada:
-- el correu viu a auth.users, no a profiles.
drop policy if exists "perfil_select_propi" on public.profiles;
drop policy if exists "perfil_select_autenticats" on public.profiles;
create policy "perfil_select_autenticats"
  on public.profiles for select
  using (auth.role() = 'authenticated');

drop policy if exists "perfil_insert_propi" on public.profiles;
create policy "perfil_insert_propi"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "perfil_update_propi" on public.profiles;
create policy "perfil_update_propi"
  on public.profiles for update
  using (auth.uid() = id);

-- ============================================================
-- 2) DIADA — taula pública de diades (de moment hi posem les
--    mateixes dades de mentida; el dia que tinguem permís de la
--    CCCC, aquí és on s'escriurà la sincronització real)
-- ============================================================
create table if not exists public.diada (
  id text primary key,
  nom text not null,
  data date not null,
  hora text,
  lloc text,
  poblacio text,
  colles jsonb not null default '[]'::jsonb,
  resultats jsonb not null default '{}'::jsonb,
  creat_per uuid references public.profiles(id) on delete set null,
  origen text not null default 'comunitat' check (origen in ('comunitat', 'cccc', 'premsa')),
  font text
);

-- Si la taula ja existia d'una versió anterior sense aquestes columnes:
alter table public.diada add column if not exists creat_per uuid references public.profiles(id) on delete set null;
alter table public.diada add column if not exists origen text not null default 'comunitat';
alter table public.diada add column if not exists font text;

-- 'premsa' = diada real (data/lloc/colles certs, tret de premsa o fonts
-- cíviques) però encara sense resultats, fins tenir permís de la CCCC.
-- Si la restricció ja existia d'una versió anterior sense aquest valor,
-- s'actualitza perquè no rebutgi els inserts.
alter table public.diada drop constraint if exists diada_origen_check;
alter table public.diada add constraint diada_origen_check check (origen in ('comunitat', 'cccc', 'premsa'));

alter table public.diada enable row level security;

drop policy if exists "diada_select_public" on public.diada;
create policy "diada_select_public"
  on public.diada for select
  using (true);

-- Qualsevol persona identificada pot afegir una diada nova; queda pública
-- per a tothom (és la idea: que els 20 (o 70 colles!) puguin omplir
-- l'agenda mentre no tenim el permís de la CCCC). Només qui l'ha creada la
-- pot editar o esborrar.
drop policy if exists "diada_insert_autenticats" on public.diada;
create policy "diada_insert_autenticats"
  on public.diada for insert
  with check (auth.uid() = creat_per);

drop policy if exists "diada_update_creador" on public.diada;
create policy "diada_update_creador"
  on public.diada for update
  using (auth.uid() = creat_per);

drop policy if exists "diada_delete_creador" on public.diada;
create policy "diada_delete_creador"
  on public.diada for delete
  using (auth.uid() = creat_per);

-- ============================================================
-- 3) AMISTATS — relació d'amistat entre dos usuaris. Es crea ABANS
--    d'ASSISTENCIA perquè una de les seves polítiques de seguretat hi fa
--    referència (cal que la taula ja existeixi).
--    Una sola fila per parella (usuari_a < usuari_b, sempre en aquest
--    ordre), amb `sollicitat_per` indicant qui va enviar la sol·licitud
--    i `estat` si encara està pendent o ja s'ha acceptat.
-- ============================================================
create table if not exists public.amistats (
  usuari_a uuid not null references public.profiles(id) on delete cascade,
  usuari_b uuid not null references public.profiles(id) on delete cascade,
  sollicitat_per uuid not null references public.profiles(id) on delete cascade,
  estat text not null default 'pendent' check (estat in ('pendent', 'acceptada')),
  creat_el timestamptz not null default now(),
  primary key (usuari_a, usuari_b),
  constraint amistats_ordre check (usuari_a < usuari_b)
);

alter table public.amistats enable row level security;

drop policy if exists "amistats_select_propies" on public.amistats;
create policy "amistats_select_propies"
  on public.amistats for select
  using (auth.uid() = usuari_a or auth.uid() = usuari_b);

drop policy if exists "amistats_insert_propia" on public.amistats;
create policy "amistats_insert_propia"
  on public.amistats for insert
  with check (
    sollicitat_per = auth.uid()
    and (auth.uid() = usuari_a or auth.uid() = usuari_b)
  );

-- Qualsevol de les dues parts pot actualitzar la fila (cal per poder
-- acceptar una sol·licitud rebuda). L'app només mostra el botó
-- "Acceptar" a qui NO la va enviar.
drop policy if exists "amistats_update_implicades" on public.amistats;
create policy "amistats_update_implicades"
  on public.amistats for update
  using (auth.uid() = usuari_a or auth.uid() = usuari_b);

drop policy if exists "amistats_delete_implicades" on public.amistats;
create policy "amistats_delete_implicades"
  on public.amistats for delete
  using (auth.uid() = usuari_a or auth.uid() = usuari_b);

-- ============================================================
-- 4) ASSISTENCIA — una fila per usuari + diada (el "diari" de cadascú).
--    La columna `public` decideix si els AMICS accepts la poden veure.
--    Tu sempre veus la teva, sigui pública o no.
-- ============================================================
create table if not exists public.assistencia (
  user_id uuid not null references auth.users(id) on delete cascade,
  diada_id text not null references public.diada(id) on delete cascade,
  rol text not null check (rol in ('pinya', 'veure', 'casa')),
  posicio text, -- llegat, ja no s'usa; veure posicions
  posicions jsonb not null default '[]'::jsonb,
  notes text default '',
  public boolean not null default true,
  foto_url text,
  marcat_el timestamptz not null default now(),
  primary key (user_id, diada_id)
);

-- Si la taula ja existia d'una versió anterior sense aquestes columnes:
alter table public.assistencia add column if not exists public boolean not null default true;
alter table public.assistencia add column if not exists posicio text;
alter table public.assistencia add column if not exists posicions jsonb not null default '[]'::jsonb;
alter table public.assistencia add column if not exists foto_url text;

alter table public.assistencia enable row level security;

drop policy if exists "assist_select_propia" on public.assistencia;
create policy "assist_select_propia"
  on public.assistencia for select
  using (auth.uid() = user_id);

-- Amics accepts: només les files que la persona ha marcat com a públiques.
drop policy if exists "assist_select_amics" on public.assistencia;
create policy "assist_select_amics"
  on public.assistencia for select
  using (
    public = true
    and exists (
      select 1 from public.amistats am
      where am.estat = 'acceptada'
        and (
          (am.usuari_a = auth.uid() and am.usuari_b = assistencia.user_id)
          or (am.usuari_b = auth.uid() and am.usuari_a = assistencia.user_id)
        )
    )
  );

drop policy if exists "assist_insert_propia" on public.assistencia;
create policy "assist_insert_propia"
  on public.assistencia for insert
  with check (auth.uid() = user_id);

drop policy if exists "assist_update_propia" on public.assistencia;
create policy "assist_update_propia"
  on public.assistencia for update
  using (auth.uid() = user_id);

drop policy if exists "assist_delete_propia" on public.assistencia;
create policy "assist_delete_propia"
  on public.assistencia for delete
  using (auth.uid() = user_id);

-- ============================================================
-- Resum de privacitat:
-- - Nom + colla: visibles per qualsevol persona identificada (cal per
--   poder-se cercar i afegir com a amics).
-- - Assistències (pinya/veure/casa): privades per defecte de cara a
--   desconeguts; un amic accepta NOMÉS veu les que tu has marcat com a
--   públiques. Tu sempre veus totes les teves, públiques o no.
-- - Amistats: només les dues persones implicades en veuen l'estat.
-- - Diades: qualsevol persona identificada en pot afegir; un cop creada
--   és pública per a tothom (com l'agenda real de la CCCC). Només qui
--   l'ha creada la pot editar o esborrar.
-- ============================================================

-- ============================================================
-- 5) STORAGE — bucket per a les fotos que la gent penja quan marca
--    assistència. Lectura pública (com una xarxa social normal),
--    escriptura només dins la teva pròpia carpeta (el teu user id).
-- ============================================================
insert into storage.buckets (id, name, public)
values ('fotos-assistencia', 'fotos-assistencia', true)
on conflict (id) do nothing;

drop policy if exists "fotos_select_public" on storage.objects;
create policy "fotos_select_public"
  on storage.objects for select
  using (bucket_id = 'fotos-assistencia');

drop policy if exists "fotos_insert_propia" on storage.objects;
create policy "fotos_insert_propia"
  on storage.objects for insert
  with check (
    bucket_id = 'fotos-assistencia'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "fotos_delete_propia" on storage.objects;
create policy "fotos_delete_propia"
  on storage.objects for delete
  using (
    bucket_id = 'fotos-assistencia'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Les fotos es guarden amb un camí com `<user_id>/<diada_id>.jpg`, per
-- això la política mira que la primera carpeta del camí sigui el teu
-- propi id — així ningú pot pujar ni esborrar fotos a la carpeta d'un
-- altre, encara que el bucket sigui de lectura pública.
