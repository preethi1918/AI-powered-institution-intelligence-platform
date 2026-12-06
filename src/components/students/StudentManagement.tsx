import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { Student } from '../../types';
import { PageHeader, EmptyState } from '../common/UIPrimitives';
import {
  GraduationCap,
  Search,
  Filter,
  Plus,
  Edit2,
  Trash2,
  X
} from 'lucide-react';

export const StudentManagement: React.FC = () => {
  const { students, departments, programs, addStudent, updateStudent, deleteStudent } = useApp();
  const { showToast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('ALL');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    registerNumber: '',
    departmentId: departments[0]?.id || '',
    programId: programs[0]?.id || '',
    academicYear: '3rd Year (2023-2027)',
    email: '',
    phone: '',
    status: 'Active' as Student['status']
  });

  const filteredStudents = students.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.registerNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDept = selectedDepartment === 'ALL' || s.departmentId === selectedDepartment;
    return matchesSearch && matchesDept;
  });

  const handleOpenAdd = () => {
    setEditingStudent(null);
    setFormData({
      name: '',
      registerNumber: `1NIT23${Math.floor(100 + Math.random() * 900)}`,
      departmentId: departments[0]?.id || '',
      programId: programs[0]?.id || '',
      academicYear: '3rd Year (2023-2027)',
      email: '',
      phone: '+91 98765 43210',
      status: 'Active'
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (s: Student) => {
    setEditingStudent(s);
    setFormData({
      name: s.name,
      registerNumber: s.registerNumber,
      departmentId: s.departmentId,
      programId: s.programId,
      academicYear: s.academicYear,
      email: s.email,
      phone: s.phone,
      status: s.status
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const dept = departments.find((d) => d.id === formData.departmentId);
    const prog = programs.find((p) => p.id === formData.programId);

    if (editingStudent) {
      const updated: Student = {
        ...editingStudent,
        ...formData,
        departmentName: dept?.name || editingStudent.departmentName,
        programName: prog?.name || editingStudent.programName
      };
      updateStudent(updated);
      if (selectedStudent?.id === updated.id) setSelectedStudent(updated);
      showToast({ title: 'Student record updated', description: updated.name, type: 'success' });
    } else {
      addStudent({
        ...formData,
        departmentName: dept?.name || 'Computer Science & Engineering',
        programName: prog?.name || 'B.Tech CSE',
        activityCount: 0,
        achievementCount: 0,
        avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80'
      });
      showToast({ title: 'Student record added', description: formData.name, type: 'success' });
    }
    setIsModalOpen(false);
  };

  const handleDelete = (std: Student) => {
    deleteStudent(std.id);
    if (selectedStudent?.id === std.id) setSelectedStudent(null);
    showToast({ title: 'Student record removed', description: std.name, type: 'info' });
  };

  return (
    <div className="space-y-5 pb-12">
      <PageHeader
        title="Student Records Management"
        subtitle="Centralized academic, activity, and achievement record database"
        icon={<GraduationCap className="w-5 h-5" />}
        actions={
          <button
            onClick={handleOpenAdd}
            className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white font-semibold text-xs rounded-xl shadow-xs flex items-center gap-2 transition-all"
          >
            <Plus className="w-4 h-4" /> Add Student Record
          </button>
        }
      />

      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by student name, register number, or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 text-slate-900 placeholder-slate-400 text-xs rounded-xl pl-10 pr-4 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none transition-all"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={selectedDepartment}
            onChange={(e) => setSelectedDepartment(e.target.value)}
            className="w-full sm:w-auto bg-slate-50 text-slate-800 text-xs rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none transition-all"
          >
            <option value="ALL">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} ({d.code})
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredStudents.length === 0 ? (
        <EmptyState
          title="No student records found"
          description="No students match your current search query or department filter."
          action={
            <button
              onClick={handleOpenAdd}
              className="px-4 py-2 bg-blue-700 text-white text-xs font-semibold rounded-xl"
            >
              Add First Student
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className={`${selectedStudent ? 'lg:col-span-7' : 'lg:col-span-12'} bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden`}>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase font-semibold text-[10px] tracking-wider">
                  <tr>
                    <th className="py-3.5 px-4">Student</th>
                    <th className="py-3.5 px-4">Reg No</th>
                    <th className="py-3.5 px-4">Department</th>
                    <th className="py-3.5 px-4 text-center">Activities</th>
                    <th className="py-3.5 px-4 text-center">Achievements</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredStudents.map((std) => (
                    <tr
                      key={std.id}
                      onClick={() => setSelectedStudent(std)}
                      className={`hover:bg-slate-50 cursor-pointer transition-colors ${
                        selectedStudent?.id === std.id ? 'bg-blue-50/70' : ''
                      }`}
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={std.avatar || 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80'}
                            alt={std.name}
                            className="w-8 h-8 rounded-full object-cover border border-slate-200"
                          />
                          <div>
                            <p className="font-semibold text-slate-900">{std.name}</p>
                            <p className="text-[11px] text-slate-500">{std.email}</p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4 font-mono font-semibold text-blue-700">
                        {std.registerNumber}
                      </td>

                      <td className="py-3 px-4">
                        <span className="bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-md font-medium text-[11px] border border-slate-200">
                          {std.departmentName.split(' ')[0]}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-center">
                        <span className="font-bold text-sky-800 bg-sky-50 px-2.5 py-0.5 rounded-full border border-sky-200">
                          {std.activityCount}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-center">
                        <span className="font-bold text-amber-800 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                          {std.achievementCount}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-right space-x-1" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => handleOpenEdit(std)}
                          className="p-1.5 text-slate-500 hover:text-blue-700 rounded-lg hover:bg-blue-50"
                          title="Edit Student"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(std)}
                          className="p-1.5 text-slate-500 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                          title="Delete Student"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {selectedStudent && (
            <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs space-y-5 relative h-fit">
              <button
                onClick={() => setSelectedStudent(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 absolute top-4 right-4"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-4 border-b border-slate-100 pb-4">
                <img
                  src={selectedStudent.avatar || 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80'}
                  alt={selectedStudent.name}
                  className="w-12 h-12 rounded-xl object-cover border border-slate-200"
                />
                <div>
                  <h3 className="font-bold text-sm text-slate-900">{selectedStudent.name}</h3>
                  <p className="text-xs text-blue-700 font-mono font-semibold">{selectedStudent.registerNumber}</p>
                  <p className="text-[11px] text-slate-500">{selectedStudent.academicYear}</p>
                </div>
              </div>

              <div className="space-y-3 text-xs">
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/70 space-y-1">
                  <span className="text-slate-400 text-[10px] font-semibold uppercase block">Program & Department</span>
                  <p className="font-semibold text-slate-900">{selectedStudent.programName}</p>
                  <p className="text-slate-600">{selectedStudent.departmentName}</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-sky-50 p-3.5 rounded-xl border border-sky-200/80">
                    <span className="text-sky-700 text-[10px] font-bold uppercase block">Activities</span>
                    <span className="text-lg font-mono font-extrabold text-sky-900">{selectedStudent.activityCount}</span>
                  </div>
                  <div className="bg-amber-50 p-3.5 rounded-xl border border-amber-200/80">
                    <span className="text-amber-700 text-[10px] font-bold uppercase block">Achievements</span>
                    <span className="text-lg font-mono font-extrabold text-amber-900">{selectedStudent.achievementCount}</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500">Institutional Status</span>
                <span className="bg-emerald-50 text-emerald-700 font-bold px-2.5 py-0.5 rounded-full border border-emerald-200">
                  {selectedStudent.status}
                </span>
              </div>
            </div>
          )}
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
              {editingStudent ? 'Edit Student Record' : 'Add New Student Record'}
            </h3>
            <p className="text-xs text-slate-500 mb-4">Enter official academic registry details.</p>

            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                  placeholder="e.g. Aarav Ravichandran"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Register Number</label>
                <input
                  type="text"
                  required
                  value={formData.registerNumber}
                  onChange={(e) => setFormData({ ...formData, registerNumber: e.target.value })}
                  className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none font-mono"
                  placeholder="1NIT22CS001"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                  <label className="block font-semibold text-slate-700 mb-1">Program</label>
                  <select
                    value={formData.programId}
                    onChange={(e) => setFormData({ ...formData, programId: e.target.value })}
                    className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                  >
                    {programs.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Institutional Email</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                  placeholder="student@student.nova.edu.in"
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
                  {editingStudent ? 'Update Record' : 'Save Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
