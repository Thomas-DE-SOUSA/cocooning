'use client';

import { useTranslation } from 'react-i18next';
import { AGENDA_NAMESPACE } from '../../data/agenda-i18n-namespaces';
import type { AgendaDayViewModel } from '../../view-models/agenda-screen.view-model';

type Props = {
    readonly day: AgendaDayViewModel;
};

// « Aujourd'hui · 3 événements · 1 chose à faire », under the chosen day and atop its sheet (decision 0084).
export function AgendaDaySummaryLine({ day }: Props) {
    const { t } = useTranslation(AGENDA_NAMESPACE);
    const parts = [
        ...(day.isToday ? [t('today')] : []),
        day.items.length === 0
            ? t('summary.nothing')
            : t('summary.events', { count: day.items.length }),
        ...(day.tasks.totalCount === 0
            ? []
            : [t('summary.tasks', { count: day.tasks.totalCount })]),
    ];
    return parts.join(t('summary.separator'));
}
