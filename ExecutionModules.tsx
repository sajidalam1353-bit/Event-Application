/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  LineItem, 
  UserRole, 
  JewelleryEvent, 
  StoneSource 
} from '../types';
import { 
  Check, 
  X, 
  Edit3, 
  Package, 
  ShoppingCart, 
  Hammer, 
  PlaneTakeoff, 
  AlertTriangle, 
  Lock 
} from 'lucide-react';

interface ExecutionModulesProps {
  events: JewelleryEvent[];
  lineItems: LineItem[];
  currentRole: UserRole;
  onUpdateFulfilledQty: (id: string, fulfilledQty: number, remarks: string) => Promise<void>;
}

export default function ExecutionModules({
  events,
  lineItems,
  currentRole,
  onUpdateFulfilledQty
}: ExecutionModulesProps) {
  const [activeTab, setActiveTab] = useState<StoneSource>('Inventory');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editFulfilled, setEditFulfilled] = useState(0);
  const [editRemarks, setEditRemarks] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Filter items matching active tab source
  const activeItems = lineItems.filter(l => l.source === activeTab);

  // Helper to calculate days remaining and priority in execution views
  const getEventMeta = (eventId: string) => {
    const event = events.find(e => e.id === eventId);
    if (!event) return { name: 'Unknown Event', daysRemaining: 0, priority: 'P4' };

    const target = new Date(event.date + 'T00:00:00');
    const today = new Date();
    today.setHours(0,0,0,0);
    const diffTime = target.getTime() - today.getTime();
    const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    let priority = 'P4';
    if (days <= 20) priority = 'P0';
    else if (days <= 25) priority = 'P1';
    else if (days <= 35) priority = 'P2';
    else if (days <= 49) priority = 'P3';

    return {
      name: event.name,
      daysRemaining: days,
      priority
    };
  };

  // Enforce Authorization (Role constraints)
  // Administrator and PPC can edit anything. Sourcing teams can only edit their matching tab!
  const isAuthorizedToEdit = (tab: StoneSource) => {
    if (currentRole === 'Administrator' || currentRole === 'PPC') return true;
    if (currentRole === 'Inventory Team' && tab === 'Inventory') return true;
    if (currentRole === 'Purchase Team' && tab === 'Purchase') return true;
    if (currentRole === 'Production Team' && tab === 'Production') return true;
    if (currentRole === 'Import Team' && tab === 'Import') return true;
    return false;
  };

  const startEdit = (line: LineItem) => {
    setEditingId(line.id);
    setEditFulfilled(line.fulfilledQty);
    setEditRemarks(line.remarks || '');
    setErrorMsg(null);
  };

  const handleSave = async (line: LineItem) => {
    if (editFulfilled < 0) {
      setErrorMsg('Fulfilled quantities cannot be negative.');
      return;
    }
    if (editFulfilled > line.assignedTarget) {
      setErrorMsg(`Fulfilled quantity (${editFulfilled}) cannot exceed Assigned Target (${line.assignedTarget}).`);
      return;
    }

    try {
      await onUpdateFulfilledQty(line.id, editFulfilled, editRemarks);
      setEditingId(null);
      setErrorMsg(null);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update executed quantity.');
    }
  };

  const tabs: { value: StoneSource; label: string; icon: any; color: string }[] = [
    { value: 'Inventory', label: 'Inventory Sourcing', icon: Package, color: 'text-amber-500' },
    { value: 'Purchase', label: 'Procurement (Purchase)', icon: ShoppingCart, color: 'text-blue-600' },
    { value: 'Production', label: 'Lapidary & Production', icon: Hammer, color: 'text-rose-600' },
    { value: 'Import', label: 'Global Imports', icon: PlaneTakeoff, color: 'text-purple-600' }
  ];

  return (
    <div className="space-y-6" id="execution-modules-panel">
      {/* Tab Selectors */}
      <div className="flex flex-wrap border-b border-slate-200 gap-2">
        {tabs.map((t) => {
          const Icon = t.icon;
          const isActive = activeTab === t.value;
          const count = lineItems.filter(l => l.source === t.value && l.fulfilledQty < l.assignedTarget).length;

          return (
            <button
              id={`execution-tab-${t.value}`}
              key={t.value}
              onClick={() => {
                setActiveTab(t.value);
                setEditingId(null);
                setErrorMsg(null);
              }}
              className={`flex items-center gap-2 px-4 py-3 text-xs font-semibold uppercase border-b-2 transition-all cursor-pointer ${
                isActive 
                  ? 'border-blue-600 text-blue-600 bg-blue-50/20' 
                  : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50'
              }`}
            >
              <Icon className={`w-4 h-4 ${t.color}`} />
              <span>{t.label}</span>
              {count > 0 && (
                <span className="bg-red-50 border border-red-200 text-red-600 text-[9px] px-1.5 py-0.5 rounded-full font-mono font-bold">
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {errorMsg && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg text-xs flex items-center gap-2 font-mono">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Main Execution Grid */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row justify-between sm:items-center gap-2">
          <div className="flex items-center gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              {activeTab} Sourcing & Fulfillment Ledger
            </h3>
            {isAuthorizedToEdit(activeTab) ? (
              <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[9px] px-2 py-0.5 rounded uppercase font-mono font-bold">
                AUTHORIZATION GRANTED
              </span>
            ) : (
              <span className="bg-slate-100 text-slate-500 border border-slate-200 text-[9px] px-2 py-0.5 rounded uppercase font-mono flex items-center gap-1 font-bold">
                <Lock className="w-2.5 h-2.5" /> READ-ONLY LOCK
              </span>
            )}
          </div>
          <span className="text-xs text-slate-500 font-mono">
            {activeItems.length} Sync'd Sourcing Lines
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-[10px] text-slate-500 uppercase font-bold tracking-wider bg-slate-50/30">
                <th className="py-3 px-5">Line ID</th>
                <th className="py-3 px-3">Event Details</th>
                <th className="py-3 px-3 text-center">Remaining</th>
                <th className="py-3 px-3 text-center">Priority</th>
                <th className="py-3 px-3">Stone Name</th>
                <th className="py-3 px-3">Shape / Size</th>
                <th className="py-3 px-3 text-right">Cost</th>
                <th className="py-3 px-3 text-right">Assigned Target</th>
                <th className="py-3 px-3 text-right">Fulfilled Qty</th>
                <th className="py-3 px-3">Remarks</th>
                <th className="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {activeItems.map((line) => {
                const meta = getEventMeta(line.eventId);
                const isEditing = editingId === line.id;
                const isAuth = isAuthorizedToEdit(activeTab);

                return (
                  <tr 
                    key={line.id}
                    className={`hover:bg-slate-50 transition-all border-b border-slate-100 ${
                      isEditing ? 'bg-blue-50/20' : ''
                    }`}
                  >
                    {/* Line ID */}
                    <td className="py-3.5 px-5 font-mono font-bold text-slate-400">{line.id}</td>

                    {/* Event details */}
                    <td className="py-3.5 px-3">
                      <div className="font-semibold text-slate-900">{meta.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{line.eventId}</div>
                    </td>

                    {/* Days Remaining */}
                    <td className="py-3.5 px-3 text-center font-mono">
                      <span className={`${meta.daysRemaining <= 20 ? 'text-red-600 font-bold' : 'text-slate-600'}`}>
                        {meta.daysRemaining} days
                      </span>
                    </td>

                    {/* Priority code */}
                    <td className="py-3.5 px-3 text-center">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono ${
                        meta.priority === 'P0' 
                          ? 'bg-red-50 text-red-700 border border-red-200' 
                          : meta.priority === 'P1'
                          ? 'bg-orange-50 text-orange-700 border border-orange-200'
                          : meta.priority === 'P2'
                          ? 'bg-yellow-50 text-yellow-700 border border-yellow-200'
                          : 'bg-slate-50 border border-slate-200 text-slate-600'
                      }`}>
                        {meta.priority}
                      </span>
                    </td>

                    {/* Stone Name */}
                    <td className="py-3.5 px-3 font-semibold text-slate-900">{line.stoneName}</td>

                    {/* Shape / Size */}
                    <td className="py-3.5 px-3 text-slate-600">{line.shapeSize}</td>

                    {/* Sourcing unit cost */}
                    <td className="py-3.5 px-3 text-right font-mono text-slate-500">${line.cost.toLocaleString()}</td>

                    {/* Assigned Target */}
                    <td className="py-3.5 px-3 text-right font-mono font-bold text-slate-800">{line.assignedTarget}</td>

                    {/* Fulfilled Quantity */}
                    <td className="py-3.5 px-3 text-right font-mono">
                      {isEditing ? (
                        <input
                          id={`exec-fulfilled-qty-${line.id}`}
                          type="number"
                          value={editFulfilled}
                          onChange={(e) => setEditFulfilled(Math.max(0, Number(e.target.value)))}
                          className="bg-white border border-slate-300 text-xs text-slate-800 rounded px-1.5 py-0.5 w-16 text-right font-mono font-bold focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      ) : (
                        <span className={`font-bold ${
                          line.fulfilledQty >= line.assignedTarget 
                            ? 'text-emerald-600' 
                            : 'text-amber-600'
                        }`}>
                          {line.fulfilledQty}
                        </span>
                      )}
                    </td>

                    {/* Remarks details */}
                    <td className="py-3.5 px-3">
                      {isEditing ? (
                        <input
                          id={`exec-remarks-${line.id}`}
                          type="text"
                          value={editRemarks}
                          onChange={(e) => setEditRemarks(e.target.value)}
                          className="bg-white border border-slate-300 text-xs text-slate-800 rounded px-2 py-0.5 w-44 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      ) : (
                        <span className="text-slate-500 truncate block max-w-[120px] font-mono">{line.remarks || '--'}</span>
                      )}
                    </td>

                    {/* Action controls */}
                    <td className="py-3.5 px-5 text-right">
                      {isAuth ? (
                        <div className="flex justify-end gap-1.5">
                          {isEditing ? (
                            <>
                              <button
                                id={`exec-save-${line.id}`}
                                onClick={() => handleSave(line)}
                                className="p-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded cursor-pointer"
                                title="Commit progress"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                              <button
                                id={`exec-cancel-${line.id}`}
                                onClick={() => setEditingId(null)}
                                className="p-1 bg-slate-100 hover:bg-slate-200 text-slate-500 rounded cursor-pointer"
                                title="Discard"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </>
                          ) : (
                            <button
                              id={`exec-edit-start-${line.id}`}
                              onClick={() => startEdit(line)}
                              className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 border border-slate-200 rounded cursor-pointer flex items-center gap-1 text-[10px] font-bold transition-all"
                            >
                              <Edit3 className="w-3 h-3" /> UPDATE
                            </button>
                          )}
                        </div>
                      ) : (
                        <span className="text-[10px] text-slate-400 italic">Locked</span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {activeItems.length === 0 && (
                <tr>
                  <td colSpan={11} className="text-center py-10 text-slate-400 font-mono text-xs bg-white">
                    No active targets registered for the {activeTab} pipeline. Update the sourcing routes in the Line Item Master.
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
