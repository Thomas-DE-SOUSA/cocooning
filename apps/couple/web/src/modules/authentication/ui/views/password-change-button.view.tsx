'use client';

import { Button } from '@cocooning/design-system';
import { LockKeyhole } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PASSWORD_NAMESPACE } from '../../data/authentication-i18n-namespaces';

type Props = {
    readonly onOpen: () => void;
};

export function PasswordChangeButtonView({ onOpen }: Props) {
    const { t } = useTranslation(PASSWORD_NAMESPACE);
    return (
        <Button
            variant="outline"
            onClick={onOpen}
        >
            <LockKeyhole
                aria-hidden
                className="size-4"
            />
            {t('open')}
        </Button>
    );
}
