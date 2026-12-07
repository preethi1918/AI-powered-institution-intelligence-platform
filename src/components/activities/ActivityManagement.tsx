import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { canPerformAction } from '../../config/rbac';
import { uploadInstitutionalFile } from '../../services/storageService';
import { Activity, ActivityCategory, ActivityStatus, AchievementLevel } from '../../types';
import { PageHeader, EmptyState } from '../common/UIPrimitives';
import {
  Activity as ActivityIcon,
  Search,
  Plus,
  Edit2,
  Trash2,
  X,
  Calendar,
  MapPin,
  Users,
  FileCheck2,
  FileUp,
  RotateCcw,
} from 'lucide-react';

const categories: ActivityCategory[] = [
  'Certification',
  'Internship',
  'Hackathon',
  'Workshop',
  'Project',
  'Publication',
  'Competition',
  'Award',
  'Sports',
  'Cultural',
  'Research',
  'Innovation',
  'Entrepreneurship',
  'Extension',
  'Community service',
  'Placement',
  'Academic',
  'Co-curricular',
  'Extra-curricular',
];

const LEVELS: AchievementLevel[] = [
  'International',
  'National',
  'State',
  'District',
  'Institutional',
];

interface ActivityManagementProps {
  isAddModalOpen?: boolean;
  setIsAddModalOpen?: (open: boolean) => void;
  openUploadEvidenceModal?: () => void;
  initialSearchQuery?: string;
}

