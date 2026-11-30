import React, { useState, useEffect } from 'react';
import { 
  Package, 
  AlertTriangle, 
  CheckCircle, 
  Search, 
  RefreshCw, 
  ArrowUpDown, 
  Save, 
  AlertCircle 
} from 'lucide-react';
import { API_BASE } from '../../config/api';

const InventoryTab = ({ token }) => {
  const [inventory, setInventory] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editQty, setEditQty] = useState('');

  const fetchInventory = async () => {
    setLoading(true);
    try {
      let url = `${API_BASE}/inventory?limit=100`;
      if (filter !== 'all') url += `&status=${filter}`;
      if (search) url += `&search=${encodeURIComponent(search)}`;

      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (json.success) {
        setInventory(json.inventory || []);
        setSummary(json.summary || {});
      }
    } catch (err) {
      console.warn('Error fetching inventory');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, [filter]);

  const handleQuickUpdateStock = async (id, newQty) => {
    try {
      const res = await fetch(`${API_BASE}/inventory/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ stockQuantity: parseInt(newQty) }),
      });
      const json = await res.json();
      if (json.success) {
        setEditingId(null);
        fetchInventory();
      }
    } catch (err) {
      alert('Failed to update stock');
    }
  };

  const handleToggleAvailability = async (id, currentVal) => {
    try {
      const res = await fetch(`${API_BASE}/inventory/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ inStock: !currentVal }),
      });
      const json = await res.json();
      if (json.success) {
        fetchInventory();
      }
    } catch (err) {
      alert('Failed to update availability');
    }
  };

  return (
    <div className="space-y-6 text-left">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl text-[#2D211C] font-normal">
            Jewellery Inventory & Stock Control
          </h2>
          <p className="text-xs text-[#74685F] font-light">
            Monitor real-time piece stock, receive low-stock alerts, and toggle public showroom availability.
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-[#DDD4C0] shadow-xs">
          <span className="text-[10px] text-[#8C7E72] font-semibold uppercase block">Total Catalogue</span>
          <span className="text-2xl font-serif font-bold text-[#2D211C]">{summary.totalItems || 0}</span>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-[#DDD4C0] shadow-xs">
          <span className="text-[10px] text-emerald-700 font-semibold uppercase block">Healthy Stock</span>
          <span className="text-2xl font-serif font-bold text-emerald-800">{summary.healthyCount || 0}</span>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-[#DDD4C0] shadow-xs">
          <span className="text-[10px] text-amber-700 font-semibold uppercase block">Low Stock Alert</span>
          <span className="text-2xl font-serif font-bold text-amber-800">{summary.lowStockCount || 0}</span>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-[#DDD4C0] shadow-xs">
          <span className="text-[10px] text-red-700 font-semibold uppercase block">Out of Stock</span>
          <span className="text-2xl font-serif font-bold text-red-800">{summary.outOfStockCount || 0}</span>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-[#DDD4C0] shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
          {[
            { id: 'all', label: 'All Items' },
            { id: 'low_stock', label: 'Low Stock Only' },
            { id: 'out_of_stock', label: 'Out of Stock' },
            { id: 'in_stock', label: 'In Stock' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setFilter(item.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                filter === item.id
                  ? 'bg-[#1A3025] text-[#E8DFC8]'
                  : 'bg-[#FAF7F0] text-[#5A4F46] hover:bg-neutral-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 text-[#8C7E72] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search SKU or Name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchInventory()}
            className="w-full pl-9 pr-3 py-1.5 bg-[#FAF7F0] border border-[#DDD4C0] rounded-xl text-xs"
          />
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-white rounded-2xl border border-[#DDD4C0] overflow-hidden shadow-xs">
        {loading ? (
          <div className="py-20 text-center text-sm text-[#74685F]">Loading stock items...</div>
        ) : inventory.length === 0 ? (
          <div className="py-20 text-center text-sm text-[#74685F]">No items found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#FAF7F0] border-b border-[#DDD4C0] text-[#5A4F46] font-semibold uppercase text-[10px]">
                <tr>
                  <th className="p-4">Piece</th>
                  <th className="p-4">SKU</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Weight</th>
                  <th className="p-4">Current Stock</th>
                  <th className="p-4">Min Alert Threshold</th>
                  <th className="p-4">Store Availability</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0E7D6]">
                {inventory.map((item) => {
                  const isLow = item.stockQuantity <= (item.minStockAlert || 2) && item.stockQuantity > 0;
                  const isOut = item.stockQuantity <= 0 || !item.inStock;
                  return (
                    <tr key={item._id} className="hover:bg-[#FAF7F0]/50">
                      <td className="p-4 font-medium text-[#2D211C]">
                        <div className="flex items-center gap-3">
                          {item.thumbnailImage || item.images?.[0] ? (
                            <img
                              src={item.thumbnailImage || item.images[0]}
                              alt={item.name}
                              className="w-9 h-9 object-cover rounded-lg border border-[#DDD4C0]"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-lg bg-[#FAF7F0] flex items-center justify-center text-[9px] text-[#8C7E72]">
                              TJ
                            </div>
                          )}
                          <div>
                            <span>{item.name}</span>
                            <span className="text-[10px] text-[#8C7E72] block">{item.metal} ({item.purity})</span>
                          </div>
                        </div>
                      </td>

                      <td className="p-4 font-mono font-medium text-[#2D211C]">
                        {item.sku}
                      </td>

                      <td className="p-4 capitalize text-[#74685F]">
                        {item.category}
                      </td>

                      <td className="p-4 font-mono">
                        {item.weight}g
                      </td>

                      <td className="p-4 font-mono font-semibold">
                        {editingId === item._id ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              value={editQty}
                              onChange={(e) => setEditQty(e.target.value)}
                              className="w-16 p-1 border border-[#DDD4C0] rounded text-xs bg-white"
                            />
                            <button
                              onClick={() => handleQuickUpdateStock(item._id, editQty)}
                              className="p-1 bg-[#1A3025] text-white rounded"
                            >
                              <Save className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span className={isOut ? 'text-red-700' : isLow ? 'text-amber-700' : 'text-emerald-700'}>
                              {item.stockQuantity} units
                            </span>
                            {isLow && (
                              <span className="px-1.5 py-0.2 bg-amber-100 text-amber-800 text-[9px] font-bold rounded">
                                Low
                              </span>
                            )}
                            {isOut && (
                              <span className="px-1.5 py-0.2 bg-red-100 text-red-800 text-[9px] font-bold rounded">
                                Out
                              </span>
                            )}
                          </div>
                        )}
                      </td>

                      <td className="p-4 font-mono text-[#74685F]">
                        {item.minStockAlert || 2} units
                      </td>

                      <td className="p-4">
                        <button
                          onClick={() => handleToggleAvailability(item._id, item.inStock)}
                          className={`px-2.5 py-1 rounded-full text-[10px] font-semibold transition-colors ${
                            item.inStock
                              ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                              : 'bg-red-100 text-red-800 hover:bg-red-200'
                          }`}
                        >
                          {item.inStock ? 'In Stock (Available)' : 'Disabled / Out of Stock'}
                        </button>
                      </td>

                      <td className="p-4 text-right">
                        <button
                          onClick={() => {
                            setEditingId(item._id);
                            setEditQty(String(item.stockQuantity));
                          }}
                          className="text-[#C49338] hover:underline text-xs font-semibold"
                        >
                          Edit Stock
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
};

export default InventoryTab;
