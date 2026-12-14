import * as Feature from '~/components/features/settings';
import type { SettingsData } from './constant';

export const SettingsMain = (data: SettingsData) =>
  Feature.SettingsPanel(data.version);
