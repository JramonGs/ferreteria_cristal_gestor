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

## Inicio de sesión

La aplicación requiere una cuenta de Supabase Auth con el proveedor **Email**
habilitado. Configura las variables locales copiando el archivo de ejemplo:

```powershell
Copy-Item .env.example .env.local
```

Completa `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` con los valores de
**Project Settings → API**. No uses una clave `service_role` o secret en el
frontend. Crea usuarios desde **Authentication → Users**; la aplicación permite
iniciar sesión y cerrar sesión, y bloquea el acceso al POS sin una sesión.
`.env.local` está excluido de Git.

## Integración continua

GitHub Actions ejecuta `npm ci`, `npm run build` y `npm test` en cada `push` y
`pull_request` dirigido a `main`.
