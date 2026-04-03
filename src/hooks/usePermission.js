import { useSelector } from "react-redux";
import { selectPermissions } from "../store/slices/authSlice";

export const usePermission = (permission) => {
  const permissions = useSelector(selectPermissions);
  if (!permission) return true;
  if (Array.isArray(permission)) {
    return permission.every((p) => permissions.includes(p));
  }
  return permissions.includes(permission);
};

export const useAnyPermission = (permissionList) => {
  const permissions = useSelector(selectPermissions);
  return permissionList.some((p) => permissions.includes(p));
};
