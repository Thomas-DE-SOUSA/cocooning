'use client';

import {
    type AroundMeState,
    AroundMeStatusEnum,
} from '@cocooning/couple-client-business-logic/outings';
import { MapPinOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { OUTINGS_NAMESPACE } from '../../data/outings-i18n-namespace';

type AroundMeStatus = AroundMeState['status'];

const NOTICE_KEYS: Partial<Record<AroundMeStatus, string>> = {
    [AroundMeStatusEnum.REFUSED]: 'aroundMe.refused',
    [AroundMeStatusEnum.UNAVAILABLE]: 'aroundMe.unavailable',
};

// R17: the phone refused or could not find me; a short word, the list and the map stay as they are.
export function AroundMeNotice({
    status,
}: {
    readonly status: AroundMeStatus;
}) {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    const key = NOTICE_KEYS[status];
    if (key === undefined) return null;
    return (
        <p
            role="status"
            className="flex items-start gap-2 text-[13px] text-muted-foreground"
        >
            <MapPinOff
                aria-hidden
                className="mt-0.5 size-4 flex-none"
            />
            {t(key)}
        </p>
    );
}
