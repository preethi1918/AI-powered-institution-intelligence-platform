import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { runDocumentIntelligence } from '../../services/documentIntelligenceService';
import { uploadInstitutionalFile } from '../../services/storageService';
import { DocumentIntelligenceAnalysis, DocumentRecord } from '../../types';
import { PageHeader, EmptyState } from '../common/UIPrimitives';
import {
  ScanText,
  FileUp,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Sparkles,
  Loader2,
  CopyCheck,
  FileWarning,
  Info,
} from 'lucide-react';

export const DocumentIntelligenceView: React.FC = () => {
  const {
    documents,
    departments,
    currentUser,
    addDocumentRecord,
    updateDocumentRecord,
    uploadEvidence,
  } = useApp();
  const { showToast } = useToast();

  const [selectedDocId, setSelectedDocId] = useState<string>(documents[0]?.id || '');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [rawTextHint, setRawTextHint] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisResult, setAnalysisResult] = useState<DocumentIntelligenceAnalysis | null>(
    documents[0]?.intelligence || null
  );

  const selectedDoc = documents.find((d) => d.id === selectedDocId) || null;

  const handleAnalyzeExisting = async (doc: DocumentRecord) => {
    setSelectedDocId(doc.id);
    setIsAnalyzing(true);
    try {
      const result = await runDocumentIntelligence({
        document: doc,
        rawTextHint: rawTextHint || undefined,
        existingDocuments: documents,
        currentUser,
      });
      setAnalysisResult(result);
      updateDocumentRecord({ ...doc, intelligence: result });
      showToast({
        title: 'OCR & Document Intelligence complete',
        description: `Engine: ${result.engine.toUpperCase()} • Confidence ${result.confidenceScore}%`,
        type: 'success',
      });
    } catch (err: any) {
      showToast({
        title: 'Analysis failed',
        description: err?.message || 'Could not analyze document.',
        type: 'error',
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleUploadAndAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadedFile) {
      showToast({
        title: 'Select a PDF or image',
        description: 'Choose a certificate or activity document to scan.',
        type: 'warning',
      });
      return;
    }

    setIsAnalyzing(true);
    try {
      const uploadRes = await uploadInstitutionalFile(
        uploadedFile,
        currentUser?.id || 'anon-user'
      );

      const dept =
        departments.find((d) => d.id === currentUser?.departmentId) || departments[0];

      const newDoc = addDocumentRecord({
        title: uploadedFile.name.replace(/\.[^/.]+$/, ''),
        recordType: 'Certificate',
        category: 'Certification',
        fileName: uploadedFile.name,
        fileSize: uploadRes.fileSizeFormatted,
        fileType: uploadRes.fileType,
        fileHash: uploadRes.fileHash,
        storagePath: uploadRes.storagePath,
        fileUrl: uploadRes.fileUrl,
        departmentId: dept?.id || 'dept-cse',
        departmentName: dept?.name || 'Computer Science & Engineering',
        uploadedBy: currentUser?.id || 'usr-1',
        uploadedByName: currentUser?.name || 'Institutional User',
        uploadedByRole: currentUser?.role || 'student',
        accreditationFrameworks: ['NAAC', 'NBA'],
        verificationStatus: 'Pending',
      });

      uploadEvidence({
        title: newDoc.title,
        category: 'Certificate OCR Submission',
        fileUrl: uploadRes.fileUrl,
        fileName: uploadedFile.name,
        fileSize: uploadRes.fileSizeFormatted,
        fileType: uploadRes.fileType,
        uploadedBy: currentUser?.id || 'usr-1',
        uploadedByName: currentUser?.name || 'Institutional User',
        uploadedByRole: currentUser?.role.toUpperCase() || 'STUDENT',
        departmentId: dept?.id || 'dept-cse',
        departmentName: dept?.name || 'Computer Science & Engineering',
        verificationStatus: 'Pending',
        accreditationFrameworks: ['NAAC', 'NBA'],
      });

      const result = await runDocumentIntelligence({
        file: uploadedFile,
        document: newDoc,
        rawTextHint: rawTextHint || undefined,
        existingDocuments: documents,
        currentUser,
      });

      updateDocumentRecord({ ...newDoc, intelligence: result });
      setSelectedDocId(newDoc.id);
      setAnalysisResult(result);
      setUploadedFile(null);

      showToast({
        title: 'Document uploaded & scanned',
        description: result.duplicateDetected
          ? 'Duplicate detected — flagged for human review.'
          : `Extracted metadata (${result.confidenceScore}% confidence).`,
        type: result.duplicateDetected ? 'warning' : 'success',
      });
    } catch (err: any) {
      showToast({
        title: 'Upload & scan failed',
        description: err?.message || 'Unable to process document.',
        type: 'error',
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <PageHeader
        title="AI Document Intelligence & OCR"
        subtitle="Extract certificate metadata, detect duplicates & missing fields, and assist human reviewers with verification insights"
        icon={<ScanText className="w-5 h-5" />}
        badge={
          <span className="text-[10px] font-bold bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded-full border border-indigo-200">
            Human-in-the-Loop Assisted
          </span>
        }
      />

      {/* Governance Safeguard Notice */}
      <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 flex items-start gap-3 text-xs text-blue-900">
        <Info className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
        <p>
          <strong>Governance Policy:</strong> AI Document Intelligence extracts text, detects missing fields, and flags duplicate hashes to assist authorized faculty, coordinators, HODs, and IQAC reviewers.{' '}
          <strong>AI never automatically grants official verification or approval.</strong>
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Upload & Repository Selector */}
        <div className="lg:col-span-5 space-y-5">
          <form
            onSubmit={handleUploadAndAnalyze}
            className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4 text-xs"
          >
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <FileUp className="w-4 h-4 text-blue-600" /> Scan New Certificate / Proof
            </h3>

            <div className="p-4 border-2 border-dashed border-slate-300 rounded-xl bg-slate-50 text-center space-y-2">
              <p className="font-semibold text-slate-800">
                {uploadedFile ? uploadedFile.name : 'Select PDF or Certificate Image (PNG/JPG)'}
              </p>
              <label className="inline-block px-3.5 py-1.5 bg-blue-700 hover:bg-blue-800 text-white font-semibold rounded-lg cursor-pointer">
                Choose File
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg"
                  className="hidden"
                  onChange={(e) => setUploadedFile(e.target.files?.[0] || null)}
                />
              </label>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Optional OCR Text Hint / Certificate Notes
              </label>
              <textarea
                rows={2}
                value={rawTextHint}
                onChange={(e) => setRawTextHint(e.target.value)}
                placeholder="Optional: paste certificate text or credential ID if testing without scanned OCR..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 outline-none focus:bg-white focus:border-blue-500"
              />
            </div>

            <button
              type="submit"
              disabled={isAnalyzing}
              className="w-full py-2.5 bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white font-bold rounded-xl flex items-center justify-center gap-2"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Running OCR & Intelligence...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" /> Upload & Extract Intelligence
                </>
              )}
            </button>
          </form>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-slate-900">
              Analyze Archived Repository Documents
            </h3>
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {documents.map((doc) => (
                <div
                  key={doc.id}
                  onClick={() => {
                    setSelectedDocId(doc.id);
                    setAnalysisResult(doc.intelligence || null);
                  }}
                  className={`p-3 rounded-xl border text-xs cursor-pointer transition-all flex items-center justify-between gap-2 ${
                    selectedDocId === doc.id
                      ? 'bg-blue-50/70 border-blue-400'
                      : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="font-bold text-slate-900 truncate">{doc.title}</p>
                    <p className="text-[11px] text-slate-500 font-mono truncate">{doc.fileName}</p>
                  </div>
                  <button
                    type="button"
                    disabled={isAnalyzing}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAnalyzeExisting(doc);
                    }}
                    className="px-2.5 py-1 bg-white hover:bg-blue-700 hover:text-white text-blue-700 border border-blue-200 font-semibold rounded-lg text-[11px] shrink-0 transition-colors"
                  >
                    Scan
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Intelligence Output */}
        <div className="lg:col-span-7 space-y-4">
          {!analysisResult ? (
            <EmptyState
              title="No document intelligence run yet"
              description="Upload a certificate or click 'Scan' on any repository document to extract OCR text, certificate fields, missing fields, and duplicate checks."
              action={
                selectedDoc ? (
                  <button
                    onClick={() => handleAnalyzeExisting(selectedDoc)}
                    className="px-4 py-2 bg-blue-700 text-white text-xs font-semibold rounded-xl"
                  >
                    Scan Selected Document
                  </button>
                ) : undefined
              }
            />
          ) : (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded-full border border-indigo-200">
                    Engine: {analysisResult.engine.toUpperCase()} • {analysisResult.documentType}
                  </span>
                  <h3 className="text-base font-bold text-slate-900 mt-1.5">
                    {selectedDoc?.title || 'Document Intelligence Report'}
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold bg-slate-100 text-slate-800 px-3 py-1 rounded-xl border border-slate-200">
                    Confidence: {analysisResult.confidenceScore}%
                  </span>
                  <span
                    className={`text-xs font-bold px-3 py-1 rounded-xl border ${
                      analysisResult.recommendedDecision === 'Recommend Verification'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : analysisResult.recommendedDecision === 'Flagged'
                          ? 'bg-rose-50 text-rose-800 border-rose-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}
                  >
                    {analysisResult.recommendedDecision}
                  </span>
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 text-xs space-y-1">
                <span className="text-[10px] font-bold uppercase text-slate-400 block">
                  AI Reviewer Summary
                </span>
                <p className="text-slate-800 leading-relaxed">{analysisResult.aiSummary}</p>
              </div>

              {/* Duplicate & Anomaly Alerts */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div
                  className={`p-3.5 rounded-xl border ${
                    analysisResult.duplicateDetected
                      ? 'bg-rose-50 border-rose-200 text-rose-900'
                      : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  }`}
                >
                  <div className="font-bold flex items-center gap-1.5 mb-1">
                    {analysisResult.duplicateDetected ? (
                      <AlertTriangle className="w-4 h-4 text-rose-600" />
                    ) : (
                      <CopyCheck className="w-4 h-4 text-emerald-600" />
                    )}
                    Duplicate Check
                  </div>
                  <p className="text-[11px]">
                    {analysisResult.duplicateDetected
                      ? analysisResult.duplicateReason
                      : 'No duplicate file hash, filename, or credential ID found.'}
                  </p>
                </div>

                <div
                  className={`p-3.5 rounded-xl border ${
                    analysisResult.missingFields.length > 0
                      ? 'bg-amber-50 border-amber-200 text-amber-900'
                      : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  }`}
                >
                  <div className="font-bold flex items-center gap-1.5 mb-1">
                    {analysisResult.missingFields.length > 0 ? (
                      <FileWarning className="w-4 h-4 text-amber-600" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    )}
                    Missing Fields ({analysisResult.missingFields.length})
                  </div>
                  <p className="text-[11px]">
                    {analysisResult.missingFields.length > 0
                      ? analysisResult.missingFields.join(', ')
                      : 'All standard certificate metadata fields detected.'}
                  </p>
                </div>
              </div>

              {/* Extracted Certificate Information */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Extracted Certificate Information
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  {Object.entries(analysisResult.extractedFields).map(([key, val]) => (
                    <div
                      key={key}
                      className="p-3 bg-slate-50 rounded-xl border border-slate-200/70 flex flex-col"
                    >
                      <span className="text-[10px] uppercase font-semibold text-slate-400">
                        {key.replace(/([A-Z])/g, ' $1')}
                      </span>
                      <span className="font-semibold text-slate-900 mt-0.5">
                        {val || <span className="text-amber-700 italic">Not detected</span>}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Anomaly Flags */}
              {analysisResult.anomalyFlags.length > 0 && (
                <div className="bg-rose-50 p-4 rounded-xl border border-rose-200 space-y-1.5 text-xs text-rose-900">
                  <h4 className="font-bold flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 text-rose-600" /> Reviewer Attention Flags
                  </h4>
                  {analysisResult.anomalyFlags.map((flag, i) => (
                    <p key={i} className="text-[11px]">
                      • {flag}
                    </p>
                  ))}
                </div>
              )}

              {/* Extracted OCR Raw Text */}
              <div className="space-y-1.5">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Extracted OCR Text
                </h4>
                <pre className="bg-slate-900 text-slate-100 p-4 rounded-xl text-[11px] font-mono whitespace-pre-wrap max-h-48 overflow-y-auto">
                  {analysisResult.extractedText}
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
