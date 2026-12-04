import React, { useState, useEffect } from 'react';
import { 
  ShoppingBag, 
  Search, 
  Phone, 
  MapPin, 
  CheckCircle, 
  Truck, 
  Clock, 
  ExternalLink,
  RefreshCw 
} from 'lucide-react';
import { formatINR, resolveImageUrl } from '../../utils/priceCalculator';
import { API_BASE } from '../../config/api';

const OrdersTab = ({ token }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const fetchOrders = async () => {
    setLoading(true);
    try {
      let url = `${API_BASE}/orders?limit=100`;
      if (filter !== 'all') url += `&status=${encodeURIComponent(filter)}`;
      if (search) url += `&search=${encodeURIComponent(search)}`;

      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (json.success) {
        setOrders(json.orders || []);
      }
    } catch (err) {
      console.warn('Error fetching orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [filter]);

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      const res = await fetch(`${API_BASE}/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ orderStatus: newStatus }),
      });
      const json = await res.json();
      if (json.success) {
        fetchOrders();
      }
    } catch (err) {
      alert('Error updating order');
    }
  };

  return (
    <div className="space-y-6 text-left">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl text-[#2D211C] font-normal">
            Cash on Delivery (COD) Order Management
          </h2>
          <p className="text-xs text-[#74685F] font-light">
            Verify orders placed online, view locked bullion prices, and update insured transit stages.
          </p>
        </div>
        <button
          type="button"
          onClick={fetchOrders}
          disabled={loading}
          className="px-4 py-2 bg-white border border-[#DDD4C0] hover:bg-[#FAF7F0] rounded-xl text-xs font-medium text-[#2D211C] flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-[#C49338] ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Orders</span>
        </button>
      </div>

      {/* Filter and Search */}
      <div className="bg-white p-4 rounded-2xl border border-[#DDD4C0] shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto">
          {['all', 'Pending Verification', 'Order Confirmed', 'Insured Transit', 'Delivered', 'Cancelled'].map((st) => (
            <button
              key={st}
              onClick={() => setFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                filter === st
                  ? 'bg-[#1A3025] text-[#E8DFC8]'
                  : 'bg-[#FAF7F0] text-[#5A4F46] hover:bg-neutral-100'
              }`}
            >
              {st === 'all' ? 'All Orders' : st}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 text-[#8C7E72] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search Order # or Customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchOrders()}
            className="w-full pl-9 pr-3 py-1.5 bg-[#FAF7F0] border border-[#DDD4C0] rounded-xl text-xs"
          />
        </div>
      </div>

      {/* Orders List */}
      {loading ? (
        <div className="py-24 text-center text-sm text-[#74685F]">Loading orders...</div>
      ) : orders.length === 0 ? (
        <div className="py-24 text-center bg-white rounded-2xl border border-[#DDD4C0]">
          <ShoppingBag className="w-10 h-10 text-[#8C7E72] mx-auto mb-2 opacity-50" />
          <p className="text-sm text-[#74685F]">No orders found matching this filter.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((ord) => {
            const cleanPhone = ord.customer?.phone ? ord.customer.phone.replace(/[^0-9]/g, '') : '';
            return (
              <div
                key={ord._id}
                className="bg-white rounded-2xl border border-[#DDD4C0] p-6 shadow-xs space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#F0E7D6] pb-4 gap-3">
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-bold text-[#1A3025] bg-[#F0E7D6] px-2.5 py-1 rounded">
                        {ord.orderNumber}
                      </span>
                      <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                        ord.orderStatus === 'Pending Verification'
                          ? 'bg-amber-100 text-amber-800'
                          : ord.orderStatus === 'Order Confirmed'
                          ? 'bg-blue-100 text-blue-800'
                          : ord.orderStatus === 'Delivered'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-purple-100 text-purple-800'
                      }`}>
                        {ord.orderStatus}
                      </span>
                      <span className="text-[11px] font-mono text-[#8C7E72]">
                        COD Payment
                      </span>
                    </div>
                    <span className="text-[11px] text-[#8C7E72] block mt-1">
                      Placed on: {new Date(ord.createdAt).toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="text-xs text-[#8C7E72] block">Total Payable</span>
                    <span className="font-serif text-xl font-bold text-[#1A3025]">
                      {formatINR(ord.totalAmount)}
                    </span>
                  </div>
                </div>

                {/* Customer Details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-[#5A4F46] bg-[#FAF7F0] p-4 rounded-xl">
                  <div>
                    <span className="font-semibold text-[#2D211C] block mb-1">
                      Customer Contact:
                    </span>
                    <p className="font-medium text-[#2D211C]">{ord.customer?.fullName}</p>
                    <p className="flex items-center gap-1.5 mt-0.5 text-[#C49338]">
                      <Phone className="w-3.5 h-3.5" />
                      <span>{ord.customer?.phone}</span>
                      {cleanPhone && (
                        <a
                          href={`https://wa.me/91${cleanPhone}?text=${encodeURIComponent(`Hello ${ord.customer?.fullName}, this is Tirupati Jewellers confirming your COD Order ${ord.orderNumber}.`)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline ml-2 text-emerald-700 font-semibold flex items-center gap-1"
                        >
                          <span>WhatsApp Verification</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </p>
                  </div>

                  <div>
                    <span className="font-semibold text-[#2D211C] block mb-1">
                      Insured Delivery Address:
                    </span>
                    <p className="flex items-start gap-1">
                      <MapPin className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-[#8C7E72]" />
                      <span>
                        {ord.customer?.address}, {ord.customer?.city} ({ord.customer?.pincode})
                      </span>
                    </p>
                  </div>
                </div>

                {/* Ordered Items */}
                <div className="space-y-2">
                  <span className="text-[11px] font-semibold text-[#8C7E72] uppercase block">
                    Ordered Pieces ({ord.items?.length})
                  </span>
                  <div className="divide-y divide-[#F0E7D6]">
                    {ord.items?.map((it, idx) => (
                      <div key={idx} className="py-2 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-3">
                          {it.image && (
                            <img
                              src={resolveImageUrl(it.image)}
                              alt={it.name}
                              className="w-10 h-10 object-cover rounded-lg border border-[#DDD4C0]"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                              }}
                            />
                          )}
                          <div>
                            <p className="font-medium text-[#2D211C]">{it.name}</p>
                            <p className="text-[11px] text-[#8C7E72]">
                              {it.metal} ({it.purity}) · {it.weight}g · Qty: {it.quantity}
                            </p>
                          </div>
                        </div>
                        <span className="font-semibold font-mono text-[#2D211C]">
                          {formatINR(it.totalPrice)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-3 border-t border-[#F0E7D6] flex flex-wrap items-center justify-end gap-2">
                  {ord.orderStatus === 'Pending Verification' && (
                    <button
                      onClick={() => handleUpdateStatus(ord._id, 'Order Confirmed')}
                      className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-medium"
                    >
                      ✓ Verify & Confirm COD Order
                    </button>
                  )}
                  {ord.orderStatus === 'Order Confirmed' && (
                    <button
                      onClick={() => handleUpdateStatus(ord._id, 'Insured Transit')}
                      className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-xl text-xs font-medium"
                    >
                      Dispatch for Insured Transit
                    </button>
                  )}
                  {ord.orderStatus === 'Insured Transit' && (
                    <button
                      onClick={() => handleUpdateStatus(ord._id, 'Delivered')}
                      className="px-4 py-2 bg-[#1A3025] hover:bg-[#132419] text-[#E8DFC8] rounded-xl text-xs font-medium cursor-pointer"
                    >
                      Mark as Delivered
                    </button>
                  )}
                  {ord.orderStatus !== 'Delivered' && ord.orderStatus !== 'Cancelled' && (
                    <button
                      onClick={() => {
                        if (window.confirm(`Cancel order ${ord.orderNumber}?`)) {
                          handleUpdateStatus(ord._id, 'Cancelled');
                        }
                      }}
                      className="px-3.5 py-2 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-xl text-xs font-medium cursor-pointer"
                    >
                      Cancel Order
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};

export default OrdersTab;
