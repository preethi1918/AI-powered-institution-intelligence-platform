import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ComplianceItem, ComplianceRisk, ComplianceStatus } from '../../types';
import { ShieldAlert, Calendar, CheckCircle2, AlertTriangle, Plus, X } from 'lucide-react';

export const ComplianceCenter: React.FC = () => {
  const { complianceItems, updateComplianceStatus, addComplianceItem } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    requirement: '',
    framework: 'NAAC' as any,
    ownerName: 'Prof. Sunita Venkataraman',
    ownerRole: 'IQAC Coordinator',
    dueDate: '2025-09-30',
    status: 'In Progress' as ComplianceStatus,
    riskLevel: 'Medium' as ComplianceRisk,
    notes: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addComplianceItem(formData);
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-rose-600" />
            Compliance Monitoring & Risk Calendar
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Track mandatory regulatory disclosures, AQAR submissions, UGC anti-ragging affidavits, and AICTE compliance
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-sm flex items-center gap-2 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Add Compliance Item
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {complianceItems.map((item) => (
          <div key={item.id} className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-start justify-between gap-2">
              <span className="bg-blue-50 text-blue-800 text-[10px] font-bold px-2.5 py-0.5 rounded-md border border-blue-200">
                {item.framework}
              </span>

              <span
                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                  item.riskLevel === 'High' || item.riskLevel === 'Critical'
                    ? 'bg-rose-100 text-rose-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {item.riskLevel} Risk
              </span>
            </div>

            <h3 className="font-extrabold text-slate-900 text-sm">{item.requirement}</h3>

            <div className="bg-slate-50 p-3 rounded-xl text-xs space-y-1">
              <div className="flex justify-between text-slate-500">
                <span>Owner: {item.ownerName}</span>
                <span className="font-mono text-slate-700">Due: {item.dueDate}</span>
              </div>
              <p className="text-slate-600 pt-1">{item.notes}</p>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <span className="text-xs font-semibold text-slate-600">Current Status:</span>

              <select
                value={item.status}
                onChange={(e) => updateComplianceStatus(item.id, e.target.value as ComplianceStatus)}
                className="bg-slate-100 text-slate-800 text-xs font-bold rounded-xl px-3 py-1.5 border border-slate-200 outline-none"
              >
                <option value="Completed">Completed</option>
                <option value="In Progress">In Progress</option>
                <option value="Pending">Pending</option>
                <option value="At Risk">At Risk</option>
              </select>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-lg p-6 relative">
            <button
              onClick={() => setIsModalOpen(false)}
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 absolute top-4 right-4"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-slate-900 mb-1">Add Compliance Item</h3>
            <p className="text-xs text-slate-500 mb-4">Track regulatory or HEI compliance deadlines.</p>

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Requirement Title</label>
                <input
                  type="text"
                  required
                  value={formData.requirement}
                  onChange={(e) => setFormData({ ...formData, requirement: e.target.value })}
                  className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white outline-none"
                  placeholder="e.g. AICTE Mandatory Disclosure Updates"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Framework</label>
                  <select
                    value={formData.framework}
                    onChange={(e) => setFormData({ ...formData, framework: e.target.value as any })}
                    className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white outline-none"
                  >
                    <option value="NAAC">NAAC</option>
                    <option value="NBA">NBA</option>
                    <option value="NIRF">NIRF</option>
                    <option value="AISHE">AISHE</option>
                    <option value="AICTE">AICTE</option>
                    <option value="UGC">UGC</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-slate-700 mb-1">Risk Level</label>
                  <select
                    value={formData.riskLevel}
                    onChange={(e) => setFormData({ ...formData, riskLevel: e.target.value as any })}
                    className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white outline-none"
                  >
                    <option value="Low">Low Risk</option>
                    <option value="Medium">Medium Risk</option>
                    <option value="High">High Risk</option>
                    <option value="Critical">Critical Risk</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Owner Name</label>
                  <input
                    type="text"
                    required
                    value={formData.ownerName}
                    onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
                    className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white outline-none"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-700 mb-1">Due Date</label>
                  <input
                    type="date"
                    required
                    value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                    className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Notes & Details</label>
                <textarea
                  rows={2}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white outline-none"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 font-semibold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-rose-600 text-white font-bold rounded-xl shadow-sm hover:bg-rose-700"
                >
                  Save Compliance Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
