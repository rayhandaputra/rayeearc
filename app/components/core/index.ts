import { createElement } from "react";
import { block, type Block } from "~/builder/node";
import { LandingShell } from "./ui/landing-shell";
import { Band as BandView, type BandTone } from "./ui/band";

export { Layout } from './blocks/layout';
export { Page } from './blocks/page';
export { InvitationShell } from './blocks/invitation-shell';
export { HudShell } from './blocks/hud-shell';
export { Grid } from './blocks/grid';
export { Card } from './blocks/card';
export { Stat } from './blocks/stat';
export { Table } from './blocks/table';
export { Form } from './blocks/form';
export { StatusBar } from './blocks/status-bar';
export { Tabs } from './blocks/tabs';
export { FormModal } from './blocks/form-modal';
export { Custom } from './blocks/custom';
export { DataPanel } from './blocks/data-panel';
export { Narrative } from './blocks/narrative';
export { PromptBar } from './blocks/prompt-bar';
export { ProgressList } from './blocks/progress-list';
export { PageToolbar } from './blocks/page-toolbar';
export { SideNav } from './ui/side-nav';
export { AiChatModal } from './ui/ai-chat-modal';
export { Button } from './ui/button';
export { Badge } from './ui/badge';
export { Avatar } from './ui/avatar';
export { Divider } from './ui/divider';
export { SearchInput } from './ui/search-input';
export { createErrorBoundary } from './blocks/route-error';
export { RouteErrorView } from './ui/route-error';

export function LandingPage() {
  let headerBlock: Block | undefined;
  let footerBlock: Block | undefined;
  let bodyBlocks: Block[] = [];

  const self = Object.assign(
    block((can) =>
      createElement(
        LandingShell,
        {
          header: headerBlock?.build(can),
          footer: footerBlock?.build(can),
        },
        ...bodyBlocks.map((b) => b.build(can)),
      ),
    ),
    {
      header(v: Block) {
        headerBlock = v;
        return self;
      },
      body(...v: Block[]) {
        bodyBlocks = v;
        return self;
      },
      footer(v: Block) {
        footerBlock = v;
        return self;
      },
    },
  );
  return self;
}

export function Band(tone: BandTone = "base") {
  let id: string | undefined;
  let compact = false;
  let children: Block[] = [];

  const self = Object.assign(
    block((can) =>
      createElement(BandView, { id, tone, compact }, ...children.map((c) => c.build(can))),
    ),
    {
      id(v: string) {
        id = v;
        return self;
      },
      compact(v = true) {
        compact = v;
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