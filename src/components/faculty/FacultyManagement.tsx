import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { canPerformAction } from '../../config/rbac';
import { Faculty } from '../../types';
import { PageHeader, EmptyState } from '../common/UIPrimitives';
import {
  Users,
  Search,
  Filter,
  Plus,
  Edit2,
  Trash2,
  X,
  BookOpen,
  Award,
  Mail,
  Phone,
  Activity as ActivityIcon,
  AlertTriangle,
} from 'lucide-react';

const DESIGNATIONS = [
  'Professor & HOD',
  'Professor',
  'Associate Professor',
  'Assistant Professor',
  'Adjunct / Visiting Faculty',
];

export const FacultyManagement: React.FC = () => {
  const {
    faculty,
    departments,
    activities,
    achievements,
    currentUser,
    addFaculty,
    updateFaculty,
    deleteFaculty,
  } = useApp();
  const { showToast } = useToast();

  const canWrite = canPerformAction(currentUser?.role, 'faculty:write');
  const isDeptScoped = currentUser?.role === 'hod' || currentUser?.role === 'faculty';

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState(
    isDeptScoped && currentUser?.departmentId ? currentUser.departmentId : 'ALL'
  );
  const [selectedDesignation, setSelectedDesignation] = useState('ALL');
  const [selectedFaculty, setSelectedFaculty] = useState<Faculty | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFaculty, setEditingFaculty] = useState<Faculty | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Faculty | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    employeeId: '',
    departmentId: departments[0]?.id || '',
    designation: 'Assistant Professor',
    specialization: '',
    email: '',
    phone: '+91 98765 43210',
    publicationsCount: 0,
    patentsCount: 0,
    activityCount: 0,
    status: 'Active' as Faculty['status'],
  });

  const filteredFaculty = useMemo(() => {
    return faculty.filter((f) => {
      if (isDeptScoped && currentUser?.departmentId && f.departmentId !== currentUser.departmentId) {
        return false;
      }
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !q ||
        f.name.toLowerCase().includes(q) ||
        f.employeeId.toLowerCase().includes(q) ||
        f.specialization.toLowerCase().includes(q) ||
        f.email.toLowerCase().includes(q);
      const matchesDept = selectedDept === 'ALL' || f.departmentId === selectedDept;
      const matchesDesig =
        selectedDesignation === 'ALL' || f.designation === selectedDesignation;
      return matchesSearch && matchesDept && matchesDesig;
    });
  }, [faculty, searchQuery, selectedDept, selectedDesignation, isDeptScoped, currentUser]);

  const handleOpenAdd = () => {
    const defaultDept =
      isDeptScoped && currentUser?.departmentId
        ? currentUser.departmentId
        : departments[0]?.id || '';
    const deptCode = departments.find((d) => d.id === defaultDept)?.code || 'CSE';
    setEditingFaculty(null);
    setFormData({
      name: '',
      employeeId: `EMP-${deptCode}-${Math.floor(10 + Math.random() * 90)}`,
      departmentId: defaultDept,
      designation: 'Assistant Professor',
      specialization: '',
      email: '',
      phone: '+91 98450 12345',
      publicationsCount: 0,
      patentsCount: 0,
      activityCount: 0,
      status: 'Active',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (f: Faculty) => {
    setEditingFaculty(f);
    setFormData({
      name: f.name,
      employeeId: f.employeeId,
      departmentId: f.departmentId,
      designation: f.designation,
      specialization: f.specialization,
      email: f.email,
      phone: f.phone,
      publicationsCount: f.publicationsCount,
      patentsCount: f.patentsCount,
      activityCount: f.activityCount,
      status: f.status,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const dept = departments.find((d) => d.id === formData.departmentId);

    if (editingFaculty) {
      const updated: Faculty = {
        ...editingFaculty,
        ...formData,
        departmentName: dept?.name || editingFaculty.departmentName,
      };
      updateFaculty(updated);
      if (selectedFaculty?.id === updated.id) setSelectedFaculty(updated);
      showToast({ title: 'Faculty profile updated', description: updated.name, type: 'success' });
    } else {
      addFaculty({
        ...formData,
        departmentName: dept?.name || 'Computer Science & Engineering',
        avatar:
          'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
      });
      showToast({ title: 'Faculty member added', description: formData.name, type: 'success' });
    }
    setIsModalOpen(false);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    deleteFaculty(deleteTarget.id);
    if (selectedFaculty?.id === deleteTarget.id) setSelectedFaculty(null);
    showToast({ title: 'Faculty record removed', description: deleteTarget.name, type: 'info' });
    setDeleteTarget(null);
  };

  const facultyActivities = selectedFaculty
    ? activities.filter(
        (a) =>
          a.coordinatorId === selectedFaculty.id ||
          a.coordinatorName.toLowerCase() === selectedFaculty.name.toLowerCase()
      )
    : [];

  const facultyResearch = selectedFaculty
    ? achievements.filter((a) =>
        a.entityName.toLowerCase().includes(selectedFaculty.name.toLowerCase())
      )
    : [];

  return (
    <div className="space-y-5 pb-12">
      <PageHeader
        title="Faculty Directory & Research Output"
        subtitle="Manage faculty profiles, department assignments, designations, publications, patents, and coordinated activities"
        icon={<Users className="w-5 h-5" />}
        badge={
          <span className="text-[11px] font-mono font-bold bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded-full border border-indigo-200">
            {filteredFaculty.length} Faculty
          </span>
        }
        actions={
          canWrite ? (
            <button
              onClick={handleOpenAdd}
              className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white font-semibold text-xs rounded-xl shadow-xs flex items-center gap-2 transition-all"
            >
              <Plus className="w-4 h-4" /> Add Faculty Record
            </button>
          ) : undefined
        }
      />

      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
        <div className="relative lg:col-span-6">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by faculty name, employee ID, or specialization..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 text-slate-900 placeholder-slate-400 text-xs rounded-xl pl-10 pr-4 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
          />
        </div>

        <div className="lg:col-span-3 flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={selectedDept}
            disabled={isDeptScoped}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="w-full bg-slate-50 text-slate-800 text-xs rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none disabled:opacity-70"
          >
            <option value="ALL">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.code} — {d.name}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-3">
          <select
            value={selectedDesignation}
            onChange={(e) => setSelectedDesignation(e.target.value)}
            className="w-full bg-slate-50 text-slate-800 text-xs rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
          >
            <option value="ALL">All Designations</option>
            {DESIGNATIONS.map((des) => (
              <option key={des} value={des}>
                {des}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredFaculty.length === 0 ? (
        <EmptyState
          title="No faculty records found"
          description="Try clearing filters or add a new faculty member."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredFaculty.map((fac) => (
            <div
              key={fac.id}
              onClick={() => setSelectedFaculty(fac)}
              className="bg-white p-5 rounded-2xl border border-slate-200/90 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer space-y-4 group"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={
                      fac.avatar ||
                      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80'
                    }
                    alt={fac.name}
                    className="w-11 h-11 rounded-xl object-cover border border-slate-200"
                  />
                  <div>
                    <h4 className="font-bold text-sm text-slate-900 group-hover:text-blue-700 transition-colors">
                      {fac.name}
                    </h4>
                    <p className="text-[11px] text-blue-700 font-semibold">{fac.designation}</p>
                    <p className="text-[10px] text-slate-500 font-mono">{fac.employeeId}</p>
                  </div>
                </div>

                <span className="bg-slate-100 text-slate-700 font-semibold text-[10px] px-2.5 py-0.5 rounded-md border border-slate-200 shrink-0">
                  {fac.departmentName.split(' ')[0]}
                </span>
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/70 text-xs space-y-0.5">
                <span className="text-[10px] text-slate-400 font-semibold uppercase block">
                  Specialization
                </span>
                <p className="text-slate-700 line-clamp-1">{fac.specialization}</p>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="bg-sky-50 p-2 rounded-xl border border-sky-200/70">
                  <span className="text-[10px] text-sky-700 block">Activities</span>
                  <span className="font-extrabold text-sky-900 font-mono">{fac.activityCount}</span>
                </div>
                <div className="bg-indigo-50 p-2 rounded-xl border border-indigo-200/70">
                  <span className="text-[10px] text-indigo-700 block">Publications</span>
                  <span className="font-extrabold text-indigo-900 font-mono">
                    {fac.publicationsCount}
                  </span>
                </div>
                <div className="bg-amber-50 p-2 rounded-xl border border-amber-200/70">
                  <span className="text-[10px] text-amber-700 block">Patents</span>
                  <span className="font-extrabold text-amber-900 font-mono">{fac.patentsCount}</span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100">
                <span className="text-[11px] text-slate-500 truncate">{fac.email}</span>
                {canWrite && (
                  <div
                    className="flex items-center gap-1 shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      onClick={() => handleOpenEdit(fac)}
                      className="p-1.5 text-slate-500 hover:text-blue-700 rounded-lg hover:bg-blue-50"
                      title="Edit Faculty"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(fac)}
                      className="p-1.5 text-slate-500 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                      title="Delete Faculty"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Faculty Profile & Activity Tracking Drawer Modal */}
      {selectedFaculty && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl p-6 relative max-h-[90vh] overflow-y-auto space-y-5">
            <button
              onClick={() => setSelectedFaculty(null)}
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 absolute top-4 right-4"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-4 border-b border-slate-100 pb-4">
              <img
                src={
                  selectedFaculty.avatar ||
                  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80'
                }
                alt={selectedFaculty.name}
                className="w-14 h-14 rounded-2xl object-cover border border-slate-200"
              />
              <div>
                <h3 className="text-base font-bold text-slate-900">{selectedFaculty.name}</h3>
                <p className="text-xs text-blue-700 font-semibold">{selectedFaculty.designation}</p>
                <p className="text-[11px] text-slate-500 font-mono">
                  {selectedFaculty.employeeId} • {selectedFaculty.departmentName}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/70 space-y-1.5">
                <span className="text-[10px] font-bold uppercase text-slate-400 block">
                  Contact & Status
                </span>
                <p className="flex items-center gap-2 text-slate-700">
                  <Mail className="w-3.5 h-3.5 text-slate-400" /> {selectedFaculty.email}
                </p>
                <p className="flex items-center gap-2 text-slate-700">
                  <Phone className="w-3.5 h-3.5 text-slate-400" /> {selectedFaculty.phone}
                </p>
              </div>
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/70 space-y-1">
                <span className="text-[10px] font-bold uppercase text-slate-400 block">
                  Research Specialization
                </span>
                <p className="text-slate-800 leading-relaxed">{selectedFaculty.specialization}</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center text-xs">
              <div className="bg-sky-50 p-3 rounded-xl border border-sky-200">
                <span className="text-[10px] font-bold uppercase text-sky-700 block">
                  Coordinated Activities
                </span>
                <span className="text-lg font-mono font-extrabold text-sky-900">
                  {Math.max(selectedFaculty.activityCount, facultyActivities.length)}
                </span>
              </div>
              <div className="bg-indigo-50 p-3 rounded-xl border border-indigo-200">
                <span className="text-[10px] font-bold uppercase text-indigo-700 block">
                  Publications
                </span>
                <span className="text-lg font-mono font-extrabold text-indigo-900">
                  {selectedFaculty.publicationsCount}
                </span>
              </div>
              <div className="bg-amber-50 p-3 rounded-xl border border-amber-200">
                <span className="text-[10px] font-bold uppercase text-amber-700 block">
                  Patents
                </span>
                <span className="text-lg font-mono font-extrabold text-amber-900">
                  {selectedFaculty.patentsCount}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <ActivityIcon className="w-3.5 h-3.5 text-blue-600" /> Tracked Activities Led
              </h4>
              {facultyActivities.length === 0 ? (
                <p className="text-xs text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-200/70">
                  No activities currently linked in workspace.
                </p>
              ) : (
                <div className="space-y-2">
                  {facultyActivities.map((act) => (
                    <div
                      key={act.id}
                      className="p-3 bg-slate-50 rounded-xl border border-slate-200/70 flex items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-slate-900">{act.title}</p>
                        <p className="text-[11px] text-slate-500">
                          {act.category} • {act.date} • {act.participantsCount} participants
                        </p>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {act.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {facultyResearch.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-amber-600" /> Research & Patents
                </h4>
                {facultyResearch.map((res) => (
                  <div
                    key={res.id}
                    className="p-3 bg-amber-50/70 rounded-xl border border-amber-200/70 text-xs"
                  >
                    <p className="font-semibold text-slate-900">{res.title}</p>
                    <p className="text-[11px] text-slate-600 mt-0.5">
                      {res.awarder} • {res.date}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Add / Edit Faculty Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg p-6 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsModalOpen(false)}
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 absolute top-4 right-4"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold text-slate-900 mb-1">
              {editingFaculty ? 'Edit Faculty Profile' : 'Add Faculty Member'}
            </h3>
            <p className="text-xs text-slate-500 mb-4">Official HR, department & research records.</p>

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Full Name & Honorific
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                  placeholder="e.g. Dr. Rajeshwari Sharma"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Employee ID</label>
                  <input
                    type="text"
                    required
                    value={formData.employeeId}
                    onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                    className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Designation</label>
                  <select
                    value={formData.designation}
                    onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                    className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                  >
                    {DESIGNATIONS.map((des) => (
                      <option key={des} value={des}>
                        {des}
                      </option>
                    ))}
                  </select>
                </div>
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

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Specialization</label>
                <input
                  type="text"
                  required
                  value={formData.specialization}
                  onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                  className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                  placeholder="e.g. Machine Learning, Cloud Security"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Publications</label>
                  <input
                    type="number"
                    min={0}
                    value={formData.publicationsCount}
                    onChange={(e) =>
                      setFormData({ ...formData, publicationsCount: Number(e.target.value) })
                    }
                    className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Patents</label>
                  <input
                    type="number"
                    min={0}
                    value={formData.patentsCount}
                    onChange={(e) =>
                      setFormData({ ...formData, patentsCount: Number(e.target.value) })
                    }
                    className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Activities</label>
                  <input
                    type="number"
                    min={0}
                    value={formData.activityCount}
                    onChange={(e) =>
                      setFormData({ ...formData, activityCount: Number(e.target.value) })
                    }
                    className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                    placeholder="faculty@nova.edu.in"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Phone</label>
                  <input
                    type="text"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                  />
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-700 hover:bg-blue-800 text-white font-semibold rounded-xl shadow-xs"
                >
                  {editingFaculty ? 'Update Faculty' : 'Save Faculty'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 bg-rose-50 text-rose-600 rounded-xl border border-rose-200">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Remove Faculty Record</h3>
                <p className="text-xs text-slate-600 mt-1">
                  Are you sure you want to remove <strong>{deleteTarget.name}</strong> ({deleteTarget.employeeId})?
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-xl"
              >
                Delete Faculty
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
