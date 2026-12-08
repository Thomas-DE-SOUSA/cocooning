'use client';

import {
    Button,
    DrawerContent,
    DrawerDescription,
    DrawerTitle,
} from '@cocooning/design-system';
import { Navigation } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { OUTINGS_NAMESPACE } from '../../data/outings-i18n-namespace';

type Props = {
    readonly onContinue: () => void;
    readonly onDismiss: () => void;
};

// R17: said once, before the phone asks for its position: what it is for, and that it never leaves the phone.
export function AroundMeExplanationSheetView({ onContinue, onDismiss }: Props) {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    return (
        <DrawerContent>
            <div className="flex flex-col gap-3.5 px-5 pt-3 pb-6">
                <span className="flex size-14 items-center justify-center self-center rounded-[18px] bg-primary/12 text-primary">
                    <Navigation
                        aria-hidden
                        className="size-7"
                    />
                </span>
                <DrawerTitle className="text-center font-display text-[22px]">
                    {t('aroundMe.explanation.title')}
                </DrawerTitle>
                <DrawerDescription className="text-center text-[15px] leading-relaxed">
                    {t('aroundMe.explanation.text')}
                </DrawerDescription>
                <Button
                    className="h-14 rounded-2xl text-[17px] font-bold"
                    onClick={onContinue}
                >
                    {t('aroundMe.explanation.continue')}
                </Button>
                <Button
                    variant="ghost"
                    className="text-[15px] text-primary"
                    onClick={onDismiss}
                >
                    {t('aroundMe.explanation.later')}
                </Button>
            </div>
        </DrawerContent>
    );
}
