import { DocumentIntelligenceAnalysis, DocumentRecord, User } from '../types';
import { buildDemoContextHeaders } from './dataService';

export async function runDocumentIntelligence(params: {
  document?: DocumentRecord;
  titleOverride?: string;
  fileNameOverride?: string;
  rawTextHint?: string;
  existingDocuments: DocumentRecord[];
  currentUser: User | null;
}): Promise<DocumentIntelligenceAnalysis> {
  const {
    document,
    titleOverride,
    fileNameOverride,
    rawTextHint,
    existingDocuments,
    currentUser,
  } = params;

  const title = titleOverride || document?.title || 'Sample Institutional Document';
  const fileName = fileNameOverride || document?.fileName || 'sample_certificate.pdf';
  const fileType = document?.fileType || 'application/pdf';
  const category = document?.category || 'Certification';
  const fileHash = document?.fileHash;

  const existingSummaries = existingDocuments
    .filter((d) => d.id !== document?.id)
    .map((d) => ({
      id: d.id,
      title: d.title,
      fileName: d.fileName,
      fileHash: d.fileHash,
      certificateId: d.intelligence?.extractedFields?.certificateId,
    }));

  const demoHeaders = buildDemoContextHeaders(currentUser);
  const response = await fetch('/api/documents/analyze', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...demoHeaders,
    },
    body: JSON.stringify({
      title,
      fileName,
      fileType,
      category,
      fileHash,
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
