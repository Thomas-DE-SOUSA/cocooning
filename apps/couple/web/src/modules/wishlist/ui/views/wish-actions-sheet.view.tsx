'use client';

import {
    DrawerContent,
    DrawerDescription,
    DrawerHeader,
    DrawerTitle,
} from '@cocooning/design-system';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { WISHLIST_NAMESPACE } from '../../data/wishlist-i18n-namespace';
import type { WishCard } from '../../view-models/wish-card.view-model';
import { WishPhoto } from '../components/wish-photo';

type Props = {
    readonly card: WishCard;
    readonly actions: ReactNode;
};

// The sheet of a long press on my wish (decision 0062): the wish, then what I can do with it.
export function WishActionsSheetView({ card, actions }: Props) {
    const { t } = useTranslation(WISHLIST_NAMESPACE);
    return (
        <DrawerContent>
            <DrawerHeader className="gap-3 px-4 pt-3">
                <WishPhoto
                    photoSrc={card.photoSrc}
                    tint={card.tint}
                    isSetAside={card.isSetAside}
                    className="size-13 flex-none rounded-xl"
                    iconClassName="size-7"
                />
                <DrawerTitle className="text-xl">{card.title}</DrawerTitle>
            </DrawerHeader>
            <DrawerDescription className="sr-only">
                {t('actions.description')}
            </DrawerDescription>
            <div className="overflow-y-auto px-4 pt-2 pb-8">{actions}</div>
        </DrawerContent>
    );
}
