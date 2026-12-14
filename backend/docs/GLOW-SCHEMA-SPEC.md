# Design Spec & Database Schema: `/glow/*` (Today → Money)

Dokumen ini mendefinisikan spesifikasi desain, struktur tabel PostgreSQL (Sequelize), dan kontrak API untuk mengakomodasi seluruh data halaman `/glow/*` pada frontend (`app/components/features/glow/types.ts`).

---

## 1. Template Standar Kolom (Mandatory Base Columns)

Seluruh tabel **wajib** memiliki 5 kolom standar di urutan paling awal sebelum field domain:

| Urutan | Kolom | Tipe PostgreSQL | Constraint | Keterangan |
|---|---|---|---|---|
| 1 | `id` | `VARCHAR(26)` | `PRIMARY KEY` | ULID (di-generate via `ulid`) |
| 2 | `created_on` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Waktu record dibuat |
| 3 | `modified_on` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Waktu record terakhir diubah |
| 4 | `deleted` | `BOOLEAN` | `NOT NULL DEFAULT FALSE` | Soft-delete flag |
| 5 | `checksum` | `VARCHAR(64)` | `NOT NULL` | SHA-256 hex dari canonical JSON field domain (integritas & deteksi perubahan/sync) |

### Aturan Sequelize (`apps/core/database/base-model.ts`)
- Gunakan `timestamps: true` dengan `createdAt: "created_on"`, `updatedAt: "modified_on"`.
- Gunakan `defaultScope: { where: { deleted: false } }` agar query normal otomatis mengabaikan baris terhapus.
- Hook `beforeValidate` / `beforeSave` menghitung ulang `checksum` dari field domain (selain 5 kolom standar).
- Seluruh index query utama menggunakan partial index `WHERE deleted = FALSE`.

---

## 2. Pemetaan Menu `/glow/*` ke Tabel PostgreSQL

### A. Today & Global State (`/glow`)
Menampung `locale`, `isDark`, `waterGoal`, `fitnessGoal`, `selectedDayId`, `waterGlasses`, `mood`, `energy`, `schedule`, `trackers`, `habits`, `reminders`.

#### 1. `glow_preferences`
Menyimpan preferensi global aplikasi (1 baris aktif untuk single-user desktop, atau per `profile_key`).
- `id`, `created_on`, `modified_on`, `deleted`, `checksum`
- `profile_key` `VARCHAR(32) NOT NULL DEFAULT 'default'` *(unique where `deleted = false`)*
- `locale` `VARCHAR(4) NOT NULL DEFAULT 'EN'` *(`'EN' | 'ID'`)*
- `is_dark` `BOOLEAN NOT NULL DEFAULT FALSE`
- `water_goal` `SMALLINT NOT NULL DEFAULT 8`
- `fitness_goal` `SMALLINT NOT NULL DEFAULT 4`
- `selected_day_id` `VARCHAR(8) NOT NULL DEFAULT 'sat'`

#### 2. `glow_daily_logs`
Menyimpan state harian (`waterGlasses`, `mood`, `energy`, `selfCareDayTags[date]`).
- `id`, `created_on`, `modified_on`, `deleted`, `checksum`
- `log_date` `DATE NOT NULL` *(unique where `deleted = false`)*
- `water_glasses` `SMALLINT NOT NULL DEFAULT 0`
- `mood` `VARCHAR(16) NOT NULL DEFAULT 'Okay'` *(`'Heavy' | 'Low' | 'Okay' | 'Good' | 'Bright'`)*
- `energy` `SMALLINT NOT NULL DEFAULT 3`
- `self_care_day_tag` `VARCHAR(64) NULL`

#### 3. `glow_schedules`
Menyimpan `ScheduleItem`.
- `id`, `created_on`, `modified_on`, `deleted`, `checksum`
- `log_date` `DATE NOT NULL`
- `time` `VARCHAR(16) NOT NULL` *(mis. `'08:30'`)*
- `title` `VARCHAR(255) NOT NULL`
- `subtitle` `VARCHAR(255) NULL`
- `done` `BOOLEAN NOT NULL DEFAULT FALSE`
- `sort_order` `INTEGER NOT NULL DEFAULT 0`

#### 4. `glow_trackers`
Menyimpan `TrackerItem`.
- `id`, `created_on`, `modified_on`, `deleted`, `checksum`
- `log_date` `DATE NOT NULL`
- `title` `VARCHAR(255) NOT NULL`
- `subtitle` `VARCHAR(255) NULL`
- `done` `BOOLEAN NOT NULL DEFAULT FALSE`
- `sort_order` `INTEGER NOT NULL DEFAULT 0`

