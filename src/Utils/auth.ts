// src/utils/auth.ts
export const isAuthenticated = (): boolean => {
  return !!sessionStorage.getItem("user");
};

export const logout = (): void => {
  sessionStorage.removeItem("user");
};