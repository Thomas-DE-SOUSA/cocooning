'use client';

import { Button } from '@cocooning/design-system';
import { useTranslation } from 'react-i18next';
import { CoupleShortcut } from '@/shared/ui/couple-shortcut';
import { AGENDA_NAMESPACE } from '../../data/agenda-i18n-namespaces';

type Props = {
    readonly onShowToday: (() => void) | null;
};

// The title of the tab, "Aujourd'hui" when a grid is shown to bring it back to today, and the heart of "Nous" (decision 0065).
export function AgendaHeaderView({ onShowToday }: Props) {
    const { t } = useTranslation(AGENDA_NAMESPACE);
    const { t: tGeneric } = useTranslation('generic');
    return (
        <header className="flex items-center justify-between gap-3">
            <h1 className="text-3xl font-semibold">{t('title')}</h1>
            <div className="flex items-center gap-2">
                {onShowToday === null ? null : (
                    <Button
                        variant="outline"
                        className="rounded-full"
                        onClick={onShowToday}
                    >
                        {t('today')}
                    </Button>
                )}
                <CoupleShortcut label={tGeneric('navigation.couple')} />
            </div>
        </header>
    );
}
