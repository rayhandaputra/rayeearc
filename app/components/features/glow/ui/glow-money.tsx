import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import type { MoneyCategoryId, MoneyCategoryMeta } from '../types';
import type { GlowKey } from '~/modules/glow/i18n';
import { GLOW_TODAY, toGlowDateKey, useGlowStore } from './glow-context';
import { useGlowI18n } from './glow-i18n';

// Kategori + warna adalah concern presentasi, jadi milik feature layer
// (bukan modul modules/glow/money yang hanya memegang data seed).
const MONEY_CATEGORIES: MoneyCategoryMeta[] = [
  { id: 'groceries', label: 'Groceries', color: '#3f8f5f' },
  { id: 'rent', label: 'Rent', color: '#3d6fb2' },
  { id: 'gas', label: 'Gas', color: '#d95c2e' },
  { id: 'bills', label: 'Bills & subscriptions', color: '#7a5fd0' },
  { id: 'loans', label: 'Loans & credit cards', color: '#d97736' },
  { id: 'fun', label: 'Fun & entertainment', color: '#d95c8f' },
  { id: 'clothes', label: 'Clothes', color: '#c3a15f' },
  { id: 'other', label: 'Other', color: '#8b817c' },
];

const usd = (n: number) =>
  n.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: n % 1 === 0 ? 0 : 2,
  });

const dateFmt = (key: string) =>
  new Date(`${key}T00:00:00`).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

const MONEY_CATEGORY_KEYS: Record<MoneyCategoryId, GlowKey> = {
  groceries: 'moneyCategory.groceries',
  rent: 'moneyCategory.rent',
  gas: 'moneyCategory.gas',
  bills: 'moneyCategory.bills',
  loans: 'moneyCategory.loans',
  fun: 'moneyCategory.fun',
  clothes: 'moneyCategory.clothes',
  other: 'moneyCategory.other',
};

