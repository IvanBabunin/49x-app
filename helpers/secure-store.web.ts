// expo-secure-store has no web implementation. The browser build only ever holds mock tokens,
// so localStorage is acceptable here; a real backend would use an httpOnly cookie instead.
export const secureStore = {
  get: async (key: string) => localStorage.getItem(key),
  set: async (key: string, value: string) => localStorage.setItem(key, value),
  remove: async (key: string) => localStorage.removeItem(key),
};
