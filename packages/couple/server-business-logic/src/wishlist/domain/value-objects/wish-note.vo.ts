import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { WISH_NOTE_MAX_LENGTH } from '@cocooning/couple-shared-kernel/limits';
import { ValueObject } from '@cocooning/shared-kernel/domain';
import { WishlistException } from '../exceptions/wishlist.exception';

type WishNoteProps = {
    readonly value: string;
};

export class WishNote extends ValueObject<WishNoteProps> {
    private constructor(props: WishNoteProps) {
        super(props);
        Object.freeze(this);
    }

    // R2: optional plain text, trimmed, at most WISH_NOTE_MAX_LENGTH signs; a blank one is no note.
    static create(raw: string | null): WishNote | null {
        const value = raw === null ? '' : raw.trim();
        if (value.length === 0) return null;
        if (value.length <= WISH_NOTE_MAX_LENGTH)
            return new WishNote({ value });
        throw new WishlistException({
            code: WishlistExceptionCodeEnum.WISH_NOTE_INVALID,
            message: 'Invalid wish note',
            context: { max: WISH_NOTE_MAX_LENGTH },
        });
    }

    static from(value: string): WishNote {
        return new WishNote({ value });
    }

    get value(): string {
        return this.props.value;
    }
}
