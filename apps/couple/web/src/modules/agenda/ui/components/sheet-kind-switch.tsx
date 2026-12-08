'use client';

import { cn } from '@cocooning/design-system';
import { useTranslation } from 'react-i18next';
import { CALENDAR_TASKS_NAMESPACE } from '../../data/calendar-tasks-i18n-namespace';
import {
    type AgendaSheetKind,
    AgendaSheetKindEnum,
} from '../../view-models/agenda-sheet.view-model';

type Props = {
    readonly kind: AgendaSheetKind;
    readonly onChoose: (kind: AgendaSheetKind) => void;
};

const KINDS = Object.values(AgendaSheetKindEnum);

// Decision 0075: a new sheet adds an event or a task, two segments of one radio group, at its top.
export function SheetKindSwitch({ kind, onChoose }: Props) {
    const { t } = useTranslation(CALENDAR_TASKS_NAMESPACE);
    return (
        <div
            role="radiogroup"
            aria-label={t('kind.label')}
            className="grid h-12 shrink-0 grid-cols-2 gap-1 rounded-[14px] border border-border bg-background p-1"
        >
            {KINDS.map((option) => {
                const isChecked = option === kind;
                return (
                    <button
                        key={option}
                        type="button"
                        role="radio"
                        aria-checked={isChecked}
                        onClick={() => onChoose(option)}
                        className={cn(
                            'rounded-[10px] text-sm focus-visible:outline-2 focus-visible:outline-ring',
                            isChecked
                                ? 'bg-primary font-bold text-primary-foreground'
                                : 'font-medium text-foreground',
                        )}
                    >
                        {t(`kind.${option}`)}
                    </button>
                );
            })}
        </div>
    );
}