export function GlowMoneyView() {
  const { state, addMoneyExpense, addMoneyBill, addMoneyIncome } = useGlowStore();
  const { t, formatDate } = useGlowI18n();
  const dateFmt = (key: string) =>
    formatDate(new Date(`${key}T00:00:00`), {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });

  const [period, setPeriod] = useState<'month' | 'week'>('month');
  const [monthOffset, setMonthOffset] = useState(0);
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [expenseDate, setExpenseDate] = useState(toGlowDateKey(GLOW_TODAY));
  const [category, setCategory] = useState<MoneyCategoryId>('groceries');
  const [addingBill, setAddingBill] = useState(false);
  const [billTitle, setBillTitle] = useState('');
  const [billAmount, setBillAmount] = useState('');
  const [billDue, setBillDue] = useState(toGlowDateKey(GLOW_TODAY));
  const [billCategory, setBillCategory] = useState<MoneyCategoryId>('bills');
  const [addingIncome, setAddingIncome] = useState(false);
  const [incomeSource, setIncomeSource] = useState('Art');
  const [incomeAmount, setIncomeAmount] = useState('');
  const [incomeDate, setIncomeDate] = useState(toGlowDateKey(GLOW_TODAY));

  const viewMonth = useMemo(() => {
    const d = new Date(GLOW_TODAY.getFullYear(), GLOW_TODAY.getMonth() + monthOffset, 1);
    return d;
  }, [monthOffset]);
  const monthPrefix = `${viewMonth.getFullYear()}-${`${viewMonth.getMonth() + 1}`.padStart(2, '0')}`;

  const monthIncomes = state.moneyIncomes.filter((i) => i.date.startsWith(monthPrefix));
  const monthBills = state.moneyBills.filter((b) => b.dueDate.startsWith(monthPrefix));
  const monthExpenses = state.moneyExpenses.filter((e) => e.date.startsWith(monthPrefix));

  const incomeTotal = monthIncomes.reduce((s, i) => s + i.amount, 0);
  const billsTotal = monthBills.reduce((s, b) => s + b.amount, 0);
  const expensesTotal = monthExpenses.reduce((s, e) => s + e.amount, 0);
  const spent = billsTotal + expensesTotal;
  const left = incomeTotal - spent;

  const sourceTotals = useMemo(() => {
    const map = new Map<string, number>();
    for (const i of monthIncomes) map.set(i.source, (map.get(i.source) ?? 0) + i.amount);
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [monthIncomes]);

  const spentByCategory = useMemo(() => {
    const map = new Map<MoneyCategoryId, number>();
    for (const b of monthBills) map.set(b.category, (map.get(b.category) ?? 0) + b.amount);
    for (const e of monthExpenses)
      map.set(e.category, (map.get(e.category) ?? 0) + e.amount);
    return map;
  }, [monthBills, monthExpenses]);

  const categoryList = [...spentByCategory.entries()].sort((a, b) => b[1] - a[1]);

  const categoryMeta = (id: MoneyCategoryId) =>
    MONEY_CATEGORIES.find((c) => c.id === id) ?? { id, label: id, color: '#8b817c' };

  const submitExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const value = Number(amount.replace(/[^0-9.]/g, ''));
    if (!value || value <= 0) return;
    addMoneyExpense(value, note.trim(), expenseDate, category);
    setAmount('');
    setNote('');
  };

  const submitBill = (e: React.FormEvent) => {
    e.preventDefault();
    const value = Number(billAmount.replace(/[^0-9.]/g, ''));
    const trimmed = billTitle.trim();
    if (!trimmed || !value) return;
    addMoneyBill(trimmed, value, billCategory, billDue);
    setBillTitle('');
    setBillAmount('');
    setAddingBill(false);
  };

  const submitIncome = (e: React.FormEvent) => {
    e.preventDefault();
    const value = Number(incomeAmount.replace(/[^0-9.]/g, ''));
    if (!value) return;
    addMoneyIncome(incomeSource.trim() || 'Other', value, incomeDate);
    setIncomeAmount('');
    setAddingIncome(false);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1 rounded-full border border-[#e3dcd5] bg-[#f7f4f1] p-1">
          {(['month', 'week'] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPeriod(p)}
              className={`rounded-full px-3.5 py-1 text-[12px] font-medium capitalize transition-all ${
                period === p
                  ? 'bg-[#281c1d] text-[#fffcfa] shadow-[0_1px_4px_rgba(40,28,29,0.18)]'
                  : 'text-[#6c625f] hover:text-[#281c1d]'
              }`}
            >
              {t(`money.period.${p}` as GlowKey)}
            </button>
          ))}
        </div>
        <button
          type="button"
          aria-label={t('common.previousMonth')}
          onClick={() => setMonthOffset((v) => v - 1)}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e3dcd5] bg-[#faf8f5] text-[#6c625f] transition-colors hover:bg-[#efeae4]"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="text-[18px] font-semibold text-[#2b1e20]">
          {formatDate(viewMonth, { month: 'long', year: 'numeric' })}
        </span>
        <button
          type="button"
          aria-label={t('common.nextMonth')}
          onClick={() => setMonthOffset((v) => v + 1)}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e3dcd5] bg-[#faf8f5] text-[#6c625f] transition-colors hover:bg-[#efeae4]"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <section className="rounded-[24px] border border-[#e5ded6] bg-[#f7f4f1] p-5 shadow-[0_2px_10px_rgba(40,28,29,0.03)]">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[220px_1fr]">
          <div>
            <p className="text-[12px] font-medium text-[#6c625f]">{t('money.leftThisMonth')}</p>
            <p className="mt-1 text-[34px] font-semibold leading-none text-[#2b1e20]">
              {usd(left)}
            </p>
            <p className="mt-2 text-[11.5px] text-[#8b817c]">
              {t('money.income')} {usd(incomeTotal)} — {t('money.spent', { defaultValue: 'spent' })} {usd(spent)}
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {sourceTotals.map(([source, value]) => (
                <div
                  key={source}
                  className="rounded-2xl border border-[#e5ded6] bg-[#faf8f5] px-3.5 py-2.5"
                >
                  <p className="text-[10.5px] font-medium text-[#8b817c]">{source}</p>
                  <p className="mt-0.5 text-[14px] font-semibold tabular-nums text-[#2b1e20]">
                    {usd(value)}
                  </p>
                </div>
              ))}
              <div className="rounded-2xl border border-[#e5ded6] bg-[#faf8f5] px-3.5 py-2.5">
                <p className="text-[10.5px] font-medium text-[#8b817c]">{t('money.bills')}</p>
                <p className="mt-0.5 text-[14px] font-semibold tabular-nums text-[#2b1e20]">
                  {usd(billsTotal)}
                </p>
              </div>
              <div className="rounded-2xl border border-[#e5ded6] bg-[#faf8f5] px-3.5 py-2.5">
                <p className="text-[10.5px] font-medium text-[#8b817c]">{t('money.spending')}</p>
                <p className="mt-0.5 text-[14px] font-semibold tabular-nums text-[#2b1e20]">
                  {usd(expensesTotal)}
                </p>
              </div>
            </div>

            {incomeTotal > 0 && (
              <>
                <div className="flex h-3 w-full overflow-hidden rounded-full bg-[#e5ded6]">
                  {categoryList.map(([id, value]) => (
                    <div
                      key={id}
                      style={{
                        width: `${(value / incomeTotal) * 100}%`,
                        backgroundColor: categoryMeta(id).color,
                      }}
                    />
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  {categoryList.map(([id, value]) => (
                    <span key={id} className="flex items-center gap-1.5 text-[10.5px] text-[#6c625f]">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: categoryMeta(id).color }}
                      />
                      {t(MONEY_CATEGORY_KEYS[id])} {usd(value)}
                    </span>
                  ))}
                  <span className="flex items-center gap-1.5 text-[10.5px] text-[#6c625f]">
                    <span className="h-2 w-2 rounded-full bg-[#e5ded6]" />
                    {t('money.left')} {usd(left)}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-3">
        <div className="flex flex-col gap-4">
          <section className="rounded-[24px] border border-[#e5ded6] bg-[#f7f4f1] p-5 shadow-[0_2px_10px_rgba(40,28,29,0.03)]">
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-semibold text-[#2b1e20]">{t('money.spending')}</h2>
              <span className="text-[12px] font-medium tabular-nums text-[#8b817c]">
                {usd(expensesTotal)}
              </span>
            </div>

            <form onSubmit={submitExpense} className="mt-3 flex flex-col gap-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder={t('money.amountPlaceholder')}
                  className="w-28 rounded-xl border border-[#dfd7cf] bg-white px-3 py-2 text-[12.5px] tabular-nums text-[#2b1e20] outline-none focus:border-[#281c1d]"
                />
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={t('money.whatFor')}
                  className="min-w-0 flex-1 rounded-xl border border-[#dfd7cf] bg-white px-3 py-2 text-[12.5px] text-[#2b1e20] outline-none focus:border-[#281c1d]"
                />
              </div>
              <input
                type="date"
                value={expenseDate}
                onChange={(e) => setExpenseDate(e.target.value)}
                className="rounded-xl border border-[#dfd7cf] bg-white px-3 py-2 text-[12.5px] text-[#2b1e20] outline-none focus:border-[#281c1d]"
              />
              <div className="flex flex-wrap gap-1.5">
                {MONEY_CATEGORIES.map((c) => {
                  const active = category === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCategory(c.id)}
                      className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-medium transition-all ${
                        active
                          ? 'bg-[#281c1d] text-[#fffcfa] shadow-[0_1px_4px_rgba(40,28,29,0.18)]'
                          : 'border border-[#e3dcd5] bg-[#faf8f5] text-[#4a413e] hover:bg-[#efeae4]'
                      }`}
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: c.color }}
                      />
                      {t(MONEY_CATEGORY_KEYS[c.id])}
                    </button>
                  );
                })}
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-[#281c1d] py-2.5 text-[13px] font-semibold text-[#fffcfa] transition-transform hover:scale-[1.01]"
              >
                {t('money.addExpense')}
              </button>
            </form>

            {monthExpenses.length === 0 ? (
              <p className="mt-3 text-[12px] text-[#8b817c]">{t('money.noExpenses')}</p>
            ) : (
              <ul className="mt-3 divide-y divide-[#ede7e0]/80">
                {monthExpenses.map((e) => (
                  <li
                    key={e.id}
                    className="flex items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[12.5px] font-medium text-[#2b1e20]">
                        {e.note ?? t(MONEY_CATEGORY_KEYS[e.category])}
                      </p>
                      <p className="text-[10.5px] text-[#a09690]">
                        {t(MONEY_CATEGORY_KEYS[e.category])} · {dateFmt(e.date)}
                      </p>
                    </div>
                    <span className="text-[12.5px] font-semibold tabular-nums text-[#2b1e20]">
                      {usd(e.amount)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-[24px] border border-[#e5ded6] bg-[#f7f4f1] p-5 shadow-[0_2px_10px_rgba(40,28,29,0.03)]">
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-semibold text-[#2b1e20]">{t('money.whereItWent')}</h2>
              <span className="rounded-full border border-[#e3dcd5] bg-[#faf8f5] px-3 py-1 text-[11px] font-medium text-[#4a413e]">
                {t('money.categories')}
              </span>
            </div>
            {categoryList.length === 0 ? (
              <p className="mt-3 text-[12px] text-[#8b817c]">{t('money.nothingSpent')}</p>
            ) : (
              <ul className="mt-3 divide-y divide-[#ede7e0]/80">
                {categoryList.map(([id, value]) => (
                  <li key={id} className="flex items-center gap-2.5 py-2 first:pt-0 last:pb-0">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: categoryMeta(id).color }}
                    />
                    <span className="min-w-0 flex-1 truncate text-[12px] font-medium text-[#2b1e20]">
                      {t(MONEY_CATEGORY_KEYS[id])}
                    </span>
                    <span className="text-[11px] tabular-nums text-[#a09690]">
                      {Math.round((value / spent) * 100)}%
                    </span>
                    <span className="w-20 text-right text-[12px] font-semibold tabular-nums text-[#2b1e20]">
                      {usd(value)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <section className="rounded-[24px] border border-[#e5ded6] bg-[#f7f4f1] p-5 shadow-[0_2px_10px_rgba(40,28,29,0.03)]">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[16px] font-semibold text-[#2b1e20]">{t('money.monthlyBills')}</h2>
            <div className="flex items-center gap-2">
              <span className="text-[12px] font-medium tabular-nums text-[#8b817c]">
                {usd(billsTotal)}
              </span>
              <button
                type="button"
                onClick={() => setAddingBill((v) => !v)}
                aria-label={t('money.addBill')}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-[#281c1d] text-[#fffcfa] transition-transform hover:scale-105"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {addingBill && (
            <form onSubmit={submitBill} className="mt-3 flex flex-col gap-2 rounded-2xl border border-[#e2dad1] bg-[#faf8f5] p-3">
              <input
                type="text"
                value={billTitle}
                onChange={(e) => setBillTitle(e.target.value)}
                placeholder={t('money.billTitle')}
                autoFocus
                className="rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-1.5 text-xs text-[#2b1e20] outline-none focus:border-[#281c1d]"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={billAmount}
                  onChange={(e) => setBillAmount(e.target.value)}
                  placeholder={t('money.amountPlaceholder')}
                  className="w-24 rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-1.5 text-xs tabular-nums text-[#2b1e20] outline-none focus:border-[#281c1d]"
                />
                <input
                  type="date"
                  value={billDue}
                  onChange={(e) => setBillDue(e.target.value)}
                  className="min-w-0 flex-1 rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-1.5 text-xs text-[#2b1e20] outline-none focus:border-[#281c1d]"
                />
              </div>
              <select
                value={billCategory}
                onChange={(e) => setBillCategory(e.target.value as MoneyCategoryId)}
                className="rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-1.5 text-xs text-[#2b1e20] outline-none focus:border-[#281c1d]"
              >
                {MONEY_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {t(MONEY_CATEGORY_KEYS[c.id])}
                  </option>
                ))}
              </select>
              <div className="flex justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => setAddingBill(false)}
                  className="rounded-lg px-2.5 py-1 text-xs font-medium text-[#7b706b] hover:bg-[#ece6e0]"
                >
                  {t('money.cancel')}
                </button>
                <button type="submit" className="rounded-lg bg-[#281c1d] px-3 py-1 text-xs font-medium text-[#fffcfa]">
                  {t('money.add')}
                </button>
              </div>
            </form>
          )}

          <ul className="mt-3 divide-y divide-[#ede7e0]/80">
            {monthBills
              .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
              .map((b) => (
                <li key={b.id} className="flex items-center gap-2.5 py-2.5 first:pt-0 last:pb-0">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: categoryMeta(b.category).color }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-medium text-[#2b1e20]">{b.title}</p>
                    <p className="text-[10.5px] text-[#a09690]">
                      {t(MONEY_CATEGORY_KEYS[b.category])} · Due {dateFmt(b.dueDate)}
                    </p>
                  </div>
                  <span className="text-[12.5px] font-semibold tabular-nums text-[#2b1e20]">
                    {usd(b.amount)}
                  </span>
                </li>
              ))}
          </ul>
        </section>

        <section className="rounded-[24px] border border-[#e5ded6] bg-[#f7f4f1] p-5 shadow-[0_2px_10px_rgba(40,28,29,0.03)]">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[16px] font-semibold text-[#2b1e20]">{t('money.income')}</h2>
            <div className="flex items-center gap-2">
              <span className="text-[12px] font-medium tabular-nums text-[#8b817c]">
                {usd(incomeTotal)}
              </span>
              <button
                type="button"
                onClick={() => setAddingIncome((v) => !v)}
                aria-label={t('money.addIncome')}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-[#281c1d] text-[#fffcfa] transition-transform hover:scale-105"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {addingIncome && (
            <form onSubmit={submitIncome} className="mt-3 flex flex-col gap-2 rounded-2xl border border-[#e2dad1] bg-[#faf8f5] p-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={incomeSource}
                  onChange={(e) => setIncomeSource(e.target.value)}
                  placeholder={t('money.source')}
                  className="w-24 rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-1.5 text-xs text-[#2b1e20] outline-none focus:border-[#281c1d]"
                />
                <input
                  type="text"
                  value={incomeAmount}
                  onChange={(e) => setIncomeAmount(e.target.value)}
                  placeholder={t('money.amountPlaceholder')}
                  className="min-w-0 flex-1 rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-1.5 text-xs tabular-nums text-[#2b1e20] outline-none focus:border-[#281c1d]"
                />
              </div>
              <input
                type="date"
                value={incomeDate}
                onChange={(e) => setIncomeDate(e.target.value)}
                className="rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-1.5 text-xs text-[#2b1e20] outline-none focus:border-[#281c1d]"
              />
              <div className="flex justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => setAddingIncome(false)}
                  className="rounded-lg px-2.5 py-1 text-xs font-medium text-[#7b706b] hover:bg-[#ece6e0]"
                >
                  {t('money.cancel')}
                </button>
                <button type="submit" className="rounded-lg bg-[#281c1d] px-3 py-1 text-xs font-medium text-[#fffcfa]">
                  {t('money.add')}
                </button>
              </div>
            </form>
          )}

          <ul className="mt-3 divide-y divide-[#ede7e0]/80">
            {monthIncomes
              .sort((a, b) => a.date.localeCompare(b.date))
              .map((i) => (
                <li key={i.id} className="flex items-center gap-2.5 py-2.5 first:pt-0 last:pb-0">
                  <span className="shrink-0 rounded-md bg-[#efeae4] px-1.5 py-0.5 text-[10px] font-semibold text-[#6c625f]">
                    {i.source}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-medium text-[#2b1e20]">{t('money.paycheck')}</p>
                    <p className="text-[10.5px] text-[#a09690]">{dateFmt(i.date)}</p>
                  </div>
                  <span className="text-[12.5px] font-semibold tabular-nums text-[#2b1e20]">
                    {usd(i.amount)}
                  </span>
                </li>
              ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
