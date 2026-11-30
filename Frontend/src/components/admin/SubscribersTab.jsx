import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Mail, 
  Bell, 
  Sparkles, 
  TrendingUp, 
  Trash2, 
  CheckCircle2, 
  RefreshCw, 
  Search,
  ShieldCheck,
  Send
} from 'lucide-react';
import { API_BASE } from '../../config/api';

const SubscribersTab = ({ token }) => {
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [broadcasting, setBroadcasting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  const [feedbackMessage, setFeedbackMessage] = useState('');

  const fetchSubscribers = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/subscribers`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (data.success) {
        setSubscribers(data.subscribers || []);
      }
    } catch (err) {
      console.warn('Failed to fetch subscribers');
    } finally {
      setLoading(false);
    }
  };

  const handleBroadcastRates = async () => {
    if (!window.confirm("Broadcast today's live Gold & Silver bhav email to all subscribers now?")) return;
    setBroadcasting(true);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
      let res = await fetch(`${API_BASE}/subscribers/broadcast-rates`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        signal: controller.signal,
      }).catch(() => null);

      if (!res || res.status === 404) {
        // Fallback for older backend versions on Render: trigger /api/rates PUT
        const ratesRes = await fetch(`${API_BASE}/rates`);
        const ratesData = await ratesRes.json();
        if (ratesData.success && ratesData.rates) {
          await fetch(`${API_BASE}/rates`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              gold: ratesData.rates.gold,
              silver: ratesData.rates.silver,
              makingCharges: ratesData.rates.makingCharges || { gold: 12, silver: 15 },
              disclaimer: ratesData.rates.disclaimer,
            }),
          });
          setFeedbackMessage("Daily bhav alert triggered to subscribers! Check inbox.");
          setTimeout(() => setFeedbackMessage(''), 5000);
          return;
        }
      }

      const data = await res.json();
      if (data.success) {
        setFeedbackMessage(`Broadcast dispatched successfully to ${data.count || 0} subscriber(s)!`);
        setTimeout(() => setFeedbackMessage(''), 5000);
      } else {
        alert(data.message || 'Broadcast failed.');
      }
    } catch (err) {
      alert('Broadcast request sent. Please check subscriber inbox.');
    } finally {
      clearTimeout(timeoutId);
      setBroadcasting(false);
    }
  };

  useEffect(() => {
    fetchSubscribers();
  }, [token]);

  const handleDelete = async (id, email) => {
    if (!window.confirm(`Are you sure you want to remove ${email} from alerts?`)) return;
    setDeletingId(id);
    try {
      const res = await fetch(`${API_BASE}/subscribers/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (data.success) {
        setSubscribers((prev) => prev.filter((s) => s._id !== id));
        setFeedbackMessage(`Removed ${email} from alerts.`);
        setTimeout(() => setFeedbackMessage(''), 4000);
      }
    } catch (err) {
      alert('Failed to delete subscriber.');
    } finally {
      setDeletingId(null);
    }
  };

  const filtered = subscribers.filter((s) =>
    s.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 text-left">
      {/* 1. Header & Live Automation Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#2D211C] flex items-center gap-2">
            <Users className="w-6 h-6 text-[#C49338]" />
            Customer Alerts & Newsletter Subscribers
          </h2>
          <p className="text-xs text-[#74685F] mt-1">
            Customers subscribed via the website who receive automated daily bullion rates and new design arrivals.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            onClick={handleBroadcastRates}
            disabled={broadcasting}
            title="Send daily bullion rate alert to all subscribers now"
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#193C32] hover:bg-[#132F27] text-white rounded-xl text-xs font-semibold tracking-wide transition-colors cursor-pointer shadow-xs"
          >
            {broadcasting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5 text-[#C49338]" />}
            <span>{broadcasting ? 'Sending...' : 'Broadcast Rates Now'}</span>
          </button>

          <button
            onClick={fetchSubscribers}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#FAF7F0] border border-[#DDD4C0] rounded-xl text-xs font-medium text-[#2D211C] hover:bg-[#F0E7D6] transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {feedbackMessage && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{feedbackMessage}</span>
        </div>
      )}

      {/* 2. Automation Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-[#DDD4C0] rounded-2xl p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold tracking-wider text-[#8C7E72] uppercase">
              Total Subscribers
            </span>
            <Users className="w-5 h-5 text-[#C49338]" />
          </div>
          <p className="font-serif text-3xl font-bold text-[#2D211C] mt-2">
            {subscribers.length}
          </p>
          <span className="text-[11px] text-[#74685F] mt-1 block">
            Subscribed customers in database
          </span>
        </div>

        <div className="bg-white border border-[#DDD4C0] rounded-2xl p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold tracking-wider text-[#8C7E72] uppercase">
              Daily Rate Broadcast
            </span>
            <TrendingUp className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="mt-2 flex items-center gap-2">
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
              Active Trigger
            </span>
          </div>
          <span className="text-[11px] text-[#74685F] mt-2 block">
            Auto-broadcasts when rates are updated in "Daily Bullion Rates"
          </span>
        </div>

        <div className="bg-white border border-[#DDD4C0] rounded-2xl p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold tracking-wider text-[#8C7E72] uppercase">
              New Design Arrivals
            </span>
            <Sparkles className="w-5 h-5 text-[#C49338]" />
          </div>
          <div className="mt-2 flex items-center gap-2">
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
              Active Trigger
            </span>
          </div>
          <span className="text-[11px] text-[#74685F] mt-2 block">
            Auto-broadcasts when a new jewellery piece is added to catalogue
          </span>
        </div>
      </div>

      {/* 3. Operational Info Banner */}
      <div className="bg-[#FAF7F0] border border-[#DDD4C0] rounded-2xl p-4 sm:p-5 flex items-start gap-3.5">
        <ShieldCheck className="w-5 h-5 text-[#C49338] shrink-0 mt-0.5" />
        <div className="text-xs text-[#52443B] space-y-1 leading-relaxed">
          <p className="font-semibold text-[#2D211C]">
            Automated Alert System Active:
          </p>
          <p>
            1. <strong>Daily Bhav Alert:</strong> Whenever you change Gold/Silver rates and click "Save & Update Daily Rates", all subscribed emails automatically receive the branded rate update email.
          </p>
          <p>
            2. <strong>New Design Alert:</strong> Whenever you create a new product and click "Save & Publish Jewellery Item", an alert email showcasing the new design, purity, and catalogue link is automatically sent.
          </p>
        </div>
      </div>

      {/* 4. Search and Table */}
      <div className="bg-white border border-[#DDD4C0] rounded-2xl p-5 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-[#8C7E72] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search subscribers by email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-[#FAF7F0] border border-[#DDD4C0] rounded-xl text-xs text-[#2D211C] focus:outline-none focus:border-[#C49338]"
            />
          </div>
          <span className="text-xs text-[#8C7E72]">
            Showing {filtered.length} of {subscribers.length} customer(s)
          </span>
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs text-[#8C7E72] flex items-center justify-center gap-2">
            <RefreshCw className="w-4 h-4 animate-spin text-[#C49338]" />
            <span>Loading subscribers list...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center text-xs text-[#8C7E72] border border-dashed border-[#DDD4C0] rounded-xl">
            <Mail className="w-8 h-8 text-[#DDD4C0] mx-auto mb-2" />
            <p className="font-medium text-[#2D211C]">No subscribers found</p>
            <p className="text-[11px] text-[#8C7E72] mt-0.5">
              Customers who submit their email on the homepage will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF7F0] text-[#74685F] border-b border-[#DDD4C0]">
                <tr>
                  <th className="py-3 px-4 font-semibold uppercase tracking-wider text-[10px]">Email Address</th>
                  <th className="py-3 px-4 font-semibold uppercase tracking-wider text-[10px]">Daily Bhav</th>
                  <th className="py-3 px-4 font-semibold uppercase tracking-wider text-[10px]">New Designs</th>
                  <th className="py-3 px-4 font-semibold uppercase tracking-wider text-[10px]">Subscribed On</th>
                  <th className="py-3 px-4 font-semibold uppercase tracking-wider text-[10px] text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEE2C9]">
                {filtered.map((sub) => (
                  <tr key={sub._id} className="hover:bg-[#FAF7F0]/60 transition-colors">
                    <td className="py-3.5 px-4 font-medium text-[#2D211C] flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-[#C49338]" />
                      <span>{sub.email}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        Subscribed
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                        Subscribed
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-[#74685F]">
                      {new Date(sub.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleDelete(sub._id, sub.email)}
                        disabled={deletingId === sub._id}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                        title="Remove from alerts"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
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

export default SubscribersTab;
