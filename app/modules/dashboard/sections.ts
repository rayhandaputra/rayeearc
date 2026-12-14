import * as Core from '~/components/core';
import * as Shared from '~/components/shared';
import * as Feature from '~/components/features/dashboard';
import {
  ANALYSIS_PROMPTS,
  BIAS_ITEMS,
  BRIEF_METRICS,
  BRIEF_SUGGESTION,
  CALENDAR_EVENTS,
  CALENDAR_MONTH,
  DOMAINS,
  FINANCE_METRICS,
  FINANCE_SUGGESTION,
  FOCUS_SESSIONS,
  GREETING,
  IRIS_SEGMENTS,
  KANTOR_TASKS,
  MILESTONES,
  QUICK_NOTES,
  type DashboardData,
} from './constant';

export const TopStage = ({ reminders }: DashboardData) =>
  Core.Grid(2).body(
    Feature.ReminderFeed('Hari Ini')
      .groups(reminders)
      .search('Cari reminder / tool...'),
    Core.Narrative(GREETING.body)
      .stamp(GREETING.stamp)
      .heading(GREETING.heading)
      .footnote(GREETING.footnote),
  );

export const OverviewToolsPanel = () =>
  Feature.OverviewTools().body(
    Feature.Calendar('Kalender').month(CALENDAR_MONTH).events(CALENDAR_EVENTS),
    Shared.Pomodoro('Sesi fokus'),
    Feature.QuickNotes('Catatan cepat').notes(QUICK_NOTES),
  );

export const AssetIris = ({ totalAssets }: DashboardData) =>
  Feature.IrisGauge(totalAssets, 'Total Net Assets').segments(IRIS_SEGMENTS);

export const AnalysisBar = () =>
  Core.PromptBar('Analysis').prompts(ANALYSIS_PROMPTS);

export const InteractionsPanel = () =>
  Feature.StreamChart('Interaksi & Overview').points(MILESTONES);

export const DailyBrief = () =>
  Shared.BriefCard('Brief hari ini')
    .metrics(BRIEF_METRICS)
    .suggestion(BRIEF_SUGGESTION)
    .to('/work');

export const FinanceBrief = () =>
  Shared.BriefCard('Uang & keuangan')
    .metrics(FINANCE_METRICS)
    .suggestion(FINANCE_SUGGESTION)
    .to('/finance');

export const FocusSessions = () =>
  Feature.PillBarChart().items(FOCUS_SESSIONS).max('8').mid('4');

export const DomainPanel = () =>
  Feature.DomainCard().registry(DOMAINS).items(BIAS_ITEMS).tasks(KANTOR_TASKS);
