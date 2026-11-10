import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { PILOT_STORE_ID, sampleStores, sampleUsers } from "@/lib/sample-data";
import type { AppUser, Role, Store } from "@/lib/types";
import { can, type Permission } from "./roles";

/**
 * DEMO session. There is no real login yet: the user picks a role to preview.
 * When authentication is added, this provider reads the signed-in user, their
 * role (from a separate roles table) and their store assignment instead.
 */

interface SessionValue {
  user: AppUser;
  role: Role;
  store: Store;
  hydrated: boolean;
  setDemoRole: (role: Role) => void;
  can: (permission: Permission) => boolean;
}

const SessionContext = createContext<SessionValue | null>(null);
const STORAGE_KEY = "erafone-copilot-demo-role";

function userForRole(role: Role): AppUser {
  return sampleUsers.find((u) => u.role === role) ?? sampleUsers[0]!;
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<Role>("sales_staff");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY) as Role | null;
    if (saved === "admin" || saved === "store_leader" || saved === "sales_staff") setRole(saved);
    setHydrated(true);
  }, []);

  const value = useMemo<SessionValue>(() => {
    const user = userForRole(role);
    const store = sampleStores.find((s) => s.id === user.storeId) ?? sampleStores[0];
    return {
      user,
      role,
      store: store ?? sampleStores.find((s) => s.id === PILOT_STORE_ID)!,
      hydrated,
      setDemoRole: (next) => {
        setRole(next);
        window.localStorage.setItem(STORAGE_KEY, next);
      },
      can: (permission) => can(role, permission),
    };
  }, [role, hydrated]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionValue {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used inside SessionProvider");
  return ctx;
}
