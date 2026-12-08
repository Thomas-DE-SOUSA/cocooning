import type { CalendarTaskResponse } from '@cocooning/couple-contract/agenda';
import type { CoupleResponse } from '@cocooning/couple-contract/pairing';

// Who reads the agenda, to say « Fait par moi » or « Fait par toi » (R17): the author of a task of mine, otherwise the
// partner who is not its author. Without any task, nobody needs to be named.
export function presentTaskViewerId(
    tasks: readonly CalendarTaskResponse[],
    partners: CoupleResponse['partners'],
): string | null {
    const [first] = tasks;
    if (first === undefined) return null;
    const mine = tasks.find((task) => task.isOwner);
    if (mine !== undefined) return mine.ownerId;
    const reader = partners.find((partner) => partner.userId !== first.ownerId);
    if (reader === undefined) throw new Error('Task reader not in the couple');
    return reader.userId;
}
