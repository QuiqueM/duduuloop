# Gastos bendita gula

App móvil (PWA) para llevar el control de gastos de la tienda: fecha, categoría,
nota y monto, con filtros por día, semana, mes y año.

Vite + Vue 3 + TypeScript + Tailwind 4 + Supabase.
El diseño original vive en `design/` (artboards del canvas de Claude Design).

## Poner a andar

1. **Crear el proyecto en Supabase** (supabase.com, plan gratis).
2. **SQL Editor → Run** con el contenido de `supabase/schema.sql`.
3. **Authentication → Users → Add user**: tu correo y contraseña.
   Si el proyecto pide confirmar el correo, marca "Auto Confirm User".
4. **Project Settings → API**: copia `Project URL` y la llave `anon public`.
5. En la raíz del proyecto:

   ```bash
   cp .env.example .env.local   # y pega ahí los dos valores
   npm install
   npm run dev
   ```

La llave `service_role` **nunca** va en `.env.local` ni en el front.
La `anon` sí se publica: es segura mientras RLS esté activo, que es lo que hace
`schema.sql`.

## Comandos

| | |
|---|---|
| `npm run dev` | servidor de desarrollo |
| `npm run typecheck` | tipos (`vue-tsc`) |
| `npm run build` | build de producción a `dist/` |
| `npm run preview` | sirve `dist/` para probar la PWA |

## Desplegar en Cloudflare (gratis)

El proyecto está desplegado como **Worker de assets estáticos** (no como Pages
clásico), conectado al repo de GitHub: cada push a `main` republica solo.

1. Sube el repo a GitHub.
2. Cloudflare → Workers & Pages → Create → conecta el repo.
3. Build command `npm run build`, output directory `dist`.
4. **Settings → Build → Variables and secrets** (no las del Worker):
   `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` y `NODE_VERSION=22`.

Dos cosas que hacen perder una tarde si no se saben:

- **Las variables van en las de _build_, no en las del Worker.** Las del Worker
  son de tiempo de ejecución, para código de servidor; esta app es estática y
  nunca las ve. Vite incrusta los valores al compilar, así que si faltan, el
  build pasa sin error y la app publicada arranca muda: la pantalla de acceso
  avisa que faltan credenciales. Cambiar las variables tampoco rehace el bundle
  ya publicado — hay que lanzar un despliegue nuevo (`git commit --allow-empty`
  o *Retry deployment*).
- **El fallback de SPA vive en `wrangler.jsonc`**
  (`assets.not_found_handling: "single-page-application"`), nunca en un archivo
  `public/_redirects`. El runtime de assets normaliza las rutas quitando
  `.html` y `/index`, así que una regla `/* /index.html 200` se detecta como
  bucle infinito y tumba el deploy.

El `name` de `wrangler.jsonc` (`duduuloop`) debe coincidir con el Worker que ya
existe; si no, el despliegue crea uno nuevo.

## Cómo está armado

- `src/lib/periods.ts` — rangos y etiquetas de día/semana/mes/año. Las semanas
  van de domingo a sábado; navegar por mes o año normaliza el día a 1.
- `src/lib/money.ts` — todo en centavos; `formatMoney` y `toCents`.
- `src/lib/categories.ts` — las cinco categorías y sus iconos SVG. Para
  cambiarlas, edita este archivo **y** el `check` de `supabase/schema.sql`.
- `src/composables/useExpenses.ts` — trae todas las filas de una vez, las guarda
  en `localStorage` y filtra en memoria. Por eso la app abre sin internet.
- `src/views/InicioView.vue` — total, filtro de periodo y el interruptor entre
  la lista y las gráficas.
