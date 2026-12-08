import type { OutingMemoryFormInput } from '@cocooning/couple-client-business-logic/outings';
import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { OutingVisibility } from '@cocooning/couple-shared-kernel/enums';
import { fail, ok, type Result } from '@cocooning/shared-kernel/utils';
import { OutingCommandGateway } from '../ports/outing-command.gateway';

type Operation = Exclude<keyof OutingCommandGateway, 'constructor'>;

export const A_NEW_MEMORY_ID = '01936b2e-7c4a-7000-8000-000000000be1';

// Every command succeeds (« On l'a fait » adds A_NEW_MEMORY_ID) unless a scenario refuses its operation; each call is
// logged by its operation and subject.
export class FakeOutingCommandGateway extends OutingCommandGateway {
    private readonly refusals = new Map<Operation, ApiError>();
    private readonly recordedCalls: string[] = [];

    get calls(): readonly string[] {
        return [...this.recordedCalls];
    }

    givenRefusal(operation: Operation, error: ApiError): void {
        this.refusals.set(operation, error);
    }

    override delete(outingId: string) {
        return this.answer('delete', outingId, null);
    }

    override revisit(outingId: string) {
        return this.answer('revisit', outingId, null);
    }

    override markDone(
        outingId: string,
        form: OutingMemoryFormInput,
        visibility: OutingVisibility,
    ) {
        return this.answer<string | null>(
            'markDone',
            `${outingId}:${form.day}:${form.note}:${visibility}`,
            A_NEW_MEMORY_ID,
        );
    }

    override uploadMemoryPhoto(
        outingId: string,
        outingMemoryId: string,
        photo: File,
    ) {
        return this.answer(
            'uploadMemoryPhoto',
            `${outingId}:${outingMemoryId}:${photo.name}`,
            null,
        );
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
