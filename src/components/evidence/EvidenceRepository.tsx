import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { AccreditationFramework, DocumentRecord } from '../../types';
import { PageHeader, EmptyState } from '../common/UIPrimitives';
import {
  FileText,
  Search,
  Eye,
  ShieldCheck,
  FolderArchive,
  Users,
  GraduationCap,
  Calendar,
  Info,
  X,
  Lock,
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
    currentUser,
  } = useApp();

  const isStudent = currentUser?.role === 'student';

  const [repoSection, setRepoSection] = useState<'documents' | 'directory'>('documents');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [selectedRecordType, setSelectedRecordType] = useState<string>('ALL');
  const [selectedFramework, setSelectedFramework] = useState<string>('ALL');
  const [previewDoc, setPreviewDoc] = useState<DocumentRecord | null>(null);
  const [showUploadNoticeModal, setShowUploadNoticeModal] = useState(false);

  const showNotice = isUploadModalOpen || showUploadNoticeModal;
  const closeNotice = () => {
    if (setIsUploadModalOpen) setIsUploadModalOpen(false);
    setShowUploadNoticeModal(false);
  };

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
        (d) =>
          d.uploadedBy === currentUser.id ||
          d.studentId === currentUser.id ||
          d.uploadedByName === currentUser.name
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

  return (
    <div className="space-y-6 pb-12">
      <PageHeader
        title="Institutional Sample Repository"
        subtitle="Inspect pre-loaded sample certificates, project reports, publications, events, and accreditation evidence metadata"
        icon={<FolderArchive className="w-5 h-5" />}
        badge={
          <span className="text-[11px] font-mono font-bold bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded-full border border-blue-200">
            {unifiedDocuments.length} Sample Records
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
                  Sample Documents ({unifiedDocuments.length})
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

            <button
              type="button"
              onClick={() => setShowUploadNoticeModal(true)}
              className="px-3.5 py-2 bg-slate-100 text-slate-500 border border-slate-200 font-semibold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer hover:bg-slate-200/70"
              title="Cloud storage upload is disabled in this demo"
            >
              <Lock className="w-3.5 h-3.5" /> Cloud Upload Disabled (Demo)
            </button>
          </div>
        }
      />

      {/* Demo Storage Disabled Banner */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3 text-xs text-amber-950">
        <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
        <p>
          <strong>Demo Document Repository:</strong> Cloud file upload (Firebase Storage) is disabled in this demonstration build. You can search, filter, and inspect all pre-loaded sample document metadata, checksums, and extracted intelligence records below.
        </p>
      </div>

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
              title="No sample documents match your filters"
              description="Try clearing your search or status filter to inspect available sample institutional documents."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredDocuments.map((doc) => (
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
                      <span>Submitted by: {doc.uploadedByName}</span>
                      <span className="font-mono">{doc.uploadedAt.split('T')[0]}</span>
                    </div>

                    <button
                      onClick={() => setPreviewDoc(doc)}
                      className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" /> Inspect Sample Document
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Sample Document Metadata & Content Inspector Modal */}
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
                  SAMPLE RECORD • {previewDoc.recordType}
                </span>
                <span className="text-xs font-mono text-slate-400">
                  {previewDoc.uploadedAt.split('T')[0]}
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-900">{previewDoc.title}</h3>
              <p className="text-xs text-slate-500">
                {previewDoc.fileName} ({previewDoc.fileSize}) • {previewDoc.departmentName}
              </p>
              {previewDoc.fileHash && (
                <p className="text-[10px] font-mono text-emerald-700 mt-1 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> Sample Checksum: {previewDoc.fileHash}
                </p>
              )}
            </div>

            <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <span className="text-[10px] uppercase font-semibold text-slate-400 block">
                    Category
                  </span>
                  <span className="font-semibold text-slate-800">{previewDoc.category}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-semibold text-slate-400 block">
                    Verification Status
                  </span>
                  <span className="font-semibold text-slate-800">{previewDoc.verificationStatus}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-semibold text-slate-400 block">
                    Submitted By
                  </span>
                  <span className="font-semibold text-slate-800">
                    {previewDoc.uploadedByName} ({previewDoc.uploadedByRole})
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-semibold text-slate-400 block">
                    Accreditation Frameworks
                  </span>
                  <span className="font-semibold text-slate-800">
                    {previewDoc.accreditationFrameworks.join(', ')}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200">
                <span className="text-[10px] uppercase font-semibold text-slate-400 block mb-1">
                  Sample Document Record Preview
                </span>
                <div className="bg-slate-900 text-slate-100 rounded-xl p-4 font-mono text-[11px] leading-relaxed">
                  {previewDoc.intelligence?.extractedText ||
                    `[Sample Institutional Artifact Metadata]\nTitle: ${previewDoc.title}\nFile: ${previewDoc.fileName}\nDepartment: ${previewDoc.departmentName}\nFrameworks: ${previewDoc.accreditationFrameworks.join(', ')}\nStatus: ${previewDoc.verificationStatus}\n\nNote: Run Document Intelligence to extract structured certificate fields and check duplicates.`}
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setPreviewDoc(null)}
                className="px-5 py-2 bg-slate-900 text-white font-bold text-xs rounded-xl"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Upload Disabled Informational Modal */}
      {showNotice && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md p-6 relative space-y-4">
            <button
              onClick={closeNotice}
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 absolute top-4 right-4"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-start gap-3">
              <div className="p-2.5 bg-amber-50 text-amber-700 rounded-xl border border-amber-200">
                <Lock className="w-5 h-5" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-sm font-bold text-slate-900">
                  Cloud File Upload Disabled in Demo
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Firebase Storage cloud uploads are intentionally disabled in this demonstration build. You can inspect pre-loaded sample documents in the repository or run AI Document Intelligence locally on sample records and certificate text.
                </p>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                onClick={closeNotice}
                className="px-4 py-2 bg-blue-700 text-white font-semibold text-xs rounded-xl"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
