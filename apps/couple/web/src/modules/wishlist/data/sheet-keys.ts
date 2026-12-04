import type { CardKind, SheetKeys } from '../view-models/wish-sheet.view-model';

// R2 to R6, R14: the same sheet says « envie » or « idée »; « Ajout impossible » and « Enregistrement impossible » serve
// both.
export const SHEET_KEYS: Readonly<Record<CardKind, SheetKeys>> = {
    WISH: {
        createTitle: 'sheet.createTitle',
        editTitle: 'sheet.editTitle',
        description: 'sheet.description',
        create: 'sheet.create',
        levelLegend: 'form.desireLevel.legend',
        levels: 'levels',
        photoPreview: 'photo.preview',
        photoFromLink: 'photo.fromLink',
        created: 'toast.created',
        saved: 'toast.saved',
        photoFailed: 'toast.photoFailed',
        photoNotFound: 'toast.photoNotFound',
    },
    GIFT_IDEA: {
        createTitle: 'ideas.sheet.createTitle',
        editTitle: 'ideas.sheet.editTitle',
        description: 'ideas.sheet.description',
        create: 'ideas.sheet.create',
        levelLegend: 'ideas.form.levelLegend',
        levels: 'ideas.levels',
        photoPreview: 'ideas.photo.preview',
        photoFromLink: 'ideas.photo.fromLink',
        created: 'ideas.toast.created',
        saved: 'ideas.toast.saved',
        photoFailed: 'ideas.toast.photoFailed',
        photoNotFound: 'ideas.toast.photoNotFound',
    },
};
