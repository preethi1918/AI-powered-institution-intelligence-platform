import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { canPerformAction } from '../../config/rbac';
import { AccreditationFramework } from '../../types';
import { PageHeader } from '../common/UIPrimitives';
import { Award, Plus, X, FileCheck2, Info } from 'lucide-react';

const frameworksList: { id: AccreditationFramework; name: string; desc: string }[] = [
  { id: 'NAAC', name: 'NAAC Criteria', desc: '7 Institutional Assessment Criteria' },
  { id: 'NBA', name: 'NBA Outcome', desc: 'Outcome-Based Engineering Programs' },
  { id: 'NIRF', name: 'NIRF Rankings', desc: 'TLR, RP, GO, OI & Perception' },
  { id: 'AISHE', name: 'AISHE DCF-II', desc: 'Annual Higher Education Survey' },
  { id: 'AICTE', name: 'AICTE Mandate', desc: 'Technical Education Mandatory Disclosure' },
  { id: 'UGC', name: 'UGC Autonomous', desc: 'Governance & Autonomous Guidelines' },
  { id: 'NEP 2020', name: 'NEP 2020', desc: 'Multidisciplinary & Credit Bank' },
];

export const AccreditationCenter: React.FC = () => {
  const {
    criteriaMetrics,
    accreditationEvidence,
    documents,
    departments,
    currentUser,
    mapAccreditationEvidence,
  } = useApp();
  const { showToast } = useToast();

  const canWrite = canPerformAction(currentUser?.role, 'accreditation:write');
  const [activeFramework, setActiveFramework] = useState<AccreditationFramework>('NAAC');
  const [mapModalCriterionId, setMapModalCriterionId] = useState<string | null>(null);
  const [selectedDocumentId, setSelectedDocumentId] = useState<string>(documents[0]?.id || '');
  const [mappingNotes, setMappingNotes] = useState<string>('');

  const filteredMetrics = useMemo(
    () => criteriaMetrics.filter((m) => m.framework === activeFramework),
    [criteriaMetrics, activeFramework]
  );

  const frameworkCounts = useMemo(() => {
    const map: Record<string, { tracked: number; mappedDocs: number }> = {};
    for (const fw of frameworksList) {
      const crits = criteriaMetrics.filter((m) => m.framework === fw.id);
      const mapped = accreditationEvidence.filter((e) => e.framework === fw.id);
      map[fw.id] = { tracked: crits.length, mappedDocs: mapped.length };
    }
    return map;
  }, [criteriaMetrics, accreditationEvidence]);

  const handleMapSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const criterion = criteriaMetrics.find((c) => c.id === mapModalCriterionId);
    const doc = documents.find((d) => d.id === selectedDocumentId);
    if (!criterion || !doc) return;

    const dept = departments.find((d) => d.id === doc.departmentId);
    mapAccreditationEvidence({
      framework: criterion.framework,
      criterionId: criterion.id,
      criterionCode: criterion.criterionCode,
      title: doc.title,
      departmentId: doc.departmentId,
      departmentName: dept?.name || doc.departmentName,
      documentId: doc.id,
      status: doc.verificationStatus === 'Verified' ? 'Verified' : 'Mapped',
      mappedBy: currentUser?.name || 'Accreditation Officer',
      notes: mappingNotes || `Mapped from repository (${doc.fileName}).`,
    });

    showToast({
      title: 'Evidence mapped to criterion',
      description: `${doc.title} → ${criterion.framework} ${criterion.criterionCode}`,
      type: 'success',
    });
    setMapModalCriterionId(null);
    setMappingNotes('');
  };

  return (
    <div className="space-y-6 pb-12">
      <PageHeader
        title="Accreditation & Evidence Organization Center"
        subtitle="Criteria-based evidence mapping, document tracking, and completion readiness for NAAC, NBA, NIRF, AISHE, AICTE, and UGC"
        icon={<Award className="w-5 h-5" />}
        badge={
          <span className="text-[10px] font-bold bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded-full border border-blue-200">
            Internal Readiness Support
          </span>
        }
      />

      {/* Disclaimer */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3 text-xs text-amber-900">
        <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
        <p>
          <strong>Accreditation Disclaimer:</strong> This module organizes supporting institutional documents and internal readiness metrics for NAAC, NBA, NIRF, AISHE, AICTE, and UGC preparation.{' '}
          <strong>Internal tracking does not represent or grant official accreditation certification.</strong>
        </p>
      </div>

      {/* Framework Selector Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {frameworksList.map((fw) => {
          const isSel = activeFramework === fw.id;
          const counts = frameworkCounts[fw.id] || { tracked: 0, mappedDocs: 0 };
          return (
            <button
              key={fw.id}
              onClick={() => setActiveFramework(fw.id)}
              className={`p-3.5 rounded-2xl border text-left transition-all space-y-1 ${
                isSel
                  ? 'bg-blue-700 text-white border-blue-700 shadow-md ring-2 ring-sky-300'
                  : 'bg-white text-slate-800 border-slate-200 hover:border-blue-300'
              }`}
            >
              <span
                className={`text-[10px] font-bold uppercase tracking-wider block ${
                  isSel ? 'text-sky-200' : 'text-blue-700'
                }`}
              >
                {fw.id}
              </span>
              <p className="font-extrabold text-xs truncate">{fw.name}</p>
              <p className={`text-[10px] font-mono ${isSel ? 'text-slate-200' : 'text-slate-500'}`}>
                {counts.tracked} Criteria • {counts.mappedDocs} Mapped
              </p>
            </button>
          );
        })}
      </div>

      {/* Selected Framework Criteria Breakdown */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-base font-extrabold text-slate-900">
              {activeFramework} Criteria Breakdown & Mapped Evidence
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Internal progress metrics and linked repository documents
            </p>
          </div>

          <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            {filteredMetrics.length} Criteria Tracked
          </span>
        </div>

        {filteredMetrics.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            No criteria configured for {activeFramework} yet. Map evidence from repository or review NAAC/NBA/NIRF/AISHE/AICTE/UGC tabs.
          </div>
        ) : (
          <div className="space-y-4">
            {filteredMetrics.map((crit) => {
              const mappedDocs = accreditationEvidence.filter(
                (e) => e.criterionId === crit.id || (e.framework === crit.framework && e.criterionCode === crit.criterionCode)
              );

              return (
                <div
                  key={crit.id}
                  className="p-4 sm:p-5 bg-slate-50 rounded-2xl border border-slate-200/70 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="bg-blue-100 text-blue-800 font-mono text-xs font-bold px-2.5 py-0.5 rounded-md">
                        {crit.criterionCode}
                      </span>
                      <h4 className="font-bold text-slate-900 text-sm">{crit.criterionTitle}</h4>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border w-fit ${
                          crit.status === 'Completed'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : crit.status === 'Needs Attention' || crit.status === 'At Risk'
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-blue-50 text-blue-800 border-blue-200'
                        }`}
                      >
                        {crit.status}
                      </span>

                      {canWrite && documents.length > 0 && (
                        <button
                          onClick={() => {
                            setMapModalCriterionId(crit.id);
                            setSelectedDocumentId(documents[0]?.id || '');
                          }}
                          className="text-[11px] font-semibold bg-white hover:bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-1 rounded-lg inline-flex items-center gap-1"
                        >
                          <Plus className="w-3 h-3" /> Map Evidence
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">{crit.description}</p>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-1">
                    <div className="bg-white p-2.5 rounded-xl border border-slate-200/80">
                      <span className="text-[10px] text-slate-400 block">Target Benchmark</span>
                      <span className="font-bold text-slate-800">{crit.targetScore}</span>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl border border-slate-200/80">
                      <span className="text-[10px] text-slate-400 block">Current Metric</span>
                      <span className="font-bold text-blue-700">{crit.currentScore}</span>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl border border-slate-200/80">
                      <span className="text-[10px] text-slate-400 block">Available Evidence</span>
                      <span className="font-bold text-emerald-700">
                        {crit.availableEvidenceCount + mappedDocs.length} / {crit.requiredEvidenceCount} Files
                      </span>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl border border-slate-200/80">
                      <span className="text-[10px] text-slate-400 block">Mapped in Repo</span>
                      <span className="font-bold text-indigo-700">{mappedDocs.length} Linked</span>
                    </div>
                  </div>

                  {mappedDocs.length > 0 && (
                    <div className="pt-2 border-t border-slate-200/70 space-y-1.5">
                      <span className="text-[10px] font-bold uppercase text-slate-500">
                        Linked Institutional Evidence
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {mappedDocs.map((m) => (
                          <div
                            key={m.id}
                            className="bg-white p-2.5 rounded-xl border border-slate-200 text-xs flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <p className="font-semibold text-slate-800 truncate flex items-center gap-1.5">
                                <FileCheck2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                {m.title}
                              </p>
                              <p className="text-[10px] text-slate-500 truncate">
                                {m.departmentName} • Mapped by {m.mappedBy}
                              </p>
                            </div>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                              {m.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Map Evidence Modal */}
      {mapModalCriterionId && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md p-6 relative">
            <button
              onClick={() => setMapModalCriterionId(null)}
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 absolute top-4 right-4"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold text-slate-900 mb-1">
              Map Repository Document to Criterion
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Link verified institutional evidence for accreditation tracking.
            </p>

            <form onSubmit={handleMapSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Select Document</label>
                <select
                  value={selectedDocumentId}
                  onChange={(e) => setSelectedDocumentId(e.target.value)}
                  className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 outline-none"
                >
                  {documents.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.title} ({d.verificationStatus})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Mapping Notes</label>
                <textarea
                  rows={2}
                  value={mappingNotes}
                  onChange={(e) => setMappingNotes(e.target.value)}
                  placeholder="Describe how this evidence satisfies the criterion..."
                  className="w-full bg-slate-50 text-slate-900 rounded-xl px-3 py-2 border border-slate-200 outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setMapModalCriterionId(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 font-semibold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-700 text-white font-semibold rounded-xl"
                >
                  Link Evidence
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
