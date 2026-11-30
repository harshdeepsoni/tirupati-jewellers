import React from 'react';
import { 
  Download, 
  FileSpreadsheet, 
  Package, 
  ShoppingBag, 
  MessageSquare, 
  TrendingUp, 
  ShieldCheck, 
  Sparkles 
} from 'lucide-react';
import { API_BASE } from '../../config/api';

const REPORTS = [
  {
    type: 'products',
    title: 'Products Catalogue Report',
    description: 'Complete export of all gold and silver items, weight in grams, making charges %, purities, and current stock status.',
    icon: Package,
    color: 'bg-amber-50 text-[#C49338]',
  },
  {
    type: 'inventory',
    title: 'Inventory & Stock Audit',
    description: 'Detailed report of stock quantities, out-of-stock items, and low-stock alert thresholds for physical audit.',
    icon: FileSpreadsheet,
    color: 'bg-emerald-50 text-emerald-800',
  },
  {
    type: 'orders',
    title: 'Cash on Delivery (COD) Orders',
    description: 'All customer order numbers, delivery addresses, items ordered, and locked gold rate prices.',
    icon: ShoppingBag,
    color: 'bg-blue-50 text-blue-800',
  },
  {
    type: 'enquiries',
    title: 'Customer Enquiries & Custom Quotes',
    description: 'Full record of customer queries, phone numbers, custom karigar budget requests, and conversation statuses.',
    icon: MessageSquare,
    color: 'bg-purple-50 text-purple-800',
  },
  {
    type: 'rates_history',
    title: 'Gold & Silver Rate Change History',
    description: 'Historical record of every showroom bhav update with date, time, and admin who published the change.',
    icon: TrendingUp,
    color: 'bg-rose-50 text-rose-800',
  },
];

const ReportsTab = ({ token }) => {
  const handleDownload = async (type, title) => {
    try {
      const res = await fetch(`${API_BASE}/reports/download/${type}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `tirupati_${type}_${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      alert(`Error downloading ${title}`);
    }
  };

  return (
    <div className="space-y-6 text-left">
      
      {/* Header */}
      <div>
        <h2 className="font-serif text-2xl text-[#2D211C] font-normal">
          Business Reports & CSV Data Exports
        </h2>
        <p className="text-xs text-[#74685F] font-light">
          Generate and download instant spreadsheet reports compatible with Excel, Google Sheets, and Tally accounting.
        </p>
      </div>

      {/* Reports Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {REPORTS.map((rep) => {
          const IconComp = rep.icon;
          return (
            <div
              key={rep.type}
              className="bg-white p-6 rounded-2xl border border-[#DDD4C0] shadow-xs flex flex-col justify-between space-y-4 hover:shadow-md transition-shadow"
            >
              <div className="space-y-3">
                <div className={`w-10 h-10 rounded-xl ${rep.color} flex items-center justify-center`}>
                  <IconComp className="w-5 h-5" />
                </div>
                <h3 className="font-serif text-base font-semibold text-[#2D211C]">
                  {rep.title}
                </h3>
                <p className="text-xs text-[#74685F] leading-relaxed font-light">
                  {rep.description}
                </p>
              </div>

              <button
                onClick={() => handleDownload(rep.type, rep.title)}
                className="w-full py-2.5 bg-[#FAF7F0] hover:bg-[#F0E7D6] text-[#2D211C] border border-[#DDD4C0] font-sans text-xs font-semibold rounded-xl transition-colors flex items-center justify-center gap-2"
              >
                <Download className="w-3.5 h-3.5 text-[#C49338]" />
                <span>Export CSV Spreadsheet</span>
              </button>
            </div>
          );
        })}
      </div>

    </div>
  );
};

export default ReportsTab;
