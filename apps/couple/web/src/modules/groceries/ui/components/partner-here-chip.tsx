type Props = { readonly label: string };

// R10: a sage dot and a few words while the other partner looks at the same list; read out once by screen readers.
export function PartnerHereChip({ label }: Props) {
    return (
        <span
            role="status"
            className="inline-flex items-center gap-1.5 rounded-full bg-card px-3 py-1 text-xs font-semibold text-muted-foreground shadow-xs"
        >
            <span
                aria-hidden="true"
                className="size-2 rounded-full bg-label-sage"
            />
            {label}
        </span>
    );
}
