import React, { createContext, useContext, useMemo, useState, useCallback, useEffect } from 'react';
import { BRANCHES } from '../data/branches';
import { CAMPAIGNS } from '../data/campaignsAndUses';
import type {
  BagItem,
  BookingPerson,
  BranchId,
  BranchModel,
  CampaignOffer,
  DiscountBreakdown,
  SavedReservation,
} from '../types/models';
import { calculateBillBreakdown, getActiveCampaign } from '../controllers/pricingController';
import { loadReservationsLocal, saveReservationsLocal } from '../controllers/passController';

interface ToastState {
  id: number;
  message: string;
}

interface SalonContextValue {
  branches: BranchModel[];
  activeBranchId: BranchId;
  activeBranch: BranchModel;
  setActiveBranchId: (id: BranchId) => void;
  activeCampaign: CampaignOffer | null;
  demoShowCampaign: boolean;
  setDemoShowCampaign: (v: boolean) => void;

  people: BookingPerson[];
  activePersonId: string;
  activePerson: BookingPerson;
  setActivePersonId: (id: string) => void;
  addPerson: (customLabel?: string) => string;
  renamePerson: (id: string, label: string) => void;
  removePerson: (id: string) => void;

  addItemToPerson: (item: Omit<BagItem, 'uid'>, personId?: string) => void;
  toggleItemForPerson: (item: Omit<BagItem, 'uid'>, personId?: string) => void;
  removeItemFromPerson: (personId: string, uid: string) => void;
  clearAllBags: () => void;

  totalItemsCount: number;
  isOffPeakShift: boolean;
  setIsOffPeakShift: (v: boolean) => void;
  includeFeedbackPerk: boolean;
  setIncludeFeedbackPerk: (v: boolean) => void;
  pricing: DiscountBreakdown;

  isDrawerOpen: boolean;
  setIsDrawerOpen: (open: boolean) => void;

  reservations: SavedReservation[];
  activePassCount: number;
  lastReservation: SavedReservation | null;
  confirmReservation: (res: SavedReservation) => void;
  cancelReservation: (passId: string) => void;

  toast: ToastState | null;
  showToast: (message: string) => void;
}

const SalonContext = createContext<SalonContextValue | null>(null);

const makeUid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

const INITIAL_PEOPLE: BookingPerson[] = [{ id: 'p-1', label: 'Person 1', items: [] }];

