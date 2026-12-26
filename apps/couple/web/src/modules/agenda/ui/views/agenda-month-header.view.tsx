'use client';

import { ChevronDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { CoupleShortcut } from '@/shared/ui/couple-shortcut';
import { AGENDA_NAMESPACE } from '../../data/agenda-i18n-namespaces';

type Props = {
    readonly name: string;
    readonly year: number;
    readonly todayNumber: number;
    readonly onOpenPicker: () => void;
    readonly onShowToday: () => void;
};

// Decision 0084: the month shown as the title, a tap opens the twelve months; a small calendar at today's number
// brings the grid back to today; the heart opens « Nous » (decision 0065).
export function AgendaMonthHeaderView({
    name,
    year,
    todayNumber,
    onOpenPicker,
    onShowToday,
}: Props) {
    const { t } = useTranslation(AGENDA_NAMESPACE);
    const { t: tGeneric } = useTranslation('generic');
    return (
        <header className="flex items-center justify-between gap-3 px-5">
            <h1 className="min-w-0">
                <button
                    type="button"
                    aria-label={t('month.choose', { month: name, year })}
                    onClick={onOpenPicker}
                    className="flex min-h-11 items-center gap-1.5 rounded-lg text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    <span className="truncate text-3xl font-semibold">
                        {name}
                    </span>
                    <span className="text-xl font-semibold text-muted-foreground">
                        {year}
                    </span>
                    <ChevronDown
                        aria-hidden="true"
                        className="size-5 shrink-0 text-primary"
                    />
                </button>
            </h1>
            <div className="flex items-center gap-2">
                <button
                    type="button"
                    aria-label={t('today')}
                    onClick={onShowToday}
                    className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-card text-primary"
                >
                    <span className="flex size-6 items-center justify-center rounded-md border-2 border-current text-[11px] font-bold">
                        {todayNumber}
                    </span>
                </button>
                <CoupleShortcut label={tGeneric('navigation.couple')} />
            </div>
        </header>
    );
}
