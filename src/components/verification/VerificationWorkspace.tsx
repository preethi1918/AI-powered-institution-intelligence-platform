import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Evidence } from '../../types';
import { FileCheck2, CheckCircle2, XCircle, Clock, ShieldCheck, FileText, ExternalLink } from 'lucide-react';

export const VerificationWorkspace: React.FC = () => {
  const { evidence, verifyEvidence, currentUser } = useApp();

  const [selectedEvidence, setSelectedEvidence] = useState<Evidence | null>(null);
  const [comments, setComments] = useState('');

  const pendingList = evidence.filter((e) => e.verificationStatus === 'Pending');
  const verifiedList = evidence.filter((e) => e.verificationStatus === 'Verified');
  const rejectedList = evidence.filter((e) => e.verificationStatus === 'Rejected');

  const activeReviewItem = selectedEvidence || pendingList[0] || evidence[0];

  const handleApprove = () => {
    if (activeReviewItem) {
      verifyEvidence(activeReviewItem.id, 'Verified', comments || 'Approved by IQAC audit team.');
      setComments('');
      setSelectedEvidence(null);
    }
  };

  const handleReject = () => {
    if (activeReviewItem) {
      verifyEvidence(activeReviewItem.id, 'Rejected', comments || 'Evidence lacks geo-tagging or signature verification.');
      setComments('');
      setSelectedEvidence(null);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
            <FileCheck2 className="w-6 h-6 text-amber-600" />
            IQAC Evidence Verification Workspace
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Official review workflow for uploaded activity reports, attendance sheets, and research certificates
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold">
          <span className="bg-amber-50 text-amber-800 px-3 py-1 rounded-full border border-amber-200">
            {pendingList.length} Pending Review
          </span>
          <span className="bg-emerald-50 text-emerald-800 px-3 py-1 rounded-full border border-emerald-200">
            {verifiedList.length} Verified
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Queue List */}
        <div className="lg:col-span-5 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 px-2">
            Pending Verification Queue
          </h3>

          <div className="space-y-2 max-h-[500px] overflow-y-auto">
            {pendingList.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 bg-slate-50 rounded-2xl">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                No pending evidence in queue. All documents verified!
              </div>
            ) : (
              pendingList.map((item) => (
                <div
                  key={item.id}
                  onClick={() => setSelectedEvidence(item)}
                  className={`p-3.5 rounded-xl border text-xs cursor-pointer transition-all space-y-1.5 ${
                    activeReviewItem?.id === item.id
                      ? 'bg-amber-50/80 border-amber-400 font-medium ring-2 ring-amber-300'
                      : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="bg-amber-100 text-amber-900 text-[10px] font-bold px-2 py-0.5 rounded-md">
                      {item.departmentName.split(' ')[0]}
                    </span>
                    <span className="text-[10px] text-slate-400">{item.uploadedAt.split('T')[0]}</span>
                  </div>
                  <p className="font-bold text-slate-900 line-clamp-1">{item.title}</p>
                  <p className="text-[11px] text-slate-500">By: {item.uploadedByName} ({item.uploadedByRole})</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Active Review Workspace */}
        {activeReviewItem ? (
          <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-6">
            <div className="border-b border-slate-100 pb-4 flex items-start justify-between">
              <div>
                <span className="bg-blue-50 text-blue-700 font-bold text-[10px] px-2.5 py-0.5 rounded-md">
                  {activeReviewItem.category}
                </span>
                <h3 className="text-lg font-bold text-slate-900 mt-2">{activeReviewItem.title}</h3>
                <p className="text-xs text-slate-500 mt-0.5">Uploaded by: {activeReviewItem.uploadedByName}</p>
              </div>

              <span
                className={`text-xs font-bold px-3 py-1 rounded-full ${
                  activeReviewItem.verificationStatus === 'Verified'
                    ? 'bg-emerald-100 text-emerald-800'
                    : activeReviewItem.verificationStatus === 'Pending'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-rose-100 text-rose-800'
                }`}
              >
                {activeReviewItem.verificationStatus}
              </span>
            </div>

            {/* Document Details Box */}
            <div className="bg-slate-50 p-4 rounded-2xl text-xs space-y-2">
              <div className="flex items-center justify-between font-mono">
                <span>File: {activeReviewItem.fileName}</span>
                <span>Size: {activeReviewItem.fileSize}</span>
              </div>

              <div className="pt-2 flex items-center justify-between">
                <span className="text-slate-500">Linked Activity:</span>
                <span className="font-semibold text-slate-800">{activeReviewItem.activityTitle || 'N/A'}</span>
              </div>
            </div>

            {/* Verification Form */}
            {activeReviewItem.verificationStatus === 'Pending' && (
              <div className="space-y-3 pt-2">
                <label className="block text-xs font-bold text-slate-800">
                  IQAC Reviewer Comments & Feedback
                </label>
                <textarea
                  rows={3}
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  placeholder="Enter verification comments or reason for change request..."
                  className="w-full bg-slate-50 text-slate-900 text-xs rounded-xl p-3 border border-slate-200 focus:bg-white outline-none"
                />

                <div className="flex items-center gap-3 pt-2">
                  <button
                    onClick={handleApprove}
                    className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center justify-center gap-2 transition-all"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Approve & Verify Document
                  </button>

                  <button
                    onClick={handleReject}
                    className="py-2.5 px-4 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-xl border border-rose-200 transition-all"
                  >
                    Reject Document
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="lg:col-span-7 bg-white p-12 rounded-2xl border border-slate-200/80 text-center text-slate-500 text-xs">
            Select an evidence document from the queue to inspect and verify.
          </div>
        )}
      </div>
    </div>
  );
};
