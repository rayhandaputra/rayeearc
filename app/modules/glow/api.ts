type Method = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';

type ApiEnvelope<T> = {
  status?: 'success' | 'error';
  data?: T;
  error_message?: string | null;
};

async function request<T>(method: Method, path: string, body?: Record<string, unknown>): Promise<T | null> {
  try {
    const res = await fetch(`/api/glow${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) return null;
    const json = (await res.json()) as ApiEnvelope<T>;
    return (json?.data ?? null) as T | null;
  } catch {
    return null;
  }
}

export const glowApi = {
  today: {
    updatePreferences: (patch: {
      locale?: 'EN' | 'ID';
      is_dark?: boolean;
      selected_day_id?: string;
      water_goal?: number;
      fitness_goal?: number;
    }) => request('PATCH', '/today/preferences', patch),

    upsertDailyLog: (patch: {
      log_date?: string;
      water_glasses?: number;
      mood?: string;
      energy?: number;
      self_care_day_tag?: string | null;
    }) => request('PATCH', '/today/daily-log', patch),

    createSchedule: (body: { time: string; title: string; subtitle?: string }) =>
      request<{ id: string }>('POST', '/today/schedules', body),
    updateSchedule: (id: string, patch: { done?: boolean; title?: string; time?: string }) =>
      request('PATCH', `/today/schedules/${id}`, patch),

    createTracker: (body: { title: string; subtitle?: string }) =>
      request<{ id: string }>('POST', '/today/trackers', body),
    updateTracker: (id: string, patch: { done?: boolean; title?: string }) =>
      request('PATCH', `/today/trackers/${id}`, patch),

    createHabit: (body: { title: string }) =>
      request<{ id: string }>('POST', '/today/habits', body),
    updateHabit: (id: string, patch: { done?: boolean; week_dots?: boolean[]; title?: string }) =>
      request('PATCH', `/today/habits/${id}`, patch),

    createReminder: (body: { title: string }) =>
      request<{ id: string }>('POST', '/today/reminders', body),
    updateReminder: (id: string, patch: { done?: boolean; title?: string }) =>
      request('PATCH', `/today/reminders/${id}`, patch),
  },

  work: {
    createTask: (body: {
      bucket?: 'agenda' | 'carried_over' | 'next_7_days';
      title: string;
      time?: string;
      dot_color?: string;
      priority?: 'high' | 'medium' | 'low' | 'none';
      due_date?: string;
    }) => request<{ id: string }>('POST', '/work/tasks', body),
    updateTask: (id: string, patch: { done?: boolean; bucket?: string; subtitle?: string | null }) =>
      request('PATCH', `/work/tasks/${id}`, patch),
    moveAllCarriedToToday: () => request('POST', '/work/tasks/move-carried'),
    remove: (id: string) => request('DELETE', `/work/tasks/${id}`),
  },

  calendar: {
    createEvent: (body: { event_date: string; title: string; color?: string }) =>
      request<{ id: string }>('POST', '/calendar/events', body),
    remove: (id: string) => request('DELETE', `/calendar/events/${id}`),
  },

  groceries: {
    createList: (body: { title: string; subtitle?: string }) =>
      request<{ id: string }>('POST', '/groceries/lists', body),
    createItem: (body: { list_id: string; name: string; qty?: string }) =>
      request<{ id: string }>('POST', '/groceries/items', body),
    updateItem: (id: string, patch: { done?: boolean }) =>
      request('PATCH', `/groceries/items/${id}`, patch),
    upsertMeal: (body: {
      plan_date: string;
      first_meal?: string | null;
      lunch?: string | null;
      dinner?: string | null;
      extras?: string[];
    }) => request('PUT', '/groceries/meals', body),
  },

  selfCare: {
    createStep: (body: { routine_id: string; title: string; note?: string }) =>
      request<{ id: string }>('POST', '/self-care/steps', body),
    updateStep: (id: string, patch: { done_on?: string[] }) =>
      request('PATCH', `/self-care/steps/${id}`, patch),
  },

  fitness: {
    createWorkout: (body: {
      workout_date: string;
      activity: string;
      time: string;
      length_min: number;
    }) => request<{ id: string }>('POST', '/fitness/workouts', body),
    updateWorkout: (id: string, patch: { done?: boolean; note?: string | null }) =>
      request('PATCH', `/fitness/workouts/${id}`, patch),
  },

  notebook: {
    createPage: (body: { category?: string; title: string; content: string }) =>
      request<{ id: string }>('POST', '/notebook/pages', body),
    updatePage: (id: string, patch: { category?: string; title?: string; content?: string }) =>
      request('PATCH', `/notebook/pages/${id}`, patch),
  },

  money: {
    createExpense: (body: {
      amount: number;
      note?: string;
      expense_date: string;
      category: string;
    }) => request<{ id: string }>('POST', '/money/expenses', body),
    createBill: (body: {
      title: string;
      amount: number;
      category: string;
      due_date: string;
    }) => request<{ id: string }>('POST', '/money/bills', body),
    createIncome: (body: { source: string; amount: number; income_date: string }) =>
      request<{ id: string }>('POST', '/money/incomes', body),
  },
};
