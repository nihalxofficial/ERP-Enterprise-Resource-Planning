"use client";

import { createContext, useContext } from "react";
import type { ReactNode } from "react";

const PermissionsContext = createContext<Record<string, unknown>>({});

export function PermissionsProvider({
  permissions,
  children,
}: {
  permissions: Record<string, unknown>;
  children: ReactNode;
}) {
  return (
    <PermissionsContext.Provider value={permissions}>
      {children}
    </PermissionsContext.Provider>
  );
}

export function usePermissions() {
  const permissions = useContext(PermissionsContext);
  return {
    permissions,
    can: (key: string) => Boolean(permissions[key]),
  };
}
