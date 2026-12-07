import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage, isFirebaseConfigured } from '../lib/firebase';

const ALLOWED_EXTENSIONS = ['.pdf', '.png', '.jpg', '.jpeg', '.doc', '.docx'];
const MAX_FILE_BYTES = 25 * 1024 * 1024; // 25 MB

export interface UploadResult {
  fileUrl: string;
  storagePath?: string;
  fileHash: string;
  fileSizeFormatted: string;
  fileType: string;
}

export function validateUploadFile(file: File): string | null {
  const lower = file.name.toLowerCase();
  const hasValidExt = ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext));
  if (!hasValidExt) {
    return `Unsupported file type. Allowed formats: ${ALLOWED_EXTENSIONS.join(', ')}`;
  }
  if (file.size > MAX_FILE_BYTES) {
    return 'File exceeds the 25 MB maximum upload size.';
  }
  return null;
}

export async function computeFileSha256(file: File): Promise<string> {
  try {
    const buffer = await file.arrayBuffer();
    const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  } catch {
    return `fallback-${file.name}-${file.size}-${file.lastModified}`;
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read file locally.'));
    reader.readAsDataURL(file);
  });
}

export async function uploadInstitutionalFile(
  file: File,
  userId: string,
  onProgress?: (percent: number) => void
): Promise<UploadResult> {
  const validationError = validateUploadFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const fileHash = await computeFileSha256(file);
  const fileSizeFormatted = formatFileSize(file.size);
  const fileType = file.type || 'application/octet-stream';

  if (isFirebaseConfigured && storage) {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storagePath = `institutional-documents/${userId}/${Date.now()}_${safeName}`;
    const storageRef = ref(storage, storagePath);

    const fileUrl = await new Promise<string>((resolve, reject) => {
      const task = uploadBytesResumable(storageRef, file, {
        contentType: fileType,
        customMetadata: {
          sha256: fileHash,
          uploadedBy: userId,
        },
      });

      task.on(
        'state_changed',
        (snapshot) => {
          const pct = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
          if (onProgress) onProgress(pct);
        },
        (error) => reject(error),
        async () => {
          const url = await getDownloadURL(task.snapshot.ref);
          resolve(url);
        }
      );
    });

    return {
      fileUrl,
      storagePath,
      fileHash,
      fileSizeFormatted,
      fileType,
    };
  }

  // Local fallback using Data URL for images/small PDFs or ObjectURL for larger files
  if (onProgress) onProgress(50);
  const fileUrl =
    file.size <= 3 * 1024 * 1024 ? await fileToDataUrl(file) : URL.createObjectURL(file);
  if (onProgress) onProgress(100);

  return {
    fileUrl,
    fileHash,
    fileSizeFormatted,
    fileType,
  };
}

export async function deleteStoredFile(storagePath?: string): Promise<void> {
  if (!storagePath || !isFirebaseConfigured || !storage) return;
  try {
    await deleteObject(ref(storage, storagePath));
  } catch (err) {
    console.warn('Unable to remove file from Firebase Storage:', err);
  }
}
