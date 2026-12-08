import type { OutingMemoryFormInput } from '@cocooning/couple-client-business-logic/outings';
import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { OutingVisibility } from '@cocooning/couple-shared-kernel/enums';
import type { Result } from '@cocooning/shared-kernel/utils';
import { runServerAction } from '@/shared/application/server-action/run-server-action';
import { OutingCommandGateway } from '../ports/outing-command.gateway';
import { OUTINGS_UNREACHABLE, toOutingPhotoForm } from './outings-unreachable';

type CommandResult = Promise<Result<null, ApiError>>;
type OutingAction = (outingId: string) => CommandResult;

export type OutingCommandActions = {
    readonly delete: OutingAction;
    readonly revisit: OutingAction;
    readonly markDone: (
        outingId: string,
        form: OutingMemoryFormInput,
        visibility: OutingVisibility,
        knownMemoryIds: readonly string[],
    ) => Promise<Result<string | null, ApiError>>;
    readonly uploadMemoryPhoto: (
        outingId: string,
        outingMemoryId: string,
        form: FormData,
    ) => CommandResult;
};

const run = <T>(action: () => Promise<Result<T, ApiError>>) =>
    runServerAction(action, OUTINGS_UNREACHABLE);

// Each action validates the ids again (core-frontend.md rule 14).
export class ServerActionOutingCommandGateway extends OutingCommandGateway {
    constructor(private readonly actions: OutingCommandActions) {
        super();
    }

    override delete(outingId: string) {
        return run(() => this.actions.delete(outingId));
    }

    override revisit(outingId: string) {
        return run(() => this.actions.revisit(outingId));
    }

    override markDone(
        outingId: string,
        form: OutingMemoryFormInput,
        visibility: OutingVisibility,
        knownMemoryIds: readonly string[],
    ) {
        return run(() =>
            this.actions.markDone(outingId, form, visibility, knownMemoryIds),
        );
    }

    override uploadMemoryPhoto(
        outingId: string,
        outingMemoryId: string,
        photo: File,
    ) {
        return run(() =>
            this.actions.uploadMemoryPhoto(
                outingId,
                outingMemoryId,
                toOutingPhotoForm(photo),
            ),
        );
    }
}
