import { cn } from '@cocooning/design-system';
import { Gift } from 'lucide-react';
import Image from 'next/image';
import type { ReactNode } from 'react';
import type { WishTint } from '../../view-models/wish-card.view-model';
import { SET_ASIDE_SOFT, TINT_SOFT } from './wish-tint-classes';

type Props = {
    readonly photoSrc: string | null;
    readonly tint: WishTint;
    readonly isSetAside: boolean;
    readonly className: string;
    readonly iconClassName: string;
    readonly children?: ReactNode;
};

// The photo of a wish, or its label colour behind a gift when it has none (R2); greyed once set aside (R9).
export function WishPhoto(props: Props) {
    return (
        <span
            className={cn(
                'relative flex items-center justify-center overflow-hidden',
                props.isSetAside ? SET_ASIDE_SOFT : TINT_SOFT[props.tint],
                props.className,
            )}
        >
            {props.photoSrc === null ? (
                <Gift
                    aria-hidden
                    strokeWidth={1.6}
                    className={props.iconClassName}
                />
            ) : (
                <Image
                    src={props.photoSrc}
                    alt=""
                    fill
                    unoptimized
                    loading="lazy"
                    sizes="50vw"
                    className={cn(
                        'object-cover',
                        props.isSetAside ? 'opacity-50 grayscale' : null,
                    )}
                />
            )}
            {props.children}
        </span>
    );
}
