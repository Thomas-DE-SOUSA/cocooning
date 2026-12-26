'use client';

import { useTranslation } from 'react-i18next';
import { TabHeader } from '@/shared/ui/tab-header';
import { AGENDA_NAMESPACE } from '../../data/agenda-i18n-namespaces';

// The title of the tab and the heart of « Nous » (decision 0065), when the agenda cannot be read; the month grid has
// its own header (decision 0084).
export function AgendaHeaderView() {
    const { t } = useTranslation(AGENDA_NAMESPACE);
    const { t: tGeneric } = useTranslation('generic');
    return (
        <TabHeader
            title={t('title')}
            coupleLabel={tGeneric('navigation.couple')}
        />
    );
}
