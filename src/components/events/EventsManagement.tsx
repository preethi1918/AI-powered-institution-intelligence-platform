import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { canPerformAction } from '../../config/rbac';
import { ActivityCategory, InstitutionalEvent } from '../../types';
import { PageHeader, EmptyState } from '../common/UIPrimitives';
import { Calendar, MapPin, Users, Plus, Trash2, Edit2, X, Sparkles } from 'lucide-react';

const EVENT_CATEGORIES: ActivityCategory[] = [
  'Hackathon',
  'Workshop',
  'Competition',
  'Research',
  'Academic',
  'Sports',
  'Cultural',
  'Extension',
  'Placement',
];

export const EventsManagement: React.FC = () => {
  const { events, departments, currentUser, addEvent, updateEvent, deleteEvent } = useApp();
  const { showToast } = useToast();

  const canManage = canPerformAction(currentUser?.role, 'activities:manage');
  const [statusFilter, setStatusFilter] = useState<'ALL' | InstitutionalEvent['status']>('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<InstitutionalEvent | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    category: 'Workshop' as ActivityCategory,
    departmentId: departments[0]?.id || '',
    organizerName: currentUser?.name || '',
    date: new Date().toISOString().split('T')[0],
    venue: 'Main Auditorium',
    participantsCount: 120,
    status: 'Upcoming' as InstitutionalEvent['status'],
    description: '',
  });

  const filteredEvents = events.filter(
    (ev) => statusFilter === 'ALL' || ev.status === statusFilter
  );

  const openAdd = () => {
    setEditingEvent(null);
    setFormData({
      title: '',
      category: 'Workshop',
      departmentId: currentUser?.departmentId || departments[0]?.id || '',
      organizerName: currentUser?.name || 'Department Coordinator',
      date: new Date().toISOString().split('T')[0],
      venue: 'Main Auditorium',
      participantsCount: 120,
      status: 'Upcoming',
      description: '',
    });
    setIsModalOpen(true);
  };

  const openEdit = (ev: InstitutionalEvent) => {
    setEditingEvent(ev);
    setFormData({
      title: ev.title,
      category: ev.category,
      departmentId: ev.departmentId,
      organizerName: ev.organizerName,
      date: ev.date,
      venue: ev.venue,
      participantsCount: ev.participantsCount,
      status: ev.status,
      description: ev.description,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const dept = departments.find((d) => d.id === formData.departmentId);
    if (editingEvent) {
      updateEvent({
        ...editingEvent,
        ...formData,
        departmentName: dept?.name || editingEvent.departmentName,
      });
      showToast({ title: 'Event updated', description: formData.title, type: 'success' });
    } else {
      addEvent({
        ...formData,
        departmentName: dept?.name || 'Computer Science & Engineering',
      });
      showToast({ title: 'Event scheduled', description: formData.title, type: 'success' });
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-5 pb-12">
      <PageHeader
        title="Institutional Events Calendar"
        subtitle="Track upcoming and completed workshops, hackathons, seminars, sports, and cultural festivals"
        icon={<Calendar className="w-5 h-5" />}
        actions={
          canManage ? (
            <button
              onClick={openAdd}
              className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white font-semibold text-xs rounded-xl shadow-xs flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Schedule Event
            </button>
          ) : undefined
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        {(['ALL', 'Upcoming', 'Ongoing', 'Completed'] as const).map((status) => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
              statusFilter === status
                ? 'bg-blue-700 text-white border-blue-700'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {status === 'ALL' ? `All Events (${events.length})` : status}
          </button>
        ))}
      </div>

      {filteredEvents.length === 0 ? (
        <EmptyState
          title="No institutional events found"
          description="Schedule a workshop, hackathon, or symposium to populate the institutional calendar."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredEvents.map((ev) => (
            <div
              key={ev.id}
              className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded-md border border-indigo-200">
                    {ev.category}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 mt-2">{ev.title}</h3>
                  <p className="text-[11px] text-slate-500">{ev.departmentName}</p>
                </div>

                <span
                  className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border shrink-0 ${
                    ev.status === 'Completed'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : ev.status === 'Ongoing'
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-sky-50 text-sky-700 border-sky-200'
                  }`}
                >
                  {ev.status}
                </span>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">{ev.description}</p>

              <div className="grid grid-cols-3 gap-2 text-[11px] text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200/70">
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <span className="truncate">{ev.date}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                  <span className="truncate">{ev.venue}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{ev.participantsCount}</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                <span className="text-slate-500 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-blue-500" /> Organizer: {ev.organizerName}
                </span>

                {canManage && (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEdit(ev)}
                      className="p-1.5 text-slate-500 hover:text-blue-700 rounded-lg hover:bg-blue-50"
                      title="Edit Event"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        deleteEvent(ev.id);
                        showToast({ title: 'Event deleted', description: ev.title, type: 'info' });
                      }}
                      className="p-1.5 text-slate-500 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                      title="Delete Event"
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
              {editingEvent ? 'Edit Event' : 'Schedule Institutional Event'}
            </h3>
            <p className="text-xs text-slate-500 mb-4">Record departmental or campus-wide events.</p>

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Event Title</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value as ActivityCategory })
                    }
                    className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                  >
                    {EVENT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        status: e.target.value as InstitutionalEvent['status'],
                      })
                    }
                    className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                  >
                    <option value="Upcoming">Upcoming</option>
                    <option value="Ongoing">Ongoing</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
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
                  <label className="block font-semibold text-slate-700 mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Venue</label>
                  <input
                    type="text"
                    required
                    value={formData.venue}
                    onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                    className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Expected Participants
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={formData.participantsCount}
                    onChange={(e) =>
                      setFormData({ ...formData, participantsCount: Number(e.target.value) })
                    }
                    className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  required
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
                  className="px-5 py-2 bg-blue-700 hover:bg-blue-800 text-white font-semibold rounded-xl shadow-xs"
                >
                  {editingEvent ? 'Save Event' : 'Create Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
