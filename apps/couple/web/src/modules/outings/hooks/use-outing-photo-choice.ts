import {
    type ChangeEvent,
    useCallback,
    useEffect,
    useRef,
    useState,
} from 'react';
import { presentOutingPhotoRefusalKey } from '../presenters/outing-photo-check.presenter';
import {
    type OutingPhotoChoice,
    OutingPhotoChoiceEnum,
} from '../view-models/outing-sheet.view-model';

const initialChoiceOf = (photoSrc: string | null): OutingPhotoChoice =>
    photoSrc === null
        ? { kind: OutingPhotoChoiceEnum.NONE }
        : { kind: OutingPhotoChoiceEnum.CURRENT, src: photoSrc };

// R3, R6, R12: the photo of a sheet, picked on the phone (size checked only) or found by « Remplir »; the preview of a
// picked photo is a blob: address, freed when replaced and when the sheet goes.
export function useOutingPhotoChoice(
    photoSrc: string | null,
    onRefused: (refusalKey: string) => void,
) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [choice, setChoice] = useState<OutingPhotoChoice>(() =>
        initialChoiceOf(photoSrc),
    );
    const previewUrl =
        choice.kind === OutingPhotoChoiceEnum.FILE ? choice.previewUrl : null;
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
            const refusalKey = presentOutingPhotoRefusalKey(file.size);
            if (refusalKey !== null) {
                onRefused(refusalKey);
                return;
            }
            setChoice({
                kind: OutingPhotoChoiceEnum.FILE,
                file,
                previewUrl: URL.createObjectURL(file),
            });
        },
        [onRefused],
    );
    return {
        inputRef,
        choice,
        openPicker: () => inputRef.current?.click(),
        pickFile,
        takeLinkImage: useCallback(
            (imageUrl: string) =>
                setChoice({ kind: OutingPhotoChoiceEnum.LINK, imageUrl }),
            [],
        ),
        remove: () => setChoice({ kind: OutingPhotoChoiceEnum.NONE }),
    };
}
