import { Navigation } from 'lucide-react';

type Props = {
    readonly address: string;
    readonly area: string | null;
    readonly goLabel: string;
    readonly mapsHref: string;
};

// « Y aller »: the address of the date opened in the maps of the phone.
export function OutingAddressCard({ address, area, goLabel, mapsHref }: Props) {
    return (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card px-3.5 py-3">
            <span className="flex min-w-0 flex-col gap-0.5">
                <span className="text-[15px] font-semibold break-words">
                    {address}
                </span>
                {area === null ? null : (
                    <span className="text-[13px] text-muted-foreground">
                        {area}
                    </span>
                )}
            </span>
            <a
                href={mapsHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-11 flex-none items-center gap-1.5 rounded-xl bg-primary px-3.5 text-sm font-bold text-primary-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
                <Navigation
                    aria-hidden
                    className="size-4"
                />
                {goLabel}
            </a>
        </div>
    );
}
