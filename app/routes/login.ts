import { createPage } from '~/builder/page';
import * as UI from '~/components/features/auth';
import type { AuthData } from '~/modules/auth/constant';
import { AuthShowcaseSection, AuthFormSection } from '~/modules/auth/sections';

export { loader } from '~/modules/auth/server';

export default createPage<AuthData>((data) =>
  UI.AuthPage().body(
    AuthShowcaseSection(data.initial),
    AuthFormSection(data.initial),
  ),
);
