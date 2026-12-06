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

## Integración continua

GitHub Actions ejecuta `npm ci`, `npm run build` y `npm test` en cada `push` y
`pull_request` dirigido a `main`.
