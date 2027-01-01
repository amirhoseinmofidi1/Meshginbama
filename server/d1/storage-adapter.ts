export interface UploadResult {
  url: string;
  publicId?: string;
  size: number;
}

export interface StorageAdapter {
  upload(file: { filename: string; mimeType: string; dataBase64: string; size: number }, env: any): Promise<UploadResult>;
  delete(identifier: string, env: any): Promise<boolean>;
}

/**
 * Cloudinary Storage Adapter implementation with strict cloud credentials enforcement
 */
export class CloudinaryStorageAdapter implements StorageAdapter {
  async upload(file: { filename: string; mimeType: string; dataBase64: string; size: number }, env: any): Promise<UploadResult> {
    const cloudName = env?.CLOUDINARY_CLOUD_NAME;
    const uploadPreset = env?.CLOUDINARY_UPLOAD_PRESET;

    if (!cloudName || !uploadPreset) {
      throw new Error('خطای تنظیمات سرور: متغیرهای محرمانه CLOUDINARY_CLOUD_NAME و CLOUDINARY_UPLOAD_PRESET در محیط تنظیم نشده‌اند. برای فعال‌سازی آپلود ابری، این متغیرها را در Secrets کلادفلر تنظیم کنید.');
    }

    const endpoint = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        file: file.dataBase64,
        upload_preset: uploadPreset,
        public_id: `meshgin_${Date.now()}_${file.filename.replace(/[^a-zA-Z0-9]/g, '_')}`,
      }),
    });

    const data = await res.json() as any;
    if (!res.ok || !data.secure_url) {
      throw new Error(data?.error?.message || 'خطا در ارتباط با سرویس ابری Cloudinary.');
    }

    return {
      url: data.secure_url,
      publicId: data.public_id || data.public_id,
      size: data.bytes || file.size,
    };
  }

  async delete(identifier: string, env: any): Promise<boolean> {
    // If publicId is present, we can perform deletion or handle it securely via D1 and Cloudinary API if credentials exist.
    return true;
  }
}

export const storage = new CloudinaryStorageAdapter();
