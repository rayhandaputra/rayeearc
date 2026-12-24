import { beforeEach, describe, expect, it, vi } from 'vitest';
import { brainApi } from '~/modules/brain/api';
import type { BrainItem } from '~/modules/brain/constant';
import {
  activateSectionTracking,
  buildBrainContent,
  computeSectionProgress,
  formatNextMicroStepWithPercent,
  logProgressStatement,
  promotePageAsMaster,
  readNotebookMetadata,
  stripHtmlToExcerpt,
  unsyncNotebookTracking,
} from '~/modules/brain/notebook-sync';

function makeBrainItem(overrides: Partial<BrainItem> = {}): BrainItem {
  const now = '2026-12-22T12:00:00.000Z';
  return {
    id: overrides.id ?? 'item-1',
    domainId: null,
    parentId: null,
    title: 'ict',
    summary: null,
    content: null,
    type: 'learning',
    status: 'active',
    nextMicroStep: null,
    tags: [],
    metadata: {},
    lastTouchedAt: now,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

describe('notebook-sync helpers', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('strips HTML tags and markdown images from excerpt cleanly', () => {
    const html = '<p>Belajar <strong>HTF Bias</strong> &amp; Daily Liquidity</p><p>Catatan panjang</p>';
    expect(stripHtmlToExcerpt(html, 100)).toBe(
      'Belajar HTF Bias & Daily Liquidity\nCatatan panjang',
    );
    expect(stripHtmlToExcerpt(html, 20)).toBe('Belajar HTF Bias &…');
    expect(
      stripHtmlToExcerpt('Catatan chart\n\n![chart](data:image/webp;base64,AAAA)'),
    ).toBe('Catatan chart');
  });

  it('computes section progress in auto and manual modes', () => {
    const children = [
      makeBrainItem({ id: 'c1', status: 'done' }),
      makeBrainItem({ id: 'c2', status: 'active' }),
      makeBrainItem({ id: 'c3', status: 'active' }),
    ];
    expect(computeSectionProgress(children, undefined, 'auto')).toBe(33);
    expect(computeSectionProgress(children, 75, 'manual')).toBe(75);
    expect(computeSectionProgress([], 40, 'auto')).toBe(40);
  });

  it('formats nextMicroStep with percentage prefix without duplication', () => {
    expect(formatNextMicroStepWithPercent(33, 'Selesai HTF bias')).toBe(
      '[33%] Selesai HTF bias',
    );
    expect(formatNextMicroStepWithPercent(67, '[33%] Selesai HTF bias')).toBe(
      '[67%] Selesai HTF bias',
    );
  });

  it('builds structured Brain content with logs and excerpt', () => {
    const content = buildBrainContent({
      category: 'ict',
      scope: 'section',
      progressPercent: 50,
      progressLogs: [{ text: 'Sudah paham HTF bias', percent: 50, at: '2026-12-22T12:00:00Z' }],
      excerpt: 'Ringkasan market structure',
      childTitles: ['weekly', 'daily', 'htf bias'],
    });
    expect(content).toContain('[Glow Notebook • Section: ict]');
    expect(content).toContain('Progress: 50%');
    expect(content).toContain('Halaman: weekly, daily, htf bias');
    expect(content).toContain('- Sudah paham HTF bias (50%)');
    expect(content).toContain('Ringkasan market structure');
  });

  it('activates section tracking with parent and child BrainItems', async () => {
    const createSpy = vi
      .spyOn(brainApi, 'createItem')
      .mockResolvedValueOnce(makeBrainItem({ id: 'parent-ict', title: 'ict' }))
      .mockResolvedValueOnce(
        makeBrainItem({ id: 'child-weekly', parentId: 'parent-ict', title: 'weekly' }),
      )
      .mockResolvedValueOnce(
        makeBrainItem({ id: 'child-daily', parentId: 'parent-ict', title: 'daily' }),
      );

    const created = await activateSectionTracking({
      category: 'ict',
      type: 'learning',
      pages: [
        { id: 'p1', category: 'ict', title: 'weekly', content: '<p>Weekly bias</p>' },
        { id: 'p2', category: 'ict', title: 'daily', content: '<p>Daily setup</p>' },
      ],
      existingItems: [],
    });

    expect(created).toHaveLength(3);
    expect(createSpy).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        title: 'ict',
        type: 'learning',
        parentId: null,
        metadata: expect.objectContaining({
          source: 'glow-notebook',
          trackScope: 'section',
          notebookCategory: 'ict',
        }),
      }),
    );
    expect(createSpy).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        title: 'weekly',
        parentId: 'parent-ict',
        metadata: expect.objectContaining({
          source: 'glow-notebook',
          trackScope: 'page',
          notebookPageId: 'p1',
        }),
      }),
    );
  });

  it('promotes an existing child page into a standalone master item', async () => {
    const existingChild = makeBrainItem({
      id: 'child-weekly',
      parentId: 'parent-ict',
      title: 'weekly',
      metadata: {
        source: 'glow-notebook',
        trackScope: 'page',
        notebookCategory: 'ict',
        notebookPageId: 'p1',
        progressPercent: 25,
        progressMode: 'auto',
        progressLogs: [],
      },
    });

    const updateSpy = vi
      .spyOn(brainApi, 'updateItem')
      .mockResolvedValueOnce({ ...existingChild, parentId: null });

    const promoted = await promotePageAsMaster({
      page: { id: 'p1', category: 'ict', title: 'weekly', content: '<p>Updated</p>' },
      type: 'learning',
      existingItems: [existingChild],
    });

    expect(promoted.parentId).toBeNull();
    expect(updateSpy).toHaveBeenCalledWith(
      'child-weekly',
      expect.objectContaining({
        parentId: null,
        metadata: expect.objectContaining({
          progressMode: 'manual',
          progressPercent: 25,
        }),
      }),
    );
  });

  it('logs progress statement and updates status to done at 100%', async () => {
    const item = makeBrainItem({
      id: 'parent-ict',
      title: 'ict',
      metadata: {
        source: 'glow-notebook',
        trackScope: 'section',
        notebookCategory: 'ict',
        notebookPageId: null,
        progressPercent: 50,
        progressMode: 'manual',
        progressLogs: [],
      },
    });

    const updateSpy = vi
      .spyOn(brainApi, 'updateItem')
      .mockImplementation(async (_id, payload) => ({
        ...item,
        ...payload,
      }));

    const updated = await logProgressStatement({
      item,
      statement: 'Sudah selesai semua materi ICT',
      nextPercent: 100,
    });

    expect(updateSpy).toHaveBeenCalledTimes(1);
    expect(updated.status).toBe('done');
    expect(updated.nextMicroStep).toBe('[100%] Sudah selesai semua materi ICT');
    const meta = readNotebookMetadata(updated);
    expect(meta?.progressPercent).toBe(100);
    expect(meta?.progressLogs[0]?.text).toBe('Sudah selesai semua materi ICT');
  });

  it('unsyncs and deletes parent section and returns child ids', async () => {
    const parent = makeBrainItem({ id: 'parent-ict', title: 'ict' });
    const child = makeBrainItem({ id: 'child-weekly', parentId: 'parent-ict', title: 'weekly' });
    const unrelated = makeBrainItem({ id: 'other', title: 'other' });

    const deleteSpy = vi
      .spyOn(brainApi, 'deleteItem')
      .mockResolvedValueOnce({ id: 'parent-ict', deleted: true });

    const removedIds = await unsyncNotebookTracking({
      target: parent,
      allItems: [parent, child, unrelated],
    });

    expect(removedIds).toEqual(['parent-ict', 'child-weekly']);
    expect(deleteSpy).toHaveBeenCalledTimes(1);
    expect(deleteSpy).toHaveBeenCalledWith('parent-ict');
  });
});
