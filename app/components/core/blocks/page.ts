import { createElement, Fragment } from 'react';
import { Page as View } from '../ui/page';
import { block, type Block } from '~/builder/node';
import type { Crumb } from '~/builder/types';

/** @example UI.Page("Undangan Saya").breadcrumb(CRUMBS).header(FilterBar()).body(InvitationTable()) */
export function Page(title: string) {
  let subtitle: string | undefined;
  let breadcrumb: Crumb[] = [];
  let headerBlocks: Block[] = [];
  let children: Block[] = [];

  const self = Object.assign(
    block((can) =>
      createElement(
        View,
        {
          title,
          subtitle,
          breadcrumb,
          headerContent: headerBlocks.map((h, i) =>
            createElement(Fragment, { key: i }, h.build(can)),
          ),
        },
        ...children.map((c) => c.build(can)),
      ),
    ),
    {
      subtitle(v: string) {
        subtitle = v;
        return self;
      },
      breadcrumb(v: Crumb[]) {
        breadcrumb = v;
        return self;
      },
      header(...v: Block[]) {
        headerBlocks = v;
        return self;
      },
      body(...v: Block[]) {
        children = v;
        return self;
      },
    },
  );
  return self;
}
