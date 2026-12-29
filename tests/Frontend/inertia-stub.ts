import { createElement, useState } from 'react';
import type { ReactNode } from 'react';

/** Minimal stand-in for @inertiajs/react so shell parts render outside an Inertia app in fixtures. */
export function usePage(): { props: Record<string, unknown>; url: string } {
    return { props: {}, url: '/' };
}

export const router = {
    get(): void {},
    /** Records visits on window.visits and reports success, like a redirect back would. */
    post(url: string, data: unknown = {}, options: { onSuccess?: () => void } = {}): void {
        const target = window as unknown as { visits?: unknown[] };
        target.visits = [...(target.visits ?? []), { url, data }];
        options.onSuccess?.();
    },
};

export function useForm<T>(initial: T) {
    const [data, setData] = useState(initial);

    return { data, setData, errors: {}, processing: false, isDirty: false, submit: () => {} };
}

export function Link({ href, children }: { href: string; children?: ReactNode }) {
    return createElement('a', { href }, children);
}
