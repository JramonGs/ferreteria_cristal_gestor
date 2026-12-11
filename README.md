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

## Supabase

En la versión actual de `main`, Supabase se utiliza únicamente para
autenticación. Los datos del punto de venta todavía no se guardan en una base
de datos centralizada. Configura la conexión local copiando el archivo de
ejemplo:

```powershell
Copy-Item .env.example .env.local
```

Completa `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` con el Project URL y la
clave pública `anon`/publishable de **Project Settings → API**. No incluyas una
clave `service_role` o secret en el frontend. `.env.local` está excluido de Git.

En **Authentication → Providers**, habilita Email. Crea las cuentas del
personal desde **Authentication → Users**. La aplicación no tiene registro
público ni valida perfiles o roles de base de datos; permite acceder a quien
tenga una sesión válida de Supabase Auth.

## Persistencia de datos

El catálogo inicial se carga desde el código de la aplicación. El carrito y el
último ticket se guardan en `localStorage` del navegador. Las ventas y los
cambios de inventario se mantienen en el estado de la sesión; no se sincronizan
con Supabase ni entre distintos navegadores o cajas. Al borrar los datos del
navegador, el carrito y el último ticket guardados se pierden.

Por lo tanto, la configuración de Supabase Auth no equivale a una integración
de base de datos para inventario o ventas. No se debe usar esta versión como
sistema multi-caja con persistencia centralizada.

## Despliegue

Para Vercel, configura `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` en las
variables de entorno del proyecto. Solo utiliza la clave pública `anon`/
publishable en el frontend; nunca publiques una clave `service_role` o secret.

## Integración continua

GitHub Actions ejecuta `npm ci`, `npm run build` y `npm test` en cada `push` y
`pull_request` dirigido a `main`.
