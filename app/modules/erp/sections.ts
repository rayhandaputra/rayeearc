import * as Feature from '~/components/features/erp';
import { ERP_BOARD_TITLE } from './constant';

export const ErpHeader = () => Feature.ErpHeader(ERP_BOARD_TITLE);

export const ErpKpiStrip = () => Feature.ErpKpiStrip();

export const ErpFilterBar = () => Feature.ErpFilterBar();

export const ErpMemberTable = () => Feature.ErpTable();