export function SalonProvider({ children }: { children: React.ReactNode }) {
  const [activeBranchId, setActiveBranchIdState] = useState<BranchId>(() => {
    try {
      const saved = localStorage.getItem('aniq_branch_id') as BranchId | null;
      if (saved && BRANCHES.some((b) => b.id === saved)) return saved;
    } catch {
      // noop
    }
    return 'kothapet';
  });

  const [people, setPeople] = useState<BookingPerson[]>(INITIAL_PEOPLE);
  const [activePersonId, setActivePersonId] = useState<string>('p-1');
  const [demoShowCampaign, setDemoShowCampaign] = useState<boolean>(true);
  const [isOffPeakShift, setIsOffPeakShift] = useState<boolean>(false);
  const [includeFeedbackPerk, setIncludeFeedbackPerk] = useState<boolean>(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const [reservations, setReservations] = useState<SavedReservation[]>(() => loadReservationsLocal());
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback((message: string) => {
    const id = Date.now();
    setToast({ id, message });
    window.setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 2800);
  }, []);

  const setActiveBranchId = useCallback(
    (id: BranchId) => {
      setActiveBranchIdState(id);
      try {
        localStorage.setItem('aniq_branch_id', id);
      } catch {
        // noop
      }
      const match = BRANCHES.find((b) => b.id === id);
      if (match) showToast(`Branch set to ${match.name}`);
    },
    [showToast]
  );

  const activeBranch = useMemo(
    () => BRANCHES.find((b) => b.id === activeBranchId) ?? BRANCHES[0],
    [activeBranchId]
  );

  const activeCampaign = useMemo(() => {
    if (!demoShowCampaign) return null;
    return getActiveCampaign(CAMPAIGNS, activeBranchId);
  }, [demoShowCampaign, activeBranchId]);

  const activePerson = useMemo(
    () => people.find((p) => p.id === activePersonId) ?? people[0],
    [people, activePersonId]
  );

  const addPerson = useCallback(
    (customLabel?: string) => {
      const nextNum = people.length + 1;
      const newId = `p-${Date.now().toString(36)}`;
      const label = customLabel?.trim() || `Person ${nextNum}`;
      setPeople((prev) => [...prev, { id: newId, label, items: [] }]);
      setActivePersonId(newId);
      showToast(`Added ${label} — extra guest savings unlocked`);
      return newId;
    },
    [people.length, showToast]
  );

  const renamePerson = useCallback((id: string, label: string) => {
    setPeople((prev) =>
      prev.map((p) => (p.id === id ? { ...p, label: label.trim() || p.label } : p))
    );
  }, []);

  const removePerson = useCallback(
    (id: string) => {
      setPeople((prev) => {
        if (prev.length <= 1) return prev;
        const filtered = prev.filter((p) => p.id !== id);
        if (activePersonId === id) {
          setActivePersonId(filtered[0].id);
        }
        return filtered;
      });
    },
    [activePersonId]
  );

  const addItemToPerson = useCallback(
    (item: Omit<BagItem, 'uid'>, personId?: string) => {
      const targetId = personId ?? activePersonId;
      const targetLabel = people.find((p) => p.id === targetId)?.label ?? 'Person 1';
      setPeople((prev) =>
        prev.map((p) =>
          p.id === targetId ? { ...p, items: [...p.items, { ...item, uid: makeUid() }] } : p
        )
      );
      showToast(`Added “${item.name}” for ${targetLabel}`);
    },
    [activePersonId, people, showToast]
  );

  const toggleItemForPerson = useCallback(
    (item: Omit<BagItem, 'uid'>, personId?: string) => {
      const targetId = personId ?? activePersonId;
      const targetPerson = people.find((p) => p.id === targetId);
      const exists = targetPerson?.items.find((it) => it.refId === item.refId);
      if (exists) {
        setPeople((prev) =>
          prev.map((p) =>
            p.id === targetId
              ? { ...p, items: p.items.filter((it) => it.refId !== item.refId) }
              : p
          )
        );
        showToast(`Removed “${item.name}” from ${targetPerson?.label ?? 'Person 1'}`);
      } else {
        addItemToPerson(item, targetId);
      }
    },
    [activePersonId, addItemToPerson, people, showToast]
  );

  const removeItemFromPerson = useCallback((personId: string, uid: string) => {
    setPeople((prev) =>
      prev.map((p) =>
        p.id === personId ? { ...p, items: p.items.filter((it) => it.uid !== uid) } : p
      )
    );
  }, []);

  const clearAllBags = useCallback(() => {
    setPeople([{ id: 'p-1', label: 'Person 1', items: [] }]);
    setActivePersonId('p-1');
    setIsOffPeakShift(false);
  }, []);

  const totalItemsCount = useMemo(
    () => people.reduce((sum, p) => sum + p.items.length, 0),
    [people]
  );

  const pricing = useMemo(
    () =>
      calculateBillBreakdown({
        people,
        campaign: activeCampaign,
        isOffPeakShift,
        includeFeedbackPerk,
      }),
    [people, activeCampaign, isOffPeakShift, includeFeedbackPerk]
  );

  const confirmReservation = useCallback((res: SavedReservation) => {
    setReservations((prev) => {
      const next = [res, ...prev];
      saveReservationsLocal(next);
      return next;
    });
  }, []);

  const cancelReservation = useCallback(
    (passId: string) => {
      setReservations((prev) => {
        const next = prev.map((r) => (r.passId === passId ? { ...r, status: 'Cancelled' as const } : r));
        saveReservationsLocal(next);
        return next;
      });
      showToast(`Reservation ${passId} cancelled`);
    },
    [showToast]
  );

  const activePassCount = useMemo(
    () => reservations.filter((r) => r.status !== 'Cancelled').length,
    [reservations]
  );

  const lastReservation = reservations[0] ?? null;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <SalonContext.Provider
      value={{
        branches: BRANCHES,
        activeBranchId,
        activeBranch,
        setActiveBranchId,
        activeCampaign,
        demoShowCampaign,
        setDemoShowCampaign,
        people,
        activePersonId,
        activePerson,
        setActivePersonId,
        addPerson,
        renamePerson,
        removePerson,
        addItemToPerson,
        toggleItemForPerson,
        removeItemFromPerson,
        clearAllBags,
        totalItemsCount,
        isOffPeakShift,
        setIsOffPeakShift,
        includeFeedbackPerk,
        setIncludeFeedbackPerk,
        pricing,
        isDrawerOpen,
        setIsDrawerOpen,
        reservations,
        activePassCount,
        lastReservation,
        confirmReservation,
        cancelReservation,
        toast,
        showToast,
      }}
    >
      {children}
    </SalonContext.Provider>
  );
}

export function useSalon() {
  const ctx = useContext(SalonContext);
  if (!ctx) throw new Error('useSalon must be used inside SalonProvider');
  return ctx;
}
