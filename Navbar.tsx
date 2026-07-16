/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Briefcase, 
  Search, 
  Bell, 
  Layers, 
  ShieldAlert, 
  CheckCircle,
  Database,
  User,
  Clock
} from 'lucide-react';
import { UserRole } from '../types';

interface NavbarProps {
  currentRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  searchTerm: string;
  onSearchChange: (val: string) => void;
  unreadCount: number;
  onClearNotifications: () => void;
  useLiveConnection: boolean;
}

export default function Navbar({
  currentRole,
  onRoleChange,
  searchTerm,
  onSearchChange,
  unreadCount,
  onClearNotifications,
  useLiveConnection
}: NavbarProps) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const rolesList: UserRole[] = [
    'Administrator',
    'PPC',
    'Inventory Team',
    'Purchase Team',
    'Production Team',
    'Import Team',
    'Bagging Team',
    'Viewer'
  ];

  return (
    <header className="bg-white border-b border-slate-200 text-slate-800 sticky top-0 z-50 px-6 py-4">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Title and Branding */}
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg shadow-sm">
            <Layers className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900">
              AURUM & CO. <span className="text-slate-400 font-normal">| Enterprise Planning</span>
            </h1>
            <p className="text-[10px] text-slate-500 font-mono tracking-wider">
              PRODUCTION & INVENTORY SUITE
            </p>
          </div>
        </div>

        {/* Global Search */}
        <div className="relative w-full md:w-80">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            id="global-search-input"
            type="text"
            placeholder="Search Event, Stone, Line ID..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full bg-slate-100 border border-slate-200 text-xs rounded-lg pl-9 pr-4 py-2 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all font-sans"
          />
        </div>

        {/* Dynamic Status Dashboard */}
        <div className="flex flex-wrap items-center gap-4 text-xs">
          {/* Real-time Clock */}
          <div className="hidden lg:flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-md text-slate-600 font-mono">
            <Clock className="w-3.5 h-3.5 text-blue-600" />
            <span>{time.toLocaleTimeString()}</span>
          </div>

          {/* Connection Status Badge */}
          <div className={`flex items-center gap-1.5 border px-3 py-1.5 rounded-md font-mono ${
            useLiveConnection 
              ? 'bg-emerald-50 border-emerald-200 text-emerald-700' 
              : 'bg-blue-50 border-blue-200 text-blue-700'
          }`}>
            <Database className="w-3.5 h-3.5" />
            <span>{useLiveConnection ? 'M365 CONNECTED' : 'SHAREPOINT SANDBOX'}</span>
          </div>

          {/* User Role Switcher Dropdown */}
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1 rounded-md">
            <User className="w-3.5 h-3.5 text-slate-500" />
            <select
              id="role-switcher-select"
              value={currentRole}
              onChange={(e) => onRoleChange(e.target.value as UserRole)}
              className="bg-transparent text-slate-800 font-medium focus:outline-none cursor-pointer pr-2 text-xs"
            >
              {rolesList.map((role) => (
                <option key={role} value={role} className="bg-white text-slate-800">
                  {role}
                </option>
              ))}
            </select>
          </div>

          {/* Notification Indicator Bell */}
          <button
            id="clear-notifications-button"
            onClick={onClearNotifications}
            className="relative p-2 rounded-lg bg-slate-50 border border-slate-200 hover:bg-slate-100 transition-all cursor-pointer"
            title="Mark notifications as read"
          >
            <Bell className="w-4 h-4 text-slate-600" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4.5 h-4.5 bg-red-600 border border-white rounded-full text-[9px] font-bold text-white flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
