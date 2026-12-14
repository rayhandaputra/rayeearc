import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import type { ErpInitialPayload, ErpMemberRow } from '../types';

interface ErpContextValue {
  initial: ErpInitialPayload;
  query: string;
  setQuery: (q: string) => void;
  activeFilter: string;
  setActiveFilter: (f: string) => void;
  filteredMembers: ErpMemberRow[];
}

const ErpContext = createContext<ErpContextValue | null>(null);

export function ErpProvider({
  initial,
  children,
}: {
  initial: ErpInitialPayload;
  children: ReactNode;
}) {
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('semua');

  const filteredMembers = useMemo(() => {
    return initial.members.filter((m) => {
      const q = query.trim().toLowerCase();
      const matchQuery =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.code.toLowerCase().includes(q) ||
        m.phone.includes(q);

      let matchTab = true;
      if (activeFilter === 'aktif') matchTab = m.status === 'Aktif';
      else if (activeFilter === 'belum-bayar') matchTab = m.payment === 'Belum Bayar';
      else if (activeFilter === 'daftar-mandiri') matchTab = Boolean(m.selfRegistered);
      else if (activeFilter === 'perpanjang') matchTab = Boolean(m.needsRenewal);
      else if (activeFilter === 'segera-habis') matchTab = Boolean(m.expiringSoon);

      return matchQuery && matchTab;
    });
  }, [initial.members, query, activeFilter]);

  return (
    <ErpContext.Provider
      value={{
        initial,
        query,
        setQuery,
        activeFilter,
        setActiveFilter,
        filteredMembers,
      }}
    >
      {children}
    </ErpContext.Provider>
  );
}

export function useErpStore() {
  const ctx = useContext(ErpContext);
  if (!ctx) throw new Error('useErpStore must be used inside ErpProvider');
  return ctx;
}
