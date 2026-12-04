import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { Heart } from 'lucide-react';
import Link from 'next/link';

type Props = {
    readonly label: string;
};

// Decision 0065: "Nous" left the tab bar; a heart at the top right of each tab opens it.
export function CoupleShortcut({ label }: Props) {
    return (
        <Link
            href={WebRouterEnum.COUPLE_OVERVIEW}
            aria-label={label}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-card text-primary"
        >
            <Heart
                aria-hidden="true"
                className="size-5 fill-current"
            />
        </Link>
    );
}
