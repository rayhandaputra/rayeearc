export interface PresignedUploadInput {
    key: string;
    contentType: string;
    maxBytes?: number;
}

export interface PresignedUploadResult {
    uploadUrl: string;
    publicUrl: string;
    key: string;
    expiresInSeconds: number;
}

export interface ObjectStorageAdapter {
    createPresignedUploadUrl(input: PresignedUploadInput): Promise<PresignedUploadResult>;
    deleteObject(key: string): Promise<void>;
    getPublicUrl(key: string): string;
}

export const NoopStorageAdapter: ObjectStorageAdapter = {
    async createPresignedUploadUrl(input) {
        return {
            uploadUrl: `/api/storage/mock-upload?key=${encodeURIComponent(input.key)}`,
            publicUrl: `/uploads/${input.key}`,
            key: input.key,
            expiresInSeconds: 300,
        };
    },
    async deleteObject() {
        /* Implementasi R2/S3 DeleteObject saat kredensial bucket aktif */
    },
    getPublicUrl(key) {
        return `/uploads/${key}`;
    },
};
