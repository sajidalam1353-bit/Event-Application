/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  JewelleryEvent, 
  UserRole 
} from '../types';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  Check, 
  X, 
  Calendar, 
  User, 
  Hash, 
  AlertCircle 
} from 'lucide-react';

interface EventSetupProps {
  events: JewelleryEvent[];
  currentRole: UserRole;
  onAddEvent: (eventData: any) => Promise<void>;
  onUpdateEvent: (id: string, eventData: any) => Promise<void>;
  onDeleteEvent: (id: string) => Promise<void>;
  onSelectEvent: (id: string) => void;
}

export default function EventSetup({
  events,
  currentRole,
  onAddEvent,
  onUpdateEvent,
  onDeleteEvent,
  onSelectEvent
}: EventSetupProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form states for creating
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [ppcPerson, setPpcPerson] = useState('');
  const [stoneLineItemsCount, setStoneLineItemsCount] = useState(3);
  const [remarks, setRemarks] = useState('');
  const [formError, setFormError] = useState('');

  // Form states for editing
  const [editName, setEditName] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editPpcPerson, setEditPpcPerson] = useState('');
  const [editStoneLineItemsCount, setEditStoneLineItemsCount] = useState(0);
  const [editRemarks, setEditRemarks] = useState('');

  // Check roles (PPC & Administrator can modify)
  const canModify = currentRole === 'Administrator' || currentRole === 'PPC';

  const handleSaveNew = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !date || !ppcPerson.trim()) {
      setFormError('Please fill out all required fields.');
      return;
    }
    if (stoneLineItemsCount < 0) {
      setFormError('Line items count cannot be negative.');
      return;
    }

    try {
      await onAddEvent({
        name,
        date,
        ppcPerson,
        stoneLineItemsCount,
        remarks
      });
      // Clear forms
      setName('');
      setDate('');
      setPpcPerson('');
      setStoneLineItemsCount(3);
      setRemarks('');
      setIsAdding(false);
      setFormError('');
    } catch (err: any) {
      setFormError(err.message || 'Failed to save event');
    }
  };

  const startEdit = (event: JewelleryEvent) => {
    setEditingId(event.id);
    setEditName(event.name);
    setEditDate(event.date);
    setEditPpcPerson(event.ppcPerson);
    setEditStoneLineItemsCount(event.stoneLineItemsCount);
    setEditRemarks(event.remarks || '');
  };

  const handleSaveEdit = async (id: string) => {
    if (!editName.trim() || !editDate || !editPpcPerson.trim()) {
      alert('Required fields cannot be empty.');
      return;
    }
    if (editStoneLineItemsCount < 0) {
      alert('Line items count cannot be negative.');
      return;
    }

    try {
      await onUpdateEvent(id, {
        name: editName,
        date: editDate,
        ppcPerson: editPpcPerson,
        stoneLineItemsCount: editStoneLineItemsCount,
        remarks: editRemarks
      });
      setEditingId(null);
    } catch (err: any) {
      alert(err.message || 'Failed to update event');
    }
  };

  // Days remaining & priority calculation for presentation
  const enrichEvent = (event: JewelleryEvent) => {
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
      ...event,
      daysRemaining: days,
      priority
    };
  };

  return (
    <div className="space-y-6" id="event-setup-module">
      {/* Module Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            Event Setup & Dashboard
          </h2>
          <p className="text-xs text-slate-500">
            {canModify 
              ? 'Create, manage, and scale gemstone production schedules and item pipelines.'
              : 'View live event targets, dates, priority codes, and overall completion trends (Read Only).'}
          </p>
        </div>

        {canModify && !isAdding && (
          <button
            id="initiate-event-button"
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-xs shadow-sm transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" /> INITIATE NEW EVENT
          </button>
        )}
      </div>

      {/* Add New Event Form panel */}
      {isAdding && (
        <form 
          id="new-event-form"
          onSubmit={handleSaveNew}
          className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 shadow-md animate-in fade-in slide-in-from-top-4 duration-200"
        >
          <div className="flex justify-between items-center border-b border-slate-100 pb-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-blue-600">
              New Event Initialization Form
            </h3>
            <button
              id="cancel-event-form"
              type="button"
              onClick={() => {
                setIsAdding(false);
                setFormError('');
              }}
              className="text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {formError && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg text-xs flex items-center gap-2 font-mono">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Event Name */}
            <div className="space-y-1">
              <label htmlFor="event-name-input" className="block text-[10px] font-bold text-slate-500 uppercase font-mono">
                Event Name *
              </label>
              <input
                id="event-name-input"
                type="text"
                required
                placeholder="e.g. Platinum Emerald Solitaires"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>

            {/* Target Date */}
            <div className="space-y-1">
              <label htmlFor="event-date-input" className="block text-[10px] font-bold text-slate-500 uppercase font-mono">
                Production Deadline *
              </label>
              <div className="relative">
                <input
                  id="event-date-input"
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all font-mono"
                />
              </div>
            </div>

            {/* PPC Person */}
            <div className="space-y-1">
              <label htmlFor="event-ppc-input" className="block text-[10px] font-bold text-slate-500 uppercase font-mono">
                PPC Lead Owner *
              </label>
              <input
                id="event-ppc-input"
                type="text"
                required
                placeholder="e.g. Marcus Aurelius"
                value={ppcPerson}
                onChange={(e) => setPpcPerson(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>

            {/* Initial Stone Lines Count */}
            <div className="space-y-1">
              <label htmlFor="event-stone-lines-input" className="block text-[10px] font-bold text-slate-500 uppercase font-mono">
                Initial Stone Line Items
              </label>
              <input
                id="event-stone-lines-input"
                type="number"
                min={0}
                value={stoneLineItemsCount}
                onChange={(e) => setStoneLineItemsCount(Math.max(0, Number(e.target.value)))}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div className="md:col-span-3 space-y-1">
              <label htmlFor="event-remarks-input" className="block text-[10px] font-bold text-slate-500 uppercase font-mono">
                Event Remarks / Scope
              </label>
              <input
                id="event-remarks-input"
                type="text"
                placeholder="Special specifications, client preferences, setting details..."
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>

            <div className="flex gap-2">
              <button
                id="save-new-event-submit"
                type="submit"
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-2 rounded-lg cursor-pointer shadow-sm"
              >
                PROVISION LEDGER
              </button>
              <button
                id="cancel-event-form-alt"
                type="button"
                onClick={() => {
                  setIsAdding(false);
                  setFormError('');
                }}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs cursor-pointer font-medium"
              >
                Cancel
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Main Events Table Panel */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Active Production Events Ledger
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-[10px] text-slate-500 uppercase font-bold bg-slate-50/30">
                <th className="py-3 px-5">ID</th>
                <th className="py-3 px-3">Event Details</th>
                <th className="py-3 px-3">Deadline</th>
                <th className="py-3 px-3 text-center">Remaining</th>
                <th className="py-3 px-3 text-center">Priority</th>
                <th className="py-3 px-3">PPC Lead</th>
                <th className="py-3 px-3 text-center">Stones</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {events.map((ev) => {
                const event = enrichEvent(ev);
                const isEditing = editingId === event.id;

                return (
                  <tr 
                    key={event.id}
                    className={`hover:bg-slate-50 transition-all border-b border-slate-100 ${
                      isEditing ? 'bg-blue-50/40' : ''
                    }`}
                  >
                    {/* ID */}
                    <td className="py-3.5 px-5 font-mono font-bold text-slate-400">{event.id}</td>

                    {/* Event Name Details */}
                    <td className="py-3.5 px-3">
                      {isEditing ? (
                        <input
                          id={`edit-event-name-${event.id}`}
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="bg-white border border-slate-300 text-xs text-slate-800 rounded px-2 py-1 w-48 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      ) : (
                        <div className="cursor-pointer" onClick={() => onSelectEvent(event.id)}>
                          <div className="font-semibold text-slate-900 hover:text-blue-600 transition-all">
                            {event.name}
                          </div>
                          {event.remarks && (
                            <div className="text-[10px] text-slate-400 max-w-xs truncate font-mono">
                              {event.remarks}
                            </div>
                          )}
                        </div>
                      )}
                    </td>

                    {/* Deadline Date */}
                    <td className="py-3.5 px-3 font-mono text-slate-600">
                      {isEditing ? (
                        <input
                          id={`edit-event-date-${event.id}`}
                          type="date"
                          value={editDate}
                          onChange={(e) => setEditDate(e.target.value)}
                          className="bg-white border border-slate-300 text-xs text-slate-800 rounded px-1.5 py-0.5 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      ) : (
                        <span>{event.date}</span>
                      )}
                    </td>

                    {/* Days Remaining */}
                    <td className="py-3.5 px-3 text-center font-mono font-semibold">
                      <span className={`${
                        event.daysRemaining <= 20 
                          ? 'text-red-600 font-bold' 
                          : 'text-slate-600'
                      }`}>
                        {event.daysRemaining} days
                      </span>
                    </td>

                    {/* Priority code badge */}
                    <td className="py-3.5 px-3 text-center">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono ${
                        event.priority === 'P0' 
                          ? 'bg-red-600 text-white shadow-xs' 
                          : event.priority === 'P1'
                          ? 'bg-amber-500 text-white'
                          : event.priority === 'P2'
                          ? 'bg-yellow-500 text-slate-900'
                          : 'bg-slate-100 border border-slate-200 text-slate-600'
                      }`}>
                        {event.priority}
                      </span>
                    </td>

                    {/* PPC Person */}
                    <td className="py-3.5 px-3 text-slate-600">
                      {isEditing ? (
                        <input
                          id={`edit-event-ppc-${event.id}`}
                          type="text"
                          value={editPpcPerson}
                          onChange={(e) => setEditPpcPerson(e.target.value)}
                          className="bg-white border border-slate-300 text-xs text-slate-800 rounded px-2 py-1 w-32 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      ) : (
                        <span>{event.ppcPerson}</span>
                      )}
                    </td>

                    {/* Stones Count */}
                    <td className="py-3.5 px-3 text-center font-mono text-slate-500">
                      {isEditing ? (
                        <input
                          id={`edit-event-stone-count-${event.id}`}
                          type="number"
                          min={0}
                          value={editStoneLineItemsCount}
                          onChange={(e) => setEditStoneLineItemsCount(Math.max(0, Number(e.target.value)))}
                          className="bg-white border border-slate-300 text-xs text-slate-800 rounded px-1.5 py-0.5 w-16 text-center font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      ) : (
                        <span>{event.stoneLineItemsCount}</span>
                      )}
                    </td>

                    {/* Event status based on completeness */}
                    <td className="py-3.5 px-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono ${
                        event.status === 'Completed' 
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                          : event.status === 'In Progress'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-slate-100 border border-slate-200 text-slate-600'
                      }`}>
                        {event.status.toUpperCase()}
                      </span>
                    </td>

                    {/* Action buttons */}
                    <td className="py-3.5 px-5 text-right">
                      {canModify ? (
                        <div className="flex justify-end gap-2">
                          {isEditing ? (
                            <>
                              <button
                                id={`save-event-edit-${event.id}`}
                                onClick={() => handleSaveEdit(event.id)}
                                className="p-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded transition-all cursor-pointer"
                                title="Commit edits"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                              <button
                                id={`cancel-event-edit-${event.id}`}
                                onClick={() => setEditingId(null)}
                                className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-500 rounded transition-all cursor-pointer"
                                title="Discard edits"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                id={`select-event-${event.id}`}
                                onClick={() => onSelectEvent(event.id)}
                                className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 hover:text-blue-600 text-slate-700 border border-slate-200 rounded font-bold text-[10px] transition-all cursor-pointer"
                              >
                                VIEW LINES
                              </button>
                              <button
                                id={`start-edit-event-${event.id}`}
                                onClick={() => startEdit(event)}
                                className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 border border-slate-200 rounded transition-all cursor-pointer"
                                title="Edit Event Details"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                id={`delete-event-${event.id}`}
                                onClick={() => {
                                  if (confirm(`CRITICAL WARNING: Deleting event ${event.id} will automatically delete all children stone lines and bagging items. Action cannot be undone. Proceed?`)) {
                                    onDeleteEvent(event.id);
                                  }
                                }}
                                className="p-1.5 bg-slate-100 hover:bg-red-50 hover:text-red-600 text-slate-400 border border-slate-200 rounded transition-all cursor-pointer"
                                title="Delete Event & Cascade Children"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      ) : (
                        <button
                          id={`select-event-view-${event.id}`}
                          onClick={() => onSelectEvent(event.id)}
                          className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded font-medium text-[10px] cursor-pointer"
                        >
                          EXPLORE LINES
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
              {events.length === 0 && (
                <tr>
                  <td colSpan={9} className="text-center py-8 text-slate-400 font-mono text-xs">
                    No active production events registered. Use 'Initiate New Event' to get started.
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
