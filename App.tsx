/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  AppState, 
  UserRole, 
  SharePointConfig 
} from './types';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import EventSetup from './components/EventSetup';
import LineItemMaster from './components/LineItemMaster';
import ExecutionModules from './components/ExecutionModules';
import BaggingModule from './components/BaggingModule';
import Reports from './components/Reports';
import M365Config from './components/M365Config';

import { 
  LayoutDashboard, 
  CalendarRange, 
  Layers3, 
  Workflow, 
  Sparkles, 
  FileSpreadsheet, 
  Settings, 
  AlertTriangle,
  User,
  X
} from 'lucide-react';

export default function App() {
  const [currentRole, setCurrentRole] = useState<UserRole>('Administrator');
  const [activeTab, setActiveTab] = useState<'dashboard' | 'events' | 'lines' | 'execution' | 'bagging' | 'reports' | 'config'>('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);

  // Global state synced with server db
  const [state, setState] = useState<AppState>({
    events: [],
    lineItems: [],
    bagging: [],
    notifications: [],
    config: {
      tenantId: '',
      clientId: '',
      clientSecret: '',
      siteId: '',
      eventsListId: '',
      lineItemsListId: '',
      baggingListId: '',
      useLiveConnection: false
    }
  });

  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Fetch full DB state from backend server
  const fetchState = async () => {
    try {
      const response = await fetch('/api/state');
      if (!response.ok) {
        throw new Error('Failed to retrieve active state from Express database server.');
      }
      const data = await response.json();
      setState(data);
    } catch (err: any) {
      setErrorMsg(err.message || 'Server connection error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchState();
    // Poll state every 15 seconds to simulate multiple concurrent users syncing automatically
    const pollInterval = setInterval(fetchState, 15000);
    return () => clearInterval(pollInterval);
  }, []);

  // API wrappers to mutate state
  const handleAddEvent = async (eventData: any) => {
    const response = await fetch('/api/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(eventData)
    });
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error || 'Failed to create event');
    }
    await fetchState();
  };

  const handleUpdateEvent = async (id: string, eventData: any) => {
    const response = await fetch(`/api/events/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(eventData)
    });
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error || 'Failed to update event');
    }
    await fetchState();
  };

  const handleDeleteEvent = async (id: string) => {
    const response = await fetch(`/api/events/${id}`, {
      method: 'DELETE'
    });
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error || 'Failed to delete event');
    }
    if (selectedEventId === id) {
      setSelectedEventId(null);
    }
    await fetchState();
  };

  const handleUpdateLineItem = async (id: string, lineData: any) => {
    const response = await fetch(`/api/lineitems/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(lineData)
    });
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error || 'Failed to update line item');
    }
    await fetchState();
  };

  const handleUpdateFulfilledQty = async (id: string, fulfilledQty: number, remarks: string) => {
    const response = await fetch(`/api/lineitems/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fulfilledQty, remarks })
    });
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error || 'Failed to update fulfilled quantity');
    }
    await fetchState();
  };

  const handleUpdateBagging = async (lineId: string, baggingData: any) => {
    const response = await fetch(`/api/bagging/${lineId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(baggingData)
    });
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error || 'Failed to update bagging status');
    }
    await fetchState();
  };

  const handleClearNotifications = async () => {
    await fetch('/api/notifications/read', { method: 'POST' });
    await fetchState();
  };

  const handleUpdateConfig = async (newConfig: SharePointConfig) => {
    const response = await fetch('/api/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newConfig)
    });
    if (!response.ok) {
      throw new Error('Failed to update credentials endpoints');
    }
    await fetchState();
  };

  // GLOBAL SEARCH FILTER (Applies search parameter globally across matching states)
  // Search matches: Event ID, Event Name, PPC, Stone Name, Line ID
  const searchLower = searchTerm.toLowerCase().trim();
  
  const filteredEvents = searchLower 
    ? state.events.filter(e => 
        e.id.toLowerCase().includes(searchLower) ||
        e.name.toLowerCase().includes(searchLower) ||
        e.ppcPerson.toLowerCase().includes(searchLower)
      )
    : state.events;

  const filteredLineItems = searchLower
    ? state.lineItems.filter(l => 
        l.id.toLowerCase().includes(searchLower) ||
        l.eventId.toLowerCase().includes(searchLower) ||
        l.stoneName.toLowerCase().includes(searchLower) ||
        (l.remarks && l.remarks.toLowerCase().includes(searchLower))
      )
    : state.lineItems;

  const filteredBagging = searchLower
    ? state.bagging.filter(b => 
        b.lineId.toLowerCase().includes(searchLower) ||
        b.eventId.toLowerCase().includes(searchLower) ||
        b.eventName.toLowerCase().includes(searchLower) ||
        b.stoneName.toLowerCase().includes(searchLower)
      )
    : state.bagging;

  // Unread notifications count
  const unreadCount = state.notifications.filter(n => !n.isRead).length;

  const handleSelectEventFromDashboard = (eventId: string) => {
    setSelectedEventId(eventId);
    setActiveTab('lines');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center text-slate-600 font-mono space-y-4">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs uppercase tracking-wider">Establishing Connection to Aurum Database Gateway...</p>
      </div>
    );
  }

  const sidebarItems = [
    { id: 'dashboard', label: 'Overall Dashboard', icon: LayoutDashboard },
    { id: 'events', label: 'Event Master Setup', icon: CalendarRange },
    { id: 'lines', label: 'Line Item Specifications', icon: Layers3 },
    { id: 'execution', label: 'Sourcing & Execution', icon: Workflow },
    { id: 'bagging', label: 'Bagging & Job Bags', icon: Sparkles },
    { id: 'reports', label: 'Exports & Manifests', icon: FileSpreadsheet },
    { id: 'config', label: 'M365 SharePoint Config', icon: Settings },
  ] as const;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col selection:bg-blue-600 selection:text-white">
      {/* System Header / Navbar */}
      <Navbar
        currentRole={currentRole}
        onRoleChange={setCurrentRole}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        unreadCount={unreadCount}
        onClearNotifications={handleClearNotifications}
        useLiveConnection={state.config.useLiveConnection}
      />

      {/* Main layout container */}
      <div className="flex-1 max-w-7xl w-full mx-auto flex flex-col lg:flex-row min-h-0">
        {/* Responsive Left Navigation Rail / Top Tab bar */}
        <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-slate-800 bg-slate-900 py-2 lg:py-6 lg:pr-6 lg:pl-4">
          {/* Active Role Indicator */}
          <div className="hidden lg:flex items-center gap-2 px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg mb-6 font-mono text-xs text-slate-300">
            <User className="w-4 h-4 text-blue-500" />
            <div>
              <span className="block text-[9px] text-slate-500 font-bold uppercase">SECURED ROLE SESSION</span>
              <span className="font-bold text-slate-200">{currentRole}</span>
            </div>
          </div>

          <nav className="flex lg:flex-col overflow-x-auto lg:overflow-visible gap-1 scrollbar-none px-4 lg:px-0">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  id={`nav-item-${item.id}`}
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2.5 px-4 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer shrink-0 ${
                    isActive 
                      ? 'bg-blue-600 text-white font-bold' 
                      : 'text-slate-400 hover:text-white hover:bg-slate-800 border border-transparent'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Content Panel */}
        <main className="flex-1 p-4 lg:p-6 lg:pl-10 overflow-y-auto">
          {errorMsg && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-6 text-xs flex justify-between items-center font-mono">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
              <button onClick={() => setErrorMsg(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Search notification alert */}
          {searchTerm && (
            <div className="bg-white border border-slate-200 px-4 py-2 rounded-lg text-xs font-mono text-slate-600 mb-6 flex justify-between items-center">
              <span>ACTIVE GLOBAL SEARCH CRITERIA: "{searchTerm}"</span>
              <button 
                id="clear-search-trigger"
                onClick={() => setSearchTerm('')} 
                className="text-blue-600 hover:text-blue-700 font-bold uppercase text-[10px]"
              >
                Clear Filters
              </button>
            </div>
          )}

          {/* Dynamic Tab Mounting */}
          {activeTab === 'dashboard' && (
            <Dashboard
              events={filteredEvents}
              lineItems={filteredLineItems}
              bagging={filteredBagging}
              onSelectEvent={handleSelectEventFromDashboard}
            />
          )}

          {activeTab === 'events' && (
            <EventSetup
              events={filteredEvents}
              currentRole={currentRole}
              onAddEvent={handleAddEvent}
              onUpdateEvent={handleUpdateEvent}
              onDeleteEvent={handleDeleteEvent}
              onSelectEvent={setSelectedEventId}
            />
          )}

          {activeTab === 'lines' && (
            <LineItemMaster
              events={state.events}
              selectedEventId={selectedEventId}
              onSelectEvent={setSelectedEventId}
              lineItems={filteredLineItems}
              currentRole={currentRole}
              onUpdateLineItem={handleUpdateLineItem}
            />
          )}

          {activeTab === 'execution' && (
            <ExecutionModules
              events={state.events}
              lineItems={filteredLineItems}
              currentRole={currentRole}
              onUpdateFulfilledQty={handleUpdateFulfilledQty}
            />
          )}

          {activeTab === 'bagging' && (
            <BaggingModule
              bagging={filteredBagging}
              currentRole={currentRole}
              onUpdateBagging={handleUpdateBagging}
            />
          )}

          {activeTab === 'reports' && (
            <Reports />
          )}

          {activeTab === 'config' && (
            <M365Config
              config={state.config}
              onUpdateConfig={handleUpdateConfig}
            />
          )}
        </main>
      </div>

      {/* System Footer bar */}
      <footer className="border-t border-slate-200 bg-white text-slate-400 text-[10px] font-mono text-center py-4">
        <p>© 2026 Aurum Jewellery Manufacturing Corp. M365 SharePoint Integrator. All Rights Reserved.</p>
      </footer>
    </div>
  );
}
