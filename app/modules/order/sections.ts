import * as Core from '~/components/core';
import { COLUMNS, FIELDS, type OrderData } from './constant';

export const OrderTable = ({ orders }: OrderData) =>
  Core.Card('Pesanan')
    .action(Core.FormModal('Tambah').can('order.create').intent('order-create').fields(FIELDS))
    .body(Core.Table().columns(COLUMNS).rows(orders));

export const OrderSummary = ({ orders }: OrderData) =>
  Core.Card('Ringkasan').body(Core.Stat('Total', orders.length));
