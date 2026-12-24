import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { moneyApi } from '~/modules/glow/api';
import type { CategoryBudgetItem, FamilyMemberOption } from '../../types';
import { idr, parseIdrInt } from './format';

const COLOR_PRESETS = [
  '#3f8f5f',
  '#3d6fb2',
  '#d95c2e',
  '#7a5fd0',
  '#d97736',
  '#ec4899',
  '#6366f1',
  '#6B7280',
];

interface CategoriesDrawerProps {
  open: boolean;
  onClose: () => void;
  year: number;
  month: number;
  totalIncome?: number;
  totalLiquidAssets?: number;
  expenseBudgetTotal?: number;
  savingsTargetTotal?: number;
  monthlyBillsAndInstallments?: number;
  totalAllDebt?: number;
  familyMembers?: FamilyMemberOption[];
  onChanged: () => void;
}

export function CategoriesDrawer({
  open,
  onClose,
  year,
  month,
  totalIncome = 0,
  totalLiquidAssets = 0,
  expenseBudgetTotal = 0,
  savingsTargetTotal = 0,
  monthlyBillsAndInstallments = 0,
  totalAllDebt = 0,
  familyMembers = [],
  onChanged,
}: CategoriesDrawerProps) {
  const [tab, setTab] = useState<'EXPENSE' | 'ASSET' | 'INCOME'>('EXPENSE');
  const [items, setItems] = useState<CategoryBudgetItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Create / Edit Form
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [parentId, setParentId] = useState<string>('');
  const [budgetInput, setBudgetInput] = useState('');
  const [colorHex, setColorHex] = useState('#3f8f5f');
  const [holderUserId, setHolderUserId] = useState<string>('');
  const [isFamilyBudget, setIsFamilyBudget] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    const res = await moneyApi.getCategories({ type: tab, year, month });
    if (res.error) setErrorMsg(res.error);
    if (res.data) setItems(res.data);
    setLoading(false);
  }, [tab, year, month]);

  useEffect(() => {
    if (open) {
      void loadCategories();
    }
  }, [open, loadCategories]);

  if (!open) return null;

  const resetForm = () => {
    setShowForm(false);
    setEditingId(null);
    setName('');
    setParentId('');
    setBudgetInput('');
    setColorHex('#3f8f5f');
    setHolderUserId('');
    setIsFamilyBudget(false);
  };

  const openCreate = () => {
    resetForm();
    setShowForm(true);
  };

  const openEdit = (cat: CategoryBudgetItem) => {
    setEditingId(cat.id);
    setName(cat.name);
    setParentId(cat.parent_id ?? '');
    setBudgetInput(cat.monthly_budget > 0 ? String(cat.monthly_budget) : '');
    setColorHex(cat.color_hex || '#6B7280');
    setHolderUserId(cat.fund_holder_user_id ?? '');
    setIsFamilyBudget(Boolean(cat.is_family_budget));
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    setErrorMsg(null);

    const budgetVal = parseIdrInt(budgetInput);
    const res = editingId
      ? await moneyApi.updateCategory(editingId, {
          name: name.trim(),
          parent_id: parentId || null,
          monthly_budget: budgetVal,
          color_hex: colorHex,
          fund_holder_user_id: holderUserId || null,
          is_family_budget: isFamilyBudget,
        })
      : await moneyApi.createCategory({
          name: name.trim(),
          type: tab,
          parent_id: parentId || null,
          monthly_budget: budgetVal,
          color_hex: colorHex,
          fund_holder_user_id: holderUserId || null,
          is_family_budget: isFamilyBudget,
        });

    setSaving(false);
    if (res.error) {
      setErrorMsg(res.error);
      return;
    }
    resetForm();
    await loadCategories();
    onChanged();
  };

  const handleDelete = async (cat: CategoryBudgetItem) => {
    setErrorMsg(null);
    const res = await moneyApi.deleteCategory(cat.id);
    if (res.error) {
      setErrorMsg(res.error);
      return;
    }
    await loadCategories();
    onChanged();
  };

  const tabTotalBudget = items
    .filter((i) => !i.parent_id)
    .reduce((sum, i) => sum + i.effective_budget, 0);

  const effectiveExpenseBudget = tab === 'EXPENSE' ? tabTotalBudget : expenseBudgetTotal;
  const effectiveSavingsTarget = tab === 'ASSET' ? tabTotalBudget : savingsTargetTotal;
  const totalMonthlyCommitment =
    effectiveExpenseBudget + monthlyBillsAndInstallments + effectiveSavingsTarget;
  const remainingAfterCommitment = totalIncome - totalMonthlyCommitment;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#281c1d]/30 backdrop-blur-[1px]">
      <div className="flex h-full w-full max-w-lg flex-col border-l border-[#e5ded6] bg-[#faf8f5] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#e5ded6] px-5 py-4">
          <div>
            <h3 className="text-[16px] font-semibold text-[#2b1e20]">
              Master Kategori & Anggaran
            </h3>
            <p className="text-[11.5px] text-[#8b817c]">
              Daftar flat dengan induk kategori & akumulasi sub-anggaran bulanan
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e3dcd5] bg-white text-[#6c625f] hover:bg-[#efeae4]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ede7e0] px-5 py-3">
          <div className="flex gap-1 rounded-full border border-[#e3dcd5] bg-[#f7f4f1] p-1">
            {([
              { id: 'EXPENSE', label: 'Anggaran Pengeluaran' },
              { id: 'ASSET', label: 'Dompet & Kantong' },
              { id: 'INCOME', label: 'Kategori Pemasukan' },
            ] as const).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTab(t.id);
                  resetForm();
                }}
                className={`rounded-full px-3 py-1 text-[11.5px] font-medium transition-all ${
                  tab === t.id
                    ? 'bg-[#281c1d] text-[#fffcfa]'
                    : 'text-[#6c625f] hover:text-[#281c1d]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={openCreate}
            className="flex items-center gap-1 rounded-full bg-[#281c1d] px-3 py-1.5 text-[11.5px] font-medium text-[#fffcfa] hover:opacity-90"
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah Kategori
          </button>
        </div>

        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="border-b border-[#ede7e0] bg-[#f7f4f1] px-5 py-3.5"
          >
            <p className="text-[12px] font-semibold text-[#2b1e20]">
              {editingId ? 'Edit Kategori' : 'Tambah Kategori Baru'}
            </p>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nama kategori (mis. WiFi Rumah)"
                required
                className="rounded-xl border border-[#dfd7cf] bg-white px-3 py-1.5 text-[12px] text-[#2b1e20] outline-none"
              />
              <select
                value={parentId}
                onChange={(e) => setParentId(e.target.value)}
                className="rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-1.5 text-[12px] text-[#2b1e20] outline-none"
              >
                <option value="">Tanpa Induk (Kategori Utama)</option>
                {items
                  .filter((i) => i.id !== editingId)
                  .map((i) => (
                    <option key={i.id} value={i.id}>
                      Induk: {i.name}
                    </option>
                  ))}
              </select>
            </div>

            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <select
                value={holderUserId}
                onChange={(e) => setHolderUserId(e.target.value)}
                className="rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-1.5 text-[12px] text-[#2b1e20] outline-none"
              >
                <option value="">Pengelola: Keluarga Bersama</option>
                {familyMembers.map((m) => (
                  <option key={m.id} value={m.id}>
                    Pengelola: {m.name} ({m.member_label})
                  </option>
                ))}
              </select>
              {tab === 'EXPENSE' && (
                <label className="flex items-center gap-2 rounded-xl border border-[#dfd7cf] bg-white px-3 py-1.5 text-[11.5px] text-[#4a413e]">
                  <input
                    type="checkbox"
                    checked={isFamilyBudget}
                    onChange={(e) => setIsFamilyBudget(e.target.checked)}
                  />
                  Anggaran Keluarga (dikelola pengelola)
                </label>
              )}
            </div>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              {tab !== 'INCOME' && (
                <div className="flex flex-col gap-0.5">
                  <input
                    type="text"
                    value={budgetInput}
                    onChange={(e) => setBudgetInput(e.target.value)}
                    placeholder={
                      tab === 'ASSET'
                        ? 'Alokasi / bln (0 = Dompet)'
                        : 'Anggaran / bln (Rp)'
                    }
                    className="w-44 rounded-xl border border-[#dfd7cf] bg-white px-3 py-1.5 text-[12px] tabular-nums text-[#2b1e20] outline-none"
                  />
                  {tab === 'ASSET' && (
                    <span className="text-[10px] text-[#8b817c]">
                      0 = Dompet operasional · &gt;0 = Kantong beralokasi
                    </span>
                  )}
                </div>
              )}

              <div className="flex items-center gap-1.5">
                {COLOR_PRESETS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColorHex(c)}
                    className={`h-5 w-5 rounded-full border-2 transition-transform ${
                      colorHex === c ? 'scale-110 border-[#281c1d]' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>

              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg px-2.5 py-1 text-[11.5px] font-medium text-[#7b706b] hover:bg-[#ece6e0]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#281c1d] px-3 py-1 text-[11.5px] font-medium text-[#fffcfa] disabled:opacity-50"
                >
                  {saving ? '...' : 'Simpan'}
                </button>
              </div>
            </div>
          </form>
        )}

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {errorMsg && (
            <div className="mb-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">
              {errorMsg}
            </div>
          )}

          {tab !== 'INCOME' && (
            <div className="mb-3 rounded-2xl border border-[#e5ded6] bg-white p-3.5">
              <div className="flex items-center justify-between text-[11.5px] text-[#6c625f]">
                <span>Total Pemasukan Bulan Ini</span>
                <span className="font-semibold tabular-nums text-[#3f8f5f]">{idr(totalIncome)}</span>
              </div>
              <div className="mt-1 flex items-center justify-between text-[11.5px] text-[#6c625f]">
                <span>Total Saldo Dompet & Kas</span>
                <span className="font-semibold tabular-nums text-[#2b1e20]">
                  {idr(totalLiquidAssets)}
                </span>
              </div>
              <div className="mt-1.5 flex items-center justify-between text-[11.5px] text-[#6c625f]">
                <span>Anggaran Operasional</span>
                <span className="font-medium tabular-nums text-[#2b1e20]">
                  {idr(effectiveExpenseBudget)}
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between text-[11.5px] text-[#6c625f]">
                <span>Cicilan & Tagihan Bulan Ini</span>
                <span className="font-medium tabular-nums text-[#2b1e20]">
                  {idr(monthlyBillsAndInstallments)}
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between text-[11.5px] text-[#6c625f]">
                <span>Alokasi Kantong (Transfer)</span>
                <span className="font-medium tabular-nums text-[#2b1e20]">
                  {idr(effectiveSavingsTarget)}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between border-t border-[#ede7e0] pt-2">
                <span className="text-[12px] font-semibold text-[#2b1e20]">
                  Total Komitmen Bulanan
                </span>
                <strong className="text-[14px] tabular-nums text-[#2b1e20]">
                  {idr(totalMonthlyCommitment)}
                </strong>
              </div>
              <div className="mt-1 flex items-center justify-between text-[11.5px]">
                <span className="text-[#6c625f]">Sisa Pemasukan (Bebas)</span>
                <strong
                  className={`tabular-nums ${
                    remainingAfterCommitment < 0 ? 'text-red-600' : 'text-[#3f8f5f]'
                  }`}
                >
                  {idr(remainingAfterCommitment)}
                </strong>
              </div>
              {totalAllDebt > 0 && (
                <div className="mt-1.5 flex items-center justify-between border-t border-[#ede7e0] pt-1.5 text-[11px] text-[#d97736]">
                  <span>Total Sisa Hutang (Semua Tenor)</span>
                  <strong className="tabular-nums">{idr(totalAllDebt)}</strong>
                </div>
              )}
            </div>
          )}

          {loading ? (
            <p className="text-[12.5px] text-[#8b817c]">Memuat kategori...</p>
          ) : items.length === 0 ? (
            <p className="text-[12.5px] text-[#8b817c]">Belum ada kategori aktif.</p>
          ) : (
            <div className="flex flex-col gap-2.5">
              {items.map((cat) => {
                const ratio =
                  cat.effective_budget > 0
                    ? Math.min(100, Math.round((cat.actual_spent / cat.effective_budget) * 100))
                    : 0;
                const overBudget =
                  cat.effective_budget > 0 && cat.actual_spent > cat.effective_budget;

                return (
                  <div
                    key={cat.id}
                    className="rounded-2xl border border-[#e5ded6] bg-white p-3.5 shadow-[0_1px_3px_rgba(40,28,29,0.02)]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: cat.color_hex }}
                          />
                          <span className="text-[13px] font-semibold text-[#2b1e20]">
                            {cat.name}
                          </span>
                          {cat.parent_name && (
                            <span className="rounded-full bg-[#f2ede7] px-2 py-0.5 text-[10px] font-medium text-[#6c625f]">
                              Induk: {cat.parent_name}
                            </span>
                          )}
                          {tab === 'ASSET' && !cat.is_parent && (
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                                cat.effective_budget > 0
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-[#f2ede7] text-[#6c625f]'
                              }`}
                            >
                              {cat.effective_budget > 0 ? 'Kantong Alokasi' : 'Dompet'}
                            </span>
                          )}
                          {cat.fund_holder_label && (
                            <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-medium text-sky-800">
                              Pengelola: {cat.fund_holder_label}
                            </span>
                          )}
                          {cat.is_family_budget && (
                            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
                              Anggaran Keluarga
                            </span>
                          )}
                          {cat.is_parent && (
                            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-800">
                              Total sub-anggaran: {idr(cat.effective_budget)}
                            </span>
                          )}
                        </div>

                        {tab !== 'INCOME' && (
                          <div className="mt-2">
                            <div className="flex items-center justify-between text-[11px] text-[#8b817c]">
                              <span>
                                {tab === 'ASSET' ? 'Saldo' : 'Terpakai'}{' '}
                                <strong className={tab === 'EXPENSE' && overBudget ? 'text-red-600' : 'text-[#2b1e20]'}>
                                  {idr(cat.actual_spent)}
                                </strong>
                              </span>
                              <span className="tabular-nums">
                                {cat.effective_budget > 0
                                  ? `${idr(cat.effective_budget)} / bln`
                                  : tab === 'ASSET'
                                    ? 'Dompet operasional'
                                    : 'Tanpa batas'}
                              </span>
                            </div>
                            {cat.effective_budget > 0 && (
                              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#ede7e0]">
                                <div
                                  className="h-full rounded-full transition-all"
                                  style={{
                                    width: `${ratio}%`,
                                    backgroundColor: tab === 'EXPENSE' && overBudget ? '#dc2626' : cat.color_hex,
                                  }}
                                />
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(cat)}
                          aria-label={`Edit ${cat.name}`}
                          className="rounded-lg p-1.5 text-[#8b817c] hover:bg-[#f7f4f1] hover:text-[#2b1e20]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(cat)}
                          aria-label={`Hapus ${cat.name}`}
                          className="rounded-lg p-1.5 text-[#8b817c] hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
