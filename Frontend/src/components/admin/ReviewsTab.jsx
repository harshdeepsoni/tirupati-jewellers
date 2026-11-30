import React, { useState, useEffect } from 'react';
import { 
  Star, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  ShieldCheck, 
  RefreshCw, 
  X,
  MessageCircle 
} from 'lucide-react';
import { API_BASE } from '../../config/api';

const ReviewsTab = ({ token }) => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({
    customerName: '',
    location: 'Behror, Rajasthan',
    rating: 5,
    jewelleryPurchased: '22K Gold Bridal Set',
    comment: '',
    isVerifiedPurchase: true,
    isPublished: true,
  });

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/reviews/admin`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (json.success) {
        setReviews(json.reviews || []);
      }
    } catch (err) {
      console.warn('Error fetching reviews');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleTogglePublish = async (id, currentVal) => {
    try {
      const res = await fetch(`${API_BASE}/reviews/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isPublished: !currentVal }),
      });
      const json = await res.json();
      if (json.success) {
        fetchReviews();
      }
    } catch (err) {
      alert('Error updating review');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete review from "${name}"?`)) return;
    try {
      const res = await fetch(`${API_BASE}/reviews/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (json.success) {
        fetchReviews();
      }
    } catch (err) {
      alert('Error deleting review');
    }
  };

  const handleAddReview = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/reviews`, {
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
        setFormData({
          customerName: '',
          location: 'Behror, Rajasthan',
          rating: 5,
          jewelleryPurchased: '22K Gold Bridal Set',
          comment: '',
          isVerifiedPurchase: true,
          isPublished: true,
        });
        fetchReviews();
      } else {
        alert(json.message || 'Failed to add review');
      }
    } catch (err) {
      alert('Error adding review');
    }
  };

  return (
    <div className="space-y-6 text-left">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl text-[#2D211C] font-normal">
            Customer Testimonials & Verified Reviews
          </h2>
          <p className="text-xs text-[#74685F] font-light">
            Manage genuine customer reviews showcased on the homepage and about page.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-5 py-2.5 bg-[#1A3025] hover:bg-[#132419] text-[#E8DFC8] font-sans text-xs tracking-wider uppercase font-semibold rounded-xl shadow-md transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Add Verified Review</span>
        </button>
      </div>

      {/* Reviews Grid */}
      {loading ? (
        <div className="py-24 text-center text-sm text-[#74685F]">Loading testimonials...</div>
      ) : reviews.length === 0 ? (
        <div className="py-24 text-center bg-white rounded-2xl border border-[#DDD4C0]">
          <MessageCircle className="w-10 h-10 text-[#8C7E72] mx-auto mb-2 opacity-50" />
          <p className="text-sm text-[#74685F]">No reviews created yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {reviews.map((rev) => (
            <div
              key={rev._id}
              className="bg-white p-6 rounded-2xl border border-[#DDD4C0] shadow-xs flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  {/* Rating Stars */}
                  <div className="flex items-center gap-0.5 text-amber-500">
                    {[...Array(rev.rating || 5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>

                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                    rev.isPublished ? 'bg-emerald-100 text-emerald-800' : 'bg-neutral-100 text-neutral-600'
                  }`}>
                    {rev.isPublished ? 'Published Live' : 'Hidden Draft'}
                  </span>
                </div>

                <p className="text-xs text-[#2D211C] leading-relaxed italic">
                  "{rev.comment}"
                </p>

                <div className="pt-2 border-t border-[#F0E7D6]">
                  <p className="font-serif text-sm font-semibold text-[#2D211C]">{rev.customerName}</p>
                  <p className="text-[11px] text-[#8C7E72]">{rev.location}</p>
                  <p className="text-[10px] text-[#C49338] mt-0.5 font-medium">Piece: {rev.jewelleryPurchased}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-[#F0E7D6] flex items-center justify-between">
                <button
                  onClick={() => handleTogglePublish(rev._id, rev.isPublished)}
                  className={`text-xs font-semibold ${rev.isPublished ? 'text-amber-800 hover:underline' : 'text-emerald-700 hover:underline'}`}
                >
                  {rev.isPublished ? 'Unpublish' : 'Publish Live'}
                </button>
                <button
                  onClick={() => handleDelete(rev._id, rev.customerName)}
                  className="p-1.5 hover:bg-red-50 text-red-600 rounded-lg"
                  title="Delete Review"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Review Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-[#FAF7F0] rounded-2xl max-w-lg w-full p-6 sm:p-8 border border-[#DDD4C0] shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2D5BE]">
              <h3 className="font-serif text-2xl text-[#2D211C]">Add Verified Customer Review</h3>
              <button onClick={() => setShowAddModal(false)} className="text-[#8C7E72] hover:text-[#2D211C]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddReview} className="space-y-4 text-xs">
              <div>
                <label className="block font-medium mb-1">Customer Full Name *</label>
                <input
                  type="text"
                  required
                  value={formData.customerName}
                  onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                  placeholder="Mrs. Preeti Shekhawat"
                  className="w-full p-2.5 bg-white border border-[#DDD4C0] rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">Location</label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="Alwar, Rajasthan"
                    className="w-full p-2.5 bg-white border border-[#DDD4C0] rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Star Rating</label>
                  <select
                    value={formData.rating}
                    onChange={(e) => setFormData({ ...formData, rating: parseInt(e.target.value) })}
                    className="w-full p-2.5 bg-white border border-[#DDD4C0] rounded-xl"
                  >
                    <option value={5}>5 Stars (Exceptional)</option>
                    <option value={4}>4 Stars (Very Good)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-medium mb-1">Jewellery Piece Acquired</label>
                <input
                  type="text"
                  value={formData.jewelleryPurchased}
                  onChange={(e) => setFormData({ ...formData, jewelleryPurchased: e.target.value })}
                  placeholder="Royal 22K Raani Haar"
                  className="w-full p-2.5 bg-white border border-[#DDD4C0] rounded-xl"
                />
              </div>

              <div>
                <label className="block font-medium mb-1">Review Statement *</label>
                <textarea
                  rows="3"
                  required
                  value={formData.comment}
                  onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
                  placeholder="The craftsmanship and weight hallmarking were authentic..."
                  className="w-full p-2.5 bg-white border border-[#DDD4C0] rounded-xl"
                ></textarea>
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
                  Save Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default ReviewsTab;
