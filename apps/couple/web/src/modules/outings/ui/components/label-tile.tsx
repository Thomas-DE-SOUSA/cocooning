import type { OutingLabelResponse } from '@cocooning/couple-contract/outings';
import { OutingLabelKindEnum } from '@cocooning/couple-shared-kernel/enums';
import { cn } from '@cocooning/design-system';
import { MapPin, Utensils } from 'lucide-react';
import Image from 'next/image';
import type { ReactNode } from 'react';
import { NEUTRAL_SOFT, TINT_SOFT } from './label-tint-classes';

type Props = {
    readonly label: OutingLabelResponse | null;
    readonly photoSrc: string | null;
    readonly photoAlt: string;
    readonly className: string;
    readonly iconClassName: string;
    readonly sizes: string;
    readonly children?: ReactNode;
};

// The photo of a date or a memory, or the colour of its label behind its icon: a fork for Restaurant (R5), a pin for
// any other label (the labels have no icon of their own, decision 0070).
export function LabelTile(props: Props) {
    const Icon =
        props.label?.kind === OutingLabelKindEnum.RESTAURANT
            ? Utensils
            : MapPin;
    return (
        <span
            className={cn(
                'relative flex flex-none items-center justify-center overflow-hidden',
                props.label === null
                    ? NEUTRAL_SOFT
                    : TINT_SOFT[props.label.color],
                props.className,
            )}
        >
            {props.photoSrc === null ? (
                <Icon
                    aria-hidden
                    strokeWidth={1.8}
                    className={props.iconClassName}
                />
            ) : (
                <Image
                    src={props.photoSrc}
                    alt={props.photoAlt}
                    fill
                    unoptimized
                    loading="lazy"
                    sizes={props.sizes}
                    className="object-cover"
                />
            )}
            {props.children}
        </span>
    );
}
