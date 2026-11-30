import React, { useState, useEffect } from 'react';
import { 
  MessageSquare, 
  Phone, 
  Mail, 
  Clock, 
  CheckCircle2, 
  ExternalLink, 
  Sparkles, 
  Tag, 
  Search,
  RefreshCw 
} from 'lucide-react';
import { API_BASE } from '../../config/api';

const EnquiriesTab = ({ token }) => {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const fetchEnquiries = async () => {
    setLoading(true);
    try {
      let url = `${API_BASE}/enquiries?limit=100`;
      if (typeFilter !== 'all') url += `&type=${typeFilter}`;
      if (statusFilter !== 'all') url += `&status=${statusFilter}`;

      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (json.success) {
        setEnquiries(json.enquiries || []);
      }
    } catch (err) {
      console.warn('Error fetching enquiries');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnquiries();
  }, [typeFilter, statusFilter]);

  const handleStatusChange = async (id, newStatus) => {
    try {
      const res = await fetch(`${API_BASE}/enquiries/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });
      const json = await res.json();
      if (json.success) {
        fetchEnquiries();
      }
    } catch (err) {
      alert('Error updating status');
    }
  };

  return (
    <div className="space-y-6 text-left">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl text-[#2D211C] font-normal">
            Customer Inquiries & Bespoke Quotes
          </h2>
          <p className="text-xs text-[#74685F] font-light">
            Review submissions from the Contact form and Custom Karigar Studio ("Apna design, hamare karigar").
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="bg-white p-4 rounded-2xl border border-[#DDD4C0] shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto">
          {[
            { id: 'all', label: 'All Requests' },
            { id: 'custom_design', label: 'Custom Karigar Designs' },
            { id: 'contact', label: 'General Enquiries' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setTypeFilter(item.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                typeFilter === item.id
                  ? 'bg-[#1A3025] text-[#E8DFC8]'
                  : 'bg-[#FAF7F0] text-[#5A4F46] hover:bg-neutral-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-1.5 bg-[#FAF7F0] border border-[#DDD4C0] rounded-xl text-xs text-[#2D211C] focus:outline-none"
        >
          <option value="all">All Statuses</option>
          <option value="New">New</option>
          <option value="Contacted">Contacted</option>
          <option value="In Discussion">In Discussion</option>
          <option value="Order Placed">Order Placed</option>
          <option value="Closed">Closed</option>
        </select>
      </div>

      {/* Enquiries Feed */}
      {loading ? (
        <div className="py-24 text-center text-sm text-[#74685F]">Loading customer enquiries...</div>
      ) : enquiries.length === 0 ? (
        <div className="py-20 text-center bg-white rounded-2xl border border-[#DDD4C0] px-6">
          <div className="w-14 h-14 rounded-2xl bg-[#FAF7F0] border border-[#DDD4C0] flex items-center justify-center text-[#C49338] mx-auto mb-3">
            <MessageSquare className="w-7 h-7" />
          </div>
          <h3 className="font-serif text-lg text-[#2D211C] font-normal mb-1">
            No Customer Enquiries Yet
          </h3>
          <p className="text-xs text-[#74685F] max-w-md mx-auto leading-relaxed">
            All fake and sample enquiries have been removed. When genuine patrons send messages from the Contact Us page or trigger WhatsApp enquiries, they will appear here in real time.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {enquiries.map((enq) => {
            const cleanPhone = enq.phone ? enq.phone.replace(/[^0-9]/g, '') : '';
            return (
              <div
                key={enq._id}
                className="bg-white p-6 rounded-2xl border border-[#DDD4C0] shadow-xs space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#F0E7D6] gap-2">
                  <div className="flex items-center gap-3">
                    <span className="font-serif text-lg font-normal text-[#2D211C]">{enq.name}</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                      enq.type === 'custom_design' ? 'bg-[#C49338]/15 text-[#C49338]' : 'bg-[#FAF7F0] text-[#74685F]'
                    }`}>
                      {enq.type === 'custom_design' ? 'Custom Karigar Studio' : 'General Contact'}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-[11px] text-[#8C7E72]">
                      {new Date(enq.createdAt).toLocaleString('en-IN')}
                    </span>
                    <select
                      value={enq.status || 'New'}
                      onChange={(e) => handleStatusChange(enq._id, e.target.value)}
                      className="px-2.5 py-1 bg-[#FAF7F0] border border-[#DDD4C0] rounded-lg text-xs font-medium text-[#2D211C]"
                    >
                      <option value="New">New</option>
                      <option value="Contacted">Contacted</option>
                      <option value="In Discussion">In Discussion</option>
                      <option value="Order Placed">Order Placed</option>
                      <option value="Closed">Closed</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1">
                    <p className="flex items-center gap-1.5 text-[#2D211C] font-medium">
                      <Phone className="w-3.5 h-3.5 text-[#C49338]" />
                      <span>{enq.phone}</span>
                      {cleanPhone && (
                        <a
                          href={`https://wa.me/91${cleanPhone}?text=${encodeURIComponent(`Hello ${enq.name}, thank you for reaching out to TIRUPATI JEWELLERS regarding your enquiry.`)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ml-2 text-emerald-700 underline font-semibold flex items-center gap-1"
                        >
                          <span>Chat on WhatsApp</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </p>
                    {enq.email && (
                      <p className="flex items-center gap-1.5 text-[#74685F]">
                        <Mail className="w-3.5 h-3.5 text-[#8C7E72]" />
                        <span>{enq.email}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <span className="text-[11px] text-[#8C7E72] block">Category Interest:</span>
                    <span className="font-medium text-[#2D211C]">{enq.categoryInterest || 'Gold Jewellery'}</span>
                  </div>
                </div>

                {/* Message Box */}
                <div className="bg-[#FAF7F0] p-4 rounded-xl border border-[#DDD4C0] text-xs text-[#2D211C] leading-relaxed">
                  "{enq.message}"
                </div>

                {/* Custom Details if present */}
                {enq.customDetails && Object.keys(enq.customDetails).length > 0 && (
                  <div className="flex flex-wrap items-center gap-4 text-xs text-[#74685F] pt-2 border-t border-[#F0E7D6]">
                    {enq.customDetails.metalPreference && (
                      <span>Metal: <strong className="text-[#2D211C]">{enq.customDetails.metalPreference}</strong></span>
                    )}
                    {enq.customDetails.approxWeightGrams && (
                      <span>Target Weight: <strong className="text-[#2D211C]">{enq.customDetails.approxWeightGrams}g</strong></span>
                    )}
                    {enq.customDetails.budgetRange && (
                      <span>Budget: <strong className="text-[#2D211C]">{enq.customDetails.budgetRange}</strong></span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};

export default EnquiriesTab;
