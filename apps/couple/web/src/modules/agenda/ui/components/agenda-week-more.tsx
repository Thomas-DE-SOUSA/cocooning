'use client';

import { useTranslation } from 'react-i18next';
import { AGENDA_NAMESPACE } from '../../data/agenda-i18n-namespaces';
import type { AgendaWeekMore } from '../../view-models/agenda-month.view-model';
import { weekSlotStyle } from './week-slot-style';

type Props = {
    readonly more: AgendaWeekMore;
};

// « +5 » on the last lane under a day too full to show everything (decision 0084); its sheet lists them all.
export function AgendaWeekMoreTag({ more }: Props) {
    const { t } = useTranslation(AGENDA_NAMESPACE);
    return (
        <span
            data-slot="week-more"
            className="absolute px-1.5 text-[10.5px] leading-4 font-bold text-muted-foreground"
            style={weekSlotStyle({
                ...more,
                span: 1,
                isOpenLeft: false,
                isOpenRight: false,
            })}
        >
            {t('grid.more', { count: more.count })}
        </span>
    );
}
