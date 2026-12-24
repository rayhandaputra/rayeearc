// Server-only error logging & Telegram alert helper. Do not export from builder/index.ts.

export interface ErrorCatchParams {
  error: unknown;
  code?: number;
  context?: string;
  request?: Request;
}

const escapeHtml = (text: string): string =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function formatWibDate(date = new Date()): string {
  const wib = new Date(date.getTime() + 7 * 60 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${wib.getUTCFullYear()}-${pad(wib.getUTCMonth() + 1)}-${pad(wib.getUTCDate())} ` +
    `${pad(wib.getUTCHours())}:${pad(wib.getUTCMinutes())}:${pad(wib.getUTCSeconds())}`
  );
}

function extractErrorDetails(error: unknown): { message: string; stack: string } {
  if (error instanceof Error) {
    return {
      message: error.message || error.name || 'Tidak diketahui',
      stack: error.stack ?? '',
    };
  }
  if (error instanceof Response) {
    return {
      message: `HTTP ${error.status} ${error.statusText || ''}`.trim(),
      stack: '',
    };
  }
  if (typeof error === 'string') {
    return { message: error || 'Tidak diketahui', stack: '' };
  }
  try {
    return { message: JSON.stringify(error) || 'Tidak diketahui', stack: '' };
  } catch {
    return { message: 'Tidak diketahui', stack: '' };
  }
}

export async function ErrorCatch({
  error,
  code = 500,
  context,
  request,
}: ErrorCatchParams): Promise<void> {
  console.error(context ? `[${context}]` : '[ErrorCatch]', error);

  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!botToken || !chatId) return;

  try {
    const env = process.env.ENV || process.env.NODE_ENV || 'development';
    const dateLog = formatWibDate();
    const { message, stack } = extractErrorDetails(error);
    const urlPath = request ? new URL(request.url).pathname : '';

    let telegramMessage = `<b>🚨 ERROR ALERT</b>\n`;
    telegramMessage += `━━━━━━━━━━━━━━━━━━━━\n`;
    telegramMessage += `📱 <b>App Name:</b> <code>RAYEEARC</code>\n`;
    telegramMessage += `🌐 <b>Env:</b> <code>${escapeHtml(env)}</code>\n`;
    telegramMessage += `🕒 <b>Time:</b> <code>${dateLog}</code>\n`;
    telegramMessage += `🔢 <b>Code:</b> <code>${code}</code>\n`;
    if (context) {
      telegramMessage += `📍 <b>Context:</b> <code>${escapeHtml(context)}</code>\n`;
    }
    if (urlPath) {
      telegramMessage += `🔗 <b>Path:</b> <code>${escapeHtml(urlPath)}</code>\n`;
    }
    telegramMessage += `❌ <b>Message:</b> <code>${escapeHtml(message)}</code>\n`;

    if (stack) {
      const trimmedStack = stack.length > 2500 ? `${stack.slice(0, 2500)}...` : stack;
      telegramMessage += `📦 <b>Payload Data:</b>\n<pre>${escapeHtml(trimmedStack)}</pre>\n`;
    }

    telegramMessage += `━━━━━━━━━━━━━━━━━━━━`;

    const res = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: telegramMessage,
        parse_mode: 'HTML',
      }),
    });

    if (!res.ok) {
      console.error('Telegram send error:', res.status, await res.text().catch(() => ''));
    }
  } catch (err) {
    console.error('Telegram send error:', err instanceof Error ? err.message : err);
  }
}
