import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Activity, ActivityCategory, ActivityStatus } from '../../types';
import {
  Activity as ActivityIcon,
  Search,
  Filter,
  Plus,
  Edit2,
  Trash2,
  X,
  Calendar,
  MapPin,
  Users,
  FileCheck2,
  Tag
} from 'lucide-react';

const categories: ActivityCategory[] = [
  'Academic',
  'Co-curricular',
  'Extra-curricular',
  'Research',
  'Innovation',
  'Entrepreneurship',
  'Extension',
  'Community service',
  'Sports',
  'Cultural',
  'Placement',
  'Internship'
];

interface ActivityManagementProps {
  isAddModalOpen?: boolean;
  setIsAddModalOpen?: (open: boolean) => void;
  openUploadEvidenceModal?: () => void;
}

export const ActivityManagement: React.FC<ActivityManagementProps> = ({
  isAddModalOpen = false,
  setIsAddModalOpen,
  openUploadEvidenceModal
}) => {
  const { activities, departments, faculty, currentUser, addActivity, updateActivity, deleteActivity } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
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

  // Form State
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
    } else {
      addActivity({
        ...formData,
        departmentName: dept?.name || 'Computer Science & Engineering',
        coordinatorName: coord?.name || currentUser?.name || 'Dr. Vikramaditya Kulkarni'
      });
    }
    closeModal();
  };

  return (
    <div className="space-y-5 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#131826] p-5 rounded-xl border border-slate-800 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <ActivityIcon className="w-5 h-5 text-sky-400" />
            Institutional Activity Workspace
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Create, track, and manage departmental activities, workshops, research events, and extension drives
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-3.5 py-1.5 bg-sky-600 hover:bg-sky-500 text-slate-950 font-bold text-xs rounded-lg shadow-sm flex items-center gap-2 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Create Activity
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-[#131826] p-4 rounded-xl border border-slate-800 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by activity title, coordinator, or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#0b0f19] text-slate-100 placeholder-slate-500 text-xs rounded-lg pl-10 pr-4 py-1.5 border border-slate-800 focus:border-sky-500 outline-none transition-all"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="bg-[#0b0f19] text-slate-200 text-xs rounded-lg px-3 py-1.5 border border-slate-800 focus:border-sky-500 outline-none"
            >
              <option value="ALL">All Statuses</option>
              <option value="Submitted">Submitted</option>
              <option value="Under Review">Under Review</option>
              <option value="Verified">Verified</option>
              <option value="Draft">Draft</option>
            </select>
          </div>
        </div>

        {/* Category Pill Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          <button
            onClick={() => setSelectedCategory('ALL')}
            className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
              selectedCategory === 'ALL'
                ? 'bg-sky-600 text-slate-950 font-bold shadow-xs'
                : 'bg-[#0b0f19] text-slate-400 hover:text-slate-200 border border-slate-800'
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
                className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                  isSel
                    ? 'bg-sky-600 text-slate-950 font-bold shadow-xs'
                    : 'bg-[#0b0f19] text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Activity Cards List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredActivities.map((act) => (
          <div
            key={act.id}
            onClick={() => setSelectedActivity(act)}
            className="bg-[#131826] p-5 rounded-xl border border-slate-800 hover:border-slate-700 transition-all cursor-pointer space-y-3 relative group"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="bg-[#0b0f19] text-sky-400 font-bold text-[10px] px-2 py-0.5 rounded border border-slate-800">
                    {act.category}
                  </span>
                  <span className="text-slate-500 text-xs font-mono">{act.academicYear}</span>
                </div>
                <h3 className="font-bold text-white text-sm group-hover:text-sky-400 transition-colors leading-snug">
                  {act.title}
                </h3>
              </div>

              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded border whitespace-nowrap ${
                  act.status === 'Verified'
                    ? 'bg-emerald-950 text-emerald-400 border-emerald-500/30'
                    : act.status === 'Under Review'
                    ? 'bg-amber-950 text-amber-400 border-amber-500/30'
                    : 'bg-sky-950 text-sky-400 border-sky-500/30'
                }`}
              >
                {act.status}
              </span>
            </div>

            <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{act.description}</p>

            <div className="grid grid-cols-3 gap-2 text-[11px] text-slate-400 bg-[#0b0f19] p-2.5 rounded-lg border border-slate-800">
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                <span className="truncate">{act.date}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                <span className="truncate">{act.venue}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>{act.participantsCount} Students</span>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-800">
              <span className="text-slate-400 font-medium">Coord: {act.coordinatorName}</span>

              <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                {openUploadEvidenceModal && (
                  <button
                    onClick={openUploadEvidenceModal}
                    className="text-[11px] font-bold text-sky-400 bg-sky-950 hover:bg-sky-900 px-2.5 py-1 rounded border border-sky-500/30 transition-colors flex items-center gap-1"
                  >
                    <FileCheck2 className="w-3 h-3" /> Upload Evidence
                  </button>
                )}

                <button
                  onClick={() => handleOpenEdit(act)}
                  className="p-1.5 text-slate-400 hover:text-sky-400 rounded hover:bg-slate-800"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => deleteActivity(act.id)}
                  className="p-1.5 text-slate-400 hover:text-rose-400 rounded hover:bg-slate-800"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Selected Activity Detail Modal */}
      {selectedActivity && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#131826] rounded-xl shadow-2xl border border-slate-800 w-full max-w-2xl p-6 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedActivity(null)}
              className="p-1.5 text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-800 absolute top-4 right-4"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-4">
              <div className="border-b border-slate-800 pb-4">
                <div className="flex items-center gap-2 mb-1">
                  <span className="bg-sky-950 text-sky-400 text-[10px] font-bold px-2 py-0.5 rounded border border-sky-500/30">
                    {selectedActivity.category}
                  </span>
                  <span className="text-xs font-mono text-slate-500">{selectedActivity.academicYear}</span>
                </div>
                <h3 className="text-lg font-bold text-white">{selectedActivity.title}</h3>
                <p className="text-xs text-slate-400 mt-1">Department: {selectedActivity.departmentName}</p>
              </div>

              <div className="bg-[#0b0f19] p-4 rounded-lg border border-slate-800 text-xs space-y-2">
                <h4 className="font-bold text-slate-200">Event Overview</h4>
                <p className="text-slate-400 leading-relaxed">{selectedActivity.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="bg-[#0b0f19] p-3.5 rounded-lg border border-slate-800 space-y-1">
                  <span className="text-sky-400 font-bold uppercase text-[10px] block">Objectives</span>
                  <p className="text-slate-300">{selectedActivity.objectives}</p>
                </div>
                <div className="bg-[#0b0f19] p-3.5 rounded-lg border border-slate-800 space-y-1">
                  <span className="text-emerald-400 font-bold uppercase text-[10px] block">Outcomes</span>
                  <p className="text-slate-300">{selectedActivity.outcomes}</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-xs font-semibold text-slate-400">
                  Coordinator: {selectedActivity.coordinatorName}
                </span>

                <button
                  onClick={() => setSelectedActivity(null)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-lg"
                >
                  Close Activity Detail
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Activity Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#131826] rounded-xl shadow-2xl border border-slate-800 w-full max-w-xl p-6 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={closeModal}
              className="p-1.5 text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-800 absolute top-4 right-4"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold text-white mb-1">
              {editingActivity ? 'Edit Activity Details' : 'Create New Activity'}
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Enter official HEI event credentials for accreditation audit records.
            </p>

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-300 mb-1">Activity Title</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full bg-[#0b0f19] text-slate-100 rounded-lg px-3 py-2 border border-slate-800 focus:border-sky-500 outline-none"
                  placeholder="e.g. National Generative AI & Robotics Symposium 2025"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-300 mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as ActivityCategory })}
                    className="w-full bg-[#0b0f19] text-slate-100 rounded-lg px-3 py-2 border border-slate-800 focus:border-sky-500 outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-slate-300 mb-1">Department</label>
                  <select
                    value={formData.departmentId}
                    onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
                    className="w-full bg-[#0b0f19] text-slate-100 rounded-lg px-3 py-2 border border-slate-800 focus:border-sky-500 outline-none"
                  >
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-medium text-slate-300 mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full bg-[#0b0f19] text-slate-100 rounded-lg px-3 py-2 border border-slate-800 focus:border-sky-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-300 mb-1">Venue</label>
                  <input
                    type="text"
                    required
                    value={formData.venue}
                    onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                    className="w-full bg-[#0b0f19] text-slate-100 rounded-lg px-3 py-2 border border-slate-800 focus:border-sky-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-300 mb-1">Participants</label>
                  <input
                    type="number"
                    required
                    value={formData.participantsCount}
                    onChange={(e) => setFormData({ ...formData, participantsCount: Number(e.target.value) })}
                    className="w-full bg-[#0b0f19] text-slate-100 rounded-lg px-3 py-2 border border-slate-800 focus:border-sky-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-300 mb-1">Description</label>
                <textarea
                  required
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-[#0b0f19] text-slate-100 rounded-lg px-3 py-2 border border-slate-800 focus:border-sky-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-300 mb-1">Objectives</label>
                  <textarea
                    rows={2}
                    value={formData.objectives}
                    onChange={(e) => setFormData({ ...formData, objectives: e.target.value })}
                    className="w-full bg-[#0b0f19] text-slate-100 rounded-lg px-3 py-2 border border-slate-800 focus:border-sky-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-300 mb-1">Outcomes</label>
                  <textarea
                    rows={2}
                    value={formData.outcomes}
                    onChange={(e) => setFormData({ ...formData, outcomes: e.target.value })}
                    className="w-full bg-[#0b0f19] text-slate-100 rounded-lg px-3 py-2 border border-slate-800 focus:border-sky-500 outline-none"
                  />
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 bg-slate-800 text-slate-300 font-semibold rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-sky-600 hover:bg-sky-500 text-slate-950 font-bold rounded-lg shadow-sm"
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
