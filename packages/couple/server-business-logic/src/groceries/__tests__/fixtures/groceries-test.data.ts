import type { ExecutionContext } from '@cocooning/shared-kernel/domain';

export const NOW = new Date('2026-12-09T10:00:00.000Z');
export const LATER = new Date('2026-12-09T11:00:00.000Z');
export const COUPLE_ID = 'c0000000-0000-7000-8000-0000000000c1';
export const OTHER_COUPLE_ID = 'c0000000-0000-7000-8000-0000000000c2';
export const PARTNER_A = 'a0000000-0000-7000-8000-00000000000a';
export const PARTNER_B = 'b0000000-0000-7000-8000-00000000000b';
export const STRANGER = 'd0000000-0000-7000-8000-00000000000d';
export const AS_A: ExecutionContext = {
    coupleId: COUPLE_ID,
    userId: PARTNER_A,
};
export const AS_B: ExecutionContext = {
    coupleId: COUPLE_ID,
    userId: PARTNER_B,
};
export const AS_STRANGER: ExecutionContext = {
    coupleId: OTHER_COUPLE_ID,
    userId: STRANGER,
};
export const UNKNOWN_ID = '00000000-0000-7000-8000-0000000000ff';

export const idOf = (counter: number): string =>
    `00000000-0000-7000-8000-${String(counter).padStart(12, '0')}`;

export const metadataAt = (createdAt: Date, updatedAt = createdAt) => ({
    createdAt: createdAt.toISOString(),
    updatedAt: updatedAt.toISOString(),
    deletedAt: null,
});
