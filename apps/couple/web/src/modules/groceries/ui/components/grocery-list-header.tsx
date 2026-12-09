'use client';

import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import { ChevronLeft, MoreHorizontal } from 'lucide-react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { GROCERIES_NAMESPACE } from '../../data/groceries-i18n-namespace';
import { PartnerHereChip } from './partner-here-chip';

type Props = {
    readonly kind: GroceryListKind;
    readonly missingCount: number;
    readonly isPartnerHere: boolean;
    readonly backHref: string;
    readonly aislesHref: string;
};

const ICON_LINK =
    'inline-flex size-11 shrink-0 items-center justify-center rounded-full text-primary focus-visible:outline-2 focus-visible:outline-ring';

// R1, R3, R10: back to the Lists tab, « Ton âme sœur est là » while the other is on the same list, « ⋯ » to the aisles;
// then the name of the list and what is to buy in it.
export function GroceryListHeader(props: Props) {
    const { t } = useTranslation(GROCERIES_NAMESPACE);
    return (
        <header className="flex flex-col gap-1">
            <div className="grid min-h-11 grid-cols-[1fr_auto_1fr] items-center">
                <Link
                    href={props.backHref}
                    aria-label={t('list.back')}
                    className={`${ICON_LINK} -ml-3 justify-self-start`}
                >
                    <ChevronLeft
                        aria-hidden="true"
                        className="size-6"
                    />
                </Link>
                {props.isPartnerHere ? (
                    <PartnerHereChip label={t('list.presence')} />
                ) : (
                    <span />
                )}
                <Link
                    href={props.aislesHref}
                    aria-label={t('list.aisles')}
                    className={`${ICON_LINK} -mr-3 justify-self-end`}
                >
                    <MoreHorizontal
                        aria-hidden="true"
                        className="size-6"
                    />
                </Link>
            </div>
            <div className="flex items-baseline justify-between gap-3">
                <h1 className="text-3xl font-semibold">
                    {`${t(`summary.${props.kind}.emoji`)} ${t(`summary.${props.kind}.name`)}`}
                </h1>
                <span className="shrink-0 text-sm font-semibold text-primary">
                    {props.missingCount > 0
                        ? t('list.toBuy', { count: props.missingCount })
                        : t('list.allThere')}
                </span>
            </div>
        </header>
    );
}
