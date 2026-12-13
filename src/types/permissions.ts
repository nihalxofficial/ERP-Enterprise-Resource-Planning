export interface PermissionColumn {
  key: string;
  label: string;
  description?: string;
}

export interface StoreAccessOption {
  id: number;
  name: string;
}

export interface UserPermissionRow {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  lastLoginAt: string | null;
  values: Record<string, boolean>;
  storeIds: number[];
}

export interface PermissionsData {
  permissions: PermissionColumn[];
  stores: StoreAccessOption[];
  users: UserPermissionRow[];
}

export interface UserPermissionUpdateResult {
  userId: string;
  values: Record<string, boolean>;
  storeIds: number[];
}
