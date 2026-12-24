import { StrictMode, useState } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { useStoredPreference, writeStoredPreference } from '../../resources/js/lib/browser-preferences';
import { useBrandTheme } from '../../resources/js/theme/branding';
import { FieldShell } from '../../resources/js/ui/field-shell';
import { ThemeModeSwitcher } from '../../resources/js/ui/theme-mode-switcher';

const brand = {
    themeMode: 'light' as const,
    activeTone: 'light' as const,
    tokenSchemes: {
        light: { color_page_bg: '#ffffff' },
        dark: { color_page_bg: '#111111' },
    },
};

function PreferenceValue({ storageKey, enabled }: { storageKey: string; enabled: boolean }) {
    const value = useStoredPreference(storageKey, enabled);

    return <output>{value ?? 'default'}</output>;
}

function Fixture() {
    const [storageKey, setStorageKey] = useState('orbit.fixture.one');
    const [enabled, setEnabled] = useState(true);
    const [error, setError] = useState(false);
    const themeStyle = useBrandTheme(brand);

    return (
        <main style={themeStyle}>
            <PreferenceValue storageKey={storageKey} enabled={enabled} />
            <PreferenceValue storageKey={storageKey} enabled={enabled} />
            <button type="button" onClick={() => writeStoredPreference(storageKey, 'updated')}>Save preference</button>
            <button type="button" onClick={() => setStorageKey((key) => key.endsWith('one') ? 'orbit.fixture.two' : 'orbit.fixture.one')}>Swap key</button>
            <button type="button" onClick={() => setEnabled((value) => !value)}>Toggle persistence</button>
            <ThemeModeSwitcher defaultMode={brand.themeMode} />
            <button type="button" onClick={() => setError(true)}>Trigger validation error</button>
            <FieldShell title="Collapsible" collapsible defaultCollapsed error={error ? 'Invalid' : undefined}>
                <span>Field content</span>
            </FieldShell>
        </main>
    );
}

const container = document.getElementById('root')!;
const app = <StrictMode><Fixture /></StrictMode>;
container.innerHTML = renderToString(app);
hydrateRoot(container, app);