#### 5. `glow_habits`
Menyimpan `HabitItem`.
- `id`, `created_on`, `modified_on`, `deleted`, `checksum`
- `title` `VARCHAR(255) NOT NULL`
- `done` `BOOLEAN NOT NULL DEFAULT FALSE`
- `week_dots` `JSONB NOT NULL DEFAULT '[false,false,false,false,false,false,false]'` *(7-day boolean array)*
- `sort_order` `INTEGER NOT NULL DEFAULT 0`

#### 6. `glow_reminders`
Menyimpan `ReminderItem`.
- `id`, `created_on`, `modified_on`, `deleted`, `checksum`
- `title` `VARCHAR(255) NOT NULL`
- `done` `BOOLEAN NOT NULL DEFAULT FALSE`
- `sort_order` `INTEGER NOT NULL DEFAULT 0`

---

### B. Work (`/glow/work`)
Menampung `workTasks`, `carriedOverTasks`, `next7DaysTasks` (`WorkTaskItem`).

#### 7. `glow_work_tasks`
- `id`, `created_on`, `modified_on`, `deleted`, `checksum`
- `bucket` `VARCHAR(24) NOT NULL DEFAULT 'agenda'` *(`'agenda' | 'carried_over' | 'next_7_days'`)*
- `title` `VARCHAR(255) NOT NULL`
- `subtitle` `VARCHAR(255) NULL`
- `time` `VARCHAR(16) NULL`
- `done` `BOOLEAN NOT NULL DEFAULT FALSE`
- `dot_color` `VARCHAR(16) NOT NULL DEFAULT '#d97736'`
- `priority` `VARCHAR(16) NOT NULL DEFAULT 'none'` *(`'high' | 'medium' | 'low' | 'none'`)*
- `due_date` `DATE NULL`
- `sort_order` `INTEGER NOT NULL DEFAULT 0`

---

### C. Calendar (`/glow/calendar`)
Menampung `calendarEvents` (`CalendarEventItem`).

#### 8. `glow_calendar_events`
- `id`, `created_on`, `modified_on`, `deleted`, `checksum`
- `event_date` `DATE NOT NULL`
- `title` `VARCHAR(255) NOT NULL`
- `color` `VARCHAR(16) NULL`

---

### D. Groceries & Meal Plan (`/glow/groceries`)
Menampung `groceryLists` (`GroceryList`, `GroceryListItem`) dan `mealPlan` (`Record<string, MealDayPlan>`).

#### 9. `glow_grocery_lists`
- `id`, `created_on`, `modified_on`, `deleted`, `checksum`
- `title` `VARCHAR(255) NOT NULL`
- `subtitle` `VARCHAR(255) NULL`
- `sort_order` `INTEGER NOT NULL DEFAULT 0`

#### 10. `glow_grocery_items`
- `id`, `created_on`, `modified_on`, `deleted`, `checksum`
- `list_id` `VARCHAR(26) NOT NULL REFERENCES glow_grocery_lists(id)`
- `name` `VARCHAR(255) NOT NULL`
- `qty` `VARCHAR(64) NULL`
- `done` `BOOLEAN NOT NULL DEFAULT FALSE`
- `sort_order` `INTEGER NOT NULL DEFAULT 0`

#### 11. `glow_meal_plans`
- `id`, `created_on`, `modified_on`, `deleted`, `checksum`
- `plan_date` `DATE NOT NULL` *(unique where `deleted = false`)*
- `first_meal` `TEXT NULL`
- `lunch` `TEXT NULL`
- `dinner` `TEXT NULL`
- `extras` `JSONB NOT NULL DEFAULT '[]'` *(`string[]`)*

---

### E. Self-care (`/glow/self-care`)
Menampung `selfCareRoutines` (`SelfCareRoutine`, `SelfCareStep`). *(Catatan: `selfCareDayTags` sudah diakomodasi oleh `glow_daily_logs.self_care_day_tag`, sedangkan `selfCareItems` ringkasan Today bisa di-compute dari routines).*

#### 12. `glow_self_care_routines`
- `id`, `created_on`, `modified_on`, `deleted`, `checksum`
- `title` `VARCHAR(255) NOT NULL`
- `sort_order` `INTEGER NOT NULL DEFAULT 0`

