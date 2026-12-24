import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ErrorCatch } from '~/builder/error-catch';

describe('ErrorCatch', () => {
  const originalToken = process.env.TELEGRAM_BOT_TOKEN;
  const originalChatId = process.env.TELEGRAM_CHAT_ID;
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    process.env.TELEGRAM_BOT_TOKEN = originalToken;
    process.env.TELEGRAM_CHAT_ID = originalChatId;
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('logs error and skips Telegram when env vars are unset', async () => {
    delete process.env.TELEGRAM_BOT_TOKEN;
    delete process.env.TELEGRAM_CHAT_ID;
    const fetchMock = vi.fn();
    globalThis.fetch = fetchMock as typeof fetch;

    await ErrorCatch({ error: new Error('boom'), code: 500, context: 'test' });

    expect(console.error).toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('sends escaped HTML alert to Telegram when configured', async () => {
    process.env.TELEGRAM_BOT_TOKEN = 'bot-token-123';
    process.env.TELEGRAM_CHAT_ID = '-999';
    const fetchMock = vi.fn().mockResolvedValue(new Response('ok', { status: 200 }));
    globalThis.fetch = fetchMock as typeof fetch;

    await ErrorCatch({
      error: new Error('Bad <tag> & failure'),
      code: 500,
      context: 'glow/loader',
      request: new Request('https://example.com/glow/notebook'),
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://api.telegram.org/botbot-token-123/sendMessage');
    const body = JSON.parse(String((init as RequestInit).body));
    expect(body.chat_id).toBe('-999');
    expect(body.parse_mode).toBe('HTML');
    expect(body.text).toContain('RAYEEARC');
    expect(body.text).toContain('Bad &lt;tag&gt; &amp; failure');
    expect(body.text).toContain('/glow/notebook');
  });

  it('never throws if Telegram request fails', async () => {
    process.env.TELEGRAM_BOT_TOKEN = 'bot-token-123';
    process.env.TELEGRAM_CHAT_ID = '-999';
    globalThis.fetch = vi.fn().mockRejectedValue(new Error('network down')) as typeof fetch;

    await expect(ErrorCatch({ error: new Error('db fail'), code: 500 })).resolves.toBeUndefined();
  });
});
