import { useState } from 'react';
import { Plus } from 'lucide-react';
import type { TaskItem, TaskPriority, TaskStatus } from '../types';

type KantorCardProps = {
  tasks: TaskItem[];
};

const STATUS_CLASS: Record<TaskStatus, string> = {
  Todo: 'rounded bg-neutral/10 px-1.5 py-0.5 text-[10px] font-medium text-slate-300',
  Proses: 'rounded bg-cyan-500/15 px-1.5 py-0.5 text-[10px] font-medium text-cyan-300',
  Menunggu: 'rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-medium text-amber-300',
  Selesai: 'rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-medium text-emerald-300',
};

const PRIORITY_DOT: Record<TaskPriority, string> = {
  Tinggi: 'h-1.5 w-1.5 rounded-full bg-rose-400',
  Sedang: 'h-1.5 w-1.5 rounded-full bg-amber-400',
  Rendah: 'h-1.5 w-1.5 rounded-full bg-slate-500',
};

export function KantorCard({ tasks: initialTasks }: KantorCardProps) {
  const [tasks, setTasks] = useState(initialTasks);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [project, setProject] = useState('');

  const addTask = () => {
    if (!title.trim()) {
      setOpen(false);
      return;
    }
    setTasks((prev) => [
      ...prev,
      {
        id: `t${Date.now()}`,
        title: title.trim(),
        project: project.trim() || 'Tanpa proyek',
        status: 'Todo',
        priority: 'Sedang',
        due: '—',
      },
    ]);
    setTitle('');
    setProject('');
    setOpen(false);
  };

  return (
    <div className="rounded-xl border border-line/15 bg-neutral/[0.04] p-4 shadow-[0_8px_30px_var(--pal-shadow)] backdrop-blur-md">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] font-medium text-slate-400">Kantor</p>
        <button
          type="button"
          aria-label="Tambah tugas"
          onClick={() => setOpen(true)}
          className="flex h-7 w-7 items-center justify-center rounded-lg border border-line/15 text-slate-400 transition-colors hover:border-line/30 hover:text-slate-100"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>

      <ul className="mt-2 divide-y divide-line/[0.05]">
        {tasks.map((task) => (
          <li key={task.id} className="flex items-center justify-between gap-3 py-2">
            <div className="min-w-0 space-y-1">
              <p
                className={
                  task.status === 'Selesai'
                    ? 'truncate text-xs text-slate-500 line-through'
                    : 'truncate text-xs text-slate-200'
                }
              >
                {task.title}
              </p>
              <div className="flex items-center gap-1.5">
                <span className={STATUS_CLASS[task.status]}>{task.status}</span>
                <span className="flex items-center gap-1 text-[10px] text-slate-500">
                  <span className={PRIORITY_DOT[task.priority]} />
                  {task.priority}
                </span>
                <span className="text-[10px] text-slate-500">{task.project}</span>
              </div>
            </div>
            <span className="shrink-0 font-mono text-[10px] text-slate-500">{task.due}</span>
          </li>
        ))}
      </ul>

      {open ? (
        <div
          className="fixed inset-0 z-20 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Tugas baru"
            className="w-full max-w-sm space-y-3 rounded-xl border border-line/15 bg-elevated p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-sm font-semibold text-slate-100">Tugas baru</p>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Judul tugas"
              className="w-full rounded-lg border border-line/15 bg-well/35 px-3 py-2 text-xs text-slate-200 placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
            />
            <input
              type="text"
              value={project}
              onChange={(e) => setProject(e.target.value)}
              placeholder="Proyek"
              className="w-full rounded-lg border border-line/15 bg-well/35 px-3 py-2 text-xs text-slate-200 placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
            />
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg border border-line/15 px-3 py-1.5 text-xs text-slate-300 transition-colors hover:border-line/30 hover:text-slate-100"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={addTask}
                className="rounded-lg border border-cyan-400/60 bg-cyan-500/15 px-3 py-1.5 text-xs font-medium text-cyan-300 transition-colors hover:bg-cyan-500/25"
              >
                Simpan
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
