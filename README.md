# Diari casteller

App web personal per marcar a quines diades has assistit (fent pinya, a veure
o des de casa), com un diari de records. Versió de proves amb dades de
mentida — encara no hi ha permís de la CCCC per usar les seves dades reals.

Tot el que fa servir aquest projecte és gratuït: Vite, React i Supabase
tenen plans gratuïts més que suficients per a un projecte personal, i
GitHub és gratuït per a repositoris. Fins i tot pots provar l'app sense
crear cap compte enlloc (mode de mentida, explicat més avall).

## Provar-ho en local

Necessites [Node.js](https://nodejs.org) instal·lat (versió 18 o superior).

```bash
npm install
npm run dev
```

Obre l'adreça que et mostri la terminal (normalment `http://localhost:5173`).

### Mode de mentida (per defecte)

Si no toques res, l'app funciona amb dades d'exemple (`src/data/mockDiades.js`)
i guarda les teves assistències al navegador (`localStorage`). No cal cap
compte ni cap clau. Perfecte per ensenyar l'app o fer proves internes.

### Connectar Supabase real (necessari per fer-ho amb un grup de gent)

Mentre l'app va sense Supabase configurat, cada persona té el seu propi
"diari" desat només al seu mòbil (`localStorage`), sense compte ni login.
Per poder fer login de debò, dir de quina colla ets, i que cadascú tingui
el seu diari guardat al núvol (no només al mòbil), cal connectar Supabase:

1. Crea un compte i un projecte a [supabase.com](https://supabase.com) (pla gratuït).
2. Al projecte de Supabase, vés a **SQL Editor → New query**, enganxa-hi el
   contingut de `supabase_schema.sql` (d'aquest mateix repositori) i fes "Run".
   Crea les taules `profiles`, `diada` i `assistencia`, amb les seves
   regles de seguretat (cada persona només veu i edita el seu propi diari).
3. (Opcional però recomanat) Executa també `supabase_seed_diades.sql` per
   carregar les 34 diades de mentida actuals a la taula `diada`, així totes
   les persones que provin l'app veuen exactament la mateixa agenda.
4. Molt important per a una prova amb diverses persones: vés a
   **Authentication → Providers → Email** i **desactiva "Confirm email"**.
   Per defecte Supabase envia un correu de confirmació en registrar-se, i el
   pla gratuït té un límit molt baix de correus per hora — amb 20 persones
   registrant-se de cop, la majoria no rebrien el correu a temps. Desactivant
   la confirmació, el compte queda actiu a l'instant en registrar-se.
5. Copia `.env.example` com `.env` i omple `VITE_SUPABASE_URL` i
   `VITE_SUPABASE_ANON_KEY` (a Project Settings → API del teu projecte).
6. Si ho despleguis a Netlify/Vercel, afegeix aquestes mateixes dues
   variables d'entorn a la configuració del projecte allà (no només al
   `.env` local, que mai es puja al repositori).
7. Reinicia `npm run dev` (o torna a desplegar). L'app detecta automàticament
   que hi ha claus i deixa de fer servir el mode de mentida: apareix login
   real, selecció de colla, i cada assistència es desa a Supabase per usuari.

## Pujar-ho a GitHub

```bash
git init
git add .
git commit -m "Primera versió del diari casteller"
```

Després, a github.com: botó "New repository" (gratuït, pot ser privat),
sense afegir cap fitxer inicial. Un cop creat, et donarà unes ordres com
aquestes (substitueix per la URL del teu repositori):

```bash
git remote add origin https://github.com/el-teu-usuari/diari-casteller.git
git branch -M main
git push -u origin main
```

Si vols, `.env` ja està exclòs del repositori (mira `.gitignore`), així que
les teves claus de Supabase no es pujaran mai per error.

## Estructura del projecte

```
src/
  components/   Peces reutilitzables (targeta de diada, full de marcar rol...)
  pages/        Les 5 pantalles: Home, Agenda, DiadaDetail, Login, Profile
  data/         Dades de mentida (diades) i llista de colles per al selector
  context/      AuthContext: sessió i perfil disponibles a tota l'app
  lib/          Client de Supabase, autenticació, perfil, magatzem
                d'assistències i capa d'accés a diades
  index.css     Tots els estils, amb els tokens de disseny (colors, tipografia)
supabase_schema.sql       Taules + seguretat (executar un cop, al SQL Editor)
supabase_seed_diades.sql  Carrega les diades de mentida a la taula `diada`
```

La capa `src/lib/diades.js` és l'únic punt on es consulten les diades. Quan
tinguem permís de la CCCC i connectem Supabase de debò, només cal omplir-hi
la consulta real — la resta de l'app no s'ha de tocar.

`src/lib/auth.js` i `src/lib/profile.js` gestionen sessió i perfil (nom +
colla); `src/lib/store.js` gestiona les assistències, una fila per usuari i
diada a la taula `assistencia`. Tots tres tenen un mode de mentida (sense
Supabase configurat) que ho guarda tot a `localStorage`, igual que abans.

## Pendent

- [ ] Resposta de la CCCC sobre l'ús de les seves dades (correu enviat).
- [ ] Job de sincronització real de l'agenda cap a Supabase.
- [ ] Desplegament gratuït (Vercel o Netlify, totes dues amb pla gratuït de sobres per a això).