#### 13. `glow_self_care_steps`
- `id`, `created_on`, `modified_on`, `deleted`, `checksum`
- `routine_id` `VARCHAR(26) NOT NULL REFERENCES glow_self_care_routines(id)`
- `title` `VARCHAR(255) NOT NULL`
- `note` `TEXT NULL`
- `to_buy` `BOOLEAN NOT NULL DEFAULT FALSE`
- `done_on` `JSONB NOT NULL DEFAULT '[]'` *(`string[]` ISO dates `YYYY-MM-DD`)*
- `sort_order` `INTEGER NOT NULL DEFAULT 0`

---

### F. Fitness (`/glow/fitness`)
Menampung `fitnessWorkouts` (`WorkoutEntry`). *(Catatan: `fitnessGoal` di `glow_preferences.fitness_goal`, dan `fitnessItems` ringkasan Today di-compute dari `glow_fitness_workouts`).*

#### 14. `glow_fitness_workouts`
- `id`, `created_on`, `modified_on`, `deleted`, `checksum`
- `workout_date` `DATE NOT NULL`
- `activity` `VARCHAR(255) NOT NULL`
- `time` `VARCHAR(16) NOT NULL`
- `length_min` `INTEGER NOT NULL DEFAULT 30`
- `note` `TEXT NULL`
- `done` `BOOLEAN NOT NULL DEFAULT FALSE`

---

### G. Notebook (`/glow/notebook`)
Menampung `notebookPages` (`NotebookPage`).

#### 15. `glow_notebook_pages`
- `id`, `created_on`, `modified_on`, `deleted`, `checksum`
- `title` `VARCHAR(255) NOT NULL`
- `content` `TEXT NOT NULL DEFAULT ''`
*(Field `updatedAt` di FE dipetakan langsung dari `modified_on`)*

---

### H. Money (`/glow/money`)
Menampung `moneyExpenses` (`MoneyExpense`), `moneyBills` (`MoneyBill`), `moneyIncomes` (`MoneyIncome`).

#### 16. `glow_money_expenses`
- `id`, `created_on`, `modified_on`, `deleted`, `checksum`
- `amount` `NUMERIC(14, 2) NOT NULL`
- `note` `TEXT NULL`
- `expense_date` `DATE NOT NULL`
- `category` `VARCHAR(24) NOT NULL` *(`'groceries' | 'rent' | 'gas' | 'bills' | 'loans' | 'fun' | 'clothes' | 'other'`)*

#### 17. `glow_money_bills`
- `id`, `created_on`, `modified_on`, `deleted`, `checksum`
- `title` `VARCHAR(255) NOT NULL`
- `amount` `NUMERIC(14, 2) NOT NULL`
- `category` `VARCHAR(24) NOT NULL`
- `due_date` `DATE NOT NULL`
- `is_paid` `BOOLEAN NOT NULL DEFAULT FALSE`

#### 18. `glow_money_incomes`
- `id`, `created_on`, `modified_on`, `deleted`, `checksum`
- `source` `VARCHAR(255) NOT NULL`
- `amount` `NUMERIC(14, 2) NOT NULL`
- `income_date` `DATE NOT NULL`

---

## 3. Arsitektur Modul Backend (`backend/apps/modules/`)

Untuk menjaga modularitas dan tidak menumpuk di satu file:
- `apps/core/database/base-model.ts`: helper kolom standar (`id`, `created_on`, `modified_on`, `deleted`, `checksum`) + generator SHA-256 checksum.
- `apps/modules/glow-today/` → `/glow/today` (preferences, daily logs, schedules, trackers, habits, reminders + `GET /glow/bootstrap` untuk initial payload FE).
- `apps/modules/glow-work/` → `/glow/work`
- `apps/modules/glow-calendar/` → `/glow/calendar`
- `apps/modules/glow-groceries/` → `/glow/groceries` & `/glow/meals`
- `apps/modules/glow-self-care/` → `/glow/self-care`
- `apps/modules/glow-fitness/` → `/glow/fitness`
- `apps/modules/glow-notebook/` → `/glow/notebook`
- `apps/modules/glow-money/` → `/glow/money`

### Pola Endpoint Standar per Modul
- `GET /` — list data aktif (`deleted = false`)
- `POST /` — create item (generate ULID + `checksum`)
- `PATCH /:id` — partial update (recompute `checksum` + update `modified_on`)
- `DELETE /:id` — soft delete (`deleted = true`, `modified_on = NOW()`)
