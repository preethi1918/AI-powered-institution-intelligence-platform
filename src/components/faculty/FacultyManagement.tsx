import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Faculty } from '../../types';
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
  Phone
} from 'lucide-react';

export const FacultyManagement: React.FC = () => {
  const { faculty, departments, addFaculty, updateFaculty, deleteFaculty } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [selectedFaculty, setSelectedFaculty] = useState<Faculty | null>(null);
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
    } else {
      addFaculty({
        ...formData,
        departmentName: dept?.name || 'Computer Science & Engineering',
        activityCount: 4,
        publicationsCount: 6,
        patentsCount: 1,
        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80'
      });
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-5 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#131826] p-5 rounded-xl border border-slate-800 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-sky-400" />
            Faculty Directory & Publications
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Institutional faculty portfolio, research outputs, and activity leadership
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-3.5 py-1.5 bg-sky-600 hover:bg-sky-500 text-slate-950 font-bold text-xs rounded-lg shadow-sm flex items-center gap-2 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Add Faculty Record
        </button>
      </div>

      {/* Search & Filters */}
      <div className="bg-[#131826] p-3 rounded-xl border border-slate-800 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by faculty name, employee ID, or specialization..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#0b0f19] text-slate-100 placeholder-slate-500 text-xs rounded-lg pl-10 pr-4 py-1.5 border border-slate-800 focus:border-sky-500 outline-none transition-all"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-500" />
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="bg-[#0b0f19] text-slate-200 text-xs rounded-lg px-3 py-1.5 border border-slate-800 focus:border-sky-500 outline-none transition-all"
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

      {/* Faculty Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredFaculty.map((fac) => (
          <div
            key={fac.id}
            onClick={() => setSelectedFaculty(fac)}
            className="bg-[#131826] p-4 rounded-xl border border-slate-800 hover:border-slate-700 transition-all cursor-pointer space-y-3 relative group"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src={fac.avatar || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80'}
                  alt={fac.name}
                  className="w-10 h-10 rounded-lg object-cover ring-1 ring-sky-500/30"
                />
                <div>
                  <h4 className="font-bold text-sm text-white group-hover:text-sky-400 transition-colors">
                    {fac.name}
                  </h4>
                  <p className="text-[11px] text-sky-400 font-semibold">{fac.designation}</p>
                  <p className="text-[10px] text-slate-500 font-mono">{fac.employeeId}</p>
                </div>
              </div>

              <span className="bg-[#0b0f19] text-slate-300 font-bold text-[10px] px-2 py-0.5 rounded border border-slate-800">
                {fac.departmentName.split(' ')[0]}
              </span>
            </div>

            <div className="bg-[#0b0f19] p-2.5 rounded-lg border border-slate-800 text-xs space-y-0.5">
              <span className="text-[10px] text-slate-500 font-semibold uppercase block">Specialization</span>
              <p className="text-slate-300 line-clamp-1">{fac.specialization}</p>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-xs pt-1 border-t border-slate-800">
              <div className="bg-[#0b0f19] p-1.5 rounded border border-slate-800">
                <span className="text-[10px] text-slate-500 block">Activities</span>
                <span className="font-extrabold text-sky-400 font-mono">{fac.activityCount}</span>
              </div>
              <div className="bg-[#0b0f19] p-1.5 rounded border border-slate-800">
                <span className="text-[10px] text-slate-500 block">Papers</span>
                <span className="font-extrabold text-indigo-400 font-mono">{fac.publicationsCount}</span>
              </div>
              <div className="bg-[#0b0f19] p-1.5 rounded border border-slate-800">
                <span className="text-[10px] text-slate-500 block">Patents</span>
                <span className="font-extrabold text-amber-400 font-mono">{fac.patentsCount}</span>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-800">
              <span className="text-[11px] text-slate-400">{fac.email}</span>
              <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={() => handleOpenEdit(fac)}
                  className="p-1 text-slate-400 hover:text-sky-400 rounded hover:bg-slate-800"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => deleteFaculty(fac.id)}
                  className="p-1 text-slate-400 hover:text-rose-400 rounded hover:bg-slate-800"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal for Add / Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#131826] rounded-xl shadow-2xl border border-slate-800 w-full max-w-lg p-6 relative">
            <button
              onClick={() => setIsModalOpen(false)}
              className="p-1.5 text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-800 absolute top-4 right-4"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold text-white mb-1">
              {editingFaculty ? 'Edit Faculty Profile' : 'Add Faculty Member'}
            </h3>
            <p className="text-xs text-slate-400 mb-4">Official HR & Academic records registration.</p>

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-300 mb-1">Full Name & Honorific</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-[#0b0f19] text-slate-100 rounded-lg px-3 py-2 border border-slate-800 focus:border-sky-500 outline-none"
                  placeholder="e.g. Dr. Rajeshwari Sharma"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-300 mb-1">Employee ID</label>
                  <input
                    type="text"
                    required
                    value={formData.employeeId}
                    onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                    className="w-full bg-[#0b0f19] text-slate-100 rounded-lg px-3 py-2 border border-slate-800 focus:border-sky-500 font-mono outline-none"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-300 mb-1">Designation</label>
                  <select
                    value={formData.designation}
                    onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                    className="w-full bg-[#0b0f19] text-slate-100 rounded-lg px-3 py-2 border border-slate-800 focus:border-sky-500 outline-none"
                  >
                    <option value="Professor & HOD">Professor & HOD</option>
                    <option value="Professor">Professor</option>
                    <option value="Associate Professor">Associate Professor</option>
                    <option value="Assistant Professor">Assistant Professor</option>
                  </select>
                </div>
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

              <div>
                <label className="block font-medium text-slate-300 mb-1">Research Specialization</label>
                <input
                  type="text"
                  required
                  value={formData.specialization}
                  onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                  className="w-full bg-[#0b0f19] text-slate-100 rounded-lg px-3 py-2 border border-slate-800 focus:border-sky-500 outline-none"
                  placeholder="e.g. Deep Learning, Cloud Computing, High Power VLSI"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-300 mb-1">Institutional Email</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-[#0b0f19] text-slate-100 rounded-lg px-3 py-2 border border-slate-800 focus:border-sky-500 outline-none"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 font-semibold rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-sky-600 hover:bg-sky-500 text-slate-950 font-bold rounded-lg shadow-sm"
                >
                  {editingFaculty ? 'Update Faculty' : 'Save Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
