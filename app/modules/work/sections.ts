import * as Core from '~/components/core';
import * as Shared from '~/components/shared';
import * as Feature from '~/components/features/work';
import {
  ACTIVE_CHECKLIST,
  ACTIVE_CHECKLIST_ADD,
  ACTIVE_CHECKLIST_TASK,
  ACTIVE_CHECKLIST_TITLE,
  DATE_LABEL,
  DEADLINES,
  DEADLINE_BADGE,
  FOCUS_DAYS,
  PROJECT_LABEL,
  PROJECTS,
  PROJECTS_TITLE,
  POMODORO_CONFIG,
  POMODORO_FOOTNOTE,
  POMODORO_SUMMARY,
  POMODORO_TASK,
  QUICK_ACTIONS,
  QUICK_HINT,
  RECAP,
  RECAP_ACTION,
  RECAP_FORMAT,
  TASK_ACTIONS,
  TASK_ADD,
  TASK_FILTERS,
  TASK_FOOTER,
  TASK_SORT,
  TASK_TABS,
  TASKS,
  TIMELINE,
  TIMELINE_NOTE,
  VIEW_MODES,
  WAITING,
  WAITING_TITLE,
  WORK_STATS,
} from './constant';

export const WorkHeader = () =>
  Core.PageToolbar(DATE_LABEL, PROJECT_LABEL).views(VIEW_MODES).backTo('/');

export const Timeline = () => Feature.DayTimeline('Garis waktu hari ini').blocks(TIMELINE).note(TIMELINE_NOTE);

export const SummaryRow = () => Shared.StatStrip().cards(WORK_STATS).columns('4');

export const TaskList = () =>
  Feature.TaskBoard()
    .tabs(TASK_TABS)
    .filters(TASK_FILTERS)
    .sort(TASK_SORT)
    .search('Cari...')
    .add(TASK_ADD)
    .rows(TASKS)
    .footer(TASK_FOOTER, TASK_ACTIONS);

export const PomodoroPanel = () =>
  Shared.Pomodoro('Pomodoro')
    .task(POMODORO_TASK)
    .config(POMODORO_CONFIG)
    .summary(POMODORO_SUMMARY)
    .footnote(POMODORO_FOOTNOTE);

export const Deadlines = () => Feature.DeadlineList('Tenggat terdekat', DEADLINE_BADGE).rows(DEADLINES);

export const QuickEntry = () => Shared.QuickEntryBar().hint(QUICK_HINT).actions(QUICK_ACTIONS);

export const ActiveChecklist = () =>
  Shared.EntryChecklist(ACTIVE_CHECKLIST_TITLE)
    .task(ACTIVE_CHECKLIST_TASK)
    .items(ACTIVE_CHECKLIST)
    .add(ACTIVE_CHECKLIST_ADD);

export const WaitingPanel = () => Shared.WaitingList(WAITING_TITLE).rows(WAITING);

export const ProjectsPanel = () => Feature.ProjectProgress(PROJECTS_TITLE).rows(PROJECTS);

export const RecapPanel = () =>
  Feature.DayRecap('Rekap hari ini', RECAP_FORMAT).rows(RECAP).action(RECAP_ACTION);

export const FocusHistory = () => Feature.FocusWeek('Fokus 7 hari').days(FOCUS_DAYS);
