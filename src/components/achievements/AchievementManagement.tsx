import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { Achievement, AchievementLevel } from '../../types';
import { PageHeader, EmptyState } from '../common/UIPrimitives';
import { Award, Plus, Search, X } from 'lucide-react';

export const AchievementManagement: React.FC = () => {
  const { achievements, departments, addAchievement } = useApp();
  const { showToast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('ALL');
  const [selectedLevel, setSelectedLevel] = useState('ALL');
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

  const filtered = achievements.filter((a) => {
    const matchesSearch =
      a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.entityName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.awarder.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = selectedType === 'ALL' || a.type === selectedType;
    const matchesLevel = selectedLevel === 'ALL' || a.level === selectedLevel;
    return matchesSearch && matchesType && matchesLevel;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const dept = departments.find((d) => d.id === formData.departmentId);
    addAchievement({
      ...formData,
      departmentName: dept?.name || 'Computer Science & Engineering'
    });
    showToast({ title: 'Achievement saved', description: formData.title, type: 'success' });
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-5 pb-12">
      <PageHeader
        title="Achievements, Patents & Research Output"
        subtitle="Track student and faculty awards, national hackathon wins, journal publications, and patents"
        icon={<Award className="w-5 h-5 text-amber-600" />}
        actions={
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs rounded-xl shadow-xs flex items-center gap-2 transition-all"
          >
            <Plus className="w-4 h-4" /> Add Achievement Record
          </button>
        }
      />

      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search achievements by title, student/faculty name, or granting agency..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 text-slate-900 placeholder-slate-400 text-xs rounded-xl pl-10 pr-4 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
          />
        </div>
        <select
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value)}
          className="bg-slate-50 text-slate-800 text-xs rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
        >
          <option value="ALL">All Types</option>
          <option value="Award">Award</option>
          <option value="Patent">Patent</option>
          <option value="Publication">Publication</option>
          <option value="Certification">Certification</option>
          <option value="Competition">Competition</option>
        </select>
        <select
          value={selectedLevel}
          onChange={(e) => setSelectedLevel(e.target.value)}
          className="bg-slate-50 text-slate-800 text-xs rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
        >
          <option value="ALL">All Levels</option>
          <option value="International">International</option>
          <option value="National">National</option>
          <option value="State">State</option>
          <option value="Institutional">Institutional</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No achievements found"
          description="No records matched your search criteria."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((ach) => (
            <div key={ach.id} className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-3.5">
              <div className="flex items-start justify-between gap-2">
                <span className="bg-amber-50 text-amber-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-amber-200">
                  {ach.level} • {ach.type}
                </span>
                <span className="text-[11px] text-slate-400 font-mono">{ach.date}</span>
              </div>

              <h3 className="font-bold text-slate-900 text-sm leading-snug">{ach.title}</h3>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/70 text-xs space-y-0.5">
                <span className="text-[10px] text-slate-400 font-semibold uppercase block">Recipient</span>
                <p className="font-bold text-slate-900">{ach.entityName}</p>
                <p className="text-[11px] text-slate-500">{ach.departmentName}</p>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">{ach.description}</p>

              <div className="pt-2.5 border-t border-slate-100 text-xs text-slate-500 flex justify-between gap-2">
                <span>Granting Body:</span>
                <span className="font-semibold text-slate-800 text-right">{ach.awarder}</span>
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

            <h3 className="text-base font-bold text-slate-900 mb-1">Add Achievement Record</h3>
            <p className="text-xs text-slate-500 mb-4">Official achievement documentation entry.</p>

            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Title of Achievement / Patent</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                  placeholder="e.g. Winner at Smart India Hackathon 2025"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Type</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value as Achievement['type'] })}
                    className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                  >
                    <option value="Award">Award / Competition</option>
                    <option value="Patent">Patent Granted</option>
                    <option value="Publication">Research Publication</option>
                    <option value="Certification">Special Certification</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Level</label>
                  <select
                    value={formData.level}
                    onChange={(e) => setFormData({ ...formData, level: e.target.value as AchievementLevel })}
                    className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                  >
                    <option value="International">International</option>
                    <option value="National">National</option>
                    <option value="State">State</option>
                    <option value="Institutional">Institutional</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Recipient Name(s)</label>
                <input
                  type="text"
                  required
                  value={formData.entityName}
                  onChange={(e) => setFormData({ ...formData, entityName: e.target.value })}
                  className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                  placeholder="e.g. Aarav Ravichandran & Team"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Awarder / Publishing Body</label>
                <input
                  type="text"
                  required
                  value={formData.awarder}
                  onChange={(e) => setFormData({ ...formData, awarder: e.target.value })}
                  className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                />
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
                  className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-xl shadow-xs"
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
