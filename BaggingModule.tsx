/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  BaggingItem, 
  UserRole 
} from '../types';
import { 
  Check, 
  X, 
  Edit3, 
  Sparkles, 
  AlertTriangle, 
  BadgeAlert,
  Sliders,
  Lock
} from 'lucide-react';

interface BaggingModuleProps {
  bagging: BaggingItem[];
  currentRole: UserRole;
  onUpdateBagging: (lineId: string, baggingData: any) => Promise<void>;
}

export default function BaggingModule({
  bagging,
  currentRole,
  onUpdateBagging
}: BaggingModuleProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [stonesReceived, setStonesReceived] = useState(0);
  const [sourceForward, setSourceForward] = useState<BaggingItem['sourceForwardSelection']>('Hold');
  const [baggingComplete, setBaggingComplete] = useState(false);
  const [remarks, setRemarks] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const canModify = currentRole === 'Administrator' || currentRole === 'PPC' || currentRole === 'Bagging Team';

  const startEdit = (item: BaggingItem) => {
    setEditingId(item.lineId);
    setStonesReceived(item.stonesReceived);
    setSourceForward(item.sourceForwardSelection);
    setBaggingComplete(item.baggingComplete);
    setRemarks(item.remarks || '');
    setErrorMsg(null);
  };

  const handleSave = async (item: BaggingItem) => {
    if (stonesReceived < 0) {
      setErrorMsg('Stones received count cannot be negative.');
      return;
    }

    try {
      await onUpdateBagging(item.lineId, {
        stonesReceived,
        sourceForwardSelection: sourceForward,
        baggingComplete,
        remarks
      });
      setEditingId(null);
      setErrorMsg(null);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to save bagging status');
    }
  };

  return (
    <div className="space-y-6" id="bagging-module-root">
      {/* Overview stats bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-850 flex items-center gap-2">
            Bagging & Goldsmith Kitting Center
          </h2>
          <p className="text-xs text-slate-500">
            Kit fulfilled gemstone line items with platinum or gold settings into job bags for fine jewelry setters.
          </p>
        </div>
      </div>

      {errorMsg && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg text-xs flex items-center gap-2 font-mono">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Main Bagging Grid */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-purple-600 animate-pulse" /> Active Bagging & Goldsmith Job Bags
            </h3>
            {canModify ? (
              <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[9px] px-2 py-0.5 rounded font-mono font-bold">
                BAGGING TEAM AUTHORIZED
              </span>
            ) : (
              <span className="bg-slate-100 text-slate-500 border border-slate-200 text-[9px] px-2 py-0.5 rounded font-mono flex items-center gap-1 font-bold">
                <Lock className="w-2.5 h-2.5" /> VIEW-ONLY LOCK
              </span>
            )}
          </div>
          <span className="bg-purple-50 text-purple-700 border border-purple-200 text-[10px] px-2.5 py-1 rounded font-mono font-bold">
            {bagging.filter(b => !b.baggingComplete).length} Pending Job Bags
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-[10px] text-slate-500 uppercase font-bold tracking-wider bg-slate-50/30">
                <th className="py-3 px-5">Job Bag ID</th>
                <th className="py-3 px-3">Production Event</th>
                <th className="py-3 px-3">Stone Spec</th>
                <th className="py-3 px-3 text-right">Target Qty</th>
                <th className="py-3 px-3 text-right">Stones Received</th>
                <th className="py-3 px-3 text-right">Kitting Pendency</th>
                <th className="py-3 px-3">Set Status</th>
                <th className="py-3 px-3">Quality Routing</th>
                <th className="py-3 px-3">Bagging Remarks</th>
                <th className="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {bagging.map((bag) => {
                const isEditing = editingId === bag.lineId;
                const pendency = bag.targetQty - bag.stonesReceived;

                return (
                  <tr 
                    key={bag.lineId}
                    className={`hover:bg-slate-50 transition-all border-b border-slate-100 ${
                      isEditing ? 'bg-blue-50/20' : ''
                    }`}
                  >
                    {/* Line ID / Job Bag ID */}
                    <td className="py-3.5 px-5 font-mono font-bold text-slate-400">{bag.lineId}</td>

                    {/* Event details */}
                    <td className="py-3.5 px-3">
                      <div className="font-semibold text-slate-900">{bag.eventName}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{bag.eventId}</div>
                    </td>

                    {/* Stone Spec */}
                    <td className="py-3.5 px-3 font-semibold text-slate-800">{bag.stoneName}</td>

                    {/* Target Qty */}
                    <td className="py-3.5 px-3 text-right font-mono font-bold text-slate-500">{bag.targetQty}</td>

                    {/* Stones Received */}
                    <td className="py-3.5 px-3 text-right font-mono">
                      {isEditing ? (
                        <input
                          id={`bagging-received-qty-${bag.lineId}`}
                          type="number"
                          value={stonesReceived}
                          onChange={(e) => {
                            const val = Math.max(0, Number(e.target.value));
                            setStonesReceived(val);
                            // Auto sync completion checkbox
                            setBaggingComplete(val >= bag.targetQty);
                          }}
                          className="bg-white border border-slate-300 text-xs text-slate-800 rounded px-1.5 py-0.5 w-16 text-right font-mono font-bold focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      ) : (
                        <span className="font-bold text-slate-800">{bag.stonesReceived}</span>
                      )}
                    </td>

                    {/* Kitting Pendency */}
                    <td className="py-3.5 px-3 text-right font-mono">
                      <span className={`font-bold ${
                        pendency > 0 ? 'text-red-600' : 'text-emerald-600'
                      }`}>
                        {pendency > 0 ? `${pendency} Pcs` : 'COMPLETE'}
                      </span>
                    </td>

                    {/* Bagging Complete Checkbox */}
                    <td className="py-3.5 px-3">
                      {isEditing ? (
                        <label htmlFor={`bagging-complete-check-${bag.lineId}`} className="flex items-center gap-1.5 cursor-pointer">
                          <input
                            id={`bagging-complete-check-${bag.lineId}`}
                            type="checkbox"
                            checked={baggingComplete}
                            onChange={(e) => setBaggingComplete(e.target.checked)}
                            className="bg-white border border-slate-300 rounded text-blue-600 focus:ring-2 focus:ring-blue-500 cursor-pointer"
                          />
                          <span className="text-[10px] font-mono text-slate-500">Complete</span>
                        </label>
                      ) : (
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono ${
                          bag.baggingComplete 
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}>
                          {bag.baggingComplete ? 'KIT COMPLETED' : 'PENDING'}
                        </span>
                      )}
                    </td>

                    {/* Source Forward Selection (Quality Routing) */}
                    <td className="py-3.5 px-3">
                      {isEditing ? (
                        <select
                          id={`bagging-forward-selection-${bag.lineId}`}
                          value={sourceForward}
                          onChange={(e) => setSourceForward(e.target.value as BaggingItem['sourceForwardSelection'])}
                          className="bg-white border border-slate-300 text-xs text-slate-850 rounded px-1 py-0.5 cursor-pointer font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="Ready for Setting">Ready for Setting</option>
                          <option value="Hold">Hold</option>
                          <option value="Repolishing">Repolishing</option>
                          <option value="Recutting">Recutting</option>
                        </select>
                      ) : (
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono ${
                          bag.sourceForwardSelection === 'Ready for Setting' 
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                            : bag.sourceForwardSelection === 'Hold'
                            ? 'bg-slate-50 text-slate-500 border border-slate-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}>
                          {bag.sourceForwardSelection.toUpperCase()}
                        </span>
                      )}
                    </td>

                    {/* Remarks */}
                    <td className="py-3.5 px-3">
                      {isEditing ? (
                        <input
                          id={`bagging-remarks-${bag.lineId}`}
                          type="text"
                          value={remarks}
                          onChange={(e) => setRemarks(e.target.value)}
                          className="bg-white border border-slate-300 text-xs text-slate-800 rounded px-2 py-0.5 w-44 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      ) : (
                        <span className="text-slate-500 truncate block max-w-[150px] font-mono">{bag.remarks || '--'}</span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-5 text-right">
                      {canModify ? (
                        <div className="flex justify-end gap-1.5">
                          {isEditing ? (
                            <>
                              <button
                                id={`bagging-save-${bag.lineId}`}
                                onClick={() => handleSave(bag)}
                                className="p-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded cursor-pointer"
                                title="Commit details"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                              <button
                                id={`bagging-cancel-${bag.lineId}`}
                                onClick={() => setEditingId(null)}
                                className="p-1 bg-slate-100 hover:bg-slate-200 text-slate-500 rounded cursor-pointer"
                                title="Discard"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </>
                          ) : (
                            <button
                              id={`bagging-edit-start-${bag.lineId}`}
                              onClick={() => startEdit(bag)}
                              className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 border border-slate-200 rounded cursor-pointer flex items-center gap-1 text-[10px] font-bold transition-all"
                            >
                              <Sliders className="w-3 h-3" /> ROUTE
                            </button>
                          )}
                        </div>
                      ) : (
                        <span className="text-[10px] text-slate-400 italic font-mono">Read Only</span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {bagging.length === 0 && (
                <tr>
                  <td colSpan={10} className="text-center py-10 text-slate-400 font-mono text-xs bg-white">
                    No active job bags synchronized. Add line items inside the Event Master.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
