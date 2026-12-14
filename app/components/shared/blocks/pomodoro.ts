import { createElement } from 'react';
import { PomodoroCard as View } from '../ui/pomodoro-card';
import { block } from '~/builder/node';

/** @example UI.Pomodoro('Pomodoro').task('Perbaiki bug modul').config('25 / 5 / 15').summary('Fokus hari ini 135 menit').footnote('Jeda otomatis...') */
export function Pomodoro(title: string) {
  let activeTask: string | undefined;
  let config: string | undefined;
  let summary: string | undefined;
  let footnote: string | undefined;
  const self = Object.assign(
    block(() => createElement(View, { title, activeTask, config, summary, footnote })),
    {
      task(v: string) {
        activeTask = v;
        return self;
      },
      config(v: string) {
        config = v;
        return self;
      },
      summary(v: string) {
        summary = v;
        return self;
      },
      footnote(v: string) {
        footnote = v;
        return self;
      },
    },
  );
  return self;
}
