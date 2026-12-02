'use client';

import { useTranslation } from 'react-i18next';
import { CommandButton } from '@/shared/ui/command-button';
import { WISHLIST_NAMESPACE } from '../../data/wishlist-i18n-namespace';
import {
    type WishCommand,
    WishCommandEnum,
} from '../../view-models/wish-command.view-model';
import {
    type WishRole,
    WishRoleEnum,
} from '../../view-models/wish-page.view-model';

type Props = {
    readonly role: WishRole;
    readonly pending: WishCommand | null;
    readonly isBusy: boolean;
    readonly onClaim: () => void;
    readonly onUnclaim: () => void;
};

// R7: « Je m'en occupe » on an available wish of the other, « Je ne m'en occupe plus » once claimed; R9: nothing on a
// wish set aside.
export function WishClaimActions({
    role,
    pending,
    isBusy,
    onClaim,
    onUnclaim,
}: Props) {
    const { t } = useTranslation(WISHLIST_NAMESPACE);
    if (role === WishRoleEnum.CLAIMABLE) {
        return (
            <div className="flex flex-col gap-2">
                <CommandButton
                    variant="primary"
                    label={t('detail.claim')}
                    pendingLabel={t('detail.claiming')}
                    isPending={pending === WishCommandEnum.CLAIM}
                    isBusy={isBusy}
                    onClick={onClaim}
                />
                <p className="text-center text-sm text-muted-foreground">
                    {t('detail.claimHint')}
                </p>
            </div>
        );
    }
    if (role === WishRoleEnum.CLAIMED_BY_ME) {
        return (
            <div className="flex flex-col gap-2">
                <p className="text-center text-sm text-muted-foreground">
                    {t('detail.claimedHint')}
                </p>
                <CommandButton
                    variant="outline"
                    label={t('detail.unclaim')}
                    pendingLabel={t('detail.unclaiming')}
                    isPending={pending === WishCommandEnum.UNCLAIM}
                    isBusy={isBusy}
                    onClick={onUnclaim}
                />
            </div>
        );
    }
    if (role === WishRoleEnum.SET_ASIDE_BY_PARTNER) {
        return (
            <p className="text-center text-sm text-muted-foreground">
                {t('detail.setAsideByPartner')}
            </p>
        );
    }
    return null;
}
