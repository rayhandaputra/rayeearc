import { describe, expect, it } from 'vitest';
import { decodeQuery, encodeQuery } from '~/builder/query';

describe('builder/query', () => {
  it('encodes and decodes dashboard filter parameters cleanly', () => {
    const token = encodeQuery({
      filter: 'published',
      search: 'anisa',
      page: '2',
      sort: 'updatedAt',
    });

    expect(token).toBeTruthy();
    expect(token).not.toContain('anisa');

    const decoded = decodeQuery(token);
    expect(decoded).toEqual({
      filter: 'published',
      search: 'anisa',
      page: '2',
      sort: 'updatedAt',
    });
  });

  it('returns empty object when q token is null, malformed, or tampered', () => {
    expect(decodeQuery(null)).toEqual({});
    expect(decodeQuery('')).toEqual({});
    expect(decodeQuery('not-valid-base64!!!')).toEqual({});

    const valid = encodeQuery({ filter: 'draft' });
    const tampered = `${valid.slice(0, -2)}ZZ`;
    expect(decodeQuery(tampered)).toEqual({});
  });
});
