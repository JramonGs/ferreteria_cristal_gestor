# Ferretería Cristal — Sistema Administrativo, Inventario y POS

Aplicación web administrativa, de control de inventario y punto de venta para
**Ferretería Cristal S.A. de C.V.**

## Equipo

Los Ágiles — ITSON · Métodos Ágiles de Desarrollo 2026

## Producción

- **URL de Vercel:** https://ferreteriacristalgestor.vercel.app/

## Requisitos

- Node.js 22.12.0 o superior
- npm

## Instalación y desarrollo

```bash
git clone https://github.com/JramonGs/ferreteria_cristal_gestor.git
cd ferreteria_cristal_gestor
npm ci
npm run dev
```

## Build y pruebas

```bash
npm run build
npm test
```

Vitest se ejecuta en modo `run`; los tests no requieren iniciar el servidor de
desarrollo.

## Supabase y persistencia

La aplicación usa **Supabase Auth** para autenticar cajeros y
**Supabase Postgres** como base de datos relacional. Catálogo, existencias,
carritos por usuario, ventas y partidas se guardan en la nube. El checkout
calcula importes, valida permisos y descuenta inventario dentro de una función
transaccional en Postgres; no confía en precios enviados por el navegador.

### Crear y preparar el proyecto

1. Crea un proyecto en [Supabase](https://supabase.com/dashboard). Elige una
   región cercana a los usuarios; la región no se puede cambiar después.
2. En el proyecto abre **SQL Editor**, copia y ejecuta la migración
   [20261208143000_initial_pos_schema.sql](./supabase/migrations/20261208143000_initial_pos_schema.sql).
   Crea el esquema, políticas RLS y funciones transaccionales, además del
   catálogo inicial de ocho productos.

   Como alternativa para despliegues repetibles desde la carpeta del proyecto,
   usa Supabase CLI. `login` solicita el token en la terminal y `link` puede
   pedir la contraseña de base de datos; no los guardes en el repositorio ni los
   compartas en el chat:

   ```powershell
   npx supabase login
   npx supabase link --project-ref TU_PROJECT_REF
   npx supabase db push
   ```

   Obtén el project ref en **Project Settings → General**. Para una primera
   ejecución, confirma que CLI vaya a aplicar solo esta migración inicial al
   proyecto correcto.
3. En **Authentication → Providers**, confirma que Email esté habilitado y
   deshabilita el registro público. Crea el usuario de prueba desde
   **Authentication → Users → Add user**.
4. Copia el UUID de ese usuario y asígnale el rol inicial desde SQL Editor:

   ```sql
   insert into public.profiles (id, role, active)
   values ('UUID_DEL_USUARIO', 'admin', true);
   ```

   Para los demás usuarios, créalos desde el panel y asígnales `cashier` o
   `admin` mediante SQL Editor. La aplicación no expone operaciones para
   modificar roles.
5. En **Project Settings → API**, copia el Project URL y la clave pública
   `anon`/publishable. En la raíz del proyecto:

   ```powershell
   Copy-Item .env.example .env.local
   ```

   Completa `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`. No uses ni copies
   `service_role` o una secret key al frontend. `.env.local` está excluido de
   Git.
6. Inicia `npm run dev` e inicia sesión con la cuenta creada.

### Tablas y seguridad

- `profiles`: identidad, rol y estado activo vinculados a `auth.users`.
- `products`: SKU, precio y existencias.
- `sales` y `sale_items`: tickets inmutables e historial de partidas.
- `cart_items`: carrito persistente aislado por usuario.

La migración habilita **Row Level Security** en todas las tablas. Los usuarios
anónimos no tienen acceso; los cajeros activos pueden leer el catálogo y las
ventas, y solo pueden guardar su propio carrito. No se permite insertar o
modificar ventas directamente desde el cliente. La única operación de cobro es
`checkout_sale`, que comprueba perfil, cantidades, precios actuales y stock,
bloquea los productos afectados, registra venta y partidas, y descuenta
existencias en una sola transacción. Los administradores pueden mantener el
catálogo, pero roles y perfiles se asignan desde el panel/SQL Editor.

Realtime está habilitado para catálogo y ventas. El cliente solo contiene la
URL y la clave pública; el control efectivo de acceso depende de RLS y de las
funciones SQL. Mantén activas las políticas y nunca publiques una clave
`service_role`/secret.

Para Vercel, configura `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` como
variables de entorno del proyecto. Ejecuta primero la migración en el proyecto
Supabase y después despliega el frontend.

## Integración continua

GitHub Actions ejecuta `npm ci`, `npm run build` y `npm test` en cada `push` y
`pull_request` dirigido a `main`.
