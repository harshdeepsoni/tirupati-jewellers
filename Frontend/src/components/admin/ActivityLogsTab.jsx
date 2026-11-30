import React, { useState, useEffect } from 'react';
import { 
  History, 
  Search, 
  Filter, 
  Clock, 
  User, 
  ShieldAlert, 
  RefreshCw 
} from 'lucide-react';
import { API_BASE } from '../../config/api';

const ActivityLogsTab = ({ token }) => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionFilter, setActionFilter] = useState('all');
  const [search, setSearch] = useState('');

  const fetchLogs = async () => {
    setLoading(true);
    try {
      let url = `${API_BASE}/activity-logs?limit=100`;
      if (actionFilter !== 'all') url += `&action=${actionFilter}`;
      if (search) url += `&search=${encodeURIComponent(search)}`;

      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (json.success) {
        setLogs(json.logs || []);
      }
    } catch (err) {
      console.warn('Error fetching activity logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [actionFilter]);

  return (
    <div className="space-y-6 text-left">
      
      {/* Header */}
      <div>
        <h2 className="font-serif text-2xl text-[#2D211C] font-normal">
          Security & Admin Audit Activity Logs
        </h2>
        <p className="text-xs text-[#74685F] font-light">
          Immutable audit record tracking every rate modification, product change, theme publish, and staff operation.
        </p>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-[#DDD4C0] shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto">
          {[
            { id: 'all', label: 'All Activities' },
            { id: 'RATE_UPDATE', label: 'Rate Changes' },
            { id: 'PRODUCT_CREATE', label: 'Product Creations' },
            { id: 'PRODUCT_UPDATE', label: 'Product Updates' },
            { id: 'THEME_UPDATE', label: 'Theme Publishes' },
            { id: 'HOMEPAGE_UPDATE', label: 'Homepage Edits' },
            { id: 'STOCK_UPDATE', label: 'Stock Updates' },
          ].map((act) => (
            <button
              key={act.id}
              onClick={() => setActionFilter(act.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                actionFilter === act.id
                  ? 'bg-[#1A3025] text-[#E8DFC8]'
                  : 'bg-[#FAF7F0] text-[#5A4F46] hover:bg-neutral-100'
              }`}
            >
              {act.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-[#8C7E72] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search action or target..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchLogs()}
            className="w-full pl-9 pr-3 py-1.5 bg-[#FAF7F0] border border-[#DDD4C0] rounded-xl text-xs"
          />
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-white rounded-2xl border border-[#DDD4C0] overflow-hidden shadow-xs">
        {loading ? (
          <div className="py-20 text-center text-sm text-[#74685F]">Loading audit logs...</div>
        ) : logs.length === 0 ? (
          <div className="py-20 text-center text-sm text-[#74685F]">No activity logs found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#FAF7F0] border-b border-[#DDD4C0] text-[#5A4F46] font-semibold uppercase text-[10px]">
                <tr>
                  <th className="p-4">Timestamp</th>
                  <th className="p-4">Admin User</th>
                  <th className="p-4">Operation</th>
                  <th className="p-4">Target / Entity</th>
                  <th className="p-4">IP Address</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0E7D6]">
                {logs.map((log) => (
                  <tr key={log._id} className="hover:bg-[#FAF7F0]/40">
                    <td className="p-4 text-[#8C7E72] text-[11px] whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleString('en-IN')}
                    </td>
                    <td className="p-4 font-semibold text-[#2D211C]">
                      {log.adminName}
                    </td>
                    <td className="p-4 font-mono font-medium text-xs text-[#1A3025]">
                      <span className="px-2 py-0.5 bg-[#FAF7F0] rounded border border-[#DDD4C0]">
                        {log.action}
                      </span>
                    </td>
                    <td className="p-4 font-medium text-[#2D211C]">
                      {log.target}
                    </td>
                    <td className="p-4 font-mono text-[#8C7E72] text-[10px]">
                      {log.ipAddress || 'Localhost'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
};

export default ActivityLogsTab;
