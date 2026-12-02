import { ArrowUpRight } from 'lucide-react';

type Props = {
    readonly href: string;
    readonly domain: string;
    readonly label: string;
};

// R2: the shop of the wish, opened outside the app.
export function WishLinkCard({ href, domain, label }: Props) {
    return (
        <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-14 items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-2 text-primary focus-visible:outline-2 focus-visible:outline-ring"
        >
            <span className="flex min-w-0 flex-col gap-0.5">
                <span className="font-semibold">{label}</span>
                <span className="truncate text-sm text-muted-foreground">
                    {domain}
                </span>
            </span>
            <ArrowUpRight
                aria-hidden
                className="size-5 flex-none"
            />
        </a>
    );
}
