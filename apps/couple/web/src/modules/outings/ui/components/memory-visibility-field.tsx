'use client';

import { OutingVisibilityEnum } from '@cocooning/couple-shared-kernel/enums';
import { useTranslation } from 'react-i18next';
import { OUTINGS_NAMESPACE } from '../../data/outings-i18n-namespace';
import type { MemoryVisibilityChoice } from '../../view-models/memory-visibility.view-model';
import { VisibilitySegments } from './visibility-segments';

type Props = { readonly choice: MemoryVisibilityChoice };

const LABEL_ID = 'memory-visibility-label';
const HINT_ID = 'memory-visibility-hint';
// Decision 0074: the safe choice first, and by default.
const ORDER = [OutingVisibilityEnum.PRIVATE, OutingVisibilityEnum.SHARED];

// R13: « Ce souvenir est » « Rien que pour moi » or « Pour nous deux », and what my soulmate will see.
export function MemoryVisibilityField({ choice }: Props) {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    return (
        <div className="flex flex-col gap-1.5">
            <span
                id={LABEL_ID}
                className="text-sm font-bold"
            >
                {t('doneSheet.visibility.label')}
            </span>
            <VisibilitySegments
                value={choice.value}
                order={ORDER}
                labelledBy={LABEL_ID}
                describedBy={HINT_ID}
                lockedChoice={null}
                onChoose={choice.onChoose}
            />
            <p
                id={HINT_ID}
                className="text-[13px] text-muted-foreground"
            >
                {t(`doneSheet.visibility.hint.${choice.value}`)}
            </p>
        </div>
    );
}
