/**
 * RayeeArc Backend API (Bun + Hono + Sequelize PostgreSQL + Zod)
 *
 * Arsitektur Modular Builder (simetris dengan FE `PANDUAN-MODULAR-BUILDER.md`):
 *
 * backend/
 * ├─ app.ts                     # Entry point Hono server
 * └─ apps/
 *    ├─ config/                 # Env & konfigurasi database PostgreSQL
 *    ├─ builder/                # Mesin BE (defineEndpoint, defineModuleRoutes, ok/fail, AppError, ErrorCatch)
 *    │                          # DILARANG mengimpor dari core/, shared/, atau modules/
 *    ├─ core/                   # Infra & primitif (database connection, global middlewares, technical utils)
 *    ├─ shared/                 # Model, middleware, & business utils lintas 2+ modul
 *    ├─ modules/<nama>/         # Modul bisnis (constant.ts, model.ts, service.ts, handler.ts, routes.ts)
 *    │                          # DILARANG cross-import antar modules/<lain>/
 *    └─ router/                 # Registrasi semua modul (MODULES), notFound & onError global
 *
 * Lihat `backend/README.md` untuk panduan lengkap pembuatan modul, middleware, dan util.
 */
import { Hono } from "hono";
import { Router } from "./apps/router";
import { CONFIG } from "./apps/config";

const app = new Hono();
Router(app);

export default {
    port: CONFIG.port,
    fetch: app.fetch,
};
