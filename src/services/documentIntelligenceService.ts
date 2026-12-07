import { DocumentIntelligenceAnalysis, DocumentRecord, User } from '../types';
import { buildAuthHeaders } from './authService';
import { fileToDataUrl } from './storageService';

export async function runDocumentIntelligence(params: {
  file?: File | null;
  document?: DocumentRecord;
  rawTextHint?: string;
  existingDocuments: DocumentRecord[];
  currentUser: User | null;
}): Promise<DocumentIntelligenceAnalysis> {
  const { file, document, rawTextHint, existingDocuments, currentUser } = params;

  const title = document?.title || file?.name.replace(/\.[^/.]+$/, '') || 'Institutional Document';
  const fileName = document?.fileName || file?.name || 'document.pdf';
  const fileType = document?.fileType || file?.type || 'application/pdf';
  const category = document?.category || 'Certificate';
  const fileHash = document?.fileHash;

  let base64Data: string | undefined;
  if (file && file.size <= 8 * 1024 * 1024) {
    base64Data = await fileToDataUrl(file);
  }

  const existingSummaries = existingDocuments
    .filter((d) => d.id !== document?.id)
    .map((d) => ({
      id: d.id,
      title: d.title,
      fileName: d.fileName,
      fileHash: d.fileHash,
      certificateId: d.intelligence?.extractedFields?.certificateId,
    }));

  const authHeaders = await buildAuthHeaders(currentUser);
  const response = await fetch('/api/documents/analyze', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders,
    },
    body: JSON.stringify({
      title,
      fileName,
      fileType,
      category,
      fileHash,
      base64Data,
      rawTextHint,
      existingDocuments: existingSummaries,
    }),
  });

  if (!response.ok) {
    const errBody = await response.json().catch(() => ({}));
    throw new Error(errBody.error || 'Document intelligence analysis failed.');
  }

  return response.json();
}
