import React, { useState, useEffect } from 'react';
import { 
  Users, 
  ShieldCheck, 
  UserPlus, 
  Trash2, 
  Check, 
  X, 
  Lock, 
  RefreshCw,
  Key
} from 'lucide-react';
import { API_BASE } from '../../config/api';

const StaffTab = ({ token, currentUser }) => {
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    name: '',
    email: '',
    role: 'manager',
  });

  const fetchStaff = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/staff`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (json.success) {
        setStaffList(json.staff || []);
      }
    } catch (err) {
      console.warn('Error fetching staff');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, []);

  const handleToggleActive = async (id, currentVal, username) => {
    if (username === 'admin') {
      alert('Primary Super Admin cannot be deactivated.');
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/staff/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isActive: !currentVal }),
      });
      const json = await res.json();
      if (json.success) {
        fetchStaff();
      }
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const handleDelete = async (id, username) => {
    if (username === 'admin') {
      alert('Primary Super Admin cannot be deleted.');
      return;
    }
    if (!window.confirm(`Delete staff account "${username}"?`)) return;

    try {
      const res = await fetch(`${API_BASE}/staff/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (json.success) {
        fetchStaff();
      }
    } catch (err) {
      alert('Failed to delete staff member');
    }
  };

  const handleCreateStaff = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/staff`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });
      const json = await res.json();
      if (json.success) {
        setShowAddModal(false);
        setFormData({ username: '', password: '', name: '', email: '', role: 'manager' });
        fetchStaff();
      } else {
        alert(json.message || 'Creation failed');
      }
    } catch (err) {
      alert('Error creating staff account');
    }
  };

  return (
    <div className="space-y-6 text-left">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl text-[#2D211C] font-normal">
            Staff Management & Access Control (RBAC)
          </h2>
          <p className="text-xs text-[#74685F] font-light">
            Assign managerial and content editing permissions to showroom staff members.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-5 py-2.5 bg-[#1A3025] hover:bg-[#132419] text-[#E8DFC8] font-sans text-xs tracking-wider uppercase font-semibold rounded-xl shadow-md transition-all flex items-center gap-2"
        >
          <UserPlus className="w-4 h-4" />
          <span>Add Staff Member</span>
        </button>
      </div>

      {/* Staff Table */}
      <div className="bg-white rounded-2xl border border-[#DDD4C0] overflow-hidden shadow-xs">
        {loading ? (
          <div className="py-20 text-center text-sm text-[#74685F]">Loading staff roster...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#FAF7F0] border-b border-[#DDD4C0] text-[#5A4F46] font-semibold uppercase text-[10px]">
                <tr>
                  <th className="p-4">Staff Member</th>
                  <th className="p-4">Username</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Last Login</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0E7D6]">
                {staffList.map((st) => (
                  <tr key={st._id} className="hover:bg-[#FAF7F0]/50">
                    <td className="p-4 font-semibold text-[#2D211C]">
                      {st.name || st.username}
                      {st.email && <span className="text-[10px] text-[#8C7E72] block font-normal">{st.email}</span>}
                    </td>

                    <td className="p-4 font-mono text-[#5A4F46]">
                      {st.username}
                    </td>

                    <td className="p-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        st.role === 'superadmin'
                          ? 'bg-[#C49338]/15 text-[#C49338]'
                          : st.role === 'manager'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-purple-100 text-purple-800'
                      }`}>
                        {st.role}
                      </span>
                    </td>

                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        st.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {st.isActive ? 'Active' : 'Deactivated'}
                      </span>
                    </td>

                    <td className="p-4 text-[#8C7E72] text-[11px]">
                      {st.lastLogin ? new Date(st.lastLogin).toLocaleString('en-IN') : 'Never'}
                    </td>

                    <td className="p-4 text-right">
                      {st.username !== 'admin' && (
                        <div className="inline-flex items-center gap-2">
                          <button
                            onClick={() => handleToggleActive(st._id, st.isActive, st.username)}
                            className="text-xs text-[#5A4F46] hover:underline"
                          >
                            {st.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                          <button
                            onClick={() => handleDelete(st._id, st.username)}
                            className="p-1 hover:bg-red-50 text-red-600 rounded"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Staff Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-[#FAF7F0] rounded-2xl max-w-md w-full p-6 sm:p-8 border border-[#DDD4C0] shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2D5BE]">
              <h3 className="font-serif text-2xl text-[#2D211C]">Create Staff Account</h3>
              <button onClick={() => setShowAddModal(false)} className="text-[#8C7E72] hover:text-[#2D211C]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateStaff} className="space-y-4 text-xs">
              <div>
                <label className="block font-medium mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Rohit Sharma"
                  className="w-full p-2.5 bg-white border border-[#DDD4C0] rounded-xl"
                />
              </div>

              <div>
                <label className="block font-medium mb-1">Username (Login ID) *</label>
                <input
                  type="text"
                  required
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  placeholder="rohit_manager"
                  className="w-full p-2.5 bg-white border border-[#DDD4C0] rounded-xl font-mono"
                />
              </div>

              <div>
                <label className="block font-medium mb-1">Password *</label>
                <input
                  type="password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full p-2.5 bg-white border border-[#DDD4C0] rounded-xl"
                />
              </div>

              <div>
                <label className="block font-medium mb-1">Assigned Role</label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="w-full p-2.5 bg-white border border-[#DDD4C0] rounded-xl"
                >
                  <option value="manager">Manager (Products, Inventory, Orders, Enquiries)</option>
                  <option value="content_manager">Content Manager (Homepage, Images, Theme)</option>
                  <option value="staff">Staff (Limited View Only)</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-[#DDD4C0]">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-5 py-2.5 border border-[#DDD4C0] rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#1A3025] text-[#E8DFC8] font-semibold rounded-xl"
                >
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default StaffTab;
