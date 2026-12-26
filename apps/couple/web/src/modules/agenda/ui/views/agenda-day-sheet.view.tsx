'use client';

import {
    Button,
    DrawerContent,
    DrawerDescription,
    DrawerTitle,
} from '@cocooning/design-system';
import { Plus } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { AGENDA_NAMESPACE } from '../../data/agenda-i18n-namespaces';
import type { AgendaDayViewModel } from '../../view-models/agenda-screen.view-model';
import { AgendaDaySummaryLine } from '../components/agenda-day-summary-line';

type Props = {
    readonly day: AgendaDayViewModel;
    readonly onAdd: () => void;
    readonly children: ReactNode;
};

// The sheet of a day of the grid (decision 0084): its name and what it holds, « Ajouter », then its events and its
// tasks, scrolled under the title.
export function AgendaDaySheetView({ day, onAdd, children }: Props) {
    const { t } = useTranslation(AGENDA_NAMESPACE);
    return (
        <DrawerContent className="h-[75dvh]">
            <div className="flex shrink-0 items-center justify-between gap-3 px-5 pt-3 pb-3">
                <div className="flex min-w-0 flex-col gap-0.5">
                    <DrawerTitle className="font-display text-[22px]">
                        {day.label}
                    </DrawerTitle>
                    <DrawerDescription>
                        <AgendaDaySummaryLine day={day} />
                    </DrawerDescription>
                </div>
                <Button
                    variant="secondary"
                    onClick={onAdd}
                    className="h-10 shrink-0 gap-1.5 rounded-full px-4"
                >
                    <Plus
                        aria-hidden="true"
                        className="size-4"
                    />
                    {t('summary.add')}
                </Button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-6">
                {children}
            </div>
        </DrawerContent>
    );
}
