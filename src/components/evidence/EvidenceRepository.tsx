import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { canPerformAction } from '../../config/rbac';
import { uploadInstitutionalFile, deleteStoredFile } from '../../services/storageService';
import { AccreditationFramework, DocumentRecord } from '../../types';
import { PageHeader, EmptyState } from '../common/UIPrimitives';
import {
  FileText,
  Search,
  FileUp,
  Trash2,
  X,
  ExternalLink,
  Eye,
  ShieldCheck,
  Loader2,
  FolderArchive,
  Users,
  GraduationCap,
  Award,
  Calendar,
} from 'lucide-react';

interface EvidenceRepositoryProps {
  isUploadModalOpen?: boolean;
  setIsUploadModalOpen?: (open: boolean) => void;
}

const RECORD_TYPES: Array<DocumentRecord['recordType'] | 'ALL'> = [
  'ALL',
  'Certificate',
  'Activity Proof',
  'Project Report',
  'Publication',
  'Event Record',
  'Institutional Evidence',
  'Student Record',
  'Faculty Record',
];

export const EvidenceRepository: React.FC<EvidenceRepositoryProps> = ({
  isUploadModalOpen = false,
  setIsUploadModalOpen,
}) => {
  const {
    documents,
    evidence,
    students,
    faculty,
    events,
    departments,
    activities,
    currentUser,
    uploadEvidence,
    addDocumentRecord,
    deleteDocumentRecord,
    deleteEvidence,
    firebaseEnabled,
  } = useApp();
  const { showToast } = useToast();

  const canUpload = canPerformAction(currentUser?.role, 'documents:upload');
  const isStudent = currentUser?.role === 'student';

  const [repoSection, setRepoSection] = useState<'documents' | 'directory'>('documents');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [selectedRecordType, setSelectedRecordType] = useState<string>('ALL');
  const [selectedFramework, setSelectedFramework] = useState<string>('ALL');
  const [previewDoc, setPreviewDoc] = useState<DocumentRecord | null>(null);

  const [localUploadOpen, setLocalUploadOpen] = useState(false);
  const showUploadModal = isUploadModalOpen || localUploadOpen;

  const closeUpload = () => {
    if (setIsUploadModalOpen) setIsUploadModalOpen(false);
    setLocalUploadOpen(false);
    setSelectedFile(null);
    setUploadProgress(0);
  };

  // Upload Form State
  const [fileTitle, setFileTitle] = useState('');
  const [recordType, setRecordType] =
    useState<DocumentRecord['recordType']>('Institutional Evidence');
  const [activityId, setActivityId] = useState(activities[0]?.id || '');
  const [category, setCategory] = useState('Geo-Tagged Activity Report');
  const [departmentId, setDepartmentId] = useState(
    currentUser?.departmentId || departments[0]?.id || ''
  );
  const [frameworks, setFrameworks] = useState<AccreditationFramework[]>(['NAAC', 'NIRF']);
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Merge documents and legacy evidence into unified repository items
  const unifiedDocuments = useMemo(() => {
    const map = new Map<string, DocumentRecord>();
    for (const doc of documents) {
      map.set(doc.id, doc);
    }
    for (const ev of evidence) {
      if (!map.has(ev.id)) {
        map.set(ev.id, {
          id: ev.id,
          title: ev.title,
          recordType: 'Institutional Evidence',
          category: ev.category,
          fileName: ev.fileName,
          fileSize: ev.fileSize,
          fileType: ev.fileType,
          fileUrl: ev.fileUrl,
          departmentId: ev.departmentId,
          departmentName: ev.departmentName,
          uploadedBy: ev.uploadedBy,
          uploadedByName: ev.uploadedByName,
          uploadedByRole: ev.uploadedByRole,
          activityId: ev.activityId,
          accreditationFrameworks: ev.accreditationFrameworks as AccreditationFramework[],
          verificationStatus: ev.verificationStatus,
          uploadedAt: ev.uploadedAt,
        });
      }
    }

    let list = Array.from(map.values());
    if (isStudent && currentUser) {
      list = list.filter(
        (d) => d.uploadedBy === currentUser.id || d.studentId === currentUser.id
      );
    }
    return list.sort(
      (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
    );
  }, [documents, evidence, isStudent, currentUser]);

  const filteredDocuments = useMemo(() => {
    return unifiedDocuments.filter((doc) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !q ||
        doc.title.toLowerCase().includes(q) ||
        doc.fileName.toLowerCase().includes(q) ||
        doc.uploadedByName.toLowerCase().includes(q) ||
        doc.category.toLowerCase().includes(q);
      const matchesDept = selectedDept === 'ALL' || doc.departmentId === selectedDept;
      const matchesStat = selectedStatus === 'ALL' || doc.verificationStatus === selectedStatus;
      const matchesType = selectedRecordType === 'ALL' || doc.recordType === selectedRecordType;
      const matchesFw =
        selectedFramework === 'ALL' ||
        doc.accreditationFrameworks.includes(selectedFramework as AccreditationFramework);
      return matchesSearch && matchesDept && matchesStat && matchesType && matchesFw;
    });
  }, [
    unifiedDocuments,
    searchQuery,
    selectedDept,
    selectedStatus,
    selectedRecordType,
    selectedFramework,
  ]);

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) {
      const f = e.dataTransfer.files[0];
      setSelectedFile(f);
      if (!fileTitle) setFileTitle(f.name.replace(/\.[^/.]+$/, ''));
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      const f = e.target.files[0];
      setSelectedFile(f);
      if (!fileTitle) setFileTitle(f.name.replace(/\.[^/.]+$/, ''));
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      showToast({
        title: 'File required',
        description: 'Please select a PDF, image, or document file to upload.',
        type: 'warning',
      });
      return;
    }

    setIsUploading(true);
    try {
      const result = await uploadInstitutionalFile(
        selectedFile,
        currentUser?.id || 'anon-user',
        setUploadProgress
      );

      const dept = departments.find((d) => d.id === departmentId);
      const act = activities.find((a) => a.id === activityId);

      addDocumentRecord({
        title: fileTitle.trim() || selectedFile.name,
        recordType,
        category,
        fileName: selectedFile.name,
        fileSize: result.fileSizeFormatted,
        fileType: result.fileType,
        fileHash: result.fileHash,
        storagePath: result.storagePath,
        fileUrl: result.fileUrl,
        departmentId,
        departmentName: dept?.name || 'Computer Science & Engineering',
        uploadedBy: currentUser?.id || 'usr-1',
        uploadedByName: currentUser?.name || 'Institutional User',
        uploadedByRole: currentUser?.role || 'faculty',
        studentId: isStudent ? currentUser?.id : undefined,
        activityId: act?.id,
        accreditationFrameworks: frameworks,
        verificationStatus: 'Pending',
      });

      uploadEvidence({
        title: fileTitle.trim() || selectedFile.name,
        activityId: act?.id,
        activityTitle: act?.title,
        category,
        fileUrl: result.fileUrl,
        fileName: selectedFile.name,
        fileSize: result.fileSizeFormatted,
        fileType: result.fileType,
        uploadedBy: currentUser?.id || 'usr-1',
        uploadedByName: currentUser?.name || 'Institutional User',
        uploadedByRole: currentUser?.role.toUpperCase() || 'FACULTY',
        departmentId,
        departmentName: dept?.name || 'Computer Science & Engineering',
        verificationStatus: 'Pending',
        accreditationFrameworks: frameworks,
      });

      showToast({
        title: firebaseEnabled ? 'Uploaded to Firebase Storage' : 'Document stored in repository',
        description: `${selectedFile.name} (${result.fileSizeFormatted})`,
        type: 'success',
      });
      setFileTitle('');
      closeUpload();
    } catch (err: any) {
      showToast({
        title: 'Upload failed',
        description: err?.message || 'Unable to upload file.',
        type: 'error',
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (doc: DocumentRecord) => {
    await deleteStoredFile(doc.storagePath);
    deleteDocumentRecord(doc.id);
    deleteEvidence(doc.id);
    showToast({ title: 'Document removed', description: doc.title, type: 'info' });
  };

  const toggleFramework = (fw: AccreditationFramework) => {
    setFrameworks((prev) =>
      prev.includes(fw) ? prev.filter((f) => f !== fw) : [...prev, fw]
    );
  };

  const isImageFile = (doc: DocumentRecord) =>
    doc.fileType.startsWith('image/') || /\.(png|jpe?g|webp|gif)$/i.test(doc.fileName);

  return (
    <div className="space-y-6 pb-12">
      <PageHeader
        title="Centralized Institutional Repository"
        subtitle="Unified archive for certificates, project reports, publications, events, student/faculty records, and accreditation evidence"
        icon={<FolderArchive className="w-5 h-5" />}
        badge={
          <span className="text-[11px] font-mono font-bold bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded-full border border-blue-200">
            {unifiedDocuments.length} Documents
          </span>
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {!isStudent && (
              <div className="bg-slate-100 p-1 rounded-xl flex items-center text-xs">
                <button
                  onClick={() => setRepoSection('documents')}
                  className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                    repoSection === 'documents'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  Documents ({unifiedDocuments.length})
                </button>
                <button
                  onClick={() => setRepoSection('directory')}
                  className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                    repoSection === 'directory'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  Records Index
                </button>
              </div>
            )}

            {canUpload && (
              <button
                onClick={() => setLocalUploadOpen(true)}
                className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white font-semibold text-xs rounded-xl shadow-xs flex items-center gap-2 transition-all"
              >
                <FileUp className="w-4 h-4" /> Upload Document
              </button>
            )}
          </div>
        }
      />

      {repoSection === 'directory' && !isStudent ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-blue-600" /> Student Records
              </h3>
              <span className="text-xs font-mono font-bold text-blue-700">{students.length}</span>
            </div>
            <div className="divide-y divide-slate-100 text-xs max-h-72 overflow-y-auto">
              {students.map((s) => (
                <div key={s.id} className="py-2 flex items-center justify-between gap-2">
                  <span className="font-medium text-slate-800 truncate">{s.name}</span>
                  <span className="font-mono text-[11px] text-slate-500">{s.registerNumber}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Users className="w-4 h-4 text-indigo-600" /> Faculty Records
              </h3>
              <span className="text-xs font-mono font-bold text-indigo-700">{faculty.length}</span>
            </div>
            <div className="divide-y divide-slate-100 text-xs max-h-72 overflow-y-auto">
              {faculty.map((f) => (
                <div key={f.id} className="py-2 flex items-center justify-between gap-2">
                  <span className="font-medium text-slate-800 truncate">{f.name}</span>
                  <span className="text-[11px] text-slate-500 truncate">{f.designation}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-emerald-600" /> Events & Projects
              </h3>
              <span className="text-xs font-mono font-bold text-emerald-700">{events.length}</span>
            </div>
            <div className="divide-y divide-slate-100 text-xs max-h-72 overflow-y-auto">
              {events.map((ev) => (
                <div key={ev.id} className="py-2 space-y-0.5">
                  <p className="font-medium text-slate-800 truncate">{ev.title}</p>
                  <p className="text-[11px] text-slate-500">
                    {ev.date} • {ev.departmentName}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Filter Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
            <div className="relative lg:col-span-4">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search title, file name, or uploader..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 text-slate-800 text-xs rounded-xl pl-10 pr-4 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
              />
            </div>

            <select
              value={selectedRecordType}
              onChange={(e) => setSelectedRecordType(e.target.value)}
              className="lg:col-span-2 bg-slate-50 text-slate-800 text-xs rounded-xl px-3 py-2 border border-slate-200 focus:bg-white outline-none"
            >
              {RECORD_TYPES.map((rt) => (
                <option key={rt} value={rt}>
                  {rt === 'ALL' ? 'All Record Types' : rt}
                </option>
              ))}
            </select>

            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="lg:col-span-2 bg-slate-50 text-slate-800 text-xs rounded-xl px-3 py-2 border border-slate-200 focus:bg-white outline-none"
            >
              <option value="ALL">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.code} — {d.name}
                </option>
              ))}
            </select>

            <select
              value={selectedFramework}
              onChange={(e) => setSelectedFramework(e.target.value)}
              className="lg:col-span-2 bg-slate-50 text-slate-800 text-xs rounded-xl px-3 py-2 border border-slate-200 focus:bg-white outline-none"
            >
              <option value="ALL">All Frameworks</option>
              {['NAAC', 'NBA', 'NIRF', 'AISHE', 'AICTE', 'UGC', 'NEP 2020'].map((fw) => (
                <option key={fw} value={fw}>
                  {fw}
                </option>
              ))}
            </select>

            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="lg:col-span-2 bg-slate-50 text-slate-800 text-xs rounded-xl px-3 py-2 border border-slate-200 focus:bg-white outline-none"
            >
              <option value="ALL">All Statuses</option>
              <option value="Verified">Verified</option>
              <option value="Pending">Pending Review</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          {filteredDocuments.length === 0 ? (
            <EmptyState
              title="No documents match your filters"
              description="Upload certificates, project reports, publications, or institutional evidence to populate the repository."
              action={
                canUpload ? (
                  <button
                    onClick={() => setLocalUploadOpen(true)}
                    className="px-4 py-2 bg-blue-700 text-white text-xs font-semibold rounded-xl"
                  >
                    Upload First Document
                  </button>
                ) : undefined
              }
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredDocuments.map((doc) => {
                const canDeleteThis =
                  canPerformAction(currentUser?.role, 'settings:manage') ||
                  (doc.uploadedBy === currentUser?.id && doc.verificationStatus !== 'Verified');

                return (
                  <div
                    key={doc.id}
                    className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4 flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="p-2.5 bg-blue-50 text-blue-700 rounded-xl shrink-0 border border-blue-100">
                            <FileText className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <h3 className="font-bold text-sm text-slate-900 line-clamp-1">
                              {doc.title}
                            </h3>
                            <p className="text-[11px] text-slate-500 font-mono truncate">
                              {doc.fileName}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border whitespace-nowrap ${
                            doc.verificationStatus === 'Verified'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : doc.verificationStatus === 'Pending'
                                ? 'bg-amber-50 text-amber-800 border-amber-200'
                                : 'bg-rose-50 text-rose-800 border-rose-200'
                          }`}
                        >
                          {doc.verificationStatus}
                        </span>
                      </div>

                      <div className="bg-slate-50 p-3 rounded-xl text-xs space-y-1 border border-slate-200/60">
                        <div className="flex items-center justify-between text-[10px] text-slate-400 font-semibold uppercase">
                          <span>{doc.recordType}</span>
                          <span>{doc.fileSize}</span>
                        </div>
                        <p className="text-slate-700 line-clamp-1 font-medium">{doc.category}</p>
                        <p className="text-slate-500 text-[11px]">{doc.departmentName}</p>
                      </div>

                      <div className="flex flex-wrap gap-1">
                        {doc.accreditationFrameworks.map((fw) => (
                          <span
                            key={fw}
                            className="text-[9px] font-bold text-blue-800 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200/60"
                          >
                            {fw}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-3 pt-2 border-t border-slate-100">
                      <div className="flex items-center justify-between text-[11px] text-slate-500">
                        <span>By: {doc.uploadedByName}</span>
                        <span className="font-mono">{doc.uploadedAt.split('T')[0]}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setPreviewDoc(doc)}
                          className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" /> Inspect Document
                        </button>

                        {canDeleteThis && (
                          <button
                            onClick={() => handleDelete(doc)}
                            className="p-2 text-slate-400 hover:text-rose-600 rounded-xl hover:bg-rose-50"
                            title="Delete Document"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Document Preview Modal */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-3xl p-6 relative max-h-[90vh] overflow-y-auto space-y-4">
            <button
              onClick={() => setPreviewDoc(null)}
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 absolute top-4 right-4"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="border-b border-slate-100 pb-3">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="bg-blue-100 text-blue-800 font-bold text-[10px] px-2.5 py-0.5 rounded-md">
                  {previewDoc.recordType} • {previewDoc.category}
                </span>
                <span className="text-xs font-mono text-slate-400">
                  {previewDoc.uploadedAt.split('T')[0]}
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-900">{previewDoc.title}</h3>
              <p className="text-xs text-slate-500">
                {previewDoc.fileName} ({previewDoc.fileSize})
              </p>
              {previewDoc.fileHash && (
                <p className="text-[10px] font-mono text-emerald-700 mt-1 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> SHA-256: {previewDoc.fileHash.slice(0, 32)}...
                </p>
              )}
            </div>

            {isImageFile(previewDoc) && previewDoc.fileUrl ? (
              <div className="bg-slate-100 rounded-2xl p-3 flex items-center justify-center max-h-[420px] overflow-hidden">
                <img
                  src={previewDoc.fileUrl}
                  alt={previewDoc.title}
                  className="max-h-[390px] rounded-xl object-contain"
                />
              </div>
            ) : (
              <div className="bg-slate-900 text-white rounded-2xl p-8 flex flex-col items-center justify-center min-h-[220px] text-center space-y-3">
                <FileText className="w-12 h-12 text-sky-400" />
                <div>
                  <p className="font-bold text-sm text-white">{previewDoc.fileName}</p>
                  <p className="text-xs text-slate-400">
                    {firebaseEnabled
                      ? 'Stored securely in Firebase Cloud Storage'
                      : 'Repository Document Preview'}
                  </p>
                </div>
                <a
                  href={previewDoc.fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 bg-sky-500 hover:bg-sky-400 text-slate-900 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Open / Download File
                </a>
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setPreviewDoc(null)}
                className="px-5 py-2 bg-slate-900 text-white font-bold text-xs rounded-xl"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Upload Document Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-xl p-6 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={closeUpload}
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 absolute top-4 right-4"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-slate-900 mb-1">
              Upload to Institutional Repository
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              {firebaseEnabled
                ? 'Files are uploaded to Firebase Storage with SHA-256 integrity hashing.'
                : 'Attach PDFs, certificates, or images (max 25 MB).'}
            </p>

            <form onSubmit={handleUploadSubmit} className="space-y-4 text-xs">
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleFileDrop}
                className={`p-6 border-2 border-dashed rounded-2xl text-center space-y-2 transition-all ${
                  dragActive
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-slate-300 bg-slate-50 hover:bg-slate-100'
                }`}
              >
                <FileUp className="w-8 h-8 text-blue-600 mx-auto" />
                <p className="font-bold text-slate-800">
                  {selectedFile ? selectedFile.name : 'Drag & drop document here'}
                </p>
                <p className="text-[11px] text-slate-500">
                  Supports PDF, PNG, JPG, DOC, DOCX up to 25MB
                </p>

                <label className="inline-block px-4 py-1.5 bg-blue-700 text-white font-bold text-xs rounded-xl cursor-pointer hover:bg-blue-800 transition-colors">
                  Browse File
                  <input
                    type="file"
                    onChange={handleFileSelect}
                    className="hidden"
                    accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                  />
                </label>
              </div>

              {isUploading && (
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] text-blue-700 font-semibold">
                    <span>Uploading & computing SHA-256 hash...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-blue-600 h-1.5 transition-all"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Document Title</label>
                <input
                  type="text"
                  required
                  value={fileTitle}
                  onChange={(e) => setFileTitle(e.target.value)}
                  className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white outline-none"
                  placeholder="e.g. Smart India Hackathon Winner Certificate"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Record Type</label>
                  <select
                    value={recordType}
                    onChange={(e) => setRecordType(e.target.value as DocumentRecord['recordType'])}
                    className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white outline-none"
                  >
                    {RECORD_TYPES.filter((r) => r !== 'ALL').map((rt) => (
                      <option key={rt} value={rt}>
                        {rt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Department</label>
                  <select
                    value={departmentId}
                    onChange={(e) => setDepartmentId(e.target.value)}
                    className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white outline-none"
                  >
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white outline-none"
                  >
                    <option value="Geo-Tagged Activity Report">Geo-Tagged Activity Report</option>
                    <option value="Student Certification">Student Certification</option>
                    <option value="Internship Completion Letter">Internship Completion Letter</option>
                    <option value="Research Journal Indexing Certificate">
                      Research Journal Indexing Certificate
                    </option>
                    <option value="Patent Grant Document">Patent Grant Document</option>
                    <option value="Attendance Sheet & Participant Log">
                      Attendance Sheet & Participant Log
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Linked Activity
                  </label>
                  <select
                    value={activityId}
                    onChange={(e) => setActivityId(e.target.value)}
                    className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white outline-none"
                  >
                    <option value="">-- Standalone Document --</option>
                    {activities.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Target Accreditation Frameworks
                </label>
                <div className="flex flex-wrap gap-2 pt-1">
                  {(['NAAC', 'NBA', 'NIRF', 'AISHE', 'AICTE', 'UGC', 'NEP 2020'] as AccreditationFramework[]).map(
                    (fw) => {
                      const active = frameworks.includes(fw);
                      return (
                        <button
                          key={fw}
                          type="button"
                          onClick={() => toggleFramework(fw)}
                          className={`px-3 py-1 rounded-lg text-[11px] font-bold border transition-all ${
                            active
                              ? 'bg-blue-700 text-white border-blue-700 shadow-xs'
                              : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                          }`}
                        >
                          {fw}
                        </button>
                      );
                    }
                  )}
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={closeUpload}
                  className="px-4 py-2 bg-slate-100 text-slate-700 font-semibold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUploading}
                  className="px-5 py-2 bg-blue-700 text-white font-bold rounded-xl shadow-xs hover:bg-blue-800 disabled:opacity-60 flex items-center gap-2"
                >
                  {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  Submit for Verification
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
