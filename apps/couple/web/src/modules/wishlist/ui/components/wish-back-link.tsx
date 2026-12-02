import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';

type Props = {
    readonly href: string;
    readonly label: string;
};

// Back to the list the wish was opened from, « Mes envies » or « Ses envies ».
export function WishBackLink({ href, label }: Props) {
    return (
        <Link
            href={href}
            className="-ml-1 inline-flex h-11 items-center gap-1 self-start pr-2 font-semibold text-primary focus-visible:outline-2 focus-visible:outline-ring"
        >
            <ChevronLeft
                aria-hidden
                className="size-5.5"
            />
            {label}
        </Link>
    );
}
