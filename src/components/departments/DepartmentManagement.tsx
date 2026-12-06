import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { canPerformAction } from '../../config/rbac';
import { Department } from '../../types';
import { PageHeader, EmptyState } from '../common/UIPrimitives';
import {
  Building2,
  BarChart3,
  X,
  Plus,
  Edit2,
  Trash2,
  UserCheck,
  AlertTriangle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

export const DepartmentManagement: React.FC = () => {
  const {
    departments,
    activities,
    faculty,
    students,
    evidence,
    currentUser,
    addDepartment,
    updateDepartment,
    deleteDepartment,
  } = useApp();
  const { showToast } = useToast();

  const canWrite = canPerformAction(currentUser?.role, 'departments:write');

  const [selectedDept, setSelectedDept] = useState<Department | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState<Department | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Department | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    hodId: '',
    hodName: '',
    facultyCount: 10,
    studentCount: 120,
  });

  const enrichedDepartments = useMemo(() => {
    return departments.map((dept) => {
      const deptStudents = students.filter((s) => s.departmentId === dept.id);
      const deptFaculty = faculty.filter((f) => f.departmentId === dept.id);
      const deptActivities = activities.filter((a) => a.departmentId === dept.id);
      const deptEvidence = evidence.filter((e) => e.departmentId === dept.id);
      const verifiedEv = deptEvidence.filter((e) => e.verificationStatus === 'Verified').length;
      const evidenceRate =
        deptEvidence.length > 0
          ? Math.round((verifiedEv / deptEvidence.length) * 100)
          : dept.evidenceCompletionRate;
      const verifiedActs = deptActivities.filter((a) => a.status === 'Verified').length;
      const performanceScore =
        deptActivities.length > 0 || deptEvidence.length > 0
          ? Math.round(
              evidenceRate * 0.6 +
                (deptActivities.length > 0 ? (verifiedActs / deptActivities.length) * 100 : 80) * 0.4
            )
          : dept.performanceScore;

      return {
        ...dept,
        liveStudents: deptStudents.length,
        liveFaculty: deptFaculty.length,
        liveActivities: deptActivities.length,
        liveEvidenceRate: evidenceRate,
        livePerformanceScore: performanceScore,
      };
    });
  }, [departments, students, faculty, activities, evidence]);

  const handleOpenAdd = () => {
    setEditingDept(null);
    const defaultHod = faculty[0];
    setFormData({
      name: '',
      code: '',
      hodId: defaultHod?.id || '',
      hodName: defaultHod?.name || '',
      facultyCount: 12,
      studentCount: 180,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (dept: Department) => {
    setEditingDept(dept);
    setFormData({
      name: dept.name,
      code: dept.code,
      hodId: dept.hodId,
      hodName: dept.hodName,
      facultyCount: dept.facultyCount,
      studentCount: dept.studentCount,
    });
    setIsModalOpen(true);
  };

  const handleHodChange = (hodId: string) => {
    const matched = faculty.find((f) => f.id === hodId);
    setFormData((prev) => ({
      ...prev,
      hodId,
      hodName: matched ? matched.name : prev.hodName,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingDept) {
      const updated: Department = {
        ...editingDept,
        name: formData.name.trim(),
        code: formData.code.trim().toUpperCase(),
        hodId: formData.hodId,
        hodName: formData.hodName.trim(),
        facultyCount: formData.facultyCount,
        studentCount: formData.studentCount,
      };
      updateDepartment(updated);
      if (selectedDept?.id === updated.id) setSelectedDept(updated);
      showToast({ title: 'Department updated', description: updated.name, type: 'success' });
    } else {
      addDepartment({
        name: formData.name.trim(),
        code: formData.code.trim().toUpperCase(),
        hodId: formData.hodId || `hod-${Date.now()}`,
        hodName: formData.hodName.trim() || 'Pending Assignment',
        facultyCount: formData.facultyCount,
        studentCount: formData.studentCount,
        activityCount: 0,
        evidenceCompletionRate: 0,
        performanceScore: 0,
      });
      showToast({ title: 'Department created', description: formData.name, type: 'success' });
    }
    setIsModalOpen(false);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    deleteDepartment(deleteTarget.id);
    if (selectedDept?.id === deleteTarget.id) setSelectedDept(null);
    showToast({ title: 'Department deleted', description: deleteTarget.name, type: 'info' });
    setDeleteTarget(null);
  };

  const chartData = enrichedDepartments.map((d) => ({
    code: d.code,
    Score: d.livePerformanceScore,
    EvidenceRate: d.liveEvidenceRate,
    Activities: d.liveActivities,
  }));

  return (
    <div className="space-y-6 pb-12">
      <PageHeader
        title="Academic Departments & Analytics"
        subtitle="Create departments, assign HODs, and monitor departmental performance & verified evidence metrics"
        icon={<Building2 className="w-5 h-5" />}
        badge={
          <span className="text-[11px] font-mono font-bold bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded-full border border-blue-200">
            {departments.length} Departments
          </span>
        }
        actions={
          canWrite ? (
            <button
              onClick={handleOpenAdd}
              className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white font-semibold text-xs rounded-xl shadow-xs flex items-center gap-2 transition-all"
            >
              <Plus className="w-4 h-4" /> Add Department
            </button>
          ) : undefined
        }
      />

      {/* Department Performance Comparison Chart */}
      {enrichedDepartments.length > 0 && (
        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Department Performance Analytics</h3>
              <p className="text-xs text-slate-500">
                Live comparison of performance score and evidence verification rate across departments
              </p>
            </div>
          </div>
          <div className="h-56 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="code" stroke="#64748b" />
                <YAxis domain={[0, 100]} stroke="#64748b" />
                <Tooltip />
                <Bar dataKey="Score" name="Performance Score %" fill="#1d4ed8" radius={[6, 6, 0, 0]} />
                <Bar
                  dataKey="EvidenceRate"
                  name="Evidence Verified %"
                  fill="#10b981"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {enrichedDepartments.length === 0 ? (
        <EmptyState
          title="No departments configured"
          description="Add your first academic department and assign a Head of Department."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {enrichedDepartments.map((dept) => (
            <div
              key={dept.id}
              onClick={() => setSelectedDept(dept)}
              className="bg-white p-5 rounded-2xl border border-slate-200/90 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer space-y-4 group"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="bg-blue-50 text-blue-700 font-mono text-[10px] font-bold px-2.5 py-0.5 rounded-md border border-blue-200">
                    {dept.code}
                  </span>
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-700 transition-colors mt-2">
                    {dept.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                    <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                    HOD: {dept.hodName}
                  </p>
                </div>

                {canWrite && (
                  <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => handleOpenEdit(dept)}
                      className="p-1.5 text-slate-500 hover:text-blue-700 rounded-lg hover:bg-blue-50"
                      title="Edit Department & Assign HOD"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(dept)}
                      className="p-1.5 text-slate-500 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                      title="Delete Department"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-500">Performance Score</span>
                  <span className="text-blue-700 font-mono font-bold">
                    {dept.livePerformanceScore}%
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200/70">
                  <div
                    className="bg-gradient-to-r from-blue-600 to-indigo-600 h-2 rounded-full"
                    style={{ width: `${dept.livePerformanceScore}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center text-xs pt-2 border-t border-slate-100">
                <div className="bg-slate-50 p-2 rounded-xl border border-slate-200/70">
                  <span className="text-[10px] text-slate-500 block">Faculty</span>
                  <span className="font-bold text-slate-900 font-mono">{dept.liveFaculty}</span>
                </div>
                <div className="bg-slate-50 p-2 rounded-xl border border-slate-200/70">
                  <span className="text-[10px] text-slate-500 block">Students</span>
                  <span className="font-bold text-slate-900 font-mono">{dept.liveStudents}</span>
                </div>
                <div className="bg-slate-50 p-2 rounded-xl border border-slate-200/70">
                  <span className="text-[10px] text-slate-500 block">Activities</span>
                  <span className="font-bold text-slate-900 font-mono">{dept.liveActivities}</span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100 text-slate-500">
                <span>Evidence Verification Rate</span>
                <span className="font-bold text-emerald-700 font-mono">
                  {dept.liveEvidenceRate}% Verified
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Department Details Modal */}
      {selectedDept && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl p-6 relative max-h-[90vh] overflow-y-auto space-y-4">
            <button
              onClick={() => setSelectedDept(null)}
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 absolute top-4 right-4"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="border-b border-slate-100 pb-4">
              <span className="text-xs font-mono font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-200">
                {selectedDept.code}
              </span>
              <h3 className="text-lg font-bold text-slate-900 mt-2">{selectedDept.name}</h3>
              <p className="text-xs text-slate-500">Head of Department: {selectedDept.hodName}</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="bg-sky-50 p-3 rounded-xl border border-sky-200/70">
                <span className="text-[10px] font-bold uppercase text-sky-700 block">
                  Registered Faculty
                </span>
                <span className="text-xl font-extrabold text-sky-900 font-mono">
                  {faculty.filter((f) => f.departmentId === selectedDept.id).length}
                </span>
              </div>
              <div className="bg-indigo-50 p-3 rounded-xl border border-indigo-200/70">
                <span className="text-[10px] font-bold uppercase text-indigo-700 block">
                  Registered Students
                </span>
                <span className="text-xl font-extrabold text-indigo-900 font-mono">
                  {students.filter((s) => s.departmentId === selectedDept.id).length}
                </span>
              </div>
              <div className="bg-amber-50 p-3 rounded-xl border border-amber-200/70">
                <span className="text-[10px] font-bold uppercase text-amber-700 block">
                  Activities
                </span>
                <span className="text-xl font-extrabold text-amber-900 font-mono">
                  {activities.filter((a) => a.departmentId === selectedDept.id).length}
                </span>
              </div>
              <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-200/70">
                <span className="text-[10px] font-bold uppercase text-emerald-700 block">
                  Evidence Files
                </span>
                <span className="text-xl font-extrabold text-emerald-900 font-mono">
                  {evidence.filter((e) => e.departmentId === selectedDept.id).length}
                </span>
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/70 space-y-2 text-xs">
              <h4 className="font-bold text-slate-900 flex items-center gap-1.5">
                <BarChart3 className="w-4 h-4 text-blue-600" /> Departmental Faculty Roster
              </h4>
              <div className="space-y-1.5">
                {faculty.filter((f) => f.departmentId === selectedDept.id).length === 0 ? (
                  <p className="text-slate-500">No faculty assigned yet.</p>
                ) : (
                  faculty
                    .filter((f) => f.departmentId === selectedDept.id)
                    .map((f) => (
                      <div key={f.id} className="flex items-center justify-between text-slate-700">
                        <span className="font-medium">{f.name}</span>
                        <span className="text-[11px] text-slate-500">{f.designation}</span>
                      </div>
                    ))
                )}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelectedDept(null)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Department & Assign HOD Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg p-6 relative">
            <button
              onClick={() => setIsModalOpen(false)}
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 absolute top-4 right-4"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold text-slate-900 mb-1">
              {editingDept ? 'Edit Department & HOD Assignment' : 'Create Academic Department'}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Configure department code, name, and Head of Department.
            </p>

            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1">Department Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                    placeholder="e.g. Information Science & Engineering"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Code</label>
                  <input
                    type="text"
                    required
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none font-mono uppercase"
                    placeholder="ISE"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Assign HOD from Faculty Directory
                </label>
                <select
                  value={formData.hodId}
                  onChange={(e) => handleHodChange(e.target.value)}
                  className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                >
                  <option value="">-- Custom / External HOD --</option>
                  {faculty.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name} ({f.designation})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">HOD Display Name</label>
                <input
                  type="text"
                  required
                  value={formData.hodName}
                  onChange={(e) => setFormData({ ...formData, hodName: e.target.value })}
                  className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                  placeholder="Dr. ..."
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
                  {editingDept ? 'Save Department' : 'Create Department'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 bg-rose-50 text-rose-600 rounded-xl border border-rose-200">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Delete Department</h3>
                <p className="text-xs text-slate-600 mt-1">
                  Are you sure you want to remove <strong>{deleteTarget.name}</strong> ({deleteTarget.code})?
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
                Delete Department
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
