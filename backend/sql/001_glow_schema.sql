-- RayeeArc /glow/* PostgreSQL Schema (Today -> Money)
-- Standard columns on every table: id, created_on, modified_on, deleted, checksum

BEGIN;

-- 1. glow_preferences
CREATE TABLE IF NOT EXISTS glow_preferences (
    id              VARCHAR(26) PRIMARY KEY,
    created_on      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    modified_on     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted         BOOLEAN NOT NULL DEFAULT FALSE,
    checksum        VARCHAR(64) NOT NULL,
    profile_key     VARCHAR(32) NOT NULL DEFAULT 'default',
    locale          VARCHAR(4) NOT NULL DEFAULT 'EN',
    is_dark         BOOLEAN NOT NULL DEFAULT FALSE,
    water_goal      SMALLINT NOT NULL DEFAULT 8,
    fitness_goal    SMALLINT NOT NULL DEFAULT 4,
    selected_day_id VARCHAR(8) NOT NULL DEFAULT 'sat'
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_glow_preferences_profile_key
    ON glow_preferences (profile_key) WHERE deleted = FALSE;

-- 2. glow_daily_logs
CREATE TABLE IF NOT EXISTS glow_daily_logs (
    id                VARCHAR(26) PRIMARY KEY,
    created_on        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    modified_on       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted           BOOLEAN NOT NULL DEFAULT FALSE,
    checksum          VARCHAR(64) NOT NULL,
    log_date          DATE NOT NULL,
    water_glasses     SMALLINT NOT NULL DEFAULT 0,
    mood              VARCHAR(16) NOT NULL DEFAULT 'Okay',
    energy            SMALLINT NOT NULL DEFAULT 3,
    self_care_day_tag VARCHAR(64) NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_glow_daily_logs_date
    ON glow_daily_logs (log_date) WHERE deleted = FALSE;

-- 3. glow_schedules
CREATE TABLE IF NOT EXISTS glow_schedules (
    id          VARCHAR(26) PRIMARY KEY,
    created_on  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    modified_on TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted     BOOLEAN NOT NULL DEFAULT FALSE,
    checksum    VARCHAR(64) NOT NULL,
    log_date    DATE NOT NULL,
    time        VARCHAR(16) NOT NULL,
    title       VARCHAR(255) NOT NULL,
    subtitle    VARCHAR(255) NULL,
    done        BOOLEAN NOT NULL DEFAULT FALSE,
    sort_order  INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_glow_schedules_date
    ON glow_schedules (log_date, sort_order) WHERE deleted = FALSE;

-- 4. glow_trackers
CREATE TABLE IF NOT EXISTS glow_trackers (
    id          VARCHAR(26) PRIMARY KEY,
    created_on  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    modified_on TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted     BOOLEAN NOT NULL DEFAULT FALSE,
    checksum    VARCHAR(64) NOT NULL,
    log_date    DATE NOT NULL,
    title       VARCHAR(255) NOT NULL,
    subtitle    VARCHAR(255) NULL,
    done        BOOLEAN NOT NULL DEFAULT FALSE,
    sort_order  INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_glow_trackers_date
    ON glow_trackers (log_date, sort_order) WHERE deleted = FALSE;

-- 5. glow_habits
CREATE TABLE IF NOT EXISTS glow_habits (
    id          VARCHAR(26) PRIMARY KEY,
    created_on  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    modified_on TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted     BOOLEAN NOT NULL DEFAULT FALSE,
    checksum    VARCHAR(64) NOT NULL,
    title       VARCHAR(255) NOT NULL,
    done        BOOLEAN NOT NULL DEFAULT FALSE,
    week_dots   JSONB NOT NULL DEFAULT '[false,false,false,false,false,false,false]'::jsonb,
    sort_order  INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_glow_habits_sort
    ON glow_habits (sort_order) WHERE deleted = FALSE;

-- 6. glow_reminders
CREATE TABLE IF NOT EXISTS glow_reminders (
    id          VARCHAR(26) PRIMARY KEY,
    created_on  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    modified_on TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted     BOOLEAN NOT NULL DEFAULT FALSE,
    checksum    VARCHAR(64) NOT NULL,
    title       VARCHAR(255) NOT NULL,
    done        BOOLEAN NOT NULL DEFAULT FALSE,
    sort_order  INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_glow_reminders_sort
    ON glow_reminders (sort_order) WHERE deleted = FALSE;

-- 7. glow_work_tasks
CREATE TABLE IF NOT EXISTS glow_work_tasks (
    id          VARCHAR(26) PRIMARY KEY,
    created_on  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    modified_on TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted     BOOLEAN NOT NULL DEFAULT FALSE,
    checksum    VARCHAR(64) NOT NULL,
    bucket      VARCHAR(24) NOT NULL DEFAULT 'agenda',
    title       VARCHAR(255) NOT NULL,
    subtitle    VARCHAR(255) NULL,
    time        VARCHAR(16) NULL,
    done        BOOLEAN NOT NULL DEFAULT FALSE,
    dot_color   VARCHAR(16) NOT NULL DEFAULT '#d97736',
    priority    VARCHAR(16) NOT NULL DEFAULT 'none',
    due_date    DATE NULL,
    sort_order  INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_glow_work_tasks_bucket
    ON glow_work_tasks (bucket, sort_order) WHERE deleted = FALSE;

-- 8. glow_calendar_events
CREATE TABLE IF NOT EXISTS glow_calendar_events (
    id          VARCHAR(26) PRIMARY KEY,
    created_on  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    modified_on TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted     BOOLEAN NOT NULL DEFAULT FALSE,
    checksum    VARCHAR(64) NOT NULL,
    event_date  DATE NOT NULL,
    title       VARCHAR(255) NOT NULL,
    color       VARCHAR(16) NULL
);
CREATE INDEX IF NOT EXISTS idx_glow_calendar_events_date
    ON glow_calendar_events (event_date) WHERE deleted = FALSE;

-- 9. glow_grocery_lists
CREATE TABLE IF NOT EXISTS glow_grocery_lists (
    id          VARCHAR(26) PRIMARY KEY,
    created_on  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    modified_on TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted     BOOLEAN NOT NULL DEFAULT FALSE,
    checksum    VARCHAR(64) NOT NULL,
    title       VARCHAR(255) NOT NULL,
    subtitle    VARCHAR(255) NULL,
    sort_order  INTEGER NOT NULL DEFAULT 0
);

-- 10. glow_grocery_items
CREATE TABLE IF NOT EXISTS glow_grocery_items (
    id          VARCHAR(26) PRIMARY KEY,
    created_on  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    modified_on TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted     BOOLEAN NOT NULL DEFAULT FALSE,
    checksum    VARCHAR(64) NOT NULL,
    list_id     VARCHAR(26) NOT NULL REFERENCES glow_grocery_lists(id),
    name        VARCHAR(255) NOT NULL,
    qty         VARCHAR(64) NULL,
    done        BOOLEAN NOT NULL DEFAULT FALSE,
    sort_order  INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_glow_grocery_items_list
    ON glow_grocery_items (list_id, sort_order) WHERE deleted = FALSE;

-- 11. glow_meal_plans
CREATE TABLE IF NOT EXISTS glow_meal_plans (
    id          VARCHAR(26) PRIMARY KEY,
    created_on  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    modified_on TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted     BOOLEAN NOT NULL DEFAULT FALSE,
    checksum    VARCHAR(64) NOT NULL,
    plan_date   DATE NOT NULL,
    first_meal  TEXT NULL,
    lunch       TEXT NULL,
    dinner      TEXT NULL,
    extras      JSONB NOT NULL DEFAULT '[]'::jsonb
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_glow_meal_plans_date
    ON glow_meal_plans (plan_date) WHERE deleted = FALSE;

-- 12. glow_self_care_routines
CREATE TABLE IF NOT EXISTS glow_self_care_routines (
    id          VARCHAR(26) PRIMARY KEY,
    created_on  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    modified_on TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted     BOOLEAN NOT NULL DEFAULT FALSE,
    checksum    VARCHAR(64) NOT NULL,
    title       VARCHAR(255) NOT NULL,
    sort_order  INTEGER NOT NULL DEFAULT 0
);

-- 13. glow_self_care_steps
CREATE TABLE IF NOT EXISTS glow_self_care_steps (
    id          VARCHAR(26) PRIMARY KEY,
    created_on  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    modified_on TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted     BOOLEAN NOT NULL DEFAULT FALSE,
    checksum    VARCHAR(64) NOT NULL,
    routine_id  VARCHAR(26) NOT NULL REFERENCES glow_self_care_routines(id),
    title       VARCHAR(255) NOT NULL,
    note        TEXT NULL,
    to_buy      BOOLEAN NOT NULL DEFAULT FALSE,
    done_on     JSONB NOT NULL DEFAULT '[]'::jsonb,
    sort_order  INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_glow_self_care_steps_routine
    ON glow_self_care_steps (routine_id, sort_order) WHERE deleted = FALSE;

-- 14. glow_fitness_workouts
CREATE TABLE IF NOT EXISTS glow_fitness_workouts (
    id           VARCHAR(26) PRIMARY KEY,
    created_on   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    modified_on  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted      BOOLEAN NOT NULL DEFAULT FALSE,
    checksum     VARCHAR(64) NOT NULL,
    workout_date DATE NOT NULL,
    activity     VARCHAR(255) NOT NULL,
    time         VARCHAR(16) NOT NULL,
    length_min   INTEGER NOT NULL DEFAULT 30,
    note         TEXT NULL,
    done         BOOLEAN NOT NULL DEFAULT FALSE
);
CREATE INDEX IF NOT EXISTS idx_glow_fitness_workouts_date
    ON glow_fitness_workouts (workout_date) WHERE deleted = FALSE;

-- 15. glow_notebook_pages
CREATE TABLE IF NOT EXISTS glow_notebook_pages (
    id          VARCHAR(26) PRIMARY KEY,
    created_on  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    modified_on TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted     BOOLEAN NOT NULL DEFAULT FALSE,
    checksum    VARCHAR(64) NOT NULL,
    category    VARCHAR(64) NOT NULL DEFAULT 'General',
    title       VARCHAR(255) NOT NULL,
    content     TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS idx_glow_notebook_pages_category
    ON glow_notebook_pages (category, modified_on DESC) WHERE deleted = FALSE;

-- 16. glow_money_expenses
CREATE TABLE IF NOT EXISTS glow_money_expenses (
    id           VARCHAR(26) PRIMARY KEY,
    created_on   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    modified_on  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted      BOOLEAN NOT NULL DEFAULT FALSE,
    checksum     VARCHAR(64) NOT NULL,
    amount       NUMERIC(14, 2) NOT NULL,
    note         TEXT NULL,
    expense_date DATE NOT NULL,
    category     VARCHAR(24) NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_glow_money_expenses_date
    ON glow_money_expenses (expense_date, category) WHERE deleted = FALSE;

-- 17. glow_money_bills
CREATE TABLE IF NOT EXISTS glow_money_bills (
    id          VARCHAR(26) PRIMARY KEY,
    created_on  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    modified_on TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted     BOOLEAN NOT NULL DEFAULT FALSE,
    checksum    VARCHAR(64) NOT NULL,
    title       VARCHAR(255) NOT NULL,
    amount      NUMERIC(14, 2) NOT NULL,
    category    VARCHAR(24) NOT NULL,
    due_date    DATE NOT NULL,
    is_paid     BOOLEAN NOT NULL DEFAULT FALSE
);
CREATE INDEX IF NOT EXISTS idx_glow_money_bills_due
    ON glow_money_bills (due_date, is_paid) WHERE deleted = FALSE;

-- 18. glow_money_incomes
CREATE TABLE IF NOT EXISTS glow_money_incomes (
    id          VARCHAR(26) PRIMARY KEY,
    created_on  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    modified_on TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted     BOOLEAN NOT NULL DEFAULT FALSE,
    checksum    VARCHAR(64) NOT NULL,
    source      VARCHAR(255) NOT NULL,
    amount      NUMERIC(14, 2) NOT NULL,
    income_date DATE NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_glow_money_incomes_date
    ON glow_money_incomes (income_date) WHERE deleted = FALSE;

COMMIT;
