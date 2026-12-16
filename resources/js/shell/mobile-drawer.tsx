import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { useT } from '../lib/i18n';

/**
 * Off-canvas navigation drawer for small screens (hidden on md+). Sized to the
 * dynamic viewport so the bottom of the menu is never hidden behind mobile
 * browser toolbars, leaves a tap-to-close gutter on narrow phones, locks page
 * scroll while open and closes on Escape.
 */
export function MobileDrawer({
    open,
    onClose,
    children,
}: {
    open: boolean;
    onClose: () => void;
    children: ReactNode;
}) {
    const t = useT();

    useEffect(() => {
        if (!open || typeof document === 'undefined') {
            return;
        }

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };
        window.addEventListener('keydown', onKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener('keydown', onKeyDown);
        };
    }, [open, onClose]);

    if (!open) {
        return null;
    }

    return (
        <div className="fixed inset-0 z-50 flex h-dvh md:hidden" role="dialog" aria-modal="true" aria-label={t('Menu')}>
            <button
                type="button"
                className="absolute inset-0 bg-black/40"
                onClick={onClose}
                aria-label={t('Close menu')}
            />
            <div
                className="relative z-10 flex h-full max-w-[calc(100vw-3rem)] overflow-hidden shadow-xl"
                data-orbit-mobile-drawer
            >
                {children}
            </div>
        </div>
    );
}
