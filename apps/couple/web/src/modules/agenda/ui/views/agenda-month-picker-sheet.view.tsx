'use client';

import {
    Button,
    cn,
    DrawerContent,
    DrawerDescription,
    DrawerTitle,
} from '@cocooning/design-system';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { AGENDA_NAMESPACE } from '../../data/agenda-i18n-namespaces';
import type { AgendaMonthChoice } from '../../view-models/agenda-month.view-model';

type Props = {
    readonly year: number;
    readonly choices: readonly AgendaMonthChoice[];
    readonly hasPreviousYear: boolean;
    readonly hasNextYear: boolean;
    readonly onChangeYear: (by: number) => void;
    readonly onPick: (month: string) => void;
};

const YEAR_BUTTON = 'size-11 rounded-full px-0 text-primary';

// The twelve months of a year, the one shown filled and the month of today ringed; ‹ › change the year within those
// of the agenda (decision 0084).
export function AgendaMonthPickerSheetView({
    year,
    choices,
    hasPreviousYear,
    hasNextYear,
    onChangeYear,
    onPick,
}: Props) {
    const { t } = useTranslation(AGENDA_NAMESPACE);
    return (
        <DrawerContent>
            <div className="flex flex-col gap-3.5 px-5 pt-3 pb-6">
                <DrawerTitle className="sr-only">
                    {t('picker.title')}
                </DrawerTitle>
                <div className="flex items-center justify-between">
                    <Button
                        variant="outline"
                        aria-label={t('picker.previousYear')}
                        disabled={!hasPreviousYear}
                        onClick={() => onChangeYear(-1)}
                        className={YEAR_BUTTON}
                    >
                        <ChevronLeft aria-hidden="true" />
                    </Button>
                    <p
                        aria-live="polite"
                        className="font-display text-[22px] font-semibold"
                    >
                        {year}
                    </p>
                    <Button
                        variant="outline"
                        aria-label={t('picker.nextYear')}
                        disabled={!hasNextYear}
                        onClick={() => onChangeYear(1)}
                        className={YEAR_BUTTON}
                    >
                        <ChevronRight aria-hidden="true" />
                    </Button>
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                    {choices.map((choice) => (
                        <button
                            key={choice.month}
                            type="button"
                            aria-current={choice.isShown ? 'date' : false}
                            onClick={() => onPick(choice.month)}
                            className={cn(
                                'h-12 rounded-2xl text-[15px]',
                                choice.isShown
                                    ? 'bg-primary font-bold text-primary-foreground'
                                    : 'border bg-background font-medium',
                                !choice.isShown &&
                                    (choice.isCurrent
                                        ? 'border-primary'
                                        : 'border-border'),
                            )}
                        >
                            {choice.name}
                        </button>
                    ))}
                </div>
                <DrawerDescription className="text-center">
                    {t('picker.hint')}
                </DrawerDescription>
            </div>
        </DrawerContent>
    );
}
