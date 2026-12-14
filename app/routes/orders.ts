import { createPage } from '~/builder/page';
import * as UI from '~/components/core';
import { BREADCRUMB, type OrderData } from '~/modules/order/constant';
import { OrderTable, OrderSummary } from '~/modules/order/sections';

export { loader, action } from '~/modules/order/server';

export default createPage<OrderData>((data) =>
  UI.Layout('Daftar Pesanan')
    .breadcrumb(BREADCRUMB)
    .body(
      UI.Grid(2).body(
        OrderTable(data),
        OrderSummary(data),
      ),
    ),
);
