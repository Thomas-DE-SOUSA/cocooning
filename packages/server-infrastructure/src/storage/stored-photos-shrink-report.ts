// Counts only: no key, no couple, no content (core.md rule 33).
export type StoredPhotosShrinkReport = {
    readonly shrunk: number;
    readonly alreadySmall: number;
    readonly unreadable: number;
    readonly bytesBefore: number;
    readonly bytesAfter: number;
};

export type PhotoOutcome =
    | { readonly kind: 'NOT_A_PHOTO' | 'ALREADY_SMALL' | 'UNREADABLE' }
    | {
          readonly kind: 'SHRUNK';
          readonly before: number;
          readonly after: number;
      };

export const EMPTY_REPORT: StoredPhotosShrinkReport = {
    shrunk: 0,
    alreadySmall: 0,
    unreadable: 0,
    bytesBefore: 0,
    bytesAfter: 0,
};

export const withOutcome = (
    report: StoredPhotosShrinkReport,
    outcome: PhotoOutcome,
): StoredPhotosShrinkReport => {
    switch (outcome.kind) {
        case 'SHRUNK':
            return {
                ...report,
                shrunk: report.shrunk + 1,
                bytesBefore: report.bytesBefore + outcome.before,
                bytesAfter: report.bytesAfter + outcome.after,
            };
        case 'ALREADY_SMALL':
            return { ...report, alreadySmall: report.alreadySmall + 1 };
        case 'UNREADABLE':
            return { ...report, unreadable: report.unreadable + 1 };
        case 'NOT_A_PHOTO':
            return report;
    }
};
