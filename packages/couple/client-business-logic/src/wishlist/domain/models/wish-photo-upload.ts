// R2: the photo picked on the phone, as the web app reads it from its File; the API checks its bytes again.
export type WishPhotoUpload = {
    readonly bytes: Uint8Array<ArrayBuffer>;
    readonly contentType: string;
    readonly fileName: string;
};
