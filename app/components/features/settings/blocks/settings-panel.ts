import { createElement } from 'react';
import { block } from '~/builder/node';
import { SettingsPanelView } from '../ui/settings-panel';

export function SettingsPanel(version: string) {
  return block(() => createElement(SettingsPanelView, { version }));
}
