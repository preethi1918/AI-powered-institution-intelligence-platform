import { GoogleGenAI } from '@google/genai';
import { serverConfig } from '../config/env.js';
import type { DocumentIntelligenceAnalysis } from '../../src/types.js';

export interface ExistingDocSummary {
  id: string;
  title: string;
  fileName: string;
  fileHash?: string;
  certificateId?: string;
}

export interface AnalyzeDocumentPayload {
  title: string;
  fileName: string;
  fileType: string;
  category?: string;
  fileHash?: string;
  base64Data?: string;
  rawTextHint?: string;
  existingDocuments?: ExistingDocSummary[];
}

function detectDuplicates(
  payload: AnalyzeDocumentPayload,
  extractedCertId?: string
): { duplicateDetected: boolean; duplicateMatchId?: string; duplicateReason?: string } {
  const existing = payload.existingDocuments || [];

  if (payload.fileHash) {
    const hashMatch = existing.find((d) => d.fileHash && d.fileHash === payload.fileHash);
    if (hashMatch) {
      return {
        duplicateDetected: true,
        duplicateMatchId: hashMatch.id,
        duplicateReason: `Exact SHA-256 content match with "${hashMatch.title}" (${hashMatch.fileName}).`,
      };
    }
  }

  if (extractedCertId) {
    const certMatch = existing.find(
      (d) =>
        d.certificateId &&
        d.certificateId.toLowerCase() === extractedCertId.toLowerCase()
    );
    if (certMatch) {
      return {
        duplicateDetected: true,
        duplicateMatchId: certMatch.id,
        duplicateReason: `Matching Certificate ID "${extractedCertId}" already exists in "${certMatch.title}".`,
      };
    }
  }

  const normalizedName = payload.fileName.trim().toLowerCase();
  const nameMatch = existing.find((d) => d.fileName.trim().toLowerCase() === normalizedName);
  if (nameMatch) {
    return {
      duplicateDetected: true,
      duplicateMatchId: nameMatch.id,
      duplicateReason: `A document named "${nameMatch.fileName}" is already archived in the repository.`,
    };
  }

  return { duplicateDetected: false };
}

function computeMissingFields(fields: DocumentIntelligenceAnalysis['extractedFields']): string[] {
  const missing: string[] = [];
  if (!fields.recipientName) missing.push('Recipient / Student Name');
  if (!fields.issuerOrganization) missing.push('Issuing Organization');
  if (!fields.eventOrCourseTitle) missing.push('Event / Course / Certificate Title');
  if (!fields.issueDate) missing.push('Issue Date');
  if (!fields.certificateId) missing.push('Certificate / Credential ID');
  return missing;
}

