import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Download, 
  RotateCcw, 
  Plus, 
  HardDrive, 
  FileJson, 
  RefreshCw,
  AlertTriangle 
} from 'lucide-react';
import { useShopCMS } from '../../context/ShopCMSContext';
import { API_BASE } from '../../config/api';

const BackupsTab = ({ token }) => {
  const { refetchCMS } = useShopCMS();
  const [backups, setBackups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [backupType, setBackupType] = useState('full');
  const [successMsg, setSuccessMsg] = useState('');

  const fetchBackups = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/backups`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (json.success) {
        setBackups(json.backups || []);
      }
    } catch (err) {
      console.warn('Error fetching backups');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBackups();
  }, []);

  const handleCreateBackup = async () => {
    setCreating(true);
    setSuccessMsg('');
    try {
      const res = await fetch(`${API_BASE}/backups`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ type: backupType }),
      });
      const json = await res.json();
      if (json.success) {
        setSuccessMsg(`Backup "${json.backup?.name}" created successfully!`);
        fetchBackups();
        setTimeout(() => setSuccessMsg(''), 4000);
      } else {
        alert(json.message || 'Backup failed');
      }
    } catch (err) {
      alert('Error creating backup');
    } finally {
      setCreating(false);
    }
  };

  const handleRestore = async (id, name) => {
    if (!window.confirm(`Are you sure you want to restore the website settings from "${name}"? This will overwrite the current live settings.`)) return;

    try {
      const res = await fetch(`${API_BASE}/backups/${id}/restore`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (json.success) {
        setSuccessMsg(`Settings restored from "${name}"!`);
        refetchCMS();
        setTimeout(() => setSuccessMsg(''), 4000);
      } else {
        alert(json.message || 'Restore failed');
      }
    } catch (err) {
      alert('Error restoring backup');
    }
  };

  const handleDownloadJson = (id, name) => {
    window.open(`${API_BASE}/backups/${id}/export`, '_blank');
  };

  return (
    <div className="space-y-6 text-left">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl text-[#2D211C] font-normal">
            Database Backups & Snapshot Recovery
          </h2>
          <p className="text-xs text-[#74685F] font-light">
            Take instant snapshots of catalogue items, rates, theme appearance, and homepage content. Restore anytime.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={backupType}
            onChange={(e) => setBackupType(e.target.value)}
            className="px-3 py-2 bg-white border border-[#DDD4C0] rounded-xl text-xs text-[#2D211C]"
          >
            <option value="full">Full Website Snapshot</option>
            <option value="settings">Theme & Settings Only</option>
            <option value="products">Products & Categories Only</option>
          </select>

          <button
            onClick={handleCreateBackup}
            disabled={creating}
            className="px-5 py-2.5 bg-[#1A3025] hover:bg-[#132419] text-[#E8DFC8] font-sans text-xs tracking-wider uppercase font-semibold rounded-xl shadow-md transition-all flex items-center gap-2"
          >
            {creating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            <span>Create Snapshot</span>
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="p-3 bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs rounded-xl font-medium">
          {successMsg}
        </div>
      )}

      {/* Backups List */}
      <div className="bg-white rounded-2xl border border-[#DDD4C0] overflow-hidden shadow-xs">
        {loading ? (
          <div className="py-20 text-center text-sm text-[#74685F]">Loading backup records...</div>
        ) : backups.length === 0 ? (
          <div className="py-20 text-center text-sm text-[#74685F]">No previous backups found. Create one now!</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#FAF7F0] border-b border-[#DDD4C0] text-[#5A4F46] font-semibold uppercase text-[10px]">
                <tr>
                  <th className="p-4">Snapshot Name</th>
                  <th className="p-4">Type</th>
                  <th className="p-4">File Size</th>
                  <th className="p-4">Created By</th>
                  <th className="p-4">Timestamp</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0E7D6]">
                {backups.map((b) => (
                  <tr key={b._id} className="hover:bg-[#FAF7F0]/40">
                    <td className="p-4 font-mono font-semibold text-[#2D211C]">
                      {b.name}
                    </td>
                    <td className="p-4 uppercase text-[10px] font-bold text-[#C49338]">
                      {b.type}
                    </td>
                    <td className="p-4 font-mono text-[#74685F]">
                      {(b.sizeBytes / 1024).toFixed(1)} KB
                    </td>
                    <td className="p-4 text-[#5A4F46]">
                      {b.createdBy}
                    </td>
                    <td className="p-4 text-[#8C7E72] text-[11px]">
                      {new Date(b.createdAt).toLocaleString('en-IN')}
                    </td>
                    <td className="p-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          onClick={() => handleRestore(b._id, b.name)}
                          className="px-3 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-lg text-xs font-semibold flex items-center gap-1"
                          title="Restore live settings"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Restore</span>
                        </button>
                        <button
                          onClick={() => handleDownloadJson(b._id, b.name)}
                          className="p-1 hover:bg-[#FAF7F0] rounded text-[#5A4F46]"
                          title="Download JSON Export"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      </div>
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

export default BackupsTab;
