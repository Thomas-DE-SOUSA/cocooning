'use client';

import { Drawer } from '@cocooning/design-system';
import type { useAroundMe } from '../../hooks/use-around-me';
import { AroundMeExplanationSheetView } from '../views/around-me-explanation-sheet.view';

type Props = { readonly aroundMe: ReturnType<typeof useAroundMe> };

// R17: the first time « Autour de moi » is touched, the sheet that explains before the phone asks.
export function AroundMeDrawerContainer({ aroundMe }: Props) {
    return (
        <Drawer
            open={aroundMe.isExplaining}
            onOpenChange={(open) => {
                if (!open) aroundMe.dismissExplanation();
            }}
        >
            <AroundMeExplanationSheetView
                onContinue={aroundMe.continueAfterExplanation}
                onDismiss={aroundMe.dismissExplanation}
            />
        </Drawer>
    );
}
