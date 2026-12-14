import * as Feature from '~/components/features/glow';

/**
 * Sections untuk tab Money — contoh pola split per halaman:
 * route hanya mengimpor dari sini (~/modules/glow/money/sections),
 * bukan langsung ke feature block.
 */
export const GlowMoney = () => Feature.GlowMoney();
