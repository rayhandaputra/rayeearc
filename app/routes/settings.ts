import { createPage } from '~/builder/page';
import type { SettingsData } from '~/modules/settings/constant';
import { SettingsMain } from '~/modules/settings/sections';

export { loader } from '~/modules/settings/server';

export default createPage<SettingsData>((data) => SettingsMain(data));
