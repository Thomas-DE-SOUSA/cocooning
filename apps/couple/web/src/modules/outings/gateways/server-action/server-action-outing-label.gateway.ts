import type { OutingLabelForm } from '@cocooning/couple-client-business-logic/outings';
import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { OutingLabelResponse } from '@cocooning/couple-contract/outings';
import type { Result } from '@cocooning/shared-kernel/utils';
import { runServerAction } from '@/shared/application/server-action/run-server-action';
import { OutingLabelGateway } from '../ports/outing-label.gateway';
import { OUTINGS_UNREACHABLE } from './outings-unreachable';

type LabelResult = Promise<Result<OutingLabelResponse, ApiError>>;

export type OutingLabelActions = {
    readonly create: (form: OutingLabelForm) => LabelResult;
    readonly edit: (
        outingLabelId: string,
        form: OutingLabelForm,
    ) => LabelResult;
    readonly delete: (outingLabelId: string) => Promise<Result<null, ApiError>>;
};

// Each action validates its input again (core-frontend.md rule 14).
export class ServerActionOutingLabelGateway extends OutingLabelGateway {
    constructor(private readonly actions: OutingLabelActions) {
        super();
    }

    override create(form: OutingLabelForm) {
        return runServerAction(
            () => this.actions.create(form),
            OUTINGS_UNREACHABLE,
        );
    }

    override edit(outingLabelId: string, form: OutingLabelForm) {
        return runServerAction(
            () => this.actions.edit(outingLabelId, form),
            OUTINGS_UNREACHABLE,
        );
    }

    override delete(outingLabelId: string) {
        return runServerAction(
            () => this.actions.delete(outingLabelId),
            OUTINGS_UNREACHABLE,
        );
    }
}
