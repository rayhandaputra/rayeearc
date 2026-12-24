import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, ShieldCheck, Trash2, Users, Wallet, X } from 'lucide-react';
import { moneyApi } from '~/modules/glow/api';
import type { FamilyUserItem, FamilyUsersResponse } from '../types';
import { idr } from './money/format';

export function GlowUserView() {
  const [familyCode, setFamilyCode] = useState('FAM_RAYHAN');
  const [data, setData] = useState<FamilyUsersResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Create / Edit User form
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<FamilyUserItem | null>(null);
  const [name, setName] = useState('');
  const [memberLabel, setMemberLabel] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [tvPin, setTvPin] = useState('1234');
  const [isFamilyAdmin, setIsFamilyAdmin] = useState(false);
  const [saving, setSaving] = useState(false);

  // COA mapping modal/drawer state
  const [mappingUser, setMappingUser] = useState<FamilyUserItem | null>(null);
  const [selectedCoaIds, setSelectedCoaIds] = useState<string[]>([]);
  const [savingMapping, setSavingMapping] = useState(false);

  const loadUsers = useCallback(async (code: string) => {
    setLoading(true);
    setErrorMsg(null);
    const res = await moneyApi.getUsers(code);
    if (res.error) setErrorMsg(res.error);
    if (res.data) setData(res.data);
    setLoading(false);
  }, []);

  useEffect(() => {
    void moneyApi.getMe().then((me) => {
      const code = me.data?.user?.family_code || 'FAM_RAYHAN';
      setFamilyCode(code);
      void loadUsers(code);
    });
  }, [loadUsers]);

  const resetForm = () => {
    setShowForm(false);
    setEditingUser(null);
    setName('');
    setMemberLabel('');
    setEmail('');
    setPassword('');
    setTvPin('1234');
    setIsFamilyAdmin(false);
  };

  const openEdit = (u: FamilyUserItem) => {
    setEditingUser(u);
    setName(u.name);
    setMemberLabel(u.member_label);
    setEmail(u.email);
    setPassword('');
    setTvPin(u.tv_pin ?? '');
    setIsFamilyAdmin(u.is_family_admin);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !memberLabel.trim() || !email.trim()) return;
    setSaving(true);
    setErrorMsg(null);

    const res = editingUser
      ? await moneyApi.updateUser(editingUser.id, {
          name: name.trim(),
          member_label: memberLabel.trim(),
          email: email.trim(),
          ...(password.trim() ? { password: password.trim() } : {}),
          is_family_admin: isFamilyAdmin,
          tv_pin: tvPin.trim() || null,
        })
      : await moneyApi.createUser({
          name: name.trim(),
          member_label: memberLabel.trim(),
          email: email.trim(),
          password: password.trim(),
          family_code: familyCode,
          is_family_admin: isFamilyAdmin,
          tv_pin: tvPin.trim() || null,
        });

    setSaving(false);
    if (res.error) {
      setErrorMsg(res.error);
      return;
    }
    resetForm();
    await loadUsers(familyCode);
  };

  const handleDelete = async (u: FamilyUserItem) => {
    setErrorMsg(null);
    const res = await moneyApi.deleteUser(u.id);
    if (res.error) {
      setErrorMsg(res.error);
      return;
    }
    await loadUsers(familyCode);
  };

  const openMapping = (u: FamilyUserItem) => {
    setMappingUser(u);
    setSelectedCoaIds(u.assigned_coas.map((c) => c.id));
  };

  const toggleCoa = (coaId: string) => {
    setSelectedCoaIds((prev) =>
      prev.includes(coaId) ? prev.filter((id) => id !== coaId) : [...prev, coaId],
    );
  };

  const handleSaveMapping = async () => {
    if (!mappingUser) return;
    setSavingMapping(true);
    setErrorMsg(null);
    const res = await moneyApi.assignUserCoas(mappingUser.id, selectedCoaIds);
    setSavingMapping(false);
    if (res.error) {
      setErrorMsg(res.error);
      return;
    }
    setMappingUser(null);
    await loadUsers(familyCode);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] border border-[#e5ded6] bg-[#f7f4f1] p-5">
        <div>
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-[#2b1e20]" />
            <h1 className="text-[18px] font-semibold text-[#2b1e20]">
              Anggota &amp; Tanggung Jawab Keluarga
            </h1>
            <span className="rounded-full bg-[#efeae4] px-2.5 py-0.5 text-[11px] font-semibold text-[#6c625f]">
              {familyCode}
            </span>
          </div>
          <p className="mt-1 text-[12px] text-[#8b817c]">
            Kelola akun pengelola, mapping dompet &amp; kategori anggaran, serta pantau beban tanggung jawab per anggota.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="flex items-center gap-1.5 rounded-full bg-[#281c1d] px-4 py-2 text-[12px] font-medium text-[#fffcfa] hover:opacity-90"
        >
          <Plus className="h-3.5 w-3.5" />
          Tambah Anggota
        </button>
      </div>

      {errorMsg && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-2.5 text-[12.5px] text-red-700">
          {errorMsg}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-[24px] border border-[#e5ded6] bg-[#faf8f5] p-5 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-semibold text-[#2b1e20]">
              {editingUser ? `Edit ${editingUser.name}` : 'Tambah Anggota Keluarga'}
            </h2>
            <button
              type="button"
              onClick={resetForm}
              className="rounded-full p-1.5 text-[#8b817c] hover:bg-[#efeae4]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
              Nama
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="mis. Rayhan"
                required
                className="rounded-xl border border-[#dfd7cf] bg-white px-3 py-2 text-[12.5px] text-[#2b1e20] outline-none"
              />
            </label>
            <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
              Label / Peran (Freetext)
              <input
                type="text"
                value={memberLabel}
                onChange={(e) => setMemberLabel(e.target.value)}
                placeholder="mis. Suami, Istri, Anak"
                required
                className="rounded-xl border border-[#dfd7cf] bg-white px-3 py-2 text-[12.5px] text-[#2b1e20] outline-none"
              />
            </label>
            <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
              Email Portal
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@rayeearc.local"
                required
                className="rounded-xl border border-[#dfd7cf] bg-white px-3 py-2 text-[12.5px] text-[#2b1e20] outline-none"
              />
            </label>
            <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
              {editingUser ? 'Password Baru (Opsional)' : 'Password'}
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required={!editingUser}
                placeholder="Min. 4 karakter"
                className="rounded-xl border border-[#dfd7cf] bg-white px-3 py-2 text-[12.5px] text-[#2b1e20] outline-none"
              />
            </label>
            <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
              PIN TV (Opsional)
              <input
                type="text"
                value={tvPin}
                onChange={(e) => setTvPin(e.target.value)}
                placeholder="1234"
                className="rounded-xl border border-[#dfd7cf] bg-white px-3 py-2 text-[12.5px] text-[#2b1e20] outline-none"
              />
            </label>
            <label className="flex items-center gap-2 self-end rounded-xl border border-[#dfd7cf] bg-white px-3 py-2 text-[12px] text-[#4a413e]">
              <input
                type="checkbox"
                checked={isFamilyAdmin}
                onChange={(e) => setIsFamilyAdmin(e.target.checked)}
              />
              Admin Keluarga (akses view konsolidasi)
            </label>
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={resetForm}
              className="rounded-xl px-4 py-2 text-[12px] font-medium text-[#6c625f] hover:bg-[#efeae4]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#281c1d] px-5 py-2 text-[12px] font-semibold text-[#fffcfa] disabled:opacity-50"
            >
              {saving ? 'Menyimpan...' : 'Simpan Anggota'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-[13px] text-[#8b817c]">Memuat data anggota...</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {(data?.members ?? []).map((m) => (
            <section
              key={m.id}
              className="flex flex-col gap-3 rounded-[24px] border border-[#e5ded6] bg-[#f7f4f1] p-5 shadow-[0_2px_10px_rgba(40,28,29,0.03)]"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-[16px] font-semibold text-[#2b1e20]">{m.name}</h2>
                    <span className="rounded-full bg-[#281c1d] px-2.5 py-0.5 text-[10.5px] font-medium text-[#fffcfa]">
                      {m.member_label}
                    </span>
                    {m.is_family_admin && (
                      <span className="flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                        <ShieldCheck className="h-3 w-3" />
                        Admin
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-[11.5px] text-[#8b817c]">{m.email}</p>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openMapping(m)}
                    className="flex items-center gap-1 rounded-full border border-[#e3dcd5] bg-white px-2.5 py-1 text-[11px] font-medium text-[#2b1e20] hover:bg-[#efeae4]"
                  >
                    <Wallet className="h-3 w-3" />
                    Mapping Kategori
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(m)}
                    className="rounded-lg p-1.5 text-[#8b817c] hover:bg-white hover:text-[#2b1e20]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(m)}
                    className="rounded-lg p-1.5 text-[#8b817c] hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Responsibility Breakdown */}
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                <div className="rounded-2xl border border-[#e5ded6] bg-[#faf8f5] px-3 py-2">
                  <p className="text-[10px] text-[#8b817c]">Total Dana Dikelola</p>
                  <p className="mt-0.5 text-[13.5px] font-semibold tabular-nums text-[#2b1e20]">
                    {idr(m.responsibilities.total_liquid_assets)}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#e5ded6] bg-[#faf8f5] px-3 py-2">
                  <p className="text-[10px] text-[#8b817c]">Anggaran Dikelola</p>
                  <p className="mt-0.5 text-[13.5px] font-semibold tabular-nums text-[#2b1e20]">
                    {idr(m.responsibilities.total_expense_budget)}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#e5ded6] bg-[#faf8f5] px-3 py-2">
                  <p className="text-[10px] text-[#8b817c]">Safe to Spend</p>
                  <p className="mt-0.5 text-[13.5px] font-semibold tabular-nums text-[#3f8f5f]">
                    {idr(m.responsibilities.safe_to_spend)}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#e5ded6] bg-[#faf8f5] px-3 py-2">
                  <p className="text-[10px] text-[#8b817c]">Tagihan &amp; Cicilan</p>
                  <p className="mt-0.5 text-[13.5px] font-semibold tabular-nums text-[#2b1e20]">
                    {idr(m.responsibilities.total_bills_and_installments)}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#e5ded6] bg-[#faf8f5] px-3 py-2">
                  <p className="text-[10px] text-[#8b817c]">Nafkah Masuk</p>
                  <p className="mt-0.5 text-[13.5px] font-semibold tabular-nums text-[#3f8f5f]">
                    {idr(m.responsibilities.internal_allowance_in)}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#e5ded6] bg-[#faf8f5] px-3 py-2">
                  <p className="text-[10px] text-[#8b817c]">Nafkah Keluar</p>
                  <p className="mt-0.5 text-[13.5px] font-semibold tabular-nums text-[#d97736]">
                    {idr(m.responsibilities.internal_allowance_out)}
                  </p>
                </div>
              </div>

              {/* Assigned COAs */}
              <div>
                <p className="mb-1.5 text-[11px] font-semibold text-[#6c625f]">
                  Dompet &amp; Kategori Dikelola ({m.assigned_coas.length})
                </p>
                {m.assigned_coas.length === 0 ? (
                  <p className="text-[11.5px] text-[#8b817c]">
                    Belum ada dompet/kategori yang di-mapping.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {m.assigned_coas.map((c) => (
                      <span
                        key={c.id}
                        className="rounded-full border border-[#e3dcd5] bg-white px-2.5 py-0.5 text-[11px] text-[#2b1e20]"
                      >
                        {c.name}
                        {c.monthly_budget > 0 ? ` (${idr(c.monthly_budget)})` : ''}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* COA Mapping Modal */}
      {mappingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#281c1d]/35 p-4 backdrop-blur-[1px]">
          <div className="flex max-h-[85vh] w-full max-w-lg flex-col rounded-[24px] border border-[#e5ded6] bg-[#faf8f5] p-5 shadow-2xl">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-[16px] font-semibold text-[#2b1e20]">
                  Mapping Dompet &amp; Kategori: {mappingUser.name} ({mappingUser.member_label})
                </h3>
                <p className="mt-0.5 text-[11.5px] text-[#8b817c]">
                  Pilih dompet &amp; pos anggaran yang menjadi tanggung jawab anggota ini.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMappingUser(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e3dcd5] bg-white text-[#6c625f]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 flex-1 overflow-y-auto pr-1">
              <div className="flex flex-col gap-1.5">
                {(data?.available_coas ?? []).map((c) => {
                  const checked = selectedCoaIds.includes(c.id);
                  return (
                    <label
                      key={c.id}
                      className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-[12px] ${
                        checked
                          ? 'border-[#281c1d] bg-white font-medium text-[#2b1e20]'
                          : 'border-[#e5ded6] bg-[#f7f4f1] text-[#6c625f]'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleCoa(c.id)}
                        />
                        <span>{c.name}</span>
                        <span className="rounded bg-[#efeae4] px-1.5 py-0.5 text-[9.5px]">
                          {c.type}
                        </span>
                      </div>
                      {c.monthly_budget > 0 && (
                        <span className="tabular-nums text-[11px] text-[#8b817c]">
                          {idr(c.monthly_budget)}
                        </span>
                      )}
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 flex justify-end gap-2 border-t border-[#ede7e0] pt-3">
              <button
                type="button"
                onClick={() => setMappingUser(null)}
                className="rounded-xl px-4 py-2 text-[12px] font-medium text-[#6c625f] hover:bg-[#efeae4]"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={savingMapping}
                onClick={() => void handleSaveMapping()}
                className="rounded-xl bg-[#281c1d] px-5 py-2 text-[12px] font-semibold text-[#fffcfa] disabled:opacity-50"
              >
                {savingMapping ? 'Menyimpan...' : 'Simpan Mapping'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
