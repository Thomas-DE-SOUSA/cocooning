import {
    type OutingAreaKind,
    OutingAreaKindEnum,
} from '@cocooning/couple-shared-kernel/enums';
import { ValueObject } from '@cocooning/shared-kernel/domain';

type OutingAreaProps = {
    readonly kind: OutingAreaKind;
    readonly district: number | null;
};

// R10: where a date is; only a Paris district carries a number, from 1 to 20.
export class OutingArea extends ValueObject<OutingAreaProps> {
    private constructor(props: OutingAreaProps) {
        super(props);
        Object.freeze(this);
    }

    static parisDistrict(district: number): OutingArea {
        return new OutingArea({
            kind: OutingAreaKindEnum.PARIS_DISTRICT,
            district,
        });
    }

    static of(kind: Exclude<OutingAreaKind, 'PARIS_DISTRICT'>): OutingArea {
        return new OutingArea({ kind, district: null });
    }

    static from(kind: OutingAreaKind, district: number | null): OutingArea {
        return new OutingArea({ kind, district });
    }

    get kind(): OutingAreaKind {
        return this.props.kind;
    }

    get district(): number | null {
        return this.props.district;
    }
}
