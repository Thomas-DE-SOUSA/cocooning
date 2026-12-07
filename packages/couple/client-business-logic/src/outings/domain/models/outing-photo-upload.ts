// The photo of a date or of a memory picked on the phone, as the web app reads it from its File; the API checks its
// bytes again (decision 0069).
export type OutingPhotoUpload = {
    readonly bytes: Uint8Array<ArrayBuffer>;
    readonly contentType: string;
    readonly fileName: string;
};
