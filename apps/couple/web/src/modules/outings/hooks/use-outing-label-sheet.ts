import type { OutingLabelForm } from '@cocooning/couple-client-business-logic/outings';
import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { OutingLabelResponse } from '@cocooning/couple-contract/outings';
import type { Result } from '@cocooning/shared-kernel/utils';
import { useState, useTransition } from 'react';
import type { OutingLabelGateway } from '../gateways/ports/outing-label.gateway';
import {
    type OutingLabelCommand,
    OutingLabelCommandEnum,
    OutingLabelSheetModeEnum,
    type OutingLabelSheetTarget,
} from '../view-models/outing-label-sheet.view-model';
import { useOutingLabelFeedback } from './use-outing-label-feedback';

type Options = {
    readonly gateway: OutingLabelGateway;
    readonly target: OutingLabelSheetTarget;
    // The label created or edited, null once deleted.
    readonly onSettled: (label: OutingLabelResponse | null) => void;
};

type Send = () => Promise<Result<OutingLabelResponse | null, ApiError>>;

// Composition hook of the label sheet (R7, R8): create or save, and a deletion that asks once more.
export function useOutingLabelSheet({ gateway, target, onSettled }: Options) {
    const isEdition = target.mode === OutingLabelSheetModeEnum.EDIT;
    const feedback = useOutingLabelFeedback(isEdition ? target.useCount : 0);
    const [isDeletionAsked, setIsDeletionAsked] = useState(false);
    const [isPending, startTransition] = useTransition();
    const [last, setLast] = useState<OutingLabelCommand | null>(null);
    const run = (command: OutingLabelCommand, send: Send) => {
        setLast(command);
        startTransition(async () => {
            const result = await send();
            if (!result.success) {
                feedback.onFailed(command, result.error);
                return;
            }
            feedback.onDone(command);
            onSettled(result.value);
        });
    };
    return {
        isEdition,
        pending: isPending ? last : null,
        isBusy: isPending,
        isDeletionAsked,
        askDeletion: () => setIsDeletionAsked(true),
        keep: () => setIsDeletionAsked(false),
        submit: (form: OutingLabelForm) =>
            isEdition
                ? run(OutingLabelCommandEnum.EDIT, () =>
                      gateway.edit(target.label.outingLabelId, form),
                  )
                : run(OutingLabelCommandEnum.CREATE, () =>
                      gateway.create(form),
                  ),
        confirmDeletion: () => {
            if (!isEdition) return;
            run(OutingLabelCommandEnum.DELETE, () =>
                gateway.delete(target.label.outingLabelId),
            );
        },
    };
}
