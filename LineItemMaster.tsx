/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  LineItem, 
  UserRole, 
  StoneSource, 
  JewelleryEvent 
} from '../types';
import { 
  Check, 
  X, 
  Edit3, 
  AlertTriangle, 
  Layers, 
  DollarSign, 
  Scale, 
  FileSpreadsheet 
} from 'lucide-react';

interface LineItemMasterProps {
  events: JewelleryEvent[];
  selectedEventId: string | null;
  onSelectEvent: (id: string) => void;
  lineItems: LineItem[];
  currentRole: UserRole;
  onUpdateLineItem: (id: string, lineData: any) => Promise<void>;
}

export default function LineItemMaster({
  events,
  selectedEventId,
  onSelectEvent,
  lineItems,
  currentRole,
  onUpdateLineItem
}: LineItemMasterProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Form states
  const [stoneName, setStoneName] = useState('');
  const [shapeSize, setShapeSize] = useState('');
  const [weight, setWeight] = useState(0);
  const [cost, setCost] = useState(0);
  const [requiredQty, setRequiredQty] = useState(0);
  const [source, setSource] = useState<StoneSource>('Inventory');
  const [assignedTarget, setAssignedTarget] = useState(0);
  const [fulfilledQty, setFulfilledQty] = useState(0);
  const [remarks, setRemarks] = useState('');

  const canModify = currentRole === 'Administrator' || currentRole === 'PPC';

  // Filter items based on active event selection
  const filteredLines = lineItems.filter(l => l.eventId === selectedEventId);
  const selectedEvent = events.find(e => e.id === selectedEventId);

  const startEdit = (line: LineItem) => {
    setEditingId(line.id);
    setStoneName(line.stoneName);
    setShapeSize(line.shapeSize);
    setWeight(line.weight);
    setCost(line.cost);
    setRequiredQty(line.requiredQty);
    setSource(line.source);
    setAssignedTarget(line.assignedTarget);
    setFulfilledQty(line.fulfilledQty);
    setRemarks(line.remarks || '');
    setValidationError(null);
  };

  const handleSave = async (id: string) => {
    // Structural validations (Client-side fail-fast check)
    if (weight < 0 || cost < 0 || requiredQty < 0 || assignedTarget < 0 || fulfilledQty < 0) {
      setValidationError('Negative values are strictly forbidden across all ledgers.');
      return;
    }
    if (assignedTarget > requiredQty) {
      setValidationError(`Assigned Target (${assignedTarget}) cannot exceed Required Quantity (${requiredQty}).`);
      return;
    }
    if (fulfilledQty > assignedTarget) {
      setValidationError(`Fulfilled Quantity (${fulfilledQty}) cannot exceed Assigned Target (${assignedTarget}).`);
      return;
    }

    try {
      await onUpdateLineItem(id, {
        stoneName,
        shapeSize,
        weight,
        cost,
        requiredQty,
        source,
        assignedTarget,
        fulfilledQty,
        remarks
      });
      setEditingId(null);
      setValidationError(null);
    } catch (err: any) {
      setValidationError(err.message || 'Validation error saving line item');
    }
  };

  const sources: StoneSource[] = ['Inventory', 'Purchase', 'Production', 'Import'];

  return (
    <div className="space-y-6" id="line-item-master-module">
      {/* Event Selection Header Grid */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div className="space-y-1.5">
          <label htmlFor="master-event-selector" className="block text-[10px] font-bold text-slate-500 uppercase font-mono">
            Active Event Sourcing Frame
          </label>
          <select
            id="master-event-selector"
            value={selectedEventId || ''}
            onChange={(e) => onSelectEvent(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-xs text-slate-800 rounded-lg px-3 py-2 w-full md:w-80 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono font-bold cursor-pointer transition-all"
          >
            <option value="">-- SELECT PRODUCTION EVENT --</option>
            {events.map(e => (
              <option key={e.id} value={e.id}>
                {e.id} - {e.name} ({e.status})
              </option>
            ))}
          </select>
        </div>

        {selectedEvent && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs bg-slate-50 border border-slate-200 p-3 rounded-lg flex-1 md:max-w-xl font-mono">
            <div>
              <span className="text-[9px] text-slate-500 block uppercase font-bold tracking-wider">PPC LEAD</span>
              <span className="text-slate-800 font-bold">{selectedEvent.ppcPerson}</span>
            </div>
            <div>
              <span className="text-[9px] text-slate-500 block uppercase font-bold tracking-wider">DEADLINE</span>
              <span className="text-slate-800 font-bold">{selectedEvent.date}</span>
            </div>
            <div>
              <span className="text-[9px] text-slate-500 block uppercase font-bold tracking-wider">LINE BUDGET</span>
              <span className="text-blue-600 font-bold">
                ${filteredLines.reduce((sum, l) => sum + (l.cost * l.requiredQty), 0).toLocaleString()}
              </span>
            </div>
            <div>
              <span className="text-[9px] text-slate-500 block uppercase font-bold tracking-wider">FULFILLED</span>
              <span className="text-emerald-600 font-bold">
                {filteredLines.reduce((sum, l) => sum + l.fulfilledQty, 0)} / {filteredLines.reduce((sum, l) => sum + l.requiredQty, 0)} Pcs
              </span>
            </div>
          </div>
        )}
      </div>

      {validationError && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg text-xs flex items-center gap-2 font-mono">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{validationError}</span>
        </div>
      )}

      {selectedEventId ? (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
          <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-blue-600" /> Line Items Master Specification Ledger
            </h3>
            {!canModify && (
              <span className="text-[10px] text-slate-400 uppercase font-mono">
                PPC Role Required to Mutate Spec Schema
              </span>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] text-slate-500 uppercase font-bold tracking-wider bg-slate-50/30">
                  <th className="py-3 px-5">Line ID</th>
                  <th className="py-3 px-3">Stone Name</th>
                  <th className="py-3 px-3">Shape / Size</th>
                  <th className="py-3 px-3 text-right">Carats</th>
                  <th className="py-3 px-3 text-right">Unit Cost</th>
                  <th className="py-3 px-3 text-right">Req Qty</th>
                  <th className="py-3 px-3">Sourcing Route</th>
                  <th className="py-3 px-3 text-right">Target</th>
                  <th className="py-3 px-3 text-right">Fulfilled</th>
                  <th className="py-3 px-3 text-right">Balance</th>
                  <th className="py-3 px-3">Remarks</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                {filteredLines.map((line) => {
                  const isEditing = editingId === line.id;
                  const balanceQty = line.requiredQty - line.fulfilledQty;

                  return (
                    <tr 
                      key={line.id} 
                      className={`hover:bg-slate-50 transition-all border-b border-slate-100 ${
                        isEditing ? 'bg-blue-50/20 font-semibold' : ''
                      }`}
                    >
                      {/* Line ID */}
                      <td className="py-3 px-5 font-mono font-bold text-slate-400">{line.id}</td>

                      {/* Stone Name */}
                      <td className="py-3 px-3">
                        {isEditing && canModify ? (
                          <input
                            id={`line-stone-name-${line.id}`}
                            type="text"
                            value={stoneName}
                            onChange={(e) => setStoneName(e.target.value)}
                            className="bg-white border border-slate-300 text-xs text-slate-800 rounded px-2 py-1 w-32 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        ) : (
                          <span className="font-semibold text-slate-900">{line.stoneName}</span>
                        )}
                      </td>

                      {/* Shape Size */}
                      <td className="py-3 px-3">
                        {isEditing && canModify ? (
                          <input
                            id={`line-shape-size-${line.id}`}
                            type="text"
                            value={shapeSize}
                            onChange={(e) => setShapeSize(e.target.value)}
                            className="bg-white border border-slate-300 text-xs text-slate-800 rounded px-2 py-1 w-32 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        ) : (
                          <span className="text-slate-600">{line.shapeSize}</span>
                        )}
                      </td>

                      {/* Weight */}
                      <td className="py-3 px-3 text-right font-mono text-slate-600">
                        {isEditing && canModify ? (
                          <input
                            id={`line-weight-${line.id}`}
                            type="number"
                            step="0.001"
                            value={weight}
                            onChange={(e) => setWeight(Math.max(0, Number(e.target.value)))}
                            className="bg-white border border-slate-300 text-xs text-slate-800 rounded px-1.5 py-0.5 w-16 text-right font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        ) : (
                          <span>{line.weight} ct</span>
                        )}
                      </td>

                      {/* Cost */}
                      <td className="py-3 px-3 text-right font-mono text-blue-600 font-semibold">
                        {isEditing && canModify ? (
                          <input
                            id={`line-cost-${line.id}`}
                            type="number"
                            value={cost}
                            onChange={(e) => setCost(Math.max(0, Number(e.target.value)))}
                            className="bg-white border border-slate-300 text-xs text-slate-800 rounded px-1.5 py-0.5 w-20 text-right font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        ) : (
                          <span>${line.cost.toLocaleString()}</span>
                        )}
                      </td>

                      {/* Required Qty */}
                      <td className="py-3 px-3 text-right font-mono text-slate-900">
                        {isEditing && canModify ? (
                          <input
                            id={`line-req-qty-${line.id}`}
                            type="number"
                            value={requiredQty}
                            onChange={(e) => {
                              const v = Math.max(0, Number(e.target.value));
                              setRequiredQty(v);
                              // Auto sync target if target exceeded
                              if (assignedTarget > v) setAssignedTarget(v);
                            }}
                            className="bg-white border border-slate-300 text-xs text-slate-800 rounded px-1.5 py-0.5 w-16 text-right font-mono font-bold focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        ) : (
                          <span className="font-bold">{line.requiredQty}</span>
                        )}
                      </td>

                      {/* Sourcing Route */}
                      <td className="py-3 px-3">
                        {isEditing && canModify ? (
                          <select
                            id={`line-source-${line.id}`}
                            value={source}
                            onChange={(e) => setSource(e.target.value as StoneSource)}
                            className="bg-white border border-slate-300 text-xs text-slate-800 rounded px-1.5 py-0.5 cursor-pointer font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            {sources.map(s => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                        ) : (
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold font-mono ${
                            line.source === 'Inventory' 
                              ? 'bg-amber-50 text-amber-700 border border-amber-200' 
                              : line.source === 'Purchase'
                              ? 'bg-blue-50 text-blue-700 border border-blue-200'
                              : line.source === 'Production'
                              ? 'bg-rose-50 text-rose-700 border border-rose-200'
                              : 'bg-purple-50 text-purple-700 border border-purple-200'
                          }`}>
                            {line.source.toUpperCase()}
                          </span>
                        )}
                      </td>

                      {/* Assigned Target */}
                      <td className="py-3 px-3 text-right font-mono text-slate-800">
                        {isEditing && canModify ? (
                          <input
                            id={`line-assigned-target-${line.id}`}
                            type="number"
                            value={assignedTarget}
                            onChange={(e) => setAssignedTarget(Math.max(0, Number(e.target.value)))}
                            className="bg-white border border-slate-300 text-xs text-slate-800 rounded px-1.5 py-0.5 w-16 text-right font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        ) : (
                          <span className="font-bold">{line.assignedTarget}</span>
                        )}
                      </td>

                      {/* Fulfilled Qty */}
                      <td className="py-3 px-3 text-right font-mono text-slate-800">
                        {isEditing && canModify ? (
                          <input
                            id={`line-fulfilled-qty-${line.id}`}
                            type="number"
                            value={fulfilledQty}
                            onChange={(e) => setFulfilledQty(Math.max(0, Number(e.target.value)))}
                            className="bg-white border border-slate-300 text-xs text-slate-800 rounded px-1.5 py-0.5 w-16 text-right font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        ) : (
                          <span className={line.fulfilledQty === line.assignedTarget ? 'text-emerald-600 font-bold' : 'text-slate-600'}>
                            {line.fulfilledQty}
                          </span>
                        )}
                      </td>

                      {/* Balance Qty */}
                      <td className="py-3 px-3 text-right font-mono">
                        {isEditing ? (
                          <span className="text-slate-400 font-bold">{requiredQty - fulfilledQty}</span>
                        ) : (
                          <span className={`font-bold ${balanceQty > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
                            {balanceQty}
                          </span>
                        )}
                      </td>

                      {/* Remarks */}
                      <td className="py-3 px-3">
                        {isEditing && canModify ? (
                          <input
                            id={`line-remarks-${line.id}`}
                            type="text"
                            value={remarks}
                            onChange={(e) => setRemarks(e.target.value)}
                            className="bg-white border border-slate-300 text-xs text-slate-800 rounded px-2 py-1 w-44 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        ) : (
                          <span className="text-slate-400 block max-w-[150px] truncate font-mono" title={line.remarks}>
                            {line.remarks || '--'}
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-5 text-right">
                        {canModify ? (
                          <div className="flex justify-end gap-1.5">
                            {isEditing ? (
                              <>
                                <button
                                  id={`save-line-edit-${line.id}`}
                                  onClick={() => handleSave(line.id)}
                                  className="p-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded cursor-pointer"
                                  title="Commit changes"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  id={`cancel-line-edit-${line.id}`}
                                  onClick={() => setEditingId(null)}
                                  className="p-1 bg-slate-100 hover:bg-slate-200 text-slate-500 rounded cursor-pointer"
                                  title="Cancel"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </>
                            ) : (
                              <button
                                id={`start-edit-line-${line.id}`}
                                onClick={() => startEdit(line)}
                                className="p-1 bg-slate-100 hover:bg-slate-200 text-slate-600 border border-slate-200 rounded cursor-pointer"
                                title="Edit Line Specifications"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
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
                {filteredLines.length === 0 && (
                  <tr>
                    <td colSpan={12} className="text-center py-8 text-slate-400 font-mono text-xs">
                      No stone specifications listed. Modify 'Initial Stone Lines Count' in the Event Setup view to generate skeleton lines.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-slate-400 space-y-3 shadow-sm">
          <FileSpreadsheet className="w-12 h-12 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-slate-800">No Event Selected</p>
          <p className="text-xs max-w-sm mx-auto text-slate-500 font-sans">
            Please use the dropdown or click on any Event in the setup tab to focus and manage individual gemstone specifications.
          </p>
        </div>
      )}
    </div>
  );
}
