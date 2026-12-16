/** Minimal stand-in for @inertiajs/react so shell parts render outside an Inertia app in fixtures. */
export function usePage(): { props: Record<string, unknown>; url: string } {
    return { props: {}, url: '/' };
}
