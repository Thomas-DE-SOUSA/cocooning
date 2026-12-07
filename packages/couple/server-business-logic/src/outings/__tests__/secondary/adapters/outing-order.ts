import {
    type OutingStatus,
    OutingStatusEnum,
} from '@cocooning/couple-shared-kernel/enums';
import { byLatestMemory } from '../../../domain/models/outing-memories';
import type { OutingSnapshot } from '../../../domain/models/outing.aggregate.type';

// As the adapter: the newest planned date first; « Souvenirs » by the most recent memory.
const byNewest = (left: OutingSnapshot, right: OutingSnapshot): number =>
    right.metadata.createdAt.localeCompare(left.metadata.createdAt) ||
    right.id.localeCompare(left.id);

export const byOutingOrder = (status: OutingStatus) =>
    status === OutingStatusEnum.DONE ? byLatestMemory : byNewest;
