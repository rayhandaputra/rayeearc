import { createPage } from '~/builder/page';
import * as UI from '~/components/features/erp';
import type { ErpData } from '~/modules/erp/constant';
import {
  ErpFilterBar,
  ErpHeader,
  ErpKpiStrip,
  ErpMemberTable,
} from '~/modules/erp/sections';

export { loader } from '~/modules/erp/server';

export default createPage<ErpData>((data) =>
  UI.ErpPage(data.initial)
    .header(
      ErpHeader(),
      ErpKpiStrip(),
    )
    .body(
      ErpFilterBar(),
      ErpMemberTable(),
    ),
);
