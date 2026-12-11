export interface PermissionColumn {
  key: string;
  label: string;
}

export interface UserPermissionRow {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  lastLoginAt: string | null;
  values: Record<string, boolean>;
}

export interface PermissionsData {
  permissions: PermissionColumn[];
  users: UserPermissionRow[];
}

export interface UserPermissionUpdateResult {
  userId: string;
  values: Record<string, boolean>;
}
