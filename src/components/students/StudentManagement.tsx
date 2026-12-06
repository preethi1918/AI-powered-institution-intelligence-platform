import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { canPerformAction } from '../../config/rbac';
import { Student } from '../../types';
import { PageHeader, EmptyState } from '../common/UIPrimitives';
import {
  GraduationCap,
  Search,
  Filter,
  Plus,
  Edit2,
  Trash2,
  X,
  Mail,
  Phone,
  BookOpen,
  Award,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
} from 'lucide-react';

export const StudentManagement: React.FC = () => {
  const {
    students,
    departments,
    programs,
    activities,
    achievements,
    currentUser,
    addStudent,
    updateStudent,
    deleteStudent,
  } = useApp();
  const { showToast } = useToast();

  const canWrite = canPerformAction(currentUser?.role, 'students:write');
  const isDeptScoped = currentUser?.role === 'hod' || currentUser?.role === 'faculty';

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState(
    isDeptScoped && currentUser?.departmentId ? currentUser.departmentId : 'ALL'
  );
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [selectedProgram, setSelectedProgram] = useState('ALL');
  const [pageSize, setPageSize] = useState(5);
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Student | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    registerNumber: '',
    departmentId: departments[0]?.id || '',
    programId: programs[0]?.id || '',
    academicYear: '3rd Year (2023-2027)',
    semester: 6,
    cgpa: 8.5,
    batch: '2023-2027',
    mentorName: '',
    email: '',
    phone: '+91 98765 43210',
    status: 'Active' as Student['status'],
  });

  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      if (isDeptScoped && currentUser?.departmentId && s.departmentId !== currentUser.departmentId) {
        return false;
      }
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.registerNumber.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        (s.mentorName || '').toLowerCase().includes(q);
      const matchesDept = selectedDepartment === 'ALL' || s.departmentId === selectedDepartment;
      const matchesStat = selectedStatus === 'ALL' || s.status === selectedStatus;
      const matchesProg = selectedProgram === 'ALL' || s.programId === selectedProgram;
      return matchesSearch && matchesDept && matchesStat && matchesProg;
    });
  }, [
    students,
    searchQuery,
    selectedDepartment,
    selectedStatus,
    selectedProgram,
    isDeptScoped,
    currentUser,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedStudents = filteredStudents.slice((safePage - 1) * pageSize, safePage * pageSize);

  const handleOpenAdd = () => {
    const defaultDept =
      isDeptScoped && currentUser?.departmentId
        ? currentUser.departmentId
        : departments[0]?.id || '';
    const defaultProg = programs.find((p) => p.departmentId === defaultDept) || programs[0];
    setEditingStudent(null);
    setFormData({
      name: '',
      registerNumber: `1NIT24${Math.floor(100 + Math.random() * 900)}`,
      departmentId: defaultDept,
      programId: defaultProg?.id || '',
      academicYear: '3rd Year (2023-2027)',
      semester: 5,
      cgpa: 8.5,
      batch: '2023-2027',
      mentorName: 'Dr. Vikramaditya Kulkarni',
      email: '',
      phone: '+91 98765 43210',
      status: 'Active',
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
      semester: s.semester ?? 6,
      cgpa: s.cgpa ?? 8.5,
      batch: s.batch || '2023-2027',
      mentorName: s.mentorName || '',
      email: s.email,
      phone: s.phone,
      status: s.status,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const dept = departments.find((d) => d.id === formData.departmentId);
    const prog = programs.find((p) => p.id === formData.programId);

    const duplicateReg = students.find(
      (s) =>
        s.registerNumber.toLowerCase() === formData.registerNumber.trim().toLowerCase() &&
        s.id !== editingStudent?.id
    );
    if (duplicateReg) {
      showToast({
        title: 'Duplicate register number',
        description: `Register number ${formData.registerNumber} is already assigned to ${duplicateReg.name}.`,
        type: 'error',
      });
      return;
    }

    if (editingStudent) {
      const updated: Student = {
        ...editingStudent,
        ...formData,
        departmentName: dept?.name || editingStudent.departmentName,
        programName: prog?.name || editingStudent.programName,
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
        avatar:
          'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
      });
      showToast({ title: 'Student record added', description: formData.name, type: 'success' });
    }
    setIsModalOpen(false);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    deleteStudent(deleteTarget.id);
    if (selectedStudent?.id === deleteTarget.id) setSelectedStudent(null);
    showToast({ title: 'Student record deleted', description: deleteTarget.name, type: 'info' });
    setDeleteTarget(null);
  };

  const studentActivities = selectedStudent
    ? activities.filter(
        (a) =>
          a.studentId === selectedStudent.id ||
          a.registerNumber === selectedStudent.registerNumber ||
          a.submittedByName === selectedStudent.name
      )
    : [];

  const studentAchievements = selectedStudent
    ? achievements.filter((ach) =>
        ach.entityName.toLowerCase().includes(selectedStudent.name.toLowerCase())
      )
    : [];

  return (
    <div className="space-y-5 pb-12">
      <PageHeader
        title="Student Records Management"
        subtitle="Manage student academic profiles, programme enrollment, mentors, and verified activity counts"
        icon={<GraduationCap className="w-5 h-5" />}
        badge={
          <span className="text-[11px] font-mono font-bold bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded-full border border-blue-200">
            {filteredStudents.length} Students
          </span>
        }
        actions={
          canWrite ? (
            <button
              onClick={handleOpenAdd}
              className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white font-semibold text-xs rounded-xl shadow-xs flex items-center gap-2 transition-all"
            >
              <Plus className="w-4 h-4" /> Add Student Record
            </button>
          ) : undefined
        }
      />

      {/* Search & Multi-Facet Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
        <div className="relative lg:col-span-5">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search name, register number, email, or mentor..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full bg-slate-50 text-slate-900 placeholder-slate-400 text-xs rounded-xl pl-10 pr-4 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
          />
        </div>

        <div className="lg:col-span-3 flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={selectedDepartment}
            disabled={isDeptScoped}
            onChange={(e) => {
              setSelectedDepartment(e.target.value);
              setCurrentPage(1);
            }}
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

        <div className="lg:col-span-2">
          <select
            value={selectedProgram}
            onChange={(e) => {
              setSelectedProgram(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full bg-slate-50 text-slate-800 text-xs rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
          >
            <option value="ALL">All Programmes</option>
            {programs.map((p) => (
              <option key={p.id} value={p.id}>
                {p.code}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <select
            value={selectedStatus}
            onChange={(e) => {
              setSelectedStatus(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full bg-slate-50 text-slate-800 text-xs rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Graduated">Graduated</option>
            <option value="On Leave">On Leave</option>
          </select>
        </div>
      </div>

      {filteredStudents.length === 0 ? (
        <EmptyState
          title="No student records found"
          description="No students match your current search query or filters."
          action={
            canWrite ? (
              <button
                onClick={handleOpenAdd}
                className="px-4 py-2 bg-blue-700 text-white text-xs font-semibold rounded-xl"
              >
                Add Student Record
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div
            className={`${
              selectedStudent ? 'lg:col-span-7' : 'lg:col-span-12'
            } bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden flex flex-col`}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase font-semibold text-[10px] tracking-wider">
                  <tr>
                    <th className="py-3.5 px-4">Student</th>
                    <th className="py-3.5 px-4">Reg No</th>
                    <th className="py-3.5 px-4">Department</th>
                    <th className="py-3.5 px-4 text-center">CGPA</th>
                    <th className="py-3.5 px-4 text-center">Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedStudents.map((std) => (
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
                            src={
                              std.avatar ||
                              'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80'
                            }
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

                      <td className="py-3 px-4 text-center font-mono font-bold text-slate-800">
                        {std.cgpa ? std.cgpa.toFixed(2) : '—'}
                      </td>

                      <td className="py-3 px-4 text-center">
                        <span
                          className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                            std.status === 'Active'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : std.status === 'Graduated'
                                ? 'bg-blue-50 text-blue-700 border-blue-200'
                                : 'bg-amber-50 text-amber-800 border-amber-200'
                          }`}
                        >
                          {std.status}
                        </span>
                      </td>

                      <td
                        className="py-3 px-4 text-right space-x-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {canWrite && (
                          <>
                            <button
                              onClick={() => handleOpenEdit(std)}
                              className="p-1.5 text-slate-500 hover:text-blue-700 rounded-lg hover:bg-blue-50"
                              title="Edit Student"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => setDeleteTarget(std)}
                              className="p-1.5 text-slate-500 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                              title="Delete Student"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="px-4 py-3 border-t border-slate-100 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 text-slate-600">
                <span>Rows per page:</span>
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs"
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                </select>
                <span className="text-slate-500">
                  Showing {(safePage - 1) * pageSize + 1}–
                  {Math.min(safePage * pageSize, filteredStudents.length)} of {filteredStudents.length}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="px-2 font-mono font-semibold text-slate-700">
                  Page {safePage} / {totalPages}
                </span>
                <button
                  disabled={safePage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Rich Student Profile Drawer */}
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
                  src={
                    selectedStudent.avatar ||
                    'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80'
                  }
                  alt={selectedStudent.name}
                  className="w-14 h-14 rounded-2xl object-cover border border-slate-200"
                />
                <div>
                  <h3 className="font-bold text-base text-slate-900">{selectedStudent.name}</h3>
                  <p className="text-xs text-blue-700 font-mono font-semibold">
                    {selectedStudent.registerNumber}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {selectedStudent.academicYear} • Batch {selectedStudent.batch || '2023-2027'}
                  </p>
                </div>
              </div>

              <div className="space-y-3 text-xs">
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/70 space-y-1">
                  <span className="text-slate-400 text-[10px] font-semibold uppercase flex items-center gap-1">
                    <BookOpen className="w-3 h-3" /> Programme & Department
                  </span>
                  <p className="font-semibold text-slate-900">{selectedStudent.programName}</p>
                  <p className="text-slate-600">{selectedStudent.departmentName}</p>
                </div>

                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="bg-blue-50 p-3 rounded-xl border border-blue-200/80">
                    <span className="text-blue-700 text-[10px] font-bold uppercase block">CGPA</span>
                    <span className="text-base font-mono font-extrabold text-blue-900">
                      {selectedStudent.cgpa ? selectedStudent.cgpa.toFixed(2) : '—'}
                    </span>
                  </div>
                  <div className="bg-sky-50 p-3 rounded-xl border border-sky-200/80">
                    <span className="text-sky-700 text-[10px] font-bold uppercase block">Semester</span>
                    <span className="text-base font-mono font-extrabold text-sky-900">
                      Sem {selectedStudent.semester ?? '—'}
                    </span>
                  </div>
                  <div className="bg-amber-50 p-3 rounded-xl border border-amber-200/80">
                    <span className="text-amber-700 text-[10px] font-bold uppercase block">
                      Activities
                    </span>
                    <span className="text-base font-mono font-extrabold text-amber-900">
                      {studentActivities.length || selectedStudent.activityCount}
                    </span>
                  </div>
                </div>

                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/70 space-y-1.5">
                  <div className="flex items-center gap-2 text-slate-600">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    <span>{selectedStudent.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span>{selectedStudent.phone}</span>
                  </div>
                  {selectedStudent.mentorName && (
                    <div className="text-slate-600 pt-1 border-t border-slate-200/60">
                      Faculty Mentor: <strong className="text-slate-900">{selectedStudent.mentorName}</strong>
                    </div>
                  )}
                </div>

                {studentAchievements.length > 0 && (
                  <div className="bg-amber-50/70 p-3.5 rounded-xl border border-amber-200/70 space-y-1.5">
                    <span className="text-[10px] font-bold uppercase text-amber-800 flex items-center gap-1">
                      <Award className="w-3.5 h-3.5" /> Linked Achievements
                    </span>
                    {studentAchievements.map((ach) => (
                      <p key={ach.id} className="text-xs font-medium text-slate-800">
                        • {ach.title} ({ach.level})
                      </p>
                    ))}
                  </div>
                )}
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

      {/* Add / Edit Modal */}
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Department</label>
                  <select
                    value={formData.departmentId}
                    onChange={(e) => {
                      const nextDeptId = e.target.value;
                      const matchingProg = programs.find((p) => p.departmentId === nextDeptId);
                      setFormData({
                        ...formData,
                        departmentId: nextDeptId,
                        programId: matchingProg?.id || formData.programId,
                      });
                    }}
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
                  <label className="block font-semibold text-slate-700 mb-1">Programme</label>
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

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Semester</label>
                  <input
                    type="number"
                    min={1}
                    max={8}
                    required
                    value={formData.semester}
                    onChange={(e) => setFormData({ ...formData, semester: Number(e.target.value) })}
                    className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">CGPA</label>
                  <input
                    type="number"
                    step="0.01"
                    min={0}
                    max={10}
                    required
                    value={formData.cgpa}
                    onChange={(e) => setFormData({ ...formData, cgpa: Number(e.target.value) })}
                    className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as Student['status'] })}
                    className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                  >
                    <option value="Active">Active</option>
                    <option value="Graduated">Graduated</option>
                    <option value="On Leave">On Leave</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Academic Year / Year</label>
                  <input
                    type="text"
                    required
                    value={formData.academicYear}
                    onChange={(e) => setFormData({ ...formData, academicYear: e.target.value })}
                    className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Faculty Mentor</label>
                  <input
                    type="text"
                    value={formData.mentorName}
                    onChange={(e) => setFormData({ ...formData, mentorName: e.target.value })}
                    className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                  {editingStudent ? 'Update Record' : 'Save Student'}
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
                <h3 className="text-sm font-bold text-slate-900">Confirm Student Deletion</h3>
                <p className="text-xs text-slate-600 mt-1">
                  Are you sure you want to remove <strong>{deleteTarget.name}</strong> ({deleteTarget.registerNumber})? This action is recorded in the audit log.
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
                Delete Student
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
