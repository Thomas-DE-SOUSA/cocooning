import type { OutingFormInput } from '@cocooning/couple-client-business-logic/outings';
import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { OutingLinkPreviewResponse } from '@cocooning/couple-contract/outings';
import { fail, ok, type Result } from '@cocooning/shared-kernel/utils';
import { OutingSheetGateway } from '../ports/outing-sheet.gateway';

type Operation = Exclude<keyof OutingSheetGateway, 'constructor'>;

export const A_CREATED_OUTING_ID = '01936b2e-7c4a-7000-8000-000000000bd1';

const NOTHING_FOUND: OutingLinkPreviewResponse = {
    name: null,
    imageUrl: null,
    address: null,
    countryCode: null,
    priceRange: null,
};

// Every write succeeds (a creation with A_CREATED_OUTING_ID) unless a scenario refuses its operation; « Remplir »
// answers the preview a scenario gives, nothing found by default. Each call is logged by its operation and subject.
export class FakeOutingSheetGateway extends OutingSheetGateway {
    private readonly refusals = new Map<Operation, ApiError>();
    private readonly recordedCalls: string[] = [];
    private preview: OutingLinkPreviewResponse = NOTHING_FOUND;

    get calls(): readonly string[] {
        return [...this.recordedCalls];
    }

    givenRefusal(operation: Operation, error: ApiError): void {
        this.refusals.set(operation, error);
    }

    givenPreview(preview: OutingLinkPreviewResponse): void {
        this.preview = preview;
    }

    override create(form: OutingFormInput, labelKind: string) {
        return this.answer(
            'create',
            `${form.name}:${labelKind}`,
            A_CREATED_OUTING_ID,
        );
    }

    override edit(outingId: string, form: OutingFormInput, labelKind: string) {
        return this.answer(
            'edit',
            `${outingId}:${form.name}:${labelKind}`,
            null,
        );
    }

    override share(outingId: string) {
        return this.answer('share', outingId, null);
    }

    override makePrivate(outingId: string) {
        return this.answer('makePrivate', outingId, null);
    }

    override uploadPhoto(outingId: string, photo: File) {
        return this.answer('uploadPhoto', `${outingId}:${photo.name}`, null);
    }

    override setPhotoFromLink(outingId: string, imageUrl: string) {
        return this.answer('setPhotoFromLink', `${outingId}:${imageUrl}`, null);
    }

    override removePhoto(outingId: string) {
        return this.answer('removePhoto', outingId, null);
    }

    override previewLink(url: string) {
        return this.answer('previewLink', url, this.preview);
    }

    private answer<T>(
        operation: Operation,
        subject: string,
        value: T,
    ): Promise<Result<T, ApiError>> {
        this.recordedCalls.push(`${operation}:${subject}`);
        const refusal = this.refusals.get(operation);
        return Promise.resolve(
            refusal === undefined ? ok(value) : fail(refusal),
        );
    }
}
