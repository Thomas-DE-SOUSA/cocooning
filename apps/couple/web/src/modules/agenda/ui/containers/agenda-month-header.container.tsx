'use client';

import { Drawer } from '@cocooning/design-system';
import { useMonthPicker } from '../../hooks/use-month-picker';
import { yearOf } from '../../presenters/calendar-day.presenter';
import { presentMonthName } from '../../presenters/day-label.presenter';
import { presentMonthChoices } from '../../presenters/month-choices.presenter';
import { AgendaMonthHeaderView } from '../views/agenda-month-header.view';
import { AgendaMonthPickerSheetView } from '../views/agenda-month-picker-sheet.view';

type Props = {
    readonly shownMonth: string;
    readonly today: string;
    readonly firstYear: number;
    readonly lastYear: number;
    readonly onShowToday: () => void;
    readonly onPickMonth: (month: string) => void;
};

// The title of the month shown, and the sheet of the twelve months it opens (decision 0084).
export function AgendaMonthHeaderContainer({
    shownMonth,
    today,
    firstYear,
    lastYear,
    onShowToday,
    onPickMonth,
}: Props) {
    const picker = useMonthPicker(shownMonth);
    return (
        <>
            <AgendaMonthHeaderView
                name={presentMonthName(shownMonth)}
                year={yearOf(shownMonth)}
                todayNumber={Number(today.slice(8, 10))}
                onOpenPicker={picker.open}
                onShowToday={onShowToday}
            />
            <Drawer
                open={picker.isOpen}
                onOpenChange={(open) => {
                    if (!open) picker.close();
                }}
            >
                <AgendaMonthPickerSheetView
                    year={picker.year}
                    choices={presentMonthChoices(
                        picker.year,
                        shownMonth,
                        today,
                    )}
                    hasPreviousYear={picker.year > firstYear}
                    hasNextYear={picker.year < lastYear}
                    onChangeYear={picker.changeYear}
                    onPick={(month) => {
                        picker.close();
                        onPickMonth(month);
                    }}
                />
            </Drawer>
        </>
    );
}
