import type { OutingFormInput } from '@cocooning/couple-client-business-logic/outings';
import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { OutingLinkPreviewResponse } from '@cocooning/couple-contract/outings';
import type { OutingLabelKind } from '@cocooning/couple-shared-kernel/enums';
import { ok, type Result } from '@cocooning/shared-kernel/utils';
import { runServerAction } from '@/shared/application/server-action/run-server-action';
import type { CreatedOuting } from '../../view-models/outing-sheet.view-model';
import { OutingSheetGateway } from '../ports/outing-sheet.gateway';
import { OUTINGS_UNREACHABLE, toOutingPhotoForm } from './outings-unreachable';

type CommandResult = Promise<Result<null, ApiError>>;
type OutingAction = (outingId: string) => CommandResult;

export type OutingSheetActions = {
    readonly create: (
        form: OutingFormInput,
        labelKind: OutingLabelKind,
    ) => Promise<Result<CreatedOuting, ApiError>>;
    readonly edit: (
        outingId: string,
        form: OutingFormInput,
        labelKind: OutingLabelKind,
    ) => CommandResult;
    readonly share: OutingAction;
    readonly makePrivate: OutingAction;
    readonly uploadPhoto: (outingId: string, form: FormData) => CommandResult;
    readonly setPhotoFromLink: (
        outingId: string,
        imageUrl: string,
    ) => CommandResult;
    readonly removePhoto: OutingAction;
    readonly previewLink: (
        url: string,
    ) => Promise<Result<OutingLinkPreviewResponse, ApiError>>;
};

const run = <T>(action: () => Promise<Result<T, ApiError>>) =>
    runServerAction(action, OUTINGS_UNREACHABLE);

// Each action validates its input again (core-frontend.md rule 14).
export class ServerActionOutingSheetGateway extends OutingSheetGateway {
    constructor(private readonly actions: OutingSheetActions) {
        super();
    }

    override async create(form: OutingFormInput, labelKind: OutingLabelKind) {
        const created = await run(() => this.actions.create(form, labelKind));
        return created.success ? ok(created.value.outingId) : created;
    }

    override edit(
        outingId: string,
        form: OutingFormInput,
        labelKind: OutingLabelKind,
    ) {
        return run(() => this.actions.edit(outingId, form, labelKind));
    }

    override share(outingId: string) {
        return run(() => this.actions.share(outingId));
    }

    override makePrivate(outingId: string) {
        return run(() => this.actions.makePrivate(outingId));
    }

    override uploadPhoto(outingId: string, photo: File) {
        return run(() =>
            this.actions.uploadPhoto(outingId, toOutingPhotoForm(photo)),
        );
    }

    override setPhotoFromLink(outingId: string, imageUrl: string) {
        return run(() => this.actions.setPhotoFromLink(outingId, imageUrl));
    }

    override removePhoto(outingId: string) {
        return run(() => this.actions.removePhoto(outingId));
    }

    override previewLink(url: string) {
        return run(() => this.actions.previewLink(url));
    }
}
