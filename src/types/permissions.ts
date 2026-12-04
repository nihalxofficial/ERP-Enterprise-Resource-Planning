export interface PermissionColumn {
  key: string;
  label: string;
}

export interface RolePermissionRow {
  role: string;
  values: Record<string, boolean>;
}

export interface PermissionsData {
  permissions: PermissionColumn[];
  roles: RolePermissionRow[];
}