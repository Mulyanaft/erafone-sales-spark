import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { sampleStores } from "@/lib/sample-data";
import type { AppUser, Role, Store } from "@/lib/types";
import { can, type Permission } from "./roles";

/**
 * Real session backed by Lovable Cloud auth.
 * Role comes from the protected roles table (highest role wins); store comes
 * from the role assignment, or the pilot store for global Admins.
 * UI checks here are convenience only — the database enforces access.
 */

export type SessionStatus = "loading" | "signed_out" | "no_role" | "signed_in";

interface SessionValue {
  status: SessionStatus;
  user: AppUser;
  role: Role;
  store: Store;
  hydrated: boolean;
  can: (permission: Permission) => boolean;
  signOut: () => Promise<void>;
}

const ROLE_RANK: Record<Role, number> = { admin: 3, store_leader: 2, sales_staff: 1 };
const FALLBACK_STORE: Store = sampleStores[0]!;
const GUEST: AppUser = {
  id: "",
  name: "Tamu",
  email: "",
  role: "sales_staff",
  storeId: FALLBACK_STORE.id,
  status: "aktif",
  lastActiveAt: new Date(0).toISOString(),
  isSample: false,
};

const SessionContext = createContext<SessionValue | null>(null);

async function loadAccount(userId: string, email: string) {
  const [{ data: profile }, { data: roles }] = await Promise.all([
    supabase.from("profiles").select("full_name, email, status, last_active_at").eq("id", userId).maybeSingle(),
    supabase.from("user_roles").select("role, store_id").eq("user_id", userId),
  ]);
  if (!roles || roles.length === 0) return null;
  const top = [...roles].sort((a, b) => ROLE_RANK[b.role] - ROLE_RANK[a.role])[0]!;
  const storeQuery = top.store_id
    ? supabase.from("stores").select("id, code, name, area, is_pilot, status").eq("id", top.store_id).maybeSingle()
    : supabase.from("stores").select("id, code, name, area, is_pilot, status").eq("is_pilot", true).limit(1).maybeSingle();
  const { data: storeRow } = await storeQuery;
  const store: Store = storeRow
    ? {
        id: storeRow.id,
        code: storeRow.code,
        name: storeRow.name,
        area: storeRow.area ?? "",
        isPilot: storeRow.is_pilot,
        status: storeRow.status === "nonaktif" ? "nonaktif" : "aktif",
      }
    : FALLBACK_STORE;
  const user: AppUser = {
    id: userId,
    name: profile?.full_name || email.split("@")[0] || "Pengguna",
    email: profile?.email ?? email,
    role: top.role,
    storeId: store.id,
    status: profile?.status === "nonaktif" ? "nonaktif" : "aktif",
    lastActiveAt: profile?.last_active_at ?? new Date().toISOString(),
    isSample: false,
  };
  return { user, store };
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<SessionStatus>("loading");
  const [account, setAccount] = useState<{ user: AppUser; store: Store } | null>(null);

  const refresh = useCallback(async () => {
    const { data } = await supabase.auth.getUser();
    const authUser = data.user;
    if (!authUser) {
      setAccount(null);
      setStatus("signed_out");
      return;
    }
    const loaded = await loadAccount(authUser.id, authUser.email ?? "");
    if (!loaded) {
      setAccount(null);
      setStatus("no_role");
      return;
    }
    setAccount(loaded);
    setStatus("signed_in");
  }, []);

  useEffect(() => {
    void refresh();
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      void refresh();
      if (event !== "SIGNED_OUT") void queryClient.invalidateQueries();
    });
    return () => sub.subscription.unsubscribe();
  }, [refresh, queryClient]);

  const value = useMemo<SessionValue>(() => {
    const user = account?.user ?? GUEST;
    const role = user.role;
    const signedIn = status === "signed_in";
    return {
      status,
      user,
      role,
      store: account?.store ?? FALLBACK_STORE,
      hydrated: status !== "loading",
      can: (permission) => signedIn && can(role, permission),
      signOut: async () => {
        await queryClient.cancelQueries();
        queryClient.clear();
        await supabase.auth.signOut();
      },
    };
  }, [account, status, queryClient]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionValue {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used inside SessionProvider");
  return ctx;
}
