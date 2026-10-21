"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { CUSTOMER_KEY } from "@/lib/customer";
import { toEn } from "@/lib/format";

const CustomerCtx = createContext(null);

function saveCustomer(customer) {
  try {
    if (customer) localStorage.setItem(CUSTOMER_KEY, JSON.stringify(customer));
    else localStorage.removeItem(CUSTOMER_KEY);
  } catch {}
}

export function CustomerProvider({ children }) {
  const [customer, setCustomer] = useState(null);
  const [ready, setReady] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);

  useEffect(() => {
    try {
      setCustomer(JSON.parse(localStorage.getItem(CUSTOMER_KEY) || "null"));
    } catch {}
    setReady(true);
  }, []);

  const signIn = useCallback(({ name, mobile }) => {
    const next = { name: name.trim(), mobile: toEn(mobile.trim()) };
    saveCustomer(next);
    setCustomer(next);
    setAuthOpen(false);
    return next;
  }, []);

  const openAuth = useCallback(() => setAuthOpen(true), []);
  const closeAuth = useCallback(() => setAuthOpen(false), []);

  const signOut = useCallback(() => {
    saveCustomer(null);
    setCustomer(null);
  }, []);

  const api = useMemo(
    () => ({
      customer,
      ready,
      authOpen,
      signIn,
      signOut,
      openAuth,
      closeAuth,
    }),
    [customer, ready, authOpen, signIn, signOut, openAuth, closeAuth],
  );

  return <CustomerCtx.Provider value={api}>{children}</CustomerCtx.Provider>;
}

export const useCustomer = () => useContext(CustomerCtx);
