import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import {
    OUTING_LATITUDE_MAX_DEGREES,
    OUTING_LONGITUDE_MAX_DEGREES,
} from '@cocooning/couple-shared-kernel/limits';
import { ValueObject } from '@cocooning/shared-kernel/domain';
import { OutingsException } from '../exceptions/outings.exception';
import { isLatitude, isLongitude } from './coordinates';

type OutingPositionProps = {
    readonly latitude: number;
    readonly longitude: number;
};

// Decision 0069: where the date is, from a place found, kept for the map of a later lot.
export class OutingPosition extends ValueObject<OutingPositionProps> {
    private constructor(props: OutingPositionProps) {
        super(props);
        Object.freeze(this);
    }

    // Optional: both coordinates in their ranges, or neither.
    static create(
        latitude: number | null,
        longitude: number | null,
    ): OutingPosition | null {
        if (latitude === null && longitude === null) return null;
        if (
            latitude !== null &&
            longitude !== null &&
            isLatitude(latitude) &&
            isLongitude(longitude)
        )
            return new OutingPosition({ latitude, longitude });
        throw new OutingsException({
            code: OutingsExceptionCodeEnum.OUTING_POSITION_INVALID,
            message: 'Invalid outing position',
            context: {
                maxLatitude: OUTING_LATITUDE_MAX_DEGREES,
                maxLongitude: OUTING_LONGITUDE_MAX_DEGREES,
            },
        });
    }

    static from(latitude: number, longitude: number): OutingPosition {
        return new OutingPosition({ latitude, longitude });
    }

    get latitude(): number {
        return this.props.latitude;
    }

    get longitude(): number {
        return this.props.longitude;
    }
}
