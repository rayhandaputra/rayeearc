import { createElement } from 'react';
import { PromptBar as View } from '../ui/prompt-bar';
import { block } from '~/builder/node';

/** @example UI.PromptBar("Analysis").prompts(["Summarize", "Explain"]) */
export function PromptBar(title: string) {
  let prompts: string[] = [];
  const self = Object.assign(
    block(() => createElement(View, { title, prompts })),
    {
      prompts(v: string[]) {
        prompts = v;
        return self;
      },
    },
  );
  return self;
}
