import { useNavigate } from 'react-router';
import { useGlowStore } from './glow-context';
import { useGlowI18n } from './glow-i18n';

export function GlowCategoryRowView() {
  const { state, toggleWorkTask } = useGlowStore();
  const { t } = useGlowI18n();
  const navigate = useNavigate();

  const workDone = state.workTasks.filter((t) => t.done).length;
  const workTotal = state.workTasks.length || 1;
  const workPct = Math.round((workDone / workTotal) * 100);

  const fitnessDone = state.fitnessItems.filter((f) => f.done).length;
  const fitnessTotal = state.fitnessItems.length || 1;
  const fitnessPct = Math.round((fitnessDone / fitnessTotal) * 100);

  const scDone = state.selfCareItems.reduce((acc, s) => acc + s.doneCount, 0);
  const scTotal = state.selfCareItems.reduce((acc, s) => acc + s.totalCount, 0) || 1;
  const scPct = Math.round((scDone / scTotal) * 100);

  return (
    <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {/* Work */}
      <div className="flex flex-col justify-between rounded-[22px] border border-[#e5ded6] bg-[#f7f4f1] p-5 shadow-[0_2px_10px_rgba(40,28,29,0.03)]">
        <div>
          <div className="flex items-baseline justify-between">
            <h2 className="text-[15px] font-semibold text-[#2b1e20]">{t('nav.work')}</h2>
            <span className="text-[20px] font-bold tabular-nums text-[#2b1e20]">
              {workPct}%
            </span>
          </div>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#e8e1da]">
            <div
              className="h-full rounded-full bg-[#d98143] transition-all duration-300"
              style={{ width: `${workPct}%` }}
            />
          </div>
          <p className="mt-2 text-[11.5px] font-medium text-[#8b817c]">
            {workDone} of {workTotal} done
          </p>

          <ul className="mt-3.5 space-y-2">
            {state.workTasks.slice(0, 3).map((task) => (
              <li key={task.id}>
                <button
                  type="button"
                  onClick={() => toggleWorkTask(task.id)}
                  className="flex w-full items-center gap-2 text-left text-[12.5px] transition-opacity hover:opacity-80"
                >
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: task.dotColor }}
                  />
                  <span
                    className={`truncate ${
                      task.done
                        ? 'text-[#9b918c] line-through'
                        : 'font-medium text-[#4a413e]'
                    }`}
                  >
                    {task.title}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <button
          type="button"
          onClick={() => navigate('/glow/work')}
          className="mt-4 inline-flex items-center gap-1 self-start text-[12px] font-medium text-[#6c625f] transition-colors hover:text-[#2b1e20]"
        >
          <span>{t('common.open')}</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>

      {/* Fitness */}
      <div className="flex flex-col justify-between rounded-[22px] border border-[#e5ded6] bg-[#f7f4f1] p-5 shadow-[0_2px_10px_rgba(40,28,29,0.03)]">
        <div>
          <div className="flex items-baseline justify-between">
            <h2 className="text-[15px] font-semibold text-[#2b1e20]">{t('nav.fitness')}</h2>
            <span className="text-[20px] font-bold tabular-nums text-[#2b1e20]">
              {fitnessPct}%
            </span>
          </div>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#e8e1da]">
            <div
              className="h-full rounded-full bg-[#e09853] transition-all duration-300"
              style={{ width: `${fitnessPct}%` }}
            />
          </div>
          <p className="mt-2 text-[11.5px] font-medium text-[#8b817c]">
            {fitnessDone} of {fitnessTotal} done
          </p>

          <ul className="mt-3.5 space-y-2">
            {state.fitnessItems.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-2 text-[12.5px]"
              >
                <span className="flex items-center gap-2 font-medium text-[#4a413e]">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#7c9273]" />
                  <span>{item.title}</span>
                </span>
                <span className="text-[11.5px] tabular-nums text-[#8b817c]">
                  {item.meta}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <button
          type="button"
          onClick={() => navigate('/glow/fitness')}
          className="mt-4 inline-flex items-center gap-1 self-start text-[12px] font-medium text-[#6c625f] transition-colors hover:text-[#2b1e20]"
        >
          <span>{t('common.open')}</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>

      {/* Self-care */}
      <div className="flex flex-col justify-between rounded-[22px] border border-[#e5ded6] bg-[#f7f4f1] p-5 shadow-[0_2px_10px_rgba(40,28,29,0.03)]">
        <div>
          <div className="flex items-baseline justify-between">
            <h2 className="text-[15px] font-semibold text-[#2b1e20]">{t('nav.selfCare')}</h2>
            <span className="text-[20px] font-bold tabular-nums text-[#2b1e20]">
              {scPct}%
            </span>
          </div>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#e8e1da]">
            <div
              className="h-full rounded-full bg-[#d7949b] transition-all duration-300"
              style={{ width: `${scPct}%` }}
            />
          </div>
          <p className="mt-2 text-[11.5px] font-medium text-[#8b817c]">
            {scDone} of {scTotal} done
          </p>

          <ul className="mt-3.5 space-y-2">
            {state.selfCareItems.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-2 text-[12.5px]"
              >
                <span className="flex items-center gap-2 font-medium text-[#4a413e]">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#b5a7a3]" />
                  <span>{item.title}</span>
                </span>
                <span className="text-[11.5px] tabular-nums text-[#8b817c]">
                  {item.doneCount}/{item.totalCount}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <button
          type="button"
          onClick={() => navigate('/glow/self-care')}
          className="mt-4 inline-flex items-center gap-1 self-start text-[12px] font-medium text-[#6c625f] transition-colors hover:text-[#2b1e20]"
        >
          <span>{t('common.open')}</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </section>
  );
}