function buildHeuristicAnalysis(payload: AnalyzeDocumentPayload): DocumentIntelligenceAnalysis {
  const combinedSource = `${payload.title} ${payload.fileName} ${payload.rawTextHint || ''}`;

  const dateMatch = combinedSource.match(/\b(20\d{2}[-/]\d{2}[-/]\d{2}|\d{2}[-/]\d{2}[-/]20\d{2})\b/);
  const certIdMatch = combinedSource.match(/\b([A-Z]{2,6}[-_]?\d{3,10})\b/);

  const extractedFields: DocumentIntelligenceAnalysis['extractedFields'] = {
    recipientName: payload.rawTextHint?.match(/(?:awarded to|presented to|name[:\s]+)([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)/i)?.[1],
    issuerOrganization:
      payload.rawTextHint?.match(/(?:issued by|organized by|from[:\s]+)([A-Za-z0-9 &.,-]{3,50})/i)?.[1] ||
      (combinedSource.toLowerCase().includes('ieee')
        ? 'IEEE'
        : combinedSource.toLowerCase().includes('nptel')
          ? 'NPTEL / IIT'
          : combinedSource.toLowerCase().includes('aws')
            ? 'Amazon Web Services'
            : combinedSource.toLowerCase().includes('sih')
              ? 'Ministry of Education & AICTE'
              : undefined),
    eventOrCourseTitle: payload.title || payload.fileName.replace(/\.[^/.]+$/, ''),
    issueDate: dateMatch ? dateMatch[1] : undefined,
    certificateId: certIdMatch ? certIdMatch[1] : undefined,
    category: payload.category || 'Institutional Document',
  };

  const missingFields = computeMissingFields(extractedFields);
  const dup = detectDuplicates(payload, extractedFields.certificateId);
  const anomalyFlags: string[] = [];

  if (dup.duplicateDetected && dup.duplicateReason) {
    anomalyFlags.push(dup.duplicateReason);
  }
  if (/sample|dummy|test|untitled/i.test(payload.fileName)) {
    anomalyFlags.push('Generic or placeholder file name detected; human reviewer should inspect original artifact.');
  }
  if (missingFields.length >= 3) {
    anomalyFlags.push('Multiple key certificate metadata fields could not be verified automatically.');
  }

  const confidenceScore = Math.max(
    45,
    Math.min(92, 88 - missingFields.length * 8 - (dup.duplicateDetected ? 20 : 0))
  );

  const recommendedDecision: DocumentIntelligenceAnalysis['recommendedDecision'] =
    dup.duplicateDetected || anomalyFlags.length >= 2
      ? 'Flagged'
      : missingFields.length <= 1
        ? 'Recommend Verification'
        : 'Needs Human Inspection';

  const extractedText =
    payload.rawTextHint?.trim() ||
    `[Document Metadata OCR Fallback]\nFile: ${payload.fileName}\nTitle: ${payload.title}\nType: ${payload.fileType}\nCategory: ${payload.category || 'General'}\nNote: Configure GEMINI_API_KEY in server environment for full multimodal vision OCR on scanned PDFs and images.`;

  return {
    extractedText,
    documentType: payload.category || 'Certificate / Evidence',
    confidenceScore,
    extractedFields,
    missingFields,
    duplicateDetected: dup.duplicateDetected,
    duplicateMatchId: dup.duplicateMatchId,
    duplicateReason: dup.duplicateReason,
    anomalyFlags,
    aiSummary:
      dup.duplicateDetected
        ? `Potential duplicate detected. ${dup.duplicateReason} Human verification required before acceptance.`
        : `Parsed "${extractedFields.eventOrCourseTitle}" (${missingFields.length} missing metadata field(s)). AI recommendation: ${recommendedDecision}. Official approval must be granted by an authorized human reviewer.`,
    recommendedDecision,
    analyzedAt: new Date().toISOString(),
    engine: 'heuristic',
  };
}

export async function analyzeInstitutionalDocument(
  payload: AnalyzeDocumentPayload
): Promise<DocumentIntelligenceAnalysis> {
  if (!serverConfig.geminiApiKey) {
    return buildHeuristicAnalysis(payload);
  }

  try {
    const ai = new GoogleGenAI({ apiKey: serverConfig.geminiApiKey });
    const parts: Array<{ text: string } | { inlineData: { data: string; mimeType: string } }> = [
      {
        text: `You are an Indian Higher Education Institution (HEI) Document Intelligence & OCR engine.
Analyze the uploaded document (${payload.fileName}, title: "${payload.title}", category: "${payload.category || 'Unknown'}").
Return strict JSON matching this schema:
{
  "extractedText": "full OCR text extracted from the document",
  "documentType": "Certificate | Internship Letter | Research Paper | Event Report | Attendance Log | Other",
  "confidenceScore": number (0 to 100),
  "extractedFields": {
    "recipientName": string or null,
    "issuerOrganization": string or null,
    "eventOrCourseTitle": string or null,
    "issueDate": string or null,
    "certificateId": string or null,
    "department": string or null,
    "category": string or null
  },
  "anomalyFlags": string[],
  "aiSummary": "concise 2-sentence verification brief for human IQAC/faculty reviewers"
}
Remember: You assist human reviewers; never claim official institutional approval.`,
      },
    ];

    if (
      payload.base64Data &&
      (payload.fileType.startsWith('image/') || payload.fileType === 'application/pdf')
    ) {
      const cleanBase64 = payload.base64Data.includes(',')
        ? payload.base64Data.split(',')[1]
        : payload.base64Data;
      parts.push({
        inlineData: {
          data: cleanBase64,
          mimeType: payload.fileType,
        },
      });
    } else if (payload.rawTextHint) {
      parts.push({ text: `Document Text Hint:\n${payload.rawTextHint}` });
    }

    const response = await ai.models.generateContent({
      model: serverConfig.geminiModel,
      contents: [{ role: 'user', parts }],
      config: {
        responseMimeType: 'application/json',
      },
    });

    const rawJson = response.text || '{}';
    const parsed = JSON.parse(rawJson);

    const extractedFields: DocumentIntelligenceAnalysis['extractedFields'] = {
      recipientName: parsed.extractedFields?.recipientName || undefined,
      issuerOrganization: parsed.extractedFields?.issuerOrganization || undefined,
      eventOrCourseTitle: parsed.extractedFields?.eventOrCourseTitle || payload.title,
      issueDate: parsed.extractedFields?.issueDate || undefined,
      certificateId: parsed.extractedFields?.certificateId || undefined,
      department: parsed.extractedFields?.department || undefined,
      category: parsed.extractedFields?.category || payload.category,
    };

    const missingFields = computeMissingFields(extractedFields);
    const dup = detectDuplicates(payload, extractedFields.certificateId);
    const anomalyFlags: string[] = Array.isArray(parsed.anomalyFlags)
      ? parsed.anomalyFlags
      : [];
    if (dup.duplicateDetected && dup.duplicateReason) {
      anomalyFlags.unshift(dup.duplicateReason);
    }

    const recommendedDecision: DocumentIntelligenceAnalysis['recommendedDecision'] =
      dup.duplicateDetected || anomalyFlags.length >= 2
        ? 'Flagged'
        : missingFields.length <= 1 && (parsed.confidenceScore ?? 80) >= 75
          ? 'Recommend Verification'
          : 'Needs Human Inspection';

    return {
      extractedText: parsed.extractedText || 'OCR extraction completed.',
      documentType: parsed.documentType || payload.category || 'Document',
      confidenceScore: Math.min(100, Math.max(0, Number(parsed.confidenceScore) || 80)),
      extractedFields,
      missingFields,
      duplicateDetected: dup.duplicateDetected,
      duplicateMatchId: dup.duplicateMatchId,
      duplicateReason: dup.duplicateReason,
      anomalyFlags,
      aiSummary:
        parsed.aiSummary ||
        'Document analyzed by Gemini Document Intelligence. Awaiting human reviewer confirmation.',
      recommendedDecision,
      analyzedAt: new Date().toISOString(),
      engine: 'gemini',
    };
  } catch (err) {
    console.warn('[AI-IIP Document Intelligence] Gemini OCR fallback triggered:', err);
    return buildHeuristicAnalysis(payload);
  }
}
