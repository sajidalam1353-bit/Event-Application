/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { SharePointConfig } from '../types';
import { 
  Database, 
  Key, 
  Settings, 
  CheckCircle, 
  AlertTriangle, 
  Activity, 
  HelpCircle,
  Copy,
  Plus
} from 'lucide-react';

interface M365ConfigProps {
  config: SharePointConfig;
  onUpdateConfig: (newConfig: SharePointConfig) => Promise<void>;
}

export default function M365Config({
  config,
  onUpdateConfig
}: M365ConfigProps) {
  const [tenantId, setTenantId] = useState(config.tenantId || '');
  const [clientId, setClientId] = useState(config.clientId || '');
  const [clientSecret, setClientSecret] = useState(config.clientSecret || '');
  const [siteId, setSiteId] = useState(config.siteId || '');
  
  const [useLive, setUseLive] = useState(config.useLiveConnection);
  const [provisionStatus, setProvisionStatus] = useState<string | null>(null);
  const [provisionError, setProvisionError] = useState<string | null>(null);
  const [isProvisioning, setIsProvisioning] = useState(false);

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await onUpdateConfig({
        tenantId,
        clientId,
        clientSecret,
        siteId,
        eventsListId: config.eventsListId || 'Events',
        lineItemsListId: config.lineItemsListId || 'LineItems',
        baggingListId: config.baggingListId || 'Bagging',
        useLiveConnection: useLive
      });
      alert('Microsoft Entra ID / SharePoint configuration successfully updated!');
    } catch (err: any) {
      alert(err.message || 'Failed to update config');
    }
  };

  const handleToggleConnectionMode = async (mode: boolean) => {
    setUseLive(mode);
    try {
      await onUpdateConfig({
        ...config,
        useLiveConnection: mode
      });
    } catch (err: any) {
      alert(err.message || 'Failed to toggle mode');
    }
  };

  const handleProvisionLists = async () => {
    if (!tenantId || !clientId || !clientSecret || !siteId) {
      setProvisionError('You must fill out Tenant ID, Client ID, Client Secret, and SharePoint Site ID to establish a connection first.');
      return;
    }

    setIsProvisioning(true);
    setProvisionStatus(null);
    setProvisionError(null);

    try {
      const response = await fetch('/api/sharepoint/provision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tenantId, clientId, clientSecret, siteId })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Provisioning failed');
      }

      setProvisionStatus(data.message || 'SharePoint lists provisioned successfully!');
      
      // Auto save the new mock or live list IDs returned by Graph
      await onUpdateConfig({
        tenantId,
        clientId,
        clientSecret,
        siteId,
        eventsListId: data.lists.events,
        lineItemsListId: data.lists.lineItems,
        baggingListId: data.lists.bagging,
        useLiveConnection: true
      });
      setUseLive(true);
    } catch (err: any) {
      setProvisionError(err.message || 'Failed to authenticate with Microsoft Graph API');
    } finally {
      setIsProvisioning(false);
    }
  };

  return (
    <div className="space-y-6" id="m365-config-root">
      {/* Title */}
      <div>
        <h2 className="text-lg font-bold text-slate-850 flex items-center gap-2">
          M365 Integration & Entra ID Gateways
        </h2>
        <p className="text-xs text-slate-500">
          Govern connection endpoints linking the production planner to corporate Microsoft SharePoint Online lists.
        </p>
      </div>

      {/* Mode Selector and General Info Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Connection Toggle */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 col-span-1 shadow-sm">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-blue-600" /> Gateway Connection Mode
          </h3>

          <p className="text-xs text-slate-500 leading-relaxed font-sans">
            Select whether the master ledger fetches live rows from your Microsoft 365 environment or operates under a secure sandbox simulation.
          </p>

          <div className="space-y-3 pt-2">
            <button
              id="toggle-mode-sandbox"
              onClick={() => handleToggleConnectionMode(false)}
              className={`w-full flex items-center justify-between p-3.5 rounded-lg border text-left cursor-pointer transition-all ${
                !config.useLiveConnection 
                  ? 'bg-amber-50/50 border-amber-500 text-amber-800 font-bold' 
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              <div>
                <span className="text-xs block">Active Sandbox Simulator</span>
                <span className="text-[10px] text-slate-400 font-normal">Full-fidelity mock SharePoint List environment.</span>
              </div>
              <CheckCircle className={`w-4 h-4 shrink-0 ${!config.useLiveConnection ? 'opacity-100 text-amber-600' : 'opacity-0'}`} />
            </button>

            <button
              id="toggle-mode-live"
              onClick={() => handleToggleConnectionMode(true)}
              className={`w-full flex items-center justify-between p-3.5 rounded-lg border text-left cursor-pointer transition-all ${
                config.useLiveConnection 
                  ? 'bg-emerald-50/50 border-emerald-500 text-emerald-800 font-bold' 
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              <div>
                <span className="text-xs block">M365 SharePoint List Connect</span>
                <span className="text-[10px] text-slate-400 font-normal">Real-time calls mapped to Microsoft Graph API.</span>
              </div>
              <CheckCircle className={`w-4 h-4 shrink-0 ${config.useLiveConnection ? 'opacity-100 text-emerald-600' : 'opacity-0'}`} />
            </button>
          </div>

          <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg flex items-start gap-2.5 text-[10px] text-slate-600 font-mono">
            <Settings className="w-4 h-4 text-slate-400 shrink-0 mt-0.5 animate-spin" />
            <div>
              <span>GATEWAY VERIFICATION: </span>
              <span className={config.useLiveConnection ? 'text-emerald-700 font-bold' : 'text-amber-700 font-bold'}>
                {config.useLiveConnection ? 'ONLINE (MS GRAPH SYNC ENABLED)' : 'LOCAL SIMULATION ENGINE (STANDBY)'}
              </span>
            </div>
          </div>
        </div>

        {/* Credentials Form */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 col-span-2 shadow-sm">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
            <Key className="w-4 h-4 text-blue-600" /> Entra ID / Graph API Client Credentials
          </h3>

          <form onSubmit={handleSaveConfig} className="space-y-4 text-xs font-mono">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Tenant ID */}
              <div className="space-y-1">
                <label htmlFor="tenant-id-input" className="block text-[10px] font-bold text-slate-600 uppercase">
                  Azure AD / Tenant ID
                </label>
                <input
                  id="tenant-id-input"
                  type="text"
                  placeholder="e.g. 72f988bf-86f1-41af-91ab-2d7cd011db47"
                  value={tenantId}
                  onChange={(e) => setTenantId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                />
              </div>

              {/* Client ID */}
              <div className="space-y-1">
                <label htmlFor="client-id-input" className="block text-[10px] font-bold text-slate-600 uppercase">
                  Application / Client ID
                </label>
                <input
                  id="client-id-input"
                  type="text"
                  placeholder="e.g. 1f89cd03-87f5-4423-88bb-5d1c01e23a49"
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                />
              </div>

              {/* Client Secret */}
              <div className="space-y-1">
                <label htmlFor="client-secret-input" className="block text-[10px] font-bold text-slate-600 uppercase">
                  Application Client Secret
                </label>
                <input
                  id="client-secret-input"
                  type="password"
                  placeholder="••••••••••••••••••••••••••••••••"
                  value={clientSecret}
                  onChange={(e) => setClientSecret(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                />
              </div>

              {/* SharePoint Site ID */}
              <div className="space-y-1">
                <label htmlFor="site-id-input" className="block text-[10px] font-bold text-slate-600 uppercase">
                  SharePoint Site ID Mapping
                </label>
                <input
                  id="site-id-input"
                  type="text"
                  placeholder="e.g. company.sharepoint.com,d8213-3a1e,19ab23"
                  value={siteId}
                  onChange={(e) => setSiteId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                />
              </div>
            </div>

            {provisionError && (
              <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{provisionError}</span>
              </div>
            )}

            {provisionStatus && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 p-3 rounded-lg flex items-start gap-2.5">
                <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{provisionStatus}</span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-2 pt-2">
              <button
                id="save-credentials-button"
                type="submit"
                className="px-4 py-2 bg-slate-100 border border-slate-200 hover:bg-slate-200 text-slate-700 font-bold rounded-lg transition-all cursor-pointer"
              >
                SAVE ENDPOINTS
              </button>

              <button
                id="provision-sharepoint-lists"
                type="button"
                onClick={handleProvisionLists}
                disabled={isProvisioning}
                className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shadow-sm"
              >
                {isProvisioning ? (
                  <span>PROVISIONING IN PROGRESS...</span>
                ) : (
                  <>
                    <Database className="w-4 h-4 text-white" />
                    <span>PROVISION SHAREPOINT LIST SCHEMA</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Azure Application Registration Onboarding Checklist */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 shadow-sm">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
          <HelpCircle className="w-4 h-4 text-blue-600" /> Active M365 Setup & Application Registration Guide
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-slate-600 leading-relaxed font-sans">
          <div className="space-y-2">
            <h4 className="font-bold text-slate-800">Step 1: Entra ID Portal App Registration</h4>
            <p>
              Navigate to the <strong>Microsoft Entra Admin Center</strong>, expand <em>Applications</em> and click <strong>App registrations</strong>. Add a <em>New registration</em>. Set the name to "Jewellery Production Planner", select single-tenant mode, and click register.
            </p>
            <h4 className="font-bold text-slate-800 mt-3">Step 2: Generate Secret Keys</h4>
            <p>
              Under <strong>Certificates & secrets</strong>, navigate to the <em>Client secrets</em> tab. Add a <em>New client secret</em>. Copy the secret value immediately (it will be permanently hidden after navigation). Paste this value into the <strong>Application Client Secret</strong> field above.
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-slate-800">Step 3: Map API Graph Permissions</h4>
            <p>
              Under <strong>API permissions</strong>, select <em>Add a permission</em> and click <strong>Microsoft Graph</strong>. Select <strong>Application permissions</strong> (as we operate on a secure daemon proxy server). Grant the following permissions:
            </p>
            <ul className="list-disc pl-4 space-y-1 text-[11px] font-mono text-blue-600 font-bold">
              <li>• Sites.ReadWrite.All (Accesses and creates SharePoint Lists)</li>
              <li>• Directory.Read.All (Resolves organization directory links)</li>
            </ul>
            <p className="text-[10px] text-slate-400 italic mt-1 font-sans">
              * Note: You must select "Grant admin consent for [Your Tenant]" in Entra ID to authorize these scopes.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
