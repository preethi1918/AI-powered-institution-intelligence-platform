import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Achievement, AchievementLevel } from '../../types';
import { Award, Plus, Search, Filter, X, FileText } from 'lucide-react';

export const AchievementManagement: React.FC = () => {
  const { achievements, departments, addAchievement } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    type: 'Award' as Achievement['type'],
    entityName: '',
    entityRole: 'Student' as Achievement['entityRole'],
    departmentId: departments[0]?.id || '',
    date: new Date().toISOString().split('T')[0],
    description: '',
    awarder: 'Ministry of Education',
    level: 'National' as AchievementLevel
  });

  const filtered = achievements.filter((a) =>
    a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.entityName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.awarder.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const dept = departments.find((d) => d.id === formData.departmentId);
    addAchievement({
      ...formData,
      departmentName: dept?.name || 'Computer Science & Engineering'
    });
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-5 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#131826] p-5 rounded-xl border border-slate-800 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-400" />
            Achievements, Patents & Research Output
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Track student and faculty awards, national hackathon wins, journal publications, and patents
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg shadow-sm flex items-center gap-2 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Add Achievement Record
        </button>
      </div>

      <div className="bg-[#131826] p-4 rounded-xl border border-slate-800">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search achievements by title, student/faculty name, or granting agency..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#0b0f19] text-slate-100 placeholder-slate-500 text-xs rounded-lg pl-10 pr-4 py-1.5 border border-slate-800 focus:border-sky-500 outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((ach) => (
          <div key={ach.id} className="bg-[#131826] p-5 rounded-xl border border-slate-800 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <span className="bg-amber-950 text-amber-400 text-[10px] font-bold px-2 py-0.5 rounded border border-amber-500/30">
                {ach.level} • {ach.type}
              </span>
              <span className="text-[10px] text-slate-500 font-mono">{ach.date}</span>
            </div>

            <h3 className="font-bold text-white text-sm">{ach.title}</h3>

            <div className="bg-[#0b0f19] p-3 rounded-lg border border-slate-800 text-xs space-y-1">
              <span className="text-[10px] text-slate-500 font-semibold uppercase block">Recipient</span>
              <p className="font-bold text-slate-200">{ach.entityName}</p>
              <p className="text-[11px] text-slate-400">{ach.departmentName}</p>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">{ach.description}</p>

            <div className="pt-2 border-t border-slate-800 text-xs text-slate-400 flex justify-between">
              <span>Granting Body:</span>
              <span className="font-semibold text-slate-200">{ach.awarder}</span>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#131826] rounded-xl shadow-2xl border border-slate-800 w-full max-w-lg p-6 relative">
            <button
              onClick={() => setIsModalOpen(false)}
              className="p-1.5 text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-800 absolute top-4 right-4"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold text-white mb-1">Add Achievement Record</h3>
            <p className="text-xs text-slate-400 mb-4">Official achievement documentation entry.</p>

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-300 mb-1">Title of Achievement / Patent</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full bg-[#0b0f19] text-slate-100 rounded-lg px-3 py-2 border border-slate-800 focus:border-sky-500 outline-none"
                  placeholder="e.g. Winner at Smart India Hackathon 2025"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-300 mb-1">Type</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                    className="w-full bg-[#0b0f19] text-slate-100 rounded-lg px-3 py-2 border border-slate-800 focus:border-sky-500 outline-none"
                  >
                    <option value="Award">Award / Competition</option>
                    <option value="Patent">Patent Granted</option>
                    <option value="Publication">Research Publication</option>
                    <option value="Certification">Special Certification</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-slate-300 mb-1">Level</label>
                  <select
                    value={formData.level}
                    onChange={(e) => setFormData({ ...formData, level: e.target.value as any })}
                    className="w-full bg-[#0b0f19] text-slate-100 rounded-lg px-3 py-2 border border-slate-800 focus:border-sky-500 outline-none"
                  >
                    <option value="International">International</option>
                    <option value="National">National</option>
                    <option value="State">State</option>
                    <option value="Institutional">Institutional</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-300 mb-1">Recipient Name(s)</label>
                <input
                  type="text"
                  required
                  value={formData.entityName}
                  onChange={(e) => setFormData({ ...formData, entityName: e.target.value })}
                  className="w-full bg-[#0b0f19] text-slate-100 rounded-lg px-3 py-2 border border-slate-800 focus:border-sky-500 outline-none"
                  placeholder="e.g. Aarav Ravichandran & Team"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-300 mb-1">Awarder / Publishing Body</label>
                <input
                  type="text"
                  required
                  value={formData.awarder}
                  onChange={(e) => setFormData({ ...formData, awarder: e.target.value })}
                  className="w-full bg-[#0b0f19] text-slate-100 rounded-lg px-3 py-2 border border-slate-800 focus:border-sky-500 outline-none"
                />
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
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg"
                >
                  Save Achievement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
