import type { LoaderFunction } from 'react-router';
import { getPermissions } from '~/builder/auth';
import type { ReminderGroup } from '~/components/features/dashboard/types';

const SAMPLE_REMINDERS: ReminderGroup[] = [
  {
    day: 'Hari Ini — Sel, 1 Des',
    items: [
      { id: 'r1', hour: '08:00', tool: 'SIAKAD', title: 'Sync status yudisium & cek antrean API', kind: 'notif', push: true },
      { id: 'r2', hour: '10:30', tool: 'Bullseye', title: 'Review 3 temuan PR modul order', kind: 'reminder', push: true },
      { id: 'r3', hour: '14:00', tool: 'GitLab CI', title: 'Deploy staging pipeline notification', kind: 'notif', push: true },
      { id: 'r4', hour: '19:00', tool: 'RayeeArc', title: 'Backup snapshot workspace harian', kind: 'reminder', push: false },
    ],
  },
  {
    day: 'Besok — Rab, 2 Des',
    items: [
      { id: 'r5', hour: '09:00', tool: 'PDDikti', title: 'Feeder diff check semester berjalan', kind: 'reminder', push: true },
      { id: 'r6', hour: '15:30', tool: 'Itqanic', title: 'Daily 1-WIP focus review alert', kind: 'notif', push: true },
    ],
  },
];

export const loader: LoaderFunction = async ({ request }) => {
  const permissions = await getPermissions(request);
  return Response.json({
    reminders: SAMPLE_REMINDERS,
    totalAssets: '7.88 B',
    permissions,
  });
};
