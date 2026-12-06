import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { Activity, ActivityCategory, ActivityStatus } from '../../types';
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
  FileCheck2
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
  'Academic',
  'Co-curricular',
  'Extra-curricular',
  'Research',
  'Innovation',
  'Entrepreneurship',
  'Extension',
  'Community service',
  'Placement'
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
  initialSearchQuery = ''
}) => {
  const { activities, departments, faculty, currentUser, addActivity, updateActivity, deleteActivity } = useApp();
  const { showToast } = useToast();

  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);

  const [localModalOpen, setLocalModalOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);

  const showModal = isAddModalOpen || localModalOpen;
  const closeModal = () => {
    if (setIsAddModalOpen) setIsAddModalOpen(false);
    setLocalModalOpen(false);
  };

  const [formData, setFormData] = useState({
    title: '',
    category: 'Innovation' as ActivityCategory,
    description: '',
    departmentId: departments[0]?.id || '',
    coordinatorId: faculty[0]?.id || '',
    date: new Date().toISOString().split('T')[0],
    venue: 'Main Seminar Hall',
    participantsCount: 150,
    status: 'Submitted' as ActivityStatus,
    evidenceRequired: true,
    objectives: 'Promote hands-on practical skills and industry alignment.',
    outcomes: 'Enhanced student skill acquisition and project deliverables.',
    academicYear: '2025-2026'
  });

  const filteredActivities = activities.filter((act) => {
    const matchesSearch =
      act.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      act.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      act.coordinatorName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = selectedCategory === 'ALL' || act.category === selectedCategory;
    const matchesStat = selectedStatus === 'ALL' || act.status === selectedStatus;
    return matchesSearch && matchesCat && matchesStat;
  });

  const handleOpenAdd = () => {
    setEditingActivity(null);
    setFormData({
      title: '',
      category: 'Innovation',
      description: '',
      departmentId: currentUser?.departmentId || departments[0]?.id || '',
      coordinatorId: faculty[0]?.id || '',
      date: new Date().toISOString().split('T')[0],
      venue: 'Main Seminar Hall',
      participantsCount: 120,
      status: 'Submitted',
      evidenceRequired: true,
      objectives: 'Foster innovation and practical HEI engagement.',
      outcomes: 'Real-world project prototypes and student portfolio items.',
      academicYear: '2025-2026'
    });
    setLocalModalOpen(true);
  };

  const handleOpenEdit = (act: Activity) => {
    setEditingActivity(act);
    setFormData({
      title: act.title,
      category: act.category,
      description: act.description,
      departmentId: act.departmentId,
      coordinatorId: act.coordinatorId,
      date: act.date,
      venue: act.venue,
      participantsCount: act.participantsCount,
      status: act.status,
      evidenceRequired: act.evidenceRequired,
      objectives: act.objectives,
      outcomes: act.outcomes,
      academicYear: act.academicYear
    });
    setLocalModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const dept = departments.find((d) => d.id === formData.departmentId);
    const coord = faculty.find((f) => f.id === formData.coordinatorId);

    if (editingActivity) {
      updateActivity({
        ...editingActivity,
        ...formData,
        departmentName: dept?.name || editingActivity.departmentName,
        coordinatorName: coord?.name || editingActivity.coordinatorName
      });
      showToast({ title: 'Activity updated', description: formData.title, type: 'success' });
    } else {
      addActivity({
        ...formData,
        departmentName: dept?.name || 'Computer Science & Engineering',
        coordinatorName: coord?.name || currentUser?.name || 'Department Coordinator'
      });
      showToast({ title: 'Activity submitted', description: formData.title, type: 'success' });
    }
    closeModal();
  };

  return (
    <div className="space-y-5 pb-12">
      <PageHeader
        title="Institutional Activity Workspace"
        subtitle="Create, track, and manage student and departmental activities, certifications, internships, and events"
        icon={<ActivityIcon className="w-5 h-5" />}
        actions={
          <button
            onClick={handleOpenAdd}
            className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white font-semibold text-xs rounded-xl shadow-xs flex items-center gap-2 transition-all"
          >
            <Plus className="w-4 h-4" /> Create Activity
          </button>
        }
      />

      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by activity title, coordinator, or description..."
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
            <option value="Verified">Verified</option>
            <option value="Rejected">Rejected</option>
            <option value="Draft">Draft</option>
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
            All Categories ({activities.length})
          </button>
          {categories.map((cat) => {
            const count = activities.filter((a) => a.category === cat).length;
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
          description="Try clearing filters or log a new institutional or student activity."
          action={
            <button
              onClick={handleOpenAdd}
              className="px-4 py-2 bg-blue-700 text-white text-xs font-semibold rounded-xl"
            >
              Create Activity
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredActivities.map((act) => (
            <div
              key={act.id}
              onClick={() => setSelectedActivity(act)}
              className="bg-white p-5 rounded-2xl border border-slate-200/90 hover:border-blue-300 hover:shadow-sm transition-all cursor-pointer space-y-3 group"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="bg-blue-50 text-blue-700 font-bold text-[10px] px-2.5 py-0.5 rounded-md border border-blue-200">
                      {act.category}
                    </span>
                    <span className="text-slate-400 text-xs font-mono">{act.academicYear}</span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm group-hover:text-blue-700 transition-colors leading-snug">
                    {act.title}
                  </h3>
                </div>

                <span
                  className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border whitespace-nowrap ${
                    act.status === 'Verified'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : act.status === 'Rejected'
                        ? 'bg-rose-50 text-rose-700 border-rose-200'
                        : act.status === 'Under Review'
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : 'bg-sky-50 text-sky-700 border-sky-200'
                  }`}
                >
                  {act.status}
                </span>
              </div>

              <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{act.description}</p>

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
                <span className="text-slate-500 font-medium truncate">Coord: {act.coordinatorName}</span>

                <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                  {openUploadEvidenceModal && (
                    <button
                      onClick={openUploadEvidenceModal}
                      className="text-[11px] font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 px-2.5 py-1 rounded-lg border border-blue-200 transition-colors flex items-center gap-1"
                    >
                      <FileCheck2 className="w-3 h-3" /> Upload Evidence
                    </button>
                  )}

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
                      showToast({ title: 'Activity deleted', description: act.title, type: 'info' });
                    }}
                    className="p-1.5 text-slate-500 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                    title="Delete Activity"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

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
                  <span className="text-xs font-mono text-slate-400">{selectedActivity.academicYear}</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900">{selectedActivity.title}</h3>
                <p className="text-xs text-slate-500 mt-1">Department: {selectedActivity.departmentName}</p>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/70 text-xs space-y-2">
                <h4 className="font-bold text-slate-900">Event Overview</h4>
                <p className="text-slate-600 leading-relaxed">{selectedActivity.description}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="bg-sky-50/70 p-3.5 rounded-xl border border-sky-200/70 space-y-1">
                  <span className="text-sky-700 font-bold uppercase text-[10px] block">Objectives</span>
                  <p className="text-slate-700">{selectedActivity.objectives}</p>
                </div>
                <div className="bg-emerald-50/70 p-3.5 rounded-xl border border-emerald-200/70 space-y-1">
                  <span className="text-emerald-700 font-bold uppercase text-[10px] block">Outcomes</span>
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
                  Close Activity Detail
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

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
              {editingActivity ? 'Edit Activity Details' : 'Create New Activity'}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Enter official HEI activity details for accreditation and institutional records.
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
                  placeholder="e.g. National Generative AI & Robotics Symposium 2025"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as ActivityCategory })}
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
                  <label className="block font-semibold text-slate-700 mb-1">Department</label>
                  <select
                    value={formData.departmentId}
                    onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
                    className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                  >
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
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
                  <label className="block font-semibold text-slate-700 mb-1">Venue / Platform</label>
                  <input
                    type="text"
                    required
                    value={formData.venue}
                    onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                    className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Participants</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={formData.participantsCount}
                    onChange={(e) => setFormData({ ...formData, participantsCount: Number(e.target.value) })}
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Objectives</label>
                  <textarea
                    rows={2}
                    value={formData.objectives}
                    onChange={(e) => setFormData({ ...formData, objectives: e.target.value })}
                    className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Outcomes</label>
                  <textarea
                    rows={2}
                    value={formData.outcomes}
                    onChange={(e) => setFormData({ ...formData, outcomes: e.target.value })}
                    className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                  />
                </div>
              </div>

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
                  {editingActivity ? 'Update Activity' : 'Submit Activity'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
