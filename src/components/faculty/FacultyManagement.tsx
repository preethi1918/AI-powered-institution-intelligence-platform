import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { Faculty } from '../../types';
import { PageHeader, EmptyState } from '../common/UIPrimitives';
import {
  Users,
  Search,
  Filter,
  Plus,
  Edit2,
  Trash2,
  X
} from 'lucide-react';

export const FacultyManagement: React.FC = () => {
  const { faculty, departments, addFaculty, updateFaculty, deleteFaculty } = useApp();
  const { showToast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFaculty, setEditingFaculty] = useState<Faculty | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    employeeId: '',
    departmentId: departments[0]?.id || '',
    designation: 'Assistant Professor',
    specialization: '',
    email: '',
    phone: '+91 98765 43210',
    status: 'Active' as Faculty['status']
  });

  const filteredFaculty = faculty.filter((f) => {
    const matchesSearch =
      f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.employeeId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.specialization.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDept = selectedDept === 'ALL' || f.departmentId === selectedDept;
    return matchesSearch && matchesDept;
  });

  const handleOpenAdd = () => {
    setEditingFaculty(null);
    setFormData({
      name: '',
      employeeId: `EMP-${departments[0]?.code || 'CSE'}-${Math.floor(10 + Math.random() * 90)}`,
      departmentId: departments[0]?.id || '',
      designation: 'Assistant Professor',
      specialization: '',
      email: '',
      phone: '+91 98450 12345',
      status: 'Active'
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
      status: f.status
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const dept = departments.find((d) => d.id === formData.departmentId);

    if (editingFaculty) {
      updateFaculty({
        ...editingFaculty,
        ...formData,
        departmentName: dept?.name || editingFaculty.departmentName
      });
      showToast({ title: 'Faculty profile updated', description: formData.name, type: 'success' });
    } else {
      addFaculty({
        ...formData,
        departmentName: dept?.name || 'Computer Science & Engineering',
        activityCount: 0,
        publicationsCount: 0,
        patentsCount: 0,
        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80'
      });
      showToast({ title: 'Faculty member added', description: formData.name, type: 'success' });
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-5 pb-12">
      <PageHeader
        title="Faculty Directory & Publications"
        subtitle="Institutional faculty portfolio, research outputs, and activity leadership"
        icon={<Users className="w-5 h-5" />}
        actions={
          <button
            onClick={handleOpenAdd}
            className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white font-semibold text-xs rounded-xl shadow-xs flex items-center gap-2 transition-all"
          >
            <Plus className="w-4 h-4" /> Add Faculty Record
          </button>
        }
      />

      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by faculty name, employee ID, or specialization..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 text-slate-900 placeholder-slate-400 text-xs rounded-xl pl-10 pr-4 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none transition-all"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="w-full sm:w-auto bg-slate-50 text-slate-800 text-xs rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none transition-all"
          >
            <option value="ALL">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredFaculty.length === 0 ? (
        <EmptyState
          title="No faculty records found"
          description="Try clearing the search filter or add a new faculty profile."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredFaculty.map((fac) => (
            <div
              key={fac.id}
              className="bg-white p-5 rounded-2xl border border-slate-200/90 hover:border-blue-300 hover:shadow-sm transition-all space-y-4 group"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={fac.avatar || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80'}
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

                <span className="bg-slate-100 text-slate-700 font-semibold text-[10px] px-2.5 py-0.5 rounded-md border border-slate-200">
                  {fac.departmentName.split(' ')[0]}
                </span>
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/70 text-xs space-y-0.5">
                <span className="text-[10px] text-slate-400 font-semibold uppercase block">Specialization</span>
                <p className="text-slate-700 line-clamp-1">{fac.specialization}</p>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="bg-sky-50 p-2 rounded-xl border border-sky-200/70">
                  <span className="text-[10px] text-sky-700 block">Activities</span>
                  <span className="font-extrabold text-sky-900 font-mono">{fac.activityCount}</span>
                </div>
                <div className="bg-indigo-50 p-2 rounded-xl border border-indigo-200/70">
                  <span className="text-[10px] text-indigo-700 block">Papers</span>
                  <span className="font-extrabold text-indigo-900 font-mono">{fac.publicationsCount}</span>
                </div>
                <div className="bg-amber-50 p-2 rounded-xl border border-amber-200/70">
                  <span className="text-[10px] text-amber-700 block">Patents</span>
                  <span className="font-extrabold text-amber-900 font-mono">{fac.patentsCount}</span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100">
                <span className="text-[11px] text-slate-500 truncate">{fac.email}</span>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => handleOpenEdit(fac)}
                    className="p-1.5 text-slate-500 hover:text-blue-700 rounded-lg hover:bg-blue-50"
                    title="Edit Faculty"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => {
                      deleteFaculty(fac.id);
                      showToast({ title: 'Faculty record removed', description: fac.name, type: 'info' });
                    }}
                    className="p-1.5 text-slate-500 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                    title="Delete Faculty"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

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
            <p className="text-xs text-slate-500 mb-4">Official HR & Academic records registration.</p>

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Full Name & Honorific</label>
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
                  <input
                    type="text"
                    required
                    value={formData.designation}
                    onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                    className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                  />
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
    </div>
  );
};
