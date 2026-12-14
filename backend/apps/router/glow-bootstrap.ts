import { defineEndpoint } from "../builder";
import { GlowCalendarService } from "../modules/glow-calendar/service";
import { GlowFitnessService } from "../modules/glow-fitness/service";
import { GlowGroceriesService } from "../modules/glow-groceries/service";
import { GlowMoneyService } from "../modules/glow-money/service";
import { GlowNotebookService } from "../modules/glow-notebook/service";
import { GlowSelfCareService } from "../modules/glow-self-care/service";
import { GlowDailyLogModel } from "../modules/glow-today/model";
import { GlowTodayService } from "../modules/glow-today/service";
import { GlowWorkService } from "../modules/glow-work/service";

const formatShortDate = (iso: unknown) => {
    if (!iso) return "";
    const d = new Date(String(iso));
    if (Number.isNaN(d.getTime())) return String(iso);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

export const getGlowBootstrap = defineEndpoint({
    run: async ({ query }) => {
        const [
            today,
            workRows,
            calendarRows,
            groceries,
            selfCareRoutines,
            fitnessRows,
            notebookRows,
            money,
            dailyLogs,
        ] = await Promise.all([
            GlowTodayService.getBootstrap(query.date),
            GlowWorkService.list(),
            GlowCalendarService.list(),
            GlowGroceriesService.listAll(),
            GlowSelfCareService.listRoutines(),
            GlowFitnessService.list(),
            GlowNotebookService.list(),
            GlowMoneyService.summary(),
            GlowDailyLogModel.findAll(),
        ]);

        const mapWork = (r: Record<string, unknown>) => ({
            id: String(r.id),
            title: String(r.title),
            subtitle: (r.subtitle as string | null) ?? undefined,
            time: (r.time as string | null) ?? undefined,
            done: Boolean(r.done),
            dotColor: String(r.dot_color ?? "#d97736"),
            priority: String(r.priority ?? "none"),
            dueDate: (r.due_date as string | null) ?? undefined,
        });

        const workTasks = workRows.filter((r) => r.bucket === "agenda").map(mapWork);
        const carriedOverTasks = workRows.filter((r) => r.bucket === "carried_over").map(mapWork);
        const next7DaysTasks = workRows.filter((r) => r.bucket === "next_7_days").map(mapWork);

        const calendarEvents = calendarRows.map((r) => ({
            id: String(r.id),
            date: String(r.event_date),
            title: String(r.title),
            color: (r.color as string | null) ?? undefined,
        }));

        const groceryLists = groceries.lists.map((l: Record<string, unknown>) => ({
            id: String(l.id),
            title: String(l.title),
            subtitle: (l.subtitle as string | null) ?? undefined,
            items: Array.isArray(l.items)
                ? l.items.map((it: Record<string, unknown>) => ({
                      id: String(it.id),
                      name: String(it.name),
                      qty: (it.qty as string | null) ?? undefined,
                      done: Boolean(it.done),
                  }))
                : [],
        }));

        const mealPlan: Record<string, unknown> = {};
        for (const m of groceries.meals as Record<string, unknown>[]) {
            mealPlan[String(m.plan_date)] = {
                firstMeal: (m.first_meal as string | null) ?? undefined,
                lunch: (m.lunch as string | null) ?? undefined,
                dinner: (m.dinner as string | null) ?? undefined,
                extras: Array.isArray(m.extras) ? m.extras : [],
            };
        }

        const mappedRoutines = selfCareRoutines.map((r: Record<string, unknown>) => ({
            id: String(r.id),
            title: String(r.title),
            steps: Array.isArray(r.steps)
                ? r.steps.map((s: Record<string, unknown>) => ({
                      id: String(s.id),
                      title: String(s.title),
                      note: (s.note as string | null) ?? undefined,
                      toBuy: Boolean(s.to_buy),
                      doneOn: Array.isArray(s.done_on) ? s.done_on : [],
                  }))
                : [],
        }));

        const selfCareDayTags: Record<string, string> = {};
        for (const log of dailyLogs) {
            const v = log.get({ plain: true }) as Record<string, unknown>;
            if (v.self_care_day_tag) {
                selfCareDayTags[String(v.log_date)] = String(v.self_care_day_tag);
            }
        }

        const fitnessWorkouts = fitnessRows.map((w) => ({
            id: String(w.id),
            date: String(w.workout_date),
            activity: String(w.activity),
            time: String(w.time),
            lengthMin: Number(w.length_min ?? 30),
            note: (w.note as string | null) ?? undefined,
            done: Boolean(w.done),
        }));

        const notebookPages = notebookRows.map((p) => ({
            id: String(p.id),
            category: String(p.category || "General"),
            title: String(p.title),
            content: String(p.content ?? ""),
            updatedAt: formatShortDate(p.modified_on),
        }));

        const moneyExpenses = money.expenses.map((e) => ({
            id: String(e.id),
            amount: Number(e.amount),
            note: (e.note as string | null) ?? undefined,
            date: String(e.expense_date),
            category: String(e.category),
        }));

        const moneyBills = money.bills.map((b) => ({
            id: String(b.id),
            title: String(b.title),
            amount: Number(b.amount),
            category: String(b.category),
            dueDate: String(b.due_date),
        }));

        const moneyIncomes = money.incomes.map((i) => ({
            id: String(i.id),
            source: String(i.source),
            amount: Number(i.amount),
            date: String(i.income_date),
        }));

        const fitnessItems = fitnessWorkouts.map((w) => ({
            id: w.id,
            title: w.activity,
            meta: `${w.time} · ${w.lengthMin} min`,
            done: w.done,
        }));

        const todayKey = new Date().toISOString().slice(0, 10);
        const selfCareItems = mappedRoutines.map((r) => ({
            id: r.id,
            title: r.title,
            doneCount: r.steps.filter((s) => s.doneOn.includes(todayKey)).length,
            totalCount: r.steps.length,
        }));

        return {
            ...today,
            workTasks,
            carriedOverTasks,
            next7DaysTasks,
            calendarEvents,
            groceryLists,
            mealPlan,
            selfCareRoutines: mappedRoutines,
            selfCareDayTags,
            fitnessWorkouts,
            fitnessItems,
            selfCareItems,
            notebookPages,
            moneyExpenses,
            moneyBills,
            moneyIncomes,
        };
    },
});
