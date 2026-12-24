import { useCallback, useSyncExternalStore } from 'react';

const PREFERENCE_EVENT = 'orbit:browser-preference-changed';
const localStorageFallback = new Map<string, string>();

/** Browser preferences are external state; keep SSR snapshots deterministic. */
export function subscribeBrowserPreferences(onStoreChange: () => void): () => void {
    window.addEventListener(PREFERENCE_EVENT, onStoreChange);
    window.addEventListener('storage', onStoreChange);

    return () => {
        window.removeEventListener(PREFERENCE_EVENT, onStoreChange);
        window.removeEventListener('storage', onStoreChange);
    };
}

export function notifyBrowserPreferenceChange(): void {
    window.dispatchEvent(new Event(PREFERENCE_EVENT));
}

export function useStoredPreference(key: string, enabled = true): string | null {
    const getSnapshot = useCallback(() => {
        if (!enabled) {
            return null;
        }

        if (localStorageFallback.has(key)) {
            return localStorageFallback.get(key) ?? null;
        }

        try {
            return window.localStorage.getItem(key);
        } catch {
            return null;
        }
    }, [enabled, key]);

    return useSyncExternalStore(subscribeBrowserPreferences, getSnapshot, () => null);
}

export function writeStoredPreference(key: string, value: string): void {
    try {
        window.localStorage.setItem(key, value);
        localStorageFallback.delete(key);
    } catch {
        // Keep the preference usable when the browser has disabled persistence.
        localStorageFallback.set(key, value);
    }

    notifyBrowserPreferenceChange();
}
