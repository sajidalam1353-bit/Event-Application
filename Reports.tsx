/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  FileSpreadsheet, 
  FileText, 
  Download, 
  Printer, 
  Sparkles,
  Database,
  Layers,
  ArrowUpRight
} from 'lucide-react';

export default function Reports() {
  const triggerDownload = (format: 'excel' | 'csv' | 'pdf', type: string = 'all') => {
    const url = `/api/reports/export/${format}?type=${type}`;
    if (format === 'pdf') {
      window.open(url, '_blank');
    } else {
      window.location.href = url;
    }
  };

  const reportCards = [
    {
      title: 'Master Gemstone & Metals Ledger',
      description: 'Fully formatted corporate ledger containing all stone sizes, carat weights, sourcing routes, target lines, cost values, and fulfillment states.',
      format: 'EXCEL (.xls)',
      badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      actionLabel: 'Export Excel Workbook',
      icon: FileSpreadsheet,
      onClick: () => triggerDownload('excel', 'all')
    },
    {
      title: 'Active Production Events Roster',
      description: 'Clean sequential tabular data tracking every initiated production release, deadlines, assigned PPC managers, priority ratings, and active statuses.',
      format: 'CSV (.csv)',
      badgeColor: 'bg-blue-50 text-blue-700 border-blue-200',
      actionLabel: 'Export Events CSV',
      icon: FileText,
      onClick: () => triggerDownload('csv', 'events')
    },
    {
      title: 'Job Bagging & Kitting Audit Log',
      description: 'Detailed report outlining active jewelry kitting bags, quantities received by metal setters, remaining pendencies, and downstream quality routings.',
      format: 'CSV (.csv)',
      badgeColor: 'bg-purple-50 text-purple-700 border-purple-200',
      actionLabel: 'Export Bagging CSV',
      icon: FileText,
      onClick: () => triggerDownload('csv', 'bagging')
    },
    {
      title: 'Printable Manufacturing Manifest',
      description: 'Generates a beautifully styled, high-contrast, print-optimized document perfect for physical work floor distribution or direct PDF save.',
      format: 'PDF (.pdf)',
      badgeColor: 'bg-rose-50 text-rose-700 border-rose-200',
      actionLabel: 'Generate Print / PDF',
      icon: Printer,
      onClick: () => triggerDownload('pdf', 'all')
    }
  ];

  return (
    <div className="space-y-6" id="reports-module-root">
      {/* Title */}
      <div>
        <h2 className="text-lg font-bold text-slate-850 flex items-center gap-2">
          Enterprise Reporting & Document Audits
        </h2>
        <p className="text-xs text-slate-500">
          Generate, download, or print official production plans, inventory logs, and kitting logs for internal or client review.
        </p>
      </div>

      {/* Grid of Reports */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reportCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div 
              key={idx}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between hover:border-slate-300 hover:shadow-md transition-all duration-200 group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 group-hover:bg-slate-100 transition-all">
                    <Icon className="w-5 h-5 text-blue-600" />
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono border ${card.badgeColor}`}>
                    {card.format}
                  </span>
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-slate-800 group-hover:text-blue-600 transition-all">
                    {card.title}
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed font-sans">
                    {card.description}
                  </p>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100">
                <button
                  id={`report-card-action-${idx}`}
                  onClick={card.onClick}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-slate-55 hover:bg-slate-100 border border-slate-200 text-xs text-slate-700 font-bold rounded-lg transition-all cursor-pointer"
                >
                  <span>{card.actionLabel}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-blue-600 transition-all" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* SharePoint List Architecture & Graph mapping documentation card */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 shadow-sm">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
          <Database className="w-4 h-4 text-blue-600" /> M365 SharePoint List Mapping Specifications
        </h3>
        <p className="text-xs text-slate-500 leading-relaxed font-sans">
          The database backend maps to three standard custom lists created within your organization's Microsoft SharePoint Site. You can provision these automatically using the <strong>M365 Configuration Panel</strong>, or set them up manually using the following field mapping configurations:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[11px] font-mono">
          {/* List 1 */}
          <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-lg space-y-2">
            <div className="text-amber-700 font-bold border-b border-slate-200 pb-1 flex justify-between">
              <span>1. EVENTS LIST</span>
              <span className="text-slate-400 text-[10px]">Title: Event ID</span>
            </div>
            <ul className="space-y-1 text-slate-600">
              <li>• <span className="text-slate-400">Title</span>: Single Line Text</li>
              <li>• <span className="text-slate-400">EventName</span>: Single Line Text</li>
              <li>• <span className="text-slate-400">EventDate</span>: Date & Time</li>
              <li>• <span className="text-slate-400">PPCPerson</span>: Single Line Text</li>
              <li>• <span className="text-slate-400">StoneLineItemsCount</span>: Number</li>
              <li>• <span className="text-slate-400">SystemStatus</span>: Choice</li>
            </ul>
          </div>

          {/* List 2 */}
          <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-lg space-y-2">
            <div className="text-blue-700 font-bold border-b border-slate-200 pb-1 flex justify-between">
              <span>2. LINE ITEMS LIST</span>
              <span className="text-slate-400 text-[10px]">Title: Line ID</span>
            </div>
            <ul className="space-y-1 text-slate-600">
              <li>• <span className="text-slate-400">Title</span>: Single Line Text</li>
              <li>• <span className="text-slate-400">EventID</span>: Single Line Text</li>
              <li>• <span className="text-slate-400">StoneName</span>: Single Line Text</li>
              <li>• <span className="text-slate-400">ShapeSize</span>: Single Line Text</li>
              <li>• <span className="text-slate-400">Weight</span>: Number (decimal)</li>
              <li>• <span className="text-slate-400">Cost</span>: Number (currency)</li>
              <li>• <span className="text-slate-400">RequiredQty</span>: Number</li>
              <li>• <span className="text-slate-400">Source</span>: Choice</li>
            </ul>
          </div>

          {/* List 3 */}
          <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-lg space-y-2">
            <div className="text-purple-700 font-bold border-b border-slate-200 pb-1 flex justify-between">
              <span>3. BAGGING LIST</span>
              <span className="text-slate-400 text-[10px]">Title: Line ID</span>
            </div>
            <ul className="space-y-1 text-slate-600">
              <li>• <span className="text-slate-400">Title</span>: Single Line Text</li>
              <li>• <span className="text-slate-400">EventID</span>: Single Line Text</li>
              <li>• <span className="text-slate-400">StonesReceived</span>: Number</li>
              <li>• <span className="text-slate-400">ForwardStatus</span>: Choice</li>
              <li>• <span className="text-slate-400">BaggingComplete</span>: Yes/No</li>
              <li>• <span className="text-slate-400">Remarks</span>: Multiple Lines Text</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
