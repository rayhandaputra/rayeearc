import { createPage } from '~/builder/page';
import * as UI from '~/components/features/erp';
import type { ErpData } from '~/modules/erp/constant';

export { loader } from '~/modules/erp/server';

export default createPage<ErpData>((data) => UI.ErpShell(data.initial));
