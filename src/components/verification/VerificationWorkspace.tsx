import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import {
  canRoleReviewStage,
  getStagesForRequest,
  STAGE_ALLOWED_ROLES,
} from '../../services/approvalWorkflow';
import { VerificationRequest } from '../../types';
import { PageHeader, EmptyState } from '../common/UIPrimitives';
import {
  FileCheck2,
  CheckCircle2,
  XCircle,
  Clock,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  History,
  AlertTriangle,
} from 'lucide-react';

export const VerificationWorkspace: React.FC = () => {
  const {
    verificationRequests,
    documents,
    currentUser,
    approveWorkflowStep,
    rejectWorkflowStep,
    resubmitWorkflowRequest,
  } = useApp();
  const { showToast } = useToast();

  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIONABLE' | 'Verified' | 'Rejected'>(
    'ACTIONABLE'
  );
  const [selectedRequestId, setSelectedRequestId] = useState<string>(
    verificationRequests[0]?.id || ''
  );
  const [comments, setComments] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [resubmitNotes, setResubmitNotes] = useState('');
  const [showRejectBox, setShowRejectBox] = useState(false);

  const filteredRequests = useMemo(() => {
    return verificationRequests.filter((req) => {
      if (statusFilter === 'ACTIONABLE') {
        return req.status === 'Pending' || req.status === 'In Progress' || req.status === 'Resubmitted';
      }
      if (statusFilter === 'Verified') return req.status === 'Verified';
      if (statusFilter === 'Rejected') return req.status === 'Rejected';
      return true;
    });
  }, [verificationRequests, statusFilter]);

  const activeRequest: VerificationRequest | undefined =
    filteredRequests.find((r) => r.id === selectedRequestId) || filteredRequests[0];

  const linkedDoc = activeRequest?.documentId
    ? documents.find((d) => d.id === activeRequest.documentId)
    : undefined;

  const canReviewCurrentStage = activeRequest
    ? canRoleReviewStage(currentUser?.role, activeRequest.currentStage)
    : false;

  const isSubmitter =
    activeRequest &&
    (activeRequest.submittedBy === currentUser?.id ||
      activeRequest.submittedByName === currentUser?.name);

  const pendingCount = verificationRequests.filter(
    (r) => r.status === 'Pending' || r.status === 'In Progress' || r.status === 'Resubmitted'
  ).length;
  const verifiedCount = verificationRequests.filter((r) => r.status === 'Verified').length;
  const rejectedCount = verificationRequests.filter((r) => r.status === 'Rejected').length;

  const handleApprove = () => {
    if (!activeRequest) return;
    try {
      approveWorkflowStep(
        activeRequest.id,
        comments || `Approved at ${activeRequest.currentStage} by ${currentUser?.name}.`
      );
      setComments('');
      setShowRejectBox(false);
      showToast({
        title: `${activeRequest.currentStage} Approved`,
        description: activeRequest.title,
        type: 'success',
      });
    } catch (err: any) {
      showToast({
        title: 'Authorization Error',
        description: err?.message || 'Role not authorized for this stage.',
        type: 'error',
      });
    }
  };

  const handleReject = () => {
    if (!activeRequest) return;
    if (!rejectionReason.trim()) {
      showToast({
        title: 'Rejection reason required',
        description: 'Please enter a clear reason so the submitter can correct and resubmit.',
        type: 'warning',
      });
      return;
    }
    try {
      rejectWorkflowStep(activeRequest.id, rejectionReason);
      setRejectionReason('');
      setShowRejectBox(false);
      showToast({
        title: 'Submission Rejected',
        description: 'Submitter notified for correction and resubmission.',
        type: 'info',
      });
    } catch (err: any) {
      showToast({
        title: 'Authorization Error',
        description: err?.message || 'Role not authorized to reject.',
        type: 'error',
      });
    }
  };

  const handleResubmit = () => {
    if (!activeRequest) return;
    resubmitWorkflowRequest(activeRequest.id, resubmitNotes);
    setResubmitNotes('');
    showToast({
      title: 'Resubmitted for Faculty Review',
      description: activeRequest.title,
      type: 'success',
    });
  };

  return (
    <div className="space-y-6 pb-12">
      <PageHeader
        title="Multi-Stage Verification & Approval Workflow"
        subtitle="Sequential human review pipeline: Faculty Review → Coordinator Approval → HOD Approval (where required) → Admin Verification"
        icon={<FileCheck2 className="w-5 h-5 text-amber-600" />}
        actions={
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <span className="bg-amber-50 text-amber-800 px-3 py-1 rounded-full border border-amber-200">
              {pendingCount} Active
            </span>
            <span className="bg-emerald-50 text-emerald-800 px-3 py-1 rounded-full border border-emerald-200">
              {verifiedCount} Verified
            </span>
            <span className="bg-rose-50 text-rose-800 px-3 py-1 rounded-full border border-rose-200">
              {rejectedCount} Rejected
            </span>
          </div>
        }
      />

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'ACTIONABLE', label: `Pending & In Progress (${pendingCount})` },
            { id: 'Verified', label: `Verified (${verifiedCount})` },
            { id: 'Rejected', label: `Rejected (${rejectedCount})` },
            { id: 'ALL', label: `All Requests (${verificationRequests.length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            onClick={() => setStatusFilter(tab.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
              statusFilter === tab.id
                ? 'bg-blue-700 text-white border-blue-700 shadow-xs'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filteredRequests.length === 0 ? (
        <EmptyState
          title="No requests in this queue"
          description="Switch filter tabs to view verified, rejected, or all historical verification requests."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Queue */}
          <div className="lg:col-span-5 bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 px-1">
              Approval Queue ({filteredRequests.length})
            </h3>
            <div className="space-y-2 max-h-[560px] overflow-y-auto">
              {filteredRequests.map((req) => (
                <div
                  key={req.id}
                  onClick={() => {
                    setSelectedRequestId(req.id);
                    setShowRejectBox(false);
                  }}
                  className={`p-3.5 rounded-xl border text-xs cursor-pointer transition-all space-y-1.5 ${
                    activeRequest?.id === req.id
                      ? 'bg-blue-50/80 border-blue-400 ring-1 ring-blue-300'
                      : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="bg-white text-slate-700 text-[10px] font-bold px-2 py-0.5 rounded border border-slate-200">
                      {req.currentStage}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        req.status === 'Verified'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : req.status === 'Rejected'
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}
                    >
                      {req.status}
                    </span>
                  </div>
                  <p className="font-bold text-slate-900 line-clamp-1">{req.title}</p>
                  <p className="text-[11px] text-slate-500">
                    {req.departmentName} • By {req.submittedByName}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Workspace */}
          {activeRequest && (
            <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs space-y-6">
              <div className="border-b border-slate-100 pb-4 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="bg-blue-50 text-blue-700 font-bold text-[10px] px-2.5 py-0.5 rounded-md border border-blue-200">
                    {activeRequest.targetType.toUpperCase()} • {activeRequest.category}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 mt-2">{activeRequest.title}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Submitted by: <strong>{activeRequest.submittedByName}</strong> (
                    {activeRequest.submittedByRole.replace('_', ' ')}) •{' '}
                    {activeRequest.departmentName}
                  </p>
                </div>

                <span
                  className={`text-xs font-bold px-3 py-1 rounded-full border ${
                    activeRequest.status === 'Verified'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : activeRequest.status === 'Rejected'
                        ? 'bg-rose-50 text-rose-700 border-rose-200'
                        : 'bg-amber-50 text-amber-800 border-amber-200'
                  }`}
                >
                  {activeRequest.status}
                </span>
              </div>

              {/* Stage Progress Stepper */}
              <div className="space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Approval Pipeline Progress
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {getStagesForRequest(activeRequest.requiresHodApproval).map((stage) => {
                    const completed = activeRequest.history.some(
                      (h) => h.stage === stage && h.decision === 'Approved'
                    );
                    const isCurrent =
                      activeRequest.status !== 'Verified' &&
                      activeRequest.status !== 'Rejected' &&
                      activeRequest.currentStage === stage;
                    const isRejectedHere =
                      activeRequest.status === 'Rejected' &&
                      activeRequest.currentStage === stage;

                    return (
                      <div
                        key={stage}
                        className={`p-2.5 rounded-xl border text-[11px] space-y-1 ${
                          completed
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                            : isRejectedHere
                              ? 'bg-rose-50 border-rose-200 text-rose-900'
                              : isCurrent
                                ? 'bg-blue-50 border-blue-400 text-blue-950 font-semibold'
                                : 'bg-slate-50 border-slate-200 text-slate-500'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          {completed ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          ) : isRejectedHere ? (
                            <XCircle className="w-3.5 h-3.5 text-rose-600" />
                          ) : (
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                          )}
                          <span className="text-[9px] uppercase font-bold">
                            {completed
                              ? 'Done'
                              : isRejectedHere
                                ? 'Rejected'
                                : isCurrent
                                  ? 'Active'
                                  : 'Pending'}
                          </span>
                        </div>
                        <p className="leading-tight">{stage}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* AI Assistant Verification Context (if linked document scanned) */}
              {linkedDoc?.intelligence && (
                <div className="bg-indigo-50/70 p-4 rounded-xl border border-indigo-200 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-indigo-900 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-indigo-600" /> AI Document Intelligence Aid
                    </span>
                    <span className="text-[10px] font-bold bg-white text-indigo-700 px-2 py-0.5 rounded border border-indigo-200">
                      {linkedDoc.intelligence.recommendedDecision} ({linkedDoc.intelligence.confidenceScore}%)
                    </span>
                  </div>
                  <p className="text-indigo-950">{linkedDoc.intelligence.aiSummary}</p>
                  {linkedDoc.intelligence.anomalyFlags.length > 0 && (
                    <p className="text-rose-700 font-medium text-[11px]">
                      Flags: {linkedDoc.intelligence.anomalyFlags.join(' | ')}
                    </p>
                  )}
                </div>
              )}

              {/* Reviewer Action Panel */}
              {(activeRequest.status === 'Pending' ||
                activeRequest.status === 'In Progress' ||
                activeRequest.status === 'Resubmitted') && (
                <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-blue-600" />
                      Current Stage: {activeRequest.currentStage}
                    </span>
                    <span className="text-[10px] text-slate-500">
                      Authorized: {STAGE_ALLOWED_ROLES[activeRequest.currentStage].join(', ')}
                    </span>
                  </div>

                  {!canReviewCurrentStage ? (
                    <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <span>
                        Your current role (<strong>{currentUser?.role.replace('_', ' ')}</strong>) cannot act on{' '}
                        <strong>{activeRequest.currentStage}</strong>. An authorized reviewer for this stage must approve or reject.
                      </span>
                    </div>
                  ) : (
                    <>
                      <textarea
                        rows={2}
                        value={comments}
                        onChange={(e) => setComments(e.target.value)}
                        placeholder="Enter reviewer verification notes..."
                        className="w-full bg-white text-slate-900 text-xs rounded-xl p-3 border border-slate-200 outline-none focus:border-blue-500"
                      />

                      {showRejectBox && (
                        <div className="space-y-2 p-3 bg-rose-50 rounded-xl border border-rose-200">
                          <label className="block text-xs font-bold text-rose-900">
                            Mandatory Rejection Reason
                          </label>
                          <textarea
                            rows={2}
                            value={rejectionReason}
                            onChange={(e) => setRejectionReason(e.target.value)}
                            placeholder="Specify what is missing or invalid so the submitter can resubmit..."
                            className="w-full bg-white text-slate-900 text-xs rounded-xl p-2.5 border border-rose-200 outline-none"
                          />
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setShowRejectBox(false)}
                              className="px-3 py-1.5 bg-white text-slate-700 text-xs font-semibold rounded-lg border border-slate-200"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={handleReject}
                              className="px-4 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-lg"
                            >
                              Confirm Rejection
                            </button>
                          </div>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          onClick={handleApprove}
                          className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center justify-center gap-2 transition-all"
                        >
                          <CheckCircle2 className="w-4 h-4" /> Approve {activeRequest.currentStage}
                        </button>

                        {!showRejectBox && (
                          <button
                            onClick={() => setShowRejectBox(true)}
                            className="py-2.5 px-4 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-xl border border-rose-200 transition-all"
                          >
                            Reject with Reason
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* Rejection & Resubmission Panel */}
              {activeRequest.status === 'Rejected' && (
                <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl space-y-3 text-xs">
                  <div>
                    <p className="font-bold text-rose-900">Rejection Reason</p>
                    <p className="text-rose-800 mt-1">{activeRequest.rejectionReason}</p>
                  </div>

                  {(isSubmitter || currentUser?.role === 'super_admin' || currentUser?.role === 'admin') && (
                    <div className="pt-2 border-t border-rose-200 space-y-2">
                      <label className="block font-bold text-slate-900">
                        Resubmission Notes / Correction Summary
                      </label>
                      <textarea
                        rows={2}
                        value={resubmitNotes}
                        onChange={(e) => setResubmitNotes(e.target.value)}
                        placeholder="Describe corrections made or updated evidence uploaded..."
                        className="w-full bg-white text-slate-900 rounded-xl p-2.5 border border-rose-200 outline-none"
                      />
                      <button
                        onClick={handleResubmit}
                        className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl inline-flex items-center gap-1.5"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Resubmit for Review
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Audit History Timeline */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <History className="w-4 h-4 text-slate-500" /> Verification & Audit History (
                  {activeRequest.history.length})
                </h4>
                {activeRequest.history.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Awaiting initial {activeRequest.currentStage}.
                  </p>
                ) : (
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {activeRequest.history.map((step) => (
                      <div
                        key={step.id}
                        className="p-3 bg-slate-50 rounded-xl border border-slate-200/70 text-xs flex items-start justify-between gap-3"
                      >
                        <div>
                          <p className="font-bold text-slate-900">
                            {step.stage} — {step.decision}
                          </p>
                          <p className="text-slate-600 mt-0.5">{step.comments}</p>
                          <p className="text-[11px] text-slate-400 mt-1">
                            By {step.reviewerName} ({step.reviewerRole.replace('_', ' ')})
                          </p>
                        </div>
                        <span className="text-[10px] font-mono text-slate-400 shrink-0">
                          {new Date(step.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
