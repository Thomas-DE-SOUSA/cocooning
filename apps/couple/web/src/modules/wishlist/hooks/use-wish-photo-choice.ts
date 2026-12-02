import {
    type ChangeEvent,
    useCallback,
    useEffect,
    useRef,
    useState,
} from 'react';
import { presentWishPhotoRefusalKey } from '../presenters/wish-photo-check.presenter';
import {
    type WishPhotoChoice,
    WishPhotoChoiceEnum,
} from '../view-models/wish-sheet.view-model';

const initialChoiceOf = (photoSrc: string | null): WishPhotoChoice =>
    photoSrc === null
        ? { kind: WishPhotoChoiceEnum.NONE }
        : { kind: WishPhotoChoiceEnum.CURRENT, src: photoSrc };

// R2, R3: the photo of the sheet, picked on the phone (size checked only) or found by « Remplir »; the preview of a
// picked photo is a blob: address, freed when replaced and when the sheet goes.
export function useWishPhotoChoice(
    photoSrc: string | null,
    onRefused: (refusalKey: string) => void,
) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [choice, setChoice] = useState<WishPhotoChoice>(() =>
        initialChoiceOf(photoSrc),
    );
    const previewUrl =
        choice.kind === WishPhotoChoiceEnum.FILE ? choice.previewUrl : null;
    useEffect(
        () => () => {
            if (previewUrl !== null) URL.revokeObjectURL(previewUrl);
        },
        [previewUrl],
    );
    const pickFile = useCallback(
        (event: ChangeEvent<HTMLInputElement>) => {
            const file = event.currentTarget.files?.item(0) ?? null;
            event.currentTarget.value = '';
            if (file === null) return;
            const refusalKey = presentWishPhotoRefusalKey(file.size);
            if (refusalKey !== null) {
                onRefused(refusalKey);
                return;
            }
            setChoice({
                kind: WishPhotoChoiceEnum.FILE,
                file,
                previewUrl: URL.createObjectURL(file),
            });
        },
        [onRefused],
    );
    return {
        inputRef,
        choice,
        hadPhoto: photoSrc !== null,
        openPicker: () => inputRef.current?.click(),
        pickFile,
        takeLinkImage: useCallback(
            (imageUrl: string) =>
                setChoice({ kind: WishPhotoChoiceEnum.LINK, imageUrl }),
            [],
        ),
        remove: () => setChoice({ kind: WishPhotoChoiceEnum.NONE }),
    };
}
