'use client';

import { useTranslation } from 'react-i18next';
import { OUTINGS_NAMESPACE } from '../../data/outings-i18n-namespace';
import { useOutingsRefresh } from '../../hooks/use-outings-refresh';
import {
    type OutingPage,
    OutingPageStepEnum,
} from '../../view-models/outing-page.view-model';
import { OutingContainer } from './outing.container';
import { OutingsUnavailableContainer } from './outings-unavailable.container';
import Link from 'next/link';

type Props = { readonly viewModel: NonNullable<OutingPage['viewModel']> };

// The page of a date (decision 0070), read again when the PWA comes back to the foreground.
export function OutingPageContainer({ viewModel }: Props) {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    const refresh = useOutingsRefresh();
    if (viewModel.step === OutingPageStepEnum.OUTING) {
        return <OutingContainer outing={viewModel.outing} />;
    }
    return (
        <>
            <Link
                href={viewModel.backHref}
                className="inline-flex h-11 items-center self-start font-semibold text-primary"
            >
                {t('detail.back')}
            </Link>
            <OutingsUnavailableContainer
                error={viewModel.error}
                onRetry={refresh}
            />
        </>
    );
}
