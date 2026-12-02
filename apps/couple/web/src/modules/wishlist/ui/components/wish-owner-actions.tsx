'use client';

import { Button } from '@cocooning/design-system';
import { Pencil } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { WISHLIST_NAMESPACE } from '../../data/wishlist-i18n-namespace';

type Props = {
    readonly isBusy: boolean;
    readonly onEdit: () => void;
};

// R5: the author's actions on her wish, from its page.
export function WishOwnerActions({ isBusy, onEdit }: Props) {
    const { t } = useTranslation(WISHLIST_NAMESPACE);
    return (
        <Button
            variant="outline"
            className="h-13"
            disabled={isBusy}
            onClick={onEdit}
        >
            <Pencil
                aria-hidden
                className="size-5"
            />
            {t('actions.edit')}
        </Button>
    );
}
