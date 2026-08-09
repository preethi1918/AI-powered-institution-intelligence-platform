import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Evidence } from '../../types';
import {
  FileText,
  Search,
  Filter,
  FileUp,
  Download,
  Trash2,
  CheckCircle2,
  Clock,
  XCircle,
  X,
  ExternalLink,
  Shield,
  Eye
} from 'lucide-react';

interface EvidenceRepositoryProps {
  isUploadModalOpen?: boolean;
  setIsUploadModalOpen?: (open: boolean) => void;
}

export const EvidenceRepository: React.FC<EvidenceRepositoryProps> = ({
  isUploadModalOpen = false,
  setIsUploadModalOpen
}) => {
  const { evidence, departments, activities, currentUser, uploadEvidence, deleteEvidence } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [previewEvidence, setPreviewEvidence] = useState<Evidence | null>(null);

  const [localUploadOpen, setLocalUploadOpen] = useState(false);
  const showUploadModal = isUploadModalOpen || localUploadOpen;

  const closeUpload = () => {
    if (setIsUploadModalOpen) setIsUploadModalOpen(false);
    setLocalUploadOpen(false);
  };

  // Upload Form State
  const [fileTitle, setFileTitle] = useState('');
  const [activityId, setActivityId] = useState(activities[0]?.id || '');
  const [category, setCategory] = useState('Geo-Tagged Activity Report');
  const [departmentId, setDepartmentId] = useState(departments[0]?.id || '');
  const [frameworks, setFrameworks] = useState<string[]>(['NAAC', 'NIRF']);
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const filteredEvidence = evidence.filter((ev) => {
    const matchesSearch =
      ev.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ev.fileName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ev.uploadedByName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDept = selectedDept === 'ALL' || ev.departmentId === selectedDept;
    const matchesStat = selectedStatus === 'ALL' || ev.verificationStatus === selectedStatus;
    return matchesSearch && matchesDept && matchesStat;
  });

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setSelectedFile(e.dataTransfer.files[0]);
      if (!fileTitle) setFileTitle(e.dataTransfer.files[0].name.replace(/\.[^/.]+$/, ''));
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
      if (!fileTitle) setFileTitle(e.target.files[0].name.replace(/\.[^/.]+$/, ''));
    }
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const dept = departments.find((d) => d.id === departmentId);
    const act = activities.find((a) => a.id === activityId);

    const mockFileUrl = selectedFile
      ? URL.createObjectURL(selectedFile)
      : 'https://pdfobject.com/pdf/sample.pdf';

    uploadEvidence({
      title: fileTitle || 'Institutional Activity Certificate',
      activityId,
      activityTitle: act?.title || 'National Innovation Hackathon',
      category,
      fileUrl: mockFileUrl,
      fileName: selectedFile ? selectedFile.name : `${fileTitle.replace(/\s+/g, '_')}.pdf`,
      fileSize: selectedFile ? `${(selectedFile.size / (1024 * 1024)).toFixed(1)} MB` : '3.4 MB',
      fileType: selectedFile ? selectedFile.type : 'PDF Document',
      uploadedBy: currentUser?.id || 'usr-1',
      uploadedByName: currentUser?.name || 'Dr. Vikramaditya Kulkarni',
      uploadedByRole: currentUser?.role.toUpperCase() || 'HOD',
      departmentId,
      departmentName: dept?.name || 'Computer Science & Engineering',
      verificationStatus: 'Pending',
      accreditationFrameworks: frameworks
    });

    closeUpload();
  };

  const toggleFramework = (fw: string) => {
    setFrameworks((prev) =>
      prev.includes(fw) ? prev.filter((f) => f !== fw) : [...prev, fw]
    );
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
            <FileText className="w-6 h-6 text-blue-700" />
            Institutional Evidence Repository
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Central document store for geo-tagged event photos, attendance sheets, certificates, and publications
          </p>
        </div>

        <button
          onClick={() => setLocalUploadOpen(true)}
          className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs rounded-xl shadow-sm flex items-center gap-2 transition-all self-start sm:self-auto"
        >
          <FileUp className="w-4 h-4" /> Upload Evidence
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search evidence documents by title, file name, or uploader..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 text-slate-800 text-xs rounded-xl pl-10 pr-4 py-2 border border-slate-200 focus:bg-white outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="bg-slate-50 text-slate-800 text-xs rounded-xl px-3 py-2 border border-slate-200 focus:bg-white outline-none"
          >
            <option value="ALL">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="bg-slate-50 text-slate-800 text-xs rounded-xl px-3 py-2 border border-slate-200 focus:bg-white outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="Verified">Verified</option>
            <option value="Pending">Pending Review</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Evidence Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredEvidence.map((ev) => (
          <div key={ev.id} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4 relative group">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-blue-50 text-blue-700 rounded-2xl shrink-0 border border-blue-100">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900 line-clamp-1">{ev.title}</h3>
                  <p className="text-[11px] text-slate-500 font-mono truncate">{ev.fileName}</p>
                </div>
              </div>

              <span
                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border whitespace-nowrap ${
                  ev.verificationStatus === 'Verified'
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : ev.verificationStatus === 'Pending'
                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                    : 'bg-rose-50 text-rose-800 border-rose-200'
                }`}
              >
                {ev.verificationStatus}
              </span>
            </div>

            <div className="bg-slate-50 p-3 rounded-xl text-xs space-y-1">
              <span className="text-[10px] text-slate-400 font-semibold uppercase block">Category & Dept</span>
              <p className="text-slate-700 line-clamp-1 font-medium">{ev.category}</p>
              <p className="text-slate-500 text-[11px]">{ev.departmentName}</p>
            </div>

            <div className="flex flex-wrap gap-1">
              {ev.accreditationFrameworks.map((fw) => (
                <span key={fw} className="text-[9px] font-bold text-blue-800 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200/60">
                  {fw}
                </span>
              ))}
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100">
              <span>By: {ev.uploadedByName}</span>
              <span>{ev.fileSize}</span>
            </div>

            <div className="flex items-center gap-2 pt-1 border-t border-slate-100">
              <button
                onClick={() => setPreviewEvidence(ev)}
                className="flex-1 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors"
              >
                <Eye className="w-3.5 h-3.5" /> Preview Document
              </button>

              <button
                onClick={() => deleteEvidence(ev.id)}
                className="p-2 text-slate-400 hover:text-rose-600 rounded-xl hover:bg-slate-100"
                title="Delete Evidence"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Evidence Document Preview Modal */}
      {previewEvidence && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-3xl p-6 relative">
            <button
              onClick={() => setPreviewEvidence(null)}
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 absolute top-4 right-4"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2 mb-1">
                  <span className="bg-blue-100 text-blue-800 font-bold text-[10px] px-2.5 py-0.5 rounded-md">
                    {previewEvidence.category}
                  </span>
                  <span className="text-xs font-mono text-slate-400">{previewEvidence.uploadedAt.split('T')[0]}</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900">{previewEvidence.title}</h3>
                <p className="text-xs text-slate-500">{previewEvidence.fileName} ({previewEvidence.fileSize})</p>
              </div>

              {/* Document Mock Viewer Box */}
              <div className="bg-slate-900 text-white rounded-2xl p-8 flex flex-col items-center justify-center min-h-[220px] text-center space-y-3">
                <FileText className="w-12 h-12 text-sky-400 animate-pulse" />
                <div>
                  <p className="font-bold text-sm text-white">{previewEvidence.fileName}</p>
                  <p className="text-xs text-slate-400">Institutional Geo-Tagged Security Hash Verified</p>
                </div>
                <a
                  href={previewEvidence.fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 bg-sky-500 hover:bg-sky-400 text-slate-900 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Download / Open Document
                </a>
              </div>

              {previewEvidence.comments && (
                <div className="bg-amber-50 p-3 rounded-xl border border-amber-200 text-xs text-amber-900">
                  <strong>Review Comments:</strong> {previewEvidence.comments}
                </div>
              )}

              <div className="flex justify-end pt-2">
                <button
                  onClick={() => setPreviewEvidence(null)}
                  className="px-5 py-2 bg-slate-900 text-white font-bold text-xs rounded-xl"
                >
                  Close Preview
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Upload Evidence Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-xl p-6 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={closeUpload}
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 absolute top-4 right-4"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-slate-900 mb-1">Upload Institutional Evidence</h3>
            <p className="text-xs text-slate-500 mb-4">Attach verified PDF certificates, photo logs, or reports.</p>

            <form onSubmit={handleUploadSubmit} className="space-y-4 text-xs">
              {/* Drag and Drop Zone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleFileDrop}
                className={`p-6 border-2 border-dashed rounded-2xl text-center space-y-2 transition-all cursor-pointer ${
                  dragActive ? 'border-blue-600 bg-blue-50' : 'border-slate-300 bg-slate-50 hover:bg-slate-100'
                }`}
              >
                <FileUp className="w-8 h-8 text-blue-600 mx-auto" />
                <p className="font-bold text-slate-800">
                  {selectedFile ? selectedFile.name : 'Drag & drop evidence document here'}
                </p>
                <p className="text-[11px] text-slate-500">Supports PDF, PNG, JPG up to 25MB</p>

                <label className="inline-block px-4 py-1.5 bg-blue-700 text-white font-bold text-xs rounded-xl cursor-pointer hover:bg-blue-800 transition-colors">
                  Browse File
                  <input type="file" onChange={handleFileSelect} className="hidden" accept=".pdf,.png,.jpg,.jpeg,.doc,.docx" />
                </label>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Evidence Title</label>
                <input
                  type="text"
                  required
                  value={fileTitle}
                  onChange={(e) => setFileTitle(e.target.value)}
                  className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white outline-none"
                  placeholder="e.g. Smart India Hackathon Geo-Tagged Photo Report"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Evidence Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white outline-none"
                  >
                    <option value="Geo-Tagged Activity Report">Geo-Tagged Activity Report</option>
                    <option value="Attendance Sheet & Participant Log">Attendance Sheet & Participant Log</option>
                    <option value="Research Journal Indexing Certificate">Research Journal Indexing Certificate</option>
                    <option value="Patent Grant Document">Patent Grant Document</option>
                    <option value="Placement Conclave Report">Placement Conclave Report</option>
                    <option value="Extension & Outreach Proof">Extension & Outreach Proof</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-slate-700 mb-1">Department</label>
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

              <div>
                <label className="block font-medium text-slate-700 mb-1">Target Accreditation Frameworks</label>
                <div className="flex flex-wrap gap-2 pt-1">
                  {['NAAC', 'NBA', 'NIRF', 'AISHE', 'AICTE', 'UGC', 'NEP 2020'].map((fw) => {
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
                  })}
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
                  className="px-5 py-2 bg-blue-700 text-white font-bold rounded-xl shadow-sm hover:bg-blue-800"
                >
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
