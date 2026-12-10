'use client';

import { cn } from '@cocooning/design-system';
import { Check, Lock } from 'lucide-react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { WISHLIST_NAMESPACE } from '../../data/wishlist-i18n-namespace';
import type { LongPressHandlers } from '@/shared/application/long-press/long-press-handlers';
import type { WishCardFace } from '../../view-models/wish-card.view-model';
import { WishHearts } from './wish-hearts';
import { WishLabelChip } from './wish-label-chip';
import { WishPhoto } from './wish-photo';

type Props = {
    readonly card: WishCardFace;
    // The level read instead of the hearts: a wish and an idea name it differently (R4, R14).
    readonly levelLabel: string;
    // « Tu t'en occupes » on a wish I claimed, « Tu vas l'offrir » on an idea I planned; null otherwise.
    readonly takenBadge: string | null;
    readonly pressHandlers: LongPressHandlers | null;
};

const BADGE =
    'absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold text-foreground';

// R4, R6, R7, R9, R15: a card of a grid; a long press on my own wish opens its actions (decision 0062). Every card of a
// row has the same height: the title keeps two lines, the price and the label sit at the bottom.
export function WishCardItem({
    card,
    levelLabel,
    takenBadge,
    pressHandlers,
}: Props) {
    const { t } = useTranslation(WISHLIST_NAMESPACE);
    return (
        <li className="flex">
            <Link
                href={card.href}
                {...pressHandlers}
                className={cn(
                    'flex flex-1 touch-manipulation flex-col rounded-2xl text-foreground select-none [-webkit-touch-callout:none] focus-visible:outline-2 focus-visible:outline-ring',
                    card.isSetAside
                        ? 'border border-dashed border-input bg-background'
                        : 'border border-border bg-card',
                )}
            >
                <WishPhoto
                    photoSrc={card.photoSrc}
                    tint={card.tint}
                    isSetAside={card.isSetAside}
                    className="h-29 rounded-t-2xl"
                    iconClassName="size-11"
                >
                    <WishHearts
                        count={card.hearts}
                        label={levelLabel}
                        className={cn(
                            'absolute top-2 right-2 rounded-full bg-card px-1.5 py-1',
                            card.isSetAside
                                ? 'text-label-none'
                                : 'text-primary',
                        )}
                    />
                    {card.isSetAside ? (
                        <span
                            className={cn(BADGE, 'border border-input bg-card')}
                        >
                            <Lock
                                aria-hidden
                                className="size-3.5"
                            />
                            {t('card.setAside')}
                        </span>
                    ) : null}
                    {!card.isSetAside && takenBadge !== null ? (
                        <span
                            className={cn(
                                BADGE,
                                'border-2 border-label-sage bg-secondary',
                            )}
                        >
                            <Check
                                aria-hidden
                                className="size-3.5"
                            />
                            {takenBadge}
                        </span>
                    ) : null}
                </WishPhoto>
                <span className="flex flex-1 flex-col gap-1.5 px-3 pt-2.5 pb-3">
                    <span
                        className={cn(
                            'line-clamp-2 min-h-[2lh] leading-tight font-semibold break-words',
                            card.isSetAside ? 'text-muted-foreground' : null,
                        )}
                    >
                        {card.title}
                    </span>
                    <span className="mt-auto flex min-h-6 min-w-0 items-center justify-between gap-1.5">
                        <span className="flex-none text-sm font-semibold text-muted-foreground">
                            {card.price}
                        </span>
                        {card.labelName === null || card.isSetAside ? null : (
                            <WishLabelChip
                                name={card.labelName}
                                tint={card.tint}
                            />
                        )}
                    </span>
                </span>
            </Link>
        </li>
    );
}
