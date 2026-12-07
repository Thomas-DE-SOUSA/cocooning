import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import type {
    OutingAreaSnapshot,
    OutingSnapshot,
} from '@cocooning/couple-server-business-logic/outings';
import {
    OutingAreaKindEnum,
    OutingPriceRangeEnum,
    OutingStatusEnum,
    OutingVisibilityEnum,
} from '@cocooning/couple-shared-kernel/enums';
import type { OutingRow } from './outing-prisma.payload';
import {
    fromDayColumn,
    toEnumColumn,
    toMetadataSnapshot,
    toNullableEnumColumn,
} from './outings-columns';

const CORRUPTED = OutingsExceptionCodeEnum.OUTING_DATA_CORRUPTED;

const toArea = (raw: OutingRow): OutingAreaSnapshot | null => {
    const kind = toNullableEnumColumn(
        raw.areaKind,
        OutingAreaKindEnum,
        'OutingAreaKind',
        CORRUPTED,
    );
    return kind === null ? null : { kind, district: raw.areaDistrict };
};

export function toOutingSnapshot(raw: OutingRow): OutingSnapshot {
    return {
        id: raw.id,
        coupleId: raw.coupleId,
        ownerId: raw.ownerId,
        name: raw.name,
        labelId: raw.labelId,
        address: raw.address,
        countryCode: raw.countryCode,
        area: toArea(raw),
        priceRange: toNullableEnumColumn(
            raw.priceRange,
            OutingPriceRangeEnum,
            'OutingPriceRange',
            CORRUPTED,
        ),
        fixedPriceCents: raw.fixedPriceCents,
        cuisine: raw.cuisine,
        link: raw.link,
        note: raw.note,
        visibility: toEnumColumn(
            raw.visibility,
            OutingVisibilityEnum,
            'OutingVisibility',
            CORRUPTED,
        ),
        status: toEnumColumn(
            raw.status,
            OutingStatusEnum,
            'OutingStatus',
            CORRUPTED,
        ),
        memories: raw.memories.map((memory) => ({
            id: memory.id,
            day: fromDayColumn(memory.day),
            note: memory.note,
            recordedAt: memory.recordedAt.toISOString(),
        })),
        version: raw.version,
        metadata: toMetadataSnapshot(raw),
    };
}
