# RayeeArc Backend API

Backend service untuk **RayeeArc** menggunakan **Bun + Hono + PostgreSQL (`sequelize` + `pg`) + Zod**, dirancang dengan pola **Modular Builder** yang simetris dengan frontend (`../PANDUAN-MODULAR-BUILDER.md`).

Tujuannya agar developer maupun AI Agent langsung memahami peta project dan fokus menulis logika bisnis di `handler.ts` / `service.ts` tanpa boilerplate berulang (`try/catch`, validasi manual, pembungkus response).

---

## 1. Struktur Folder

```text
backend/
├─ app.ts                         # Entry point server Hono (port & fetch)
├─ package.json
├─ .env.example                   # Template environment & PostgreSQL config
└─ apps/
   ├─ config/
   │  ├─ index.ts                 # CONFIG (port, env, version)
   │  └─ databases.ts             # Konfigurasi koneksi PostgreSQL
   ├─ builder/                    # Mesin BE (ditulis sekali)
   │  ├─ index.ts                 # Barrel export builder
   │  ├─ endpoint.ts              # defineEndpoint() -> auto try/catch, Zod, RBAC, response
   │  ├─ router.ts                # defineModuleRoutes() -> registrasi route per modul
   │  ├─ response.ts              # ok(), paginated(), fail(), ErrorCatch()
   │  ├─ errors.ts                # AppError, BadRequestError, UnauthorizedError, ForbiddenError, NotFoundError, ConflictError
   │  ├─ query.ts                 # parsePagination()
   │  ├─ http-status.ts           # Enum HttpStatusCode
   │  └─ types.ts                 # Core types (ApiResponse, EndpointContext, PaginationQuery)
   ├─ core/                       # Infra & primitif lintas seluruh aplikasi
   │  ├─ index.ts
   │  ├─ database/connection.ts   # SequelizeConnection.main (PostgreSQL)
   │  ├─ middlewares/index.ts     # coreMiddlewares() (logger, cors, dll)
   │  └─ utils/                   # (opsional) pure technical utils (jwt, hash, slugify, dll)
   ├─ shared/                     # Business service/model/middleware/util lintas 2+ modul
   │  └─ index.ts
   ├─ modules/                    # Modul bisnis terisolasi
   │  └─ system/                  # Contoh modul template (/, /health)
   │     ├─ constant.ts           # Path, enum, pesan error, Zod schema
   │     ├─ service.ts            # Query & business logic
   │     ├─ handler.ts            # Endpoint memakai defineEndpoint()
   │     └─ routes.ts             # Peta endpoint modul
   └─ router/
      └─ index.ts                 # Registrasi semua modul (MODULES), notFound & onError global
```

### Aturan Batas Layer
- **`config/`**: hanya membaca `Bun.env`.
- **`builder/`**: mesin murni. **Dilarang** mengimpor dari `core/`, `shared/`, atau `modules/`.
- **`core/`**: boleh mengimpor dari `config/` dan `builder/`.
- **`shared/`**: boleh mengimpor dari `builder/` dan `core/`.
- **`modules/<nama>/`**: boleh mengimpor dari `builder/`, `core/`, `shared/`, dan folder internalnya sendiri. **Dilarang** cross-import ke `modules/<lain>/`.

---

## 2. Panduan Cepat: Membuat Modul Baru

Misal ingin membuat modul `order` di `apps/modules/order/`:

1. **`constant.ts`** — path, pesan, dan schema `Zod`:
   ```ts
   import { z } from "zod";

   export const CreateOrderSchema = z.object({
     name: z.string().min(1),
     qty: z.number().int().positive(),
   });
   ```

2. **`service.ts`** — query Sequelize & logika bisnis (lempar `NotFoundError`, `BadRequestError`, dll bila perlu):
   ```ts
   import { NotFoundError } from "../../builder";

   export const OrderService = {
     list: async () => [],
     create: async (data: { name: string; qty: number }) => data,
     findOrFail: async (id: string) => {
       throw new NotFoundError(`Order ${id} not found`);
     },
   };
   ```

3. **`handler.ts`** — gunakan `defineEndpoint()` tanpa perlu `try/catch` atau bungkus response manual:
   ```ts
   import { defineEndpoint, HttpStatusCode } from "../../builder";
   import { CreateOrderSchema } from "./constant";
   import { OrderService } from "./service";

   export const listOrders = defineEndpoint({
     run: () => OrderService.list(),
   });

   export const createOrder = defineEndpoint({
     body: CreateOrderSchema,
     status: HttpStatusCode.CREATED,
     run: ({ body }) => OrderService.create(body),
   });
   ```

4. **`routes.ts`** — peta endpoint modul:
   ```ts
   import { defineModuleRoutes } from "../../builder";
   import { createOrder, listOrders } from "./handler";

   export const orderRoutes = defineModuleRoutes("/orders", (r) => {
     r.get("/", listOrders);
     r.post("/", createOrder);
   });
   ```

5. **Daftarkan di `apps/router/index.ts`**:
   Tambahkan `orderRoutes` ke array `MODULES`.

---

## 3. Peletakan Middleware & Util

| Kebutuhan | Lokasi |
|---|---|
| Global / Infra Middleware (`cors`, `logger`, `requestId`) | `apps/core/middlewares/` |
| Auth / Guard Middleware lintas modul (`requireAuth`) | `apps/core/middlewares/` atau `apps/shared/middlewares/`, pasang lewat `defineModuleRoutes(prefix, fn, [requireAuth])` |
| Middleware khusus 1 modul | `apps/modules/<nama>/middleware.ts` |
| Pure technical util (`jwt`, `hash`, `date`, `slugify`) | `apps/core/utils/` |
| Shared business util (dipakai 2+ modul) | `apps/shared/utils/` |
| Util khusus 1 modul | `apps/modules/<nama>/util.ts` |

---

## 4. Menjalankan Service

```bash
# Salin env & isi kredensial PostgreSQL lokal
cp .env.example .env

# Install dependencies
bun install

# Development (hot reload)
bun run dev

# Production / standalone
bun run start

# Typecheck
bunx tsc --noEmit
```

Saat menjalankan desktop app lewat `../scripts/launch-desktop.sh`, backend ini otomatis dinyalakan bersamaan dengan frontend dan otomatis dimatikan saat window aplikasi ditutup.