export const ActivityManagement: React.FC<ActivityManagementProps> = ({
  isAddModalOpen = false,
  setIsAddModalOpen,
  openUploadEvidenceModal,
  initialSearchQuery = '',
}) => {
  const {
    activities,
    departments,
    faculty,
    currentUser,
    addActivity,
    updateActivity,
    deleteActivity,
    uploadEvidence,
    addDocumentRecord,
  } = useApp();
  const { showToast } = useToast();

  const isStudent = currentUser?.role === 'student';
  const canManageAll = canPerformAction(currentUser?.role, 'activities:manage');
  const canSubmit = canPerformAction(currentUser?.role, 'activities:submit');

  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);

  const [localModalOpen, setLocalModalOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);
  const [supportingFile, setSupportingFile] = useState<File | null>(null);

  const showModal = isAddModalOpen || localModalOpen;
  const closeModal = () => {
    if (setIsAddModalOpen) setIsAddModalOpen(false);
    setLocalModalOpen(false);
    setSupportingFile(null);
  };

  const [formData, setFormData] = useState({
    title: '',
    category: 'Certification' as ActivityCategory,
    description: '',
    departmentId: currentUser?.departmentId || departments[0]?.id || '',
    coordinatorId: faculty[0]?.id || '',
    organizer: '',
    level: 'Institutional' as AchievementLevel,
    date: new Date().toISOString().split('T')[0],
    venue: 'Campus / Online',
    participantsCount: isStudent ? 1 : 60,
    status: 'Submitted' as ActivityStatus,
    requiresHodApproval: false,
    evidenceRequired: true,
    objectives: 'Skill development, practical application, and institutional excellence.',
    outcomes: 'Verified certificate / project deliverable.',
    academicYear: '2025-2026',
  });

  const scopedActivities = useMemo(() => {
    if (isStudent && currentUser) {
      return activities.filter(
        (act) =>
          act.submittedBy === currentUser.id ||
          act.studentId === currentUser.id ||
          (currentUser.registerNumber && act.registerNumber === currentUser.registerNumber) ||
          act.submittedByName === currentUser.name
      );
    }
    return activities;
  }, [activities, isStudent, currentUser]);

  const filteredActivities = useMemo(() => {
    return scopedActivities.filter((act) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !q ||
        act.title.toLowerCase().includes(q) ||
        act.description.toLowerCase().includes(q) ||
        act.coordinatorName.toLowerCase().includes(q) ||
        (act.studentName || '').toLowerCase().includes(q) ||
        (act.organizer || '').toLowerCase().includes(q);
      const matchesCat = selectedCategory === 'ALL' || act.category === selectedCategory;
      const matchesStat = selectedStatus === 'ALL' || act.status === selectedStatus;
      return matchesSearch && matchesCat && matchesStat;
    });
  }, [scopedActivities, searchQuery, selectedCategory, selectedStatus]);

  const handleOpenAdd = () => {
    setEditingActivity(null);
    setSupportingFile(null);
    setFormData({
      title: '',
      category: isStudent ? 'Certification' : 'Workshop',
      description: '',
      departmentId: currentUser?.departmentId || departments[0]?.id || '',
      coordinatorId: faculty[0]?.id || '',
      organizer: '',
      level: 'National',
      date: new Date().toISOString().split('T')[0],
      venue: isStudent ? 'Online / Host Institution' : 'Main Seminar Hall',
      participantsCount: isStudent ? 1 : 120,
      status: 'Submitted',
      requiresHodApproval: false,
      evidenceRequired: true,
      objectives: 'Foster technical proficiency, innovation, and co-curricular excellence.',
      outcomes: 'Verified credential and institutional portfolio record.',
      academicYear: '2025-2026',
    });
    setLocalModalOpen(true);
  };

  const handleOpenEdit = (act: Activity, isResubmit = false) => {
    setEditingActivity(act);
    setSupportingFile(null);
    setFormData({
      title: act.title,
      category: act.category,
      description: act.description,
      departmentId: act.departmentId,
      coordinatorId: act.coordinatorId,
      organizer: act.organizer || '',
      level: act.level || 'Institutional',
      date: act.date,
      venue: act.venue,
      participantsCount: act.participantsCount,
      status: isResubmit ? 'Resubmitted' : act.status,
      requiresHodApproval: Boolean(act.requiresHodApproval),
      evidenceRequired: act.evidenceRequired,
      objectives: act.objectives,
      outcomes: act.outcomes,
      academicYear: act.academicYear,
    });
    setLocalModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const dept = departments.find((d) => d.id === formData.departmentId);
    const coord = faculty.find((f) => f.id === formData.coordinatorId);

    const needsHod =
      formData.requiresHodApproval ||
      formData.category === 'Internship' ||
      formData.category === 'Publication' ||
      formData.level === 'International' ||
      formData.level === 'National';

    let attachedDocId = editingActivity?.documentId;

    if (supportingFile) {
      try {
        const uploaded = await uploadInstitutionalFile(
          supportingFile,
          currentUser?.id || 'anon-user'
        );
        const docRec = addDocumentRecord({
          title: `${formData.title} — Supporting Document`,
          recordType: formData.category === 'Certification' ? 'Certificate' : 'Activity Proof',
          category: formData.category,
          fileName: supportingFile.name,
          fileSize: uploaded.fileSizeFormatted,
          fileType: uploaded.fileType,
          fileHash: uploaded.fileHash,
          storagePath: uploaded.storagePath,
          fileUrl: uploaded.fileUrl,
          departmentId: formData.departmentId,
          departmentName: dept?.name || 'Computer Science & Engineering',
          uploadedBy: currentUser?.id || 'usr-1',
          uploadedByName: currentUser?.name || 'Submitter',
          uploadedByRole: currentUser?.role || 'student',
          studentId: isStudent ? currentUser?.id : undefined,
          accreditationFrameworks: ['NAAC', 'NBA'],
          verificationStatus: 'Pending',
        });
        attachedDocId = docRec.id;

        uploadEvidence({
          title: `${formData.title} — Evidence`,
          activityTitle: formData.title,
          category: formData.category,
          fileUrl: uploaded.fileUrl,
          fileName: supportingFile.name,
          fileSize: uploaded.fileSizeFormatted,
          fileType: uploaded.fileType,
          uploadedBy: currentUser?.id || 'usr-1',
          uploadedByName: currentUser?.name || 'Submitter',
          uploadedByRole: currentUser?.role.toUpperCase() || 'STUDENT',
          departmentId: formData.departmentId,
          departmentName: dept?.name || 'Computer Science & Engineering',
          verificationStatus: 'Pending',
          accreditationFrameworks: ['NAAC', 'NBA', 'NIRF'],
        });
      } catch (err: any) {
        showToast({
          title: 'Supporting file upload failed',
          description: err?.message || 'Unable to process file.',
          type: 'error',
        });
        return;
      }
    }

    if (editingActivity) {
      updateActivity({
        ...editingActivity,
        ...formData,
        requiresHodApproval: needsHod,
        documentId: attachedDocId,
        departmentName: dept?.name || editingActivity.departmentName,
        coordinatorName: coord?.name || editingActivity.coordinatorName,
      });
      showToast({
        title: formData.status === 'Resubmitted' ? 'Activity resubmitted' : 'Activity updated',
        description: formData.title,
        type: 'success',
      });
    } else {
      addActivity({
        ...formData,
        requiresHodApproval: needsHod,
        documentId: attachedDocId,
        studentId: isStudent ? currentUser?.id : undefined,
        studentName: isStudent ? currentUser?.name : undefined,
        registerNumber: isStudent ? currentUser?.registerNumber : undefined,
        departmentName: dept?.name || 'Computer Science & Engineering',
        coordinatorName: coord?.name || currentUser?.name || 'Department Coordinator',
      });
      showToast({
        title: 'Activity submitted for verification',
        description: supportingFile
          ? `${formData.title} (with ${supportingFile.name})`
          : formData.title,
        type: 'success',
      });
    }
    closeModal();
  };

  return (
    <div className="space-y-5 pb-12">
      <PageHeader
        title={isStudent ? 'My Activities & Submissions' : 'Institutional & Student Activities'}
        subtitle="Submit and manage certifications, internships, hackathons, workshops, projects, publications, competitions, awards, sports, and cultural activities"
        icon={<ActivityIcon className="w-5 h-5" />}
        badge={
          <span className="text-[11px] font-mono font-bold bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded-full border border-blue-200">
            {filteredActivities.length} Records
          </span>
        }
        actions={
          canSubmit ? (
            <button
              onClick={handleOpenAdd}
              className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white font-semibold text-xs rounded-xl shadow-xs flex items-center gap-2 transition-all"
            >
              <Plus className="w-4 h-4" /> {isStudent ? 'Submit Activity' : 'Create Activity'}
            </button>
          ) : undefined
        }
      />

      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by title, student/coordinator, organizer, or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 text-slate-900 placeholder-slate-400 text-xs rounded-xl pl-10 pr-4 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none transition-all"
            />
          </div>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="bg-slate-50 text-slate-800 text-xs rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="Submitted">Submitted</option>
            <option value="Under Review">Under Review</option>
            <option value="Faculty Reviewed">Faculty Reviewed</option>
            <option value="Coordinator Approved">Coordinator Approved</option>
            <option value="HOD Approved">HOD Approved</option>
            <option value="Verified">Verified</option>
            <option value="Rejected">Rejected</option>
            <option value="Resubmitted">Resubmitted</option>
          </select>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            onClick={() => setSelectedCategory('ALL')}
            className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
              selectedCategory === 'ALL'
                ? 'bg-blue-700 text-white border-blue-700 shadow-xs'
                : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border-slate-200'
            }`}
          >
            All Categories ({scopedActivities.length})
          </button>
          {categories.map((cat) => {
            const count = scopedActivities.filter((a) => a.category === cat).length;
            const isSel = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
                  isSel
                    ? 'bg-blue-700 text-white border-blue-700 shadow-xs'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border-slate-200'
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {filteredActivities.length === 0 ? (
        <EmptyState
          title="No activities match your filters"
          description="Submit a certification, internship, hackathon, project, or departmental event to start tracking."
          action={
            canSubmit ? (
              <button
                onClick={handleOpenAdd}
                className="px-4 py-2 bg-blue-700 text-white text-xs font-semibold rounded-xl"
              >
                Submit Activity
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredActivities.map((act) => {
            const canEditThis =
              canManageAll ||
              (act.submittedBy === currentUser?.id &&
                (act.status === 'Draft' || act.status === 'Rejected'));
            return (
              <div
                key={act.id}
                onClick={() => setSelectedActivity(act)}
                className="bg-white p-5 rounded-2xl border border-slate-200/90 hover:border-blue-300 hover:shadow-sm transition-all cursor-pointer space-y-3 group"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="bg-blue-50 text-blue-700 font-bold text-[10px] px-2.5 py-0.5 rounded-md border border-blue-200">
                        {act.category}
                      </span>
                      {act.level && (
                        <span className="bg-slate-100 text-slate-700 font-semibold text-[10px] px-2 py-0.5 rounded-md border border-slate-200">
                          {act.level}
                        </span>
                      )}
                      <span className="text-slate-400 text-xs font-mono">{act.academicYear}</span>
                    </div>
                    <h3 className="font-bold text-slate-900 text-sm group-hover:text-blue-700 transition-colors leading-snug">
                      {act.title}
                    </h3>
                    {act.studentName && (
                      <p className="text-[11px] text-indigo-700 font-medium">
                        Student: {act.studentName}{' '}
                        {act.registerNumber ? `(${act.registerNumber})` : ''}
                      </p>
                    )}
                  </div>

                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border whitespace-nowrap ${
                      act.status === 'Verified'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : act.status === 'Rejected'
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : act.status === 'Under Review' || act.status === 'Resubmitted'
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-sky-50 text-sky-700 border-sky-200'
                    }`}
                  >
                    {act.status}
                  </span>
                </div>

                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {act.description}
                </p>

                {act.status === 'Rejected' && act.rejectionReason && (
                  <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-[11px] text-rose-800">
                    <strong>Rejection Reason:</strong> {act.rejectionReason}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200/70">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span className="truncate">{act.date}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                    <span className="truncate">{act.venue}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>{act.participantsCount} Participants</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100">
                  <span className="text-slate-500 font-medium truncate">
                    {act.organizer ? `Organizer: ${act.organizer}` : `Coord: ${act.coordinatorName}`}
                  </span>

                  <div
                    className="flex items-center gap-1.5 shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {act.status === 'Rejected' && (
                      <button
                        onClick={() => handleOpenEdit(act, true)}
                        className="text-[11px] font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 px-2.5 py-1 rounded-lg border border-amber-200 flex items-center gap-1"
                      >
                        <RotateCcw className="w-3 h-3" /> Resubmit
                      </button>
                    )}

                    {openUploadEvidenceModal && (
                      <button
                        onClick={openUploadEvidenceModal}
                        className="text-[11px] font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 px-2.5 py-1 rounded-lg border border-blue-200 transition-colors flex items-center gap-1"
                      >
                        <FileCheck2 className="w-3 h-3" /> Evidence
                      </button>
                    )}

                    {canEditThis && (
                      <>
                        <button
                          onClick={() => handleOpenEdit(act)}
                          className="p-1.5 text-slate-500 hover:text-blue-700 rounded-lg hover:bg-blue-50"
                          title="Edit Activity"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            deleteActivity(act.id);
                            showToast({
                              title: 'Activity deleted',
                              description: act.title,
                              type: 'info',
                            });
                          }}
                          className="p-1.5 text-slate-500 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                          title="Delete Activity"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Activity Detail Modal */}
      {selectedActivity && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl p-6 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedActivity(null)}
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 absolute top-4 right-4"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-4">
              <div className="border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2 mb-1">
                  <span className="bg-blue-50 text-blue-700 text-[10px] font-bold px-2.5 py-0.5 rounded-md border border-blue-200">
                    {selectedActivity.category}
                  </span>
                  <span className="text-xs font-mono text-slate-400">
                    {selectedActivity.academicYear}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900">{selectedActivity.title}</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Department: {selectedActivity.departmentName}
                </p>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/70 text-xs space-y-2">
                <h4 className="font-bold text-slate-900">Activity Overview</h4>
                <p className="text-slate-600 leading-relaxed">{selectedActivity.description}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="bg-sky-50/70 p-3.5 rounded-xl border border-sky-200/70 space-y-1">
                  <span className="text-sky-700 font-bold uppercase text-[10px] block">
                    Objectives
                  </span>
                  <p className="text-slate-700">{selectedActivity.objectives}</p>
                </div>
                <div className="bg-emerald-50/70 p-3.5 rounded-xl border border-emerald-200/70 space-y-1">
                  <span className="text-emerald-700 font-bold uppercase text-[10px] block">
                    Outcomes
                  </span>
                  <p className="text-slate-700">{selectedActivity.outcomes}</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-xs font-semibold text-slate-500">
                  Coordinator: {selectedActivity.coordinatorName}
                </span>

                <button
                  onClick={() => setSelectedActivity(null)}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit / Resubmit Activity Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-xl p-6 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={closeModal}
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 absolute top-4 right-4"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold text-slate-900 mb-1">
              {editingActivity ? 'Edit / Resubmit Activity' : 'Submit New Activity & Evidence'}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Record certifications, internships, hackathons, projects, publications, sports, or cultural participation with supporting proof.
            </p>

            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Activity Title</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                  placeholder="e.g. NPTEL Deep Learning Certification / Smart India Hackathon"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value as ActivityCategory })
                    }
                    className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Level</label>
                  <select
                    value={formData.level}
                    onChange={(e) =>
                      setFormData({ ...formData, level: e.target.value as AchievementLevel })
                    }
                    className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                  >
                    {LEVELS.map((lv) => (
                      <option key={lv} value={lv}>
                        {lv}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Department</label>
                  <select
                    value={formData.departmentId}
                    onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
                    className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                  >
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.code} — {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Organizer / Issuer
                  </label>
                  <input
                    type="text"
                    value={formData.organizer}
                    onChange={(e) => setFormData({ ...formData, organizer: e.target.value })}
                    className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                    placeholder="e.g. NPTEL, IEEE, AICTE"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Participants</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={formData.participantsCount}
                    onChange={(e) =>
                      setFormData({ ...formData, participantsCount: Number(e.target.value) })
                    }
                    className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Description</label>
                <textarea
                  required
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                />
              </div>

              {/* Supporting Document Upload */}
              <div className="p-3.5 bg-slate-50 border border-dashed border-slate-300 rounded-xl space-y-2">
                <label className="block font-semibold text-slate-700">
                  Attach Supporting Certificate / Proof (PDF, PNG, JPG)
                </label>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-500 truncate">
                    {supportingFile
                      ? `Selected: ${supportingFile.name}`
                      : 'Optional now, recommended for verification'}
                  </span>
                  <label className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold rounded-lg border border-blue-200 cursor-pointer inline-flex items-center gap-1.5">
                    <FileUp className="w-3.5 h-3.5" />
                    Choose File
                    <input
                      type="file"
                      accept=".pdf,.png,.jpg,.jpeg"
                      className="hidden"
                      onChange={(e) => setSupportingFile(e.target.files?.[0] || null)}
                    />
                  </label>
                </div>
              </div>

              <label className="flex items-center gap-2 text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.requiresHodApproval}
                  onChange={(e) =>
                    setFormData({ ...formData, requiresHodApproval: e.target.checked })
                  }
                  className="rounded border-slate-300 text-blue-600"
                />
                <span>Requires HOD sign-off (automatically enabled for Internships, Publications, National/International)</span>
              </label>

              <div className="pt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-700 hover:bg-blue-800 text-white font-semibold rounded-xl shadow-xs"
                >
                  {editingActivity ? 'Save Changes' : 'Submit Activity'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
