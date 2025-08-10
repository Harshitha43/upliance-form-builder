const KEY = 'upliance_forms_v1';

export function loadFormsFromStorage() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveFormsToStorage(forms: any[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(forms));
  } catch {}
}
