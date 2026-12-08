'use client';

import { Lock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { OUTINGS_NAMESPACE } from '../../data/outings-i18n-namespace';

// R13: a memory of a date I kept for me, that my soulmate does not see.
export function PrivateMemoryBadge() {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    return (
        <span className="inline-flex flex-none items-center gap-1 rounded-full bg-primary/12 px-2 py-0.5 text-[11px] font-semibold text-primary">
            <Lock
                aria-hidden="true"
                className="size-3"
            />
            {t('memories.privateBadge')}
        </span>
    );
}
