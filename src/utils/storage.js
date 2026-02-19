const STORAGE_VERSION = 1;

export function migrateStorage() {
  try {
    const version = JSON.parse(
      localStorage.getItem("pomo-version") || "0"
    );
    if (version < STORAGE_VERSION) {
      localStorage.setItem(
        "pomo-version",
        JSON.stringify(STORAGE_VERSION)
      );
    }
  } catch {
    clearAllData();
  }
}

export function clearAllData() {
  Object.keys(localStorage)
    .filter((k) => k.startsWith("pomo-"))
    .forEach((k) => localStorage.removeItem(k));
}
