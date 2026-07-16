/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  JewelleryEvent, 
  LineItem, 
  BaggingItem 
} from '../types';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  AreaChart, 
  Area 
} from 'recharts';
import { 
  AlertTriangle, 
  Sparkles, 
  Package, 
  ShoppingCart, 
  Hammer, 
  PlaneTakeoff, 
  Calendar, 
  TrendingUp, 
  UserCheck 
} from 'lucide-react';

interface DashboardProps {
  events: JewelleryEvent[];
  lineItems: LineItem[];
  bagging: BaggingItem[];
  onSelectEvent: (eventId: string) => void;
}

export default function Dashboard({
  events,
  lineItems,
  bagging,
  onSelectEvent
}: DashboardProps) {

  // AUTOMATED CALCULATIONS & ROLLUPS
  const totalEvents = events.length;
  const inProgressEvents = events.filter(e => e.status === 'In Progress').length;
  const completedEvents = events.filter(e => e.status === 'Completed').length;
  const notStartedEvents = events.filter(e => e.status === 'Not Started').length;

  const totalRequiredQty = lineItems.reduce((sum, l) => sum + l.requiredQty, 0);
  const totalFulfilledQty = lineItems.reduce((sum, l) => sum + l.fulfilledQty, 0);
  const globalCompletionRate = totalRequiredQty > 0 ? Math.round((totalFulfilledQty / totalRequiredQty) * 100) : 0;

  // Days remaining & priority auto-calc
  const calculatedEvents = events.map(event => {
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

    // Calculate completion for this event
    const eventLines = lineItems.filter(l => l.eventId === event.id);
    const req = eventLines.reduce((sum, l) => sum + l.requiredQty, 0);
    const ful = eventLines.reduce((sum, l) => sum + l.fulfilledQty, 0);
    const percent = req > 0 ? Math.round((ful / req) * 100) : 0;

    return {
      ...event,
      daysRemaining: days,
      priority,
      completion: percent,
      linesCount: eventLines.length
    };
  });

  const p0EventsCount = calculatedEvents.filter(e => e.priority === 'P0').length;
  const p1EventsCount = calculatedEvents.filter(e => e.priority === 'P1').length;

  // Pendencies for individual departments
  const pendingInventory = lineItems.filter(l => l.source === 'Inventory' && l.fulfilledQty < l.assignedTarget);
  const pendingPurchase = lineItems.filter(l => l.source === 'Purchase' && l.fulfilledQty < l.assignedTarget);
  const pendingProduction = lineItems.filter(l => l.source === 'Production' && l.fulfilledQty < l.assignedTarget);
  const pendingImport = lineItems.filter(l => l.source === 'Import' && l.fulfilledQty < l.assignedTarget);
  const pendingBagging = bagging.filter(b => !b.baggingComplete);

  // Workload by PPC Person
  const ppcWorkloadMap: { [key: string]: { total: number, completed: number } } = {};
  events.forEach(e => {
    if (!ppcWorkloadMap[e.ppcPerson]) {
      ppcWorkloadMap[e.ppcPerson] = { total: 0, completed: 0 };
    }
    ppcWorkloadMap[e.ppcPerson].total++;
    if (e.status === 'Completed') {
      ppcWorkloadMap[e.ppcPerson].completed++;
    }
  });
  const ppcWorkloadData = Object.entries(ppcWorkloadMap).map(([name, stats]) => ({
    name,
    Events: stats.total,
    Completed: stats.completed,
    Pending: stats.total - stats.completed
  }));

  // Recharts: Priority distribution
  const priorityDistribution = [
    { name: 'P0 (<=20d)', value: p0EventsCount, color: '#f87171' },
    { name: 'P1 (21-25d)', value: calculatedEvents.filter(e => e.priority === 'P1').length, color: '#fb923c' },
    { name: 'P2 (26-35d)', value: calculatedEvents.filter(e => e.priority === 'P2').length, color: '#facc15' },
    { name: 'P3 (36-49d)', value: calculatedEvents.filter(e => e.priority === 'P3').length, color: '#60a5fa' },
    { name: 'P4 (50d+)', value: calculatedEvents.filter(e => e.priority === 'P4').length, color: '#4ade80' }
  ].filter(p => p.value > 0);

  // Recharts: Source Distribution of stones
  const sourceSharesMap = { Inventory: 0, Purchase: 0, Production: 0, Import: 0 };
  lineItems.forEach(l => {
    sourceSharesMap[l.source] = (sourceSharesMap[l.source] || 0) + l.requiredQty;
  });
  const sourceSharesData = Object.entries(sourceSharesMap).map(([source, val]) => ({
    name: source,
    Quantity: val
  }));

  const sourceColors = {
    Inventory: '#fbbf24',
    Purchase: '#60a5fa',
    Production: '#f87171',
    Import: '#c084fc'
  };

  return (
    <div className="space-y-6 text-slate-800 pb-12" id="dashboard-root-panel">
      {/* Dynamic Key Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {/* Total Events */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">TOTAL EVENTS</span>
            <Calendar className="w-4 h-4 text-slate-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-slate-900">{totalEvents}</span>
            <span className="text-[10px] text-emerald-600 font-mono font-bold">LIVE</span>
          </div>
        </div>

        {/* Global Completion % */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">COMPLETION %</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono text-emerald-600">{globalCompletionRate}%</span>
            </div>
            <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2 overflow-hidden">
              <div 
                className="bg-emerald-500 h-full rounded-full transition-all duration-500" 
                style={{ width: `${globalCompletionRate}%` }}
              />
            </div>
          </div>
        </div>

        {/* P0 / P1 Alarms */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col justify-between col-span-2 md:col-span-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">CRITICAL EVENTS</span>
            <AlertTriangle className="w-4 h-4 text-red-500 animate-pulse" />
          </div>
          <div className="mt-2 flex items-center gap-3">
            <div className="bg-red-50 border border-red-200 px-2 py-1 rounded">
              <span className="text-sm text-red-700 font-bold font-mono">P0: {p0EventsCount}</span>
            </div>
            <div className="bg-amber-50 border border-amber-200 px-2 py-1 rounded">
              <span className="text-sm text-amber-700 font-bold font-mono">P1: {p1EventsCount}</span>
            </div>
          </div>
        </div>

        {/* Pending Sourcing (Inventory & Purchase) */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">PENDING SOURCING</span>
            <ShoppingCart className="w-4 h-4 text-blue-600" />
          </div>
          <div className="mt-2 flex items-center gap-3">
            <div>
              <span className="text-xl font-bold font-mono block text-slate-950">{pendingInventory.length + pendingPurchase.length}</span>
              <span className="text-[10px] text-slate-400 font-mono">Lines</span>
            </div>
            <div className="text-[10px] text-slate-500 font-mono space-y-0.5 border-l border-slate-200 pl-2">
              <div>Stock: {pendingInventory.length}</div>
              <div>Buy: {pendingPurchase.length}</div>
            </div>
          </div>
        </div>

        {/* Pending Slicing (Production & Import) */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">PROCESSING</span>
            <Hammer className="w-4 h-4 text-purple-600" />
          </div>
          <div className="mt-2 flex items-center gap-3">
            <div>
              <span className="text-xl font-bold font-mono block text-slate-950">{pendingProduction.length + pendingImport.length}</span>
              <span className="text-[10px] text-slate-400 font-mono">Lines</span>
            </div>
            <div className="text-[10px] text-slate-500 font-mono space-y-0.5 border-l border-slate-200 pl-2">
              <div>Mfg: {pendingProduction.length}</div>
              <div>Imp: {pendingImport.length}</div>
            </div>
          </div>
        </div>

        {/* Bagging Pendency */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">BAGGING PENDENCY</span>
            <Sparkles className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-indigo-600">{pendingBagging.length}</span>
            <span className="text-[10px] text-slate-500 font-mono">Bags Left</span>
          </div>
        </div>
      </div>

      {/* Visual Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Priorities Distribution Chart */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <h2 className="text-xs font-bold tracking-wider text-slate-700 uppercase mb-4 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-red-500" /> EVENT PRIORITY DISTRIBUTION
          </h2>
          <div className="h-60 flex items-center justify-center">
            {priorityDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={priorityDistribution}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {priorityDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px' }}
                    itemStyle={{ color: '#0f172a' }}
                  />
                  <Legend 
                    layout="horizontal" 
                    verticalAlign="bottom" 
                    align="center"
                    wrapperStyle={{ fontSize: '11px', paddingTop: '10px', color: '#475569' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <span className="text-xs text-slate-500">No events found</span>
            )}
          </div>
        </div>

        {/* Gem Sourcing Allocations Chart */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <h2 className="text-xs font-bold tracking-wider text-slate-700 uppercase mb-4 flex items-center gap-1.5">
            <Package className="w-3.5 h-3.5 text-blue-600" /> GEMSTONE SOURCING ALLOCATIONS
          </h2>
          <div className="h-60">
            {sourceSharesData.some(d => d.Quantity > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sourceSharesData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px' }}
                    itemStyle={{ color: '#0f172a' }}
                  />
                  <Bar dataKey="Quantity" radius={[4, 4, 0, 0]}>
                    {sourceSharesData.map((entry, idx) => (
                      <Cell 
                        key={`cell-${idx}`} 
                        fill={sourceColors[entry.name as keyof typeof sourceColors] || '#f59e0b'} 
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-500">No sourcing lines allocated</div>
            )}
          </div>
        </div>

        {/* PPC Workload Chart */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <h2 className="text-xs font-bold tracking-wider text-slate-700 uppercase mb-4 flex items-center gap-1.5">
            <UserCheck className="w-3.5 h-3.5 text-indigo-600" /> WORKLOAD BY PPC LEAD
          </h2>
          <div className="h-60">
            {ppcWorkloadData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ppcWorkloadData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }} stackOffset="expand">
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px' }}
                    itemStyle={{ color: '#0f172a' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Bar dataKey="Completed" stackId="a" fill="#10b981" />
                  <Bar dataKey="Pending" stackId="a" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-500">No events registered</div>
            )}
          </div>
        </div>
      </div>

      {/* Critical Upcoming Events Ledger */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <h2 className="text-xs font-bold tracking-wider text-slate-700 uppercase mb-4 flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5 text-blue-600" /> CRITICAL UPCOMING EVENTS LEDGER
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-[10px] text-slate-500 uppercase font-bold tracking-wider bg-slate-50/70">
                <th className="p-3 pr-4">Event ID</th>
                <th className="p-3">Event Name</th>
                <th className="p-3">Target Date</th>
                <th className="p-3 text-center">Days Remaining</th>
                <th className="p-3 text-center">Priority</th>
                <th className="p-3">PPC Person</th>
                <th className="p-3 text-right">Completion %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {calculatedEvents.map((event) => {
                const isP0 = event.priority === 'P0';
                return (
                  <tr 
                    key={event.id} 
                    onClick={() => onSelectEvent(event.id)}
                    className="hover:bg-slate-50/80 cursor-pointer transition-all border-b border-slate-100"
                  >
                    <td className="p-3 pr-4 font-mono font-bold text-slate-600">{event.id}</td>
                    <td className="p-3 font-semibold text-slate-900">{event.name}</td>
                    <td className="p-3 text-slate-600 font-mono">{event.date}</td>
                    <td className="p-3 text-center">
                      <span className={`font-mono px-2 py-0.5 rounded text-[11px] ${
                        event.daysRemaining <= 10 
                          ? 'bg-rose-50 text-rose-700 border border-rose-200 font-bold' 
                          : 'text-slate-600'
                      }`}>
                        {event.daysRemaining} days
                      </span>
                    </td>
                    <td className="p-3 text-center">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono ${
                        event.priority === 'P0' 
                          ? 'bg-red-600 text-white shadow-xs' 
                          : event.priority === 'P1'
                          ? 'bg-amber-500 text-white'
                          : event.priority === 'P2'
                          ? 'bg-yellow-500 text-slate-900'
                          : 'bg-slate-200 text-slate-700'
                      }`}>
                        {event.priority}
                      </span>
                    </td>
                    <td className="p-3 text-slate-600">{event.ppcPerson}</td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <span className="font-mono text-slate-900 font-bold">{event.completion}%</span>
                        <div className="w-16 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${event.completion === 100 ? 'bg-emerald-500' : 'bg-blue-600'}`} 
                            style={{ width: `${event.completion}%` }}
                          />
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {events.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center py-6 text-slate-400 text-xs font-mono">
                    No events registered.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Sourcing Pendency & Bagging Logs Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sourcing Pendency Ledger */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <h3 className="text-xs font-bold tracking-wider text-slate-700 uppercase mb-4 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <ShoppingCart className="w-3.5 h-3.5 text-blue-600" /> CRITICAL SOURCING PENDENCY
            </span>
            <span className="bg-blue-50 text-blue-700 text-[10px] px-2 py-0.5 rounded font-mono font-bold border border-blue-100">
              {pendingInventory.length + pendingPurchase.length + pendingProduction.length + pendingImport.length} Items
            </span>
          </h3>
          <div className="overflow-y-auto max-h-72">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[9px] text-slate-500 uppercase font-bold tracking-wider bg-slate-50/50">
                  <th className="p-2">Line ID</th>
                  <th className="p-2">Stone</th>
                  <th className="p-2">Source</th>
                  <th className="p-2 text-right">Required</th>
                  <th className="p-2 text-right">Fulfilled</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                {lineItems.filter(l => l.fulfilledQty < l.assignedTarget).slice(0, 8).map((line) => {
                  const sourceColor = sourceColors[line.source as keyof typeof sourceColors] || '#f59e0b';
                  return (
                    <tr key={line.id} className="hover:bg-slate-50 border-b border-slate-100">
                      <td className="p-2.5 font-mono font-bold text-slate-500">{line.id}</td>
                      <td className="p-2.5 font-medium text-slate-900">{line.stoneName}</td>
                      <td className="p-2.5">
                        <span 
                          className="px-1.5 py-0.5 rounded text-[9px] font-bold font-mono"
                          style={{ backgroundColor: `${sourceColor}10`, color: sourceColor, border: `1px solid ${sourceColor}30` }}
                        >
                          {line.source.toUpperCase()}
                        </span>
                      </td>
                      <td className="p-2.5 text-right font-mono text-slate-500">{line.requiredQty}</td>
                      <td className="p-2.5 text-right font-mono text-blue-600 font-bold">{line.fulfilledQty}</td>
                    </tr>
                  );
                })}
                {lineItems.filter(l => l.fulfilledQty < l.assignedTarget).length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-center py-6 text-slate-400 text-xs font-mono">
                      All sourcing goals fulfilled!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Bagging Operations Queue */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <h3 className="text-xs font-bold tracking-wider text-slate-700 uppercase mb-4 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Package className="w-3.5 h-3.5 text-indigo-600" /> BAGGING OPERATIONS QUEUE
            </span>
            <span className="bg-indigo-50 text-indigo-700 text-[10px] px-2 py-0.5 rounded font-mono font-bold border border-indigo-100">
              {pendingBagging.length} Pending Bags
            </span>
          </h3>
          <div className="overflow-y-auto max-h-72">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[9px] text-slate-500 uppercase font-bold tracking-wider bg-slate-50/50">
                  <th className="p-2">Line ID</th>
                  <th className="p-2">Stone</th>
                  <th className="p-2 text-center">Status</th>
                  <th className="p-2 text-right">Required</th>
                  <th className="p-2 text-right">Received</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                {bagging.slice(0, 8).map((bag) => (
                  <tr key={bag.lineId} className="hover:bg-slate-50 border-b border-slate-100">
                    <td className="p-2.5 font-mono font-bold text-slate-500">{bag.lineId}</td>
                    <td className="p-2.5 font-medium text-slate-900">{bag.stoneName}</td>
                    <td className="p-2.5 text-center">
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold font-mono ${
                        bag.baggingComplete 
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}>
                        {bag.baggingComplete ? 'BAGGED' : 'PENDING'}
                      </span>
                    </td>
                    <td className="p-2.5 text-right font-mono text-slate-500">{bag.targetQty}</td>
                    <td className="p-2.5 text-right font-mono text-indigo-600 font-bold">{bag.stonesReceived}</td>
                  </tr>
                ))}
                {bagging.length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-center py-6 text-slate-400 text-xs font-mono">
                      No bagging line items found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
