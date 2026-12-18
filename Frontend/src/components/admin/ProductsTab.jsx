import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Copy, 
  Check, 
  X, 
  Eye, 
  RefreshCw, 
  Sparkles,
  PackageCheck,
  CheckCircle2,
  XCircle,
  Flame,
  Image as ImageIcon,
  UploadCloud
} from 'lucide-react';
import { formatINR, resolveImageUrl } from '../../utils/priceCalculator';
import { compressImageForUpload } from '../../utils/imageOptimizer';
import { inferCategoryFromName } from '../../utils/categoryMatcher';
import { API_BASE } from '../../config/api';

const COMMON_CATEGORIES = [
  { id: 'rings', label: 'Rings' },
  { id: 'necklaces', label: 'Necklaces & Chokers' },
  { id: 'earrings', label: 'Earrings & Jhumkas' },
  { id: 'jhumka', label: 'Jhumkas' },
  { id: 'bangles', label: 'Bangles' },
  { id: 'kada', label: 'Kadas' },
  { id: 'chains', label: 'Gold & Silver Chains' },
  { id: 'bracelets', label: 'Bracelets' },
  { id: 'mangalsutra', label: 'Mangalsutras' },
  { id: 'pendants', label: 'Pendants' },
  { id: 'nose-pins', label: 'Nose Pins' },
  { id: 'bridal', label: 'Bridal Jewellery Sets' },
  { id: 'payal', label: 'Payals & Anklets' },
  { id: 'bichhiya', label: 'Silver Bichhiya' },
  { id: 'silver-coins', label: 'Silver Coins' },
  { id: 'idols', label: 'Silver Idols' },
  { id: 'pooja-items', label: 'Silver Pooja Items' },
  { id: 'silver-gifts', label: 'Silver Gifts & Utensils' },
  { id: 'custom', label: '+ Other / Custom Category' },
];

const ProductsTab = ({ token }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);

  // Filters
  const [search, setSearch] = useState('');
  const [metalFilter, setMetalFilter] = useState('all'); // 'all' | 'Gold' | 'Silver'
  const [statusFilter, setStatusFilter] = useState('all');

  // Modals
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [saving, setSaving] = useState(false);
  const [customCategoryText, setCustomCategoryText] = useState('');
  const [categoryTouched, setCategoryTouched] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    sku: '',
    name: '',
    metal: 'Gold',
    purity: '22K',
    category: '',
    weight: '',
    fixedPrice: '',
    images: '',
    description: '',
    status: 'published',
    inStock: true,
  });

  const fetchProducts = async () => {
    setLoading(true);
    try {
      let url = `${API_BASE}/products?adminView=true&limit=150`;
      if (metalFilter !== 'all') url += `&metal=${metalFilter}`;
      if (statusFilter !== 'all') url += `&status=${statusFilter}`;
      if (search) url += `&search=${encodeURIComponent(search)}`;

      const res = await fetch(url);
      const json = await res.json();
      if (json.success) {
        setProducts(json.products || []);
        setTotalCount(json.totalCount || 0);
      }
    } catch (err) {
      console.warn('Error fetching products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [metalFilter, statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchProducts();
  };

  const handleOpenAdd = () => {
    setEditingProduct(null);
    setCustomCategoryText('');
    setCategoryTouched(false);
    setFormData({
      sku: '',
      name: '',
      metal: metalFilter === 'Silver' ? 'Silver' : 'Gold',
      purity: metalFilter === 'Silver' ? '925' : '22K',
      category: '',
      weight: '',
      fixedPrice: '',
      images: '',
      description: '',
      status: 'published',
      inStock: true,
    });
    setShowModal(true);
  };

  const handleOpenEdit = (prod) => {
    setEditingProduct(prod);
    setCategoryTouched(true);
    const isStandardCat = COMMON_CATEGORIES.some((c) => c.id === prod.category);
    if (!isStandardCat) {
      setCustomCategoryText(prod.category);
    } else {
      setCustomCategoryText('');
    }

    setFormData({
      sku: prod.sku,
      name: prod.name,
      metal: prod.metal || 'Gold',
      purity: prod.purity || (prod.metal === 'Silver' ? '925' : '22K'),
      category: isStandardCat ? prod.category : 'custom',
      weight: String(prod.weight || ''),
      fixedPrice: prod.estimatedPrice || prod.fixedPrice ? String(prod.estimatedPrice || prod.fixedPrice) : '',
      images: Array.isArray(prod.images) ? prod.images.join(', ') : prod.images || '',
      description: prod.description || '',
      status: prod.status || 'published',
      inStock: prod.inStock !== false,
    });
    setShowModal(true);
  };

  // Toggle in-stock directly from table
  const handleToggleStock = async (prod) => {
    try {
      const updatedStock = !prod.inStock;
      const res = await fetch(`${API_BASE}/products/${prod._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ inStock: updatedStock }),
      });
      const json = await res.json();
      if (json.success) {
        setProducts((prev) =>
          prev.map((p) => (p._id === prod._id ? { ...p, inStock: updatedStock } : p))
        );
      }
    } catch (err) {
      alert('Could not update stock status');
    }
  };

  // Save Product (Add or Edit)
  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      alert('Please enter a jewellery name.');
      return;
    }
    if (!formData.category) {
      alert('Please select a jewellery category.');
      return;
    }
    if (!formData.weight || parseFloat(formData.weight) <= 0) {
      alert('Please enter product weight in grams.');
      return;
    }

    setSaving(true);
    try {
      const finalCategory =
        formData.category === 'custom' && customCategoryText.trim()
          ? customCategoryText.trim().toLowerCase()
          : formData.category;

      const imgArray = formData.images
        ? formData.images.split(',').map((s) => s.trim()).filter(Boolean)
        : [];

      const payload = {
        name: formData.name.trim(),
        metal: formData.metal,
        purity: formData.purity,
        category: finalCategory,
        weight: parseFloat(formData.weight),
        estimatedPrice: formData.fixedPrice ? parseFloat(formData.fixedPrice) : null,
        fixedPrice: formData.fixedPrice ? parseFloat(formData.fixedPrice) : null,
        description: formData.description.trim(),
        status: formData.status,
        inStock: formData.inStock,
        images: imgArray,
        thumbnailImage: imgArray[0] || '',
      };

      if (formData.sku?.trim()) {
        payload.sku = formData.sku.trim().toUpperCase();
      }

      let res;
      if (editingProduct) {
        res = await fetch(`${API_BASE}/products/${editingProduct._id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch(`${API_BASE}/products`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });
      }

      const json = await res.json();
      if (json.success) {
        setShowModal(false);
        fetchProducts();
      } else {
        alert(json.message || 'Product save karne me problem aayi.');
      }
    } catch (err) {
      alert('Server error saving jewellery');
    } finally {
      setSaving(false);
    }
  };

  // Handle Image Upload directly via Media API
  const handleImageFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    try {
      const optimizedFile = await compressImageForUpload(file);
      const uploadData = new FormData();
      uploadData.append('images', optimizedFile);
      uploadData.append('folder', 'products');

      const res = await fetch(`${API_BASE}/media/upload`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: uploadData,
      });
      const json = await res.json();
      const uploadedUrl = json.url || (Array.isArray(json.media) ? json.media[0]?.url : json.media?.url) || json.mediaItem?.url;

      if (json.success && uploadedUrl) {
        setFormData((prev) => ({
          ...prev,
          images: prev.images ? `${prev.images}, ${uploadedUrl}` : uploadedUrl,
        }));
      } else {
        alert(json.message || 'Image upload failed');
      }
    } catch (err) {
      alert('Photo upload failed: ' + (err.message || 'Please check your connection.'));
    } finally {
      setUploadingImage(false);
      if (e.target) e.target.value = '';
    }
  };

  const handleDelete = async (prodId, name) => {
    if (!window.confirm(`Are you sure you want to permanently delete "${name}"?`)) return;
    try {
      const res = await fetch(`${API_BASE}/products/${prodId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (json.success) {
        fetchProducts();
      } else {
        alert(json.message || 'Delete failed');
      }
    } catch (err) {
      alert('Delete failed');
    }
  };

  const goldCount = products.filter((p) => p.metal === 'Gold').length;
  const silverCount = products.filter((p) => p.metal === 'Silver').length;

  return (
    <div className="space-y-6 text-left">
      
      {/* 1. Header with Direct Add Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#DDD4C0] shadow-xs">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#C49338] uppercase tracking-wider mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Jewellery Inventory Management</span>
          </div>
          <h2 className="font-serif text-2xl text-[#2D211C] font-normal">
            Gold & Silver Jewellery Items
          </h2>
          <p className="text-xs text-[#74685F] mt-0.5">
            Manage jewellery catalogue, upload photos, and update weight, purity & prices
          </p>
        </div>

        {/* Big Prominent Add Button */}
        <button
          onClick={handleOpenAdd}
          className="px-5 py-3 bg-[#193C32] hover:bg-[#132419] text-white font-sans text-xs tracking-wider uppercase font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 text-[#C49338]" />
          <span>+ Add New Jewellery Piece</span>
        </button>
      </div>

      {/* 2. Metal Filter Pills & Search */}
      <div className="bg-white p-4 rounded-2xl border border-[#DDD4C0] shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        
        {/* Metal Selector Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMetalFilter('all')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
              metalFilter === 'all'
                ? 'bg-[#193C32] text-white shadow-xs'
                : 'bg-[#FAF7F0] text-[#74685F] hover:text-[#2D211C] border border-[#DDD4C0]'
            }`}
          >
            All Items ({totalCount})
          </button>

          <button
            onClick={() => setMetalFilter('Gold')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
              metalFilter === 'Gold'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-[#FAF7F0] text-amber-900 hover:bg-amber-50 border border-amber-200'
            }`}
          >
            <span>Gold Jewellery</span>
            <span className="text-[10px] bg-white/20 px-1.5 py-0.2 rounded-full">
              {metalFilter === 'Gold' ? totalCount : goldCount}
            </span>
          </button>

          <button
            onClick={() => setMetalFilter('Silver')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
              metalFilter === 'Silver'
                ? 'bg-slate-700 text-white shadow-xs'
                : 'bg-[#FAF7F0] text-slate-800 hover:bg-slate-50 border border-slate-300'
            }`}
          >
            <span>Silver Jewellery</span>
            <span className="text-[10px] bg-white/20 px-1.5 py-0.2 rounded-full">
              {metalFilter === 'Silver' ? totalCount : silverCount}
            </span>
          </button>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-[#8C7E72] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by jewellery name or SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-[#FAF7F0] border border-[#DDD4C0] rounded-xl text-xs text-[#2D211C] focus:outline-none focus:border-[#C49338]"
          />
        </form>

      </div>

      {/* 3. Products List / Table */}
      <div className="bg-white rounded-2xl border border-[#DDD4C0] overflow-hidden shadow-xs">
        {loading ? (
          <div className="py-20 text-center text-sm text-[#74685F]">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-[#C49338]" />
            <span>Loading jewellery catalogue...</span>
          </div>
        ) : products.length === 0 ? (
          <div className="py-20 text-center">
            <PackageCheck className="w-10 h-10 text-[#8C7E72] mx-auto mb-2 opacity-50" />
            <p className="text-sm text-[#74685F] mb-4">No jewellery items found.</p>
            <button
              onClick={handleOpenAdd}
              className="px-4 py-2 bg-[#193C32] text-white text-xs font-semibold rounded-xl cursor-pointer"
            >
              + Add New Jewellery Piece
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#FAF7F0] border-b border-[#DDD4C0] text-[#74685F] font-semibold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Photo</th>
                  <th className="py-3 px-4">Jewellery Name & Details</th>
                  <th className="py-3 px-4">Metal & Purity</th>
                  <th className="py-3 px-4">Weight</th>
                  <th className="py-3 px-4">Price</th>
                  <th className="py-3 px-4">In Stock</th>
                  <th className="py-3 px-4 text-center">Views</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0E7D6]">
                {products.map((p) => (
                  <tr key={p._id} className="hover:bg-[#FAF7F0]/60 transition-colors">
                    
                    {/* Thumbnail Image */}
                    <td className="py-3 px-4">
                      {p.thumbnailImage || p.images?.[0] ? (
                        <img
                          src={resolveImageUrl(p.thumbnailImage || p.images[0])}
                          alt={p.name}
                          className="w-12 h-12 object-cover rounded-xl border border-[#DDD4C0] bg-white"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                            if (e.currentTarget.nextSibling) {
                              e.currentTarget.nextSibling.style.display = 'flex';
                            }
                          }}
                        />
                      ) : null}
                      <div
                        className="w-12 h-12 rounded-xl bg-[#FAF7F0] border border-[#DDD4C0] items-center justify-center text-[10px] text-[#8C7E72]"
                        style={{ display: p.thumbnailImage || p.images?.[0] ? 'none' : 'flex' }}
                      >
                        TJ
                      </div>
                    </td>

                    {/* Name & Category */}
                    <td className="py-3 px-4">
                      <p className="font-semibold text-sm text-[#2D211C] leading-snug">{p.name}</p>
                      <div className="flex items-center gap-2 text-[11px] text-[#8C7E72] mt-0.5">
                        <span className="font-mono text-[#5A4F46]">{p.sku}</span>
                        <span>·</span>
                        <span className="capitalize">{p.category}</span>
                      </div>
                    </td>

                    {/* Metal & Purity */}
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                        p.metal === 'Gold'
                          ? 'bg-amber-50 text-amber-900 border border-amber-200'
                          : 'bg-slate-100 text-slate-800 border border-slate-200'
                      }`}>
                        <span>{p.metal === 'Gold' ? '🟡' : '⚪'}</span>
                        <span>{p.purity || (p.metal === 'Gold' ? '22K' : '925')} {p.metal}</span>
                      </span>
                    </td>

                    {/* Weight */}
                    <td className="py-3 px-4 font-mono font-medium text-[#2D211C]">
                      {p.weight ? `${p.weight} g` : '—'}
                    </td>

                    {/* Price */}
                    <td className="py-3 px-4 font-semibold text-[#2D211C]">
                      {p.estimatedPrice || p.fixedPrice ? formatINR(p.estimatedPrice || p.fixedPrice) : 'On Request'}
                    </td>

                    {/* In Stock 1-Click Toggle */}
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => handleToggleStock(p)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                          p.inStock !== false
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                            : 'bg-red-50 text-red-800 border border-red-200 hover:bg-red-100'
                        }`}
                        title="Click to toggle stock status"
                      >
                        {p.inStock !== false ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>In Stock</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3.5 h-3.5 text-red-600" />
                            <span>Out of Stock</span>
                          </>
                        )}
                      </button>
                    </td>

                    {/* Views Count */}
                    <td className="py-3 px-4 text-center">
                      <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                        <Flame className="w-3 h-3 text-amber-600" />
                        <span>{p.viewsCount || 0}</span>
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => handleOpenEdit(p)}
                          className="p-1.5 bg-[#FAF7F0] hover:bg-[#193C32] hover:text-white text-[#2D211C] rounded-lg border border-[#DDD4C0] transition-colors cursor-pointer"
                          title="Edit Jewellery"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(p._id, p.name)}
                          className="p-1.5 bg-red-50 hover:bg-red-600 hover:text-white text-red-700 rounded-lg border border-red-200 transition-colors cursor-pointer"
                          title="Delete Jewellery"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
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

      {/* ─────────────────────────────────────────────────────────────
          4. ADD / EDIT JEWELLERY MODAL (Clean, Focused, Friendly)
      ───────────────────────────────────────────────────────────── */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-[#FAF7F0] rounded-3xl max-w-xl w-full p-6 sm:p-8 border border-[#DDD4C0] shadow-2xl space-y-5 max-h-[92vh] overflow-y-auto">
            
            <div className="flex items-center justify-between pb-3 border-b border-[#DDD4C0]">
              <div>
                <h3 className="font-serif text-2xl text-[#2D211C]">
                  {editingProduct ? 'Edit Jewellery Piece' : 'Add New Jewellery Item'}
                </h3>
                <p className="text-xs text-[#74685F]">
                  Add a new gold or silver piece to the store catalogue
                </p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="w-8 h-8 rounded-full bg-white border border-[#DDD4C0] flex items-center justify-center text-[#74685F] hover:text-[#2D211C] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
              
              {/* Metal Selection Toggle: Gold vs Silver */}
              <div>
                <label className="block font-semibold mb-1.5 text-[#2D211C]">
                  1. Select Metal *
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, metal: 'Gold', purity: '22K' })}
                    className={`py-2.5 px-4 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-all ${
                      formData.metal === 'Gold'
                        ? 'bg-amber-100 border-amber-500 text-amber-900 shadow-xs'
                        : 'bg-white border-[#DDD4C0] text-[#74685F]'
                    }`}
                  >
                    <span>Gold Jewellery</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, metal: 'Silver', purity: '925' })}
                    className={`py-2.5 px-4 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-all ${
                      formData.metal === 'Silver'
                        ? 'bg-slate-200 border-slate-500 text-slate-900 shadow-xs'
                        : 'bg-white border-[#DDD4C0] text-[#74685F]'
                    }`}
                  >
                    <span>Silver Jewellery</span>
                  </button>
                </div>
              </div>

              {/* Jewellery Name */}
              <div>
                <label className="block font-semibold mb-1 text-[#2D211C]">
                  2. Jewellery Name (Design Title) *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => {
                    const nextName = e.target.value;
                    const detected = !editingProduct && !categoryTouched ? inferCategoryFromName(nextName) : '';
                    setFormData((prev) => ({
                      ...prev,
                      name: nextName,
                      category: detected || prev.category,
                    }));
                  }}
                  placeholder="e.g. Royal Rajputi Kundan Haar / Sterling Silver Payal"
                  className="w-full p-2.5 bg-white border border-[#DDD4C0] rounded-xl text-sm font-medium text-[#2D211C] focus:outline-none focus:border-[#C49338]"
                />
              </div>

              {/* Category Dropdown + Custom Category Option */}
              <div>
                <label className="block font-semibold mb-1 text-[#2D211C]">
                  3. Category *
                </label>
                <select
                  required
                  value={formData.category}
                  onWheel={(e) => e.currentTarget.blur()}
                  onChange={(e) => {
                    setCategoryTouched(true);
                    setFormData({ ...formData, category: e.target.value });
                  }}
                  className="w-full p-2.5 bg-white border border-[#DDD4C0] rounded-xl text-xs font-medium text-[#2D211C] focus:outline-none focus:border-[#C49338]"
                >
                  <option value="">-- Select Jewellery Category --</option>
                  {COMMON_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.label}
                    </option>
                  ))}
                </select>

                {(() => {
                  const suggested = inferCategoryFromName(formData.name);
                  const compatibleKada = suggested === 'kada' && formData.category === 'bangles';
                  if (suggested && formData.category && formData.category !== 'custom' && suggested !== formData.category && !compatibleKada) {
                    const suggestedLabel = COMMON_CATEGORIES.find((c) => c.id === suggested)?.label || suggested;
                    return (
                      <div className="mt-2 p-2.5 bg-amber-50 border border-amber-300 rounded-xl flex items-center justify-between gap-2 text-[11px] text-amber-900">
                        <span>
                          Name looks like <strong>{suggestedLabel}</strong>, please confirm category!
                        </span>
                        <button
                          type="button"
                          onClick={() => setFormData((prev) => ({ ...prev, category: suggested }))}
                          className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-semibold shrink-0 cursor-pointer"
                        >
                          Switch to {suggestedLabel}
                        </button>
                      </div>
                    );
                  }
                  return null;
                })()}

                {formData.category === 'custom' && (
                  <div className="mt-2">
                    <input
                      type="text"
                      required
                      value={customCategoryText}
                      onChange={(e) => setCustomCategoryText(e.target.value)}
                      placeholder="Type custom category name (e.g. Payals / Bridal Kadas / Mangalsutras)..."
                      className="w-full p-2.5 bg-white border-2 border-[#C49338] rounded-xl text-xs font-medium text-[#2D211C] focus:outline-none"
                    />
                  </div>
                )}
              </div>

              {/* Weight, Purity, and Estimated Price */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Weight */}
                <div>
                  <label className="block font-semibold mb-1 text-[#2D211C]">
                    Weight (Grams) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formData.weight}
                    onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                    placeholder="e.g. 24.50"
                    className="w-full p-2.5 bg-white border border-[#DDD4C0] rounded-xl font-mono text-sm focus:outline-none focus:border-[#C49338]"
                  />
                </div>

                {/* Purity */}
                <div>
                  <label className="block font-semibold mb-1 text-[#2D211C]">
                    Purity Standard *
                  </label>
                  <select
                    value={formData.purity}
                    onChange={(e) => setFormData({ ...formData, purity: e.target.value })}
                    className="w-full p-2.5 bg-white border border-[#DDD4C0] rounded-xl font-mono text-xs focus:outline-none"
                  >
                    {formData.metal === 'Gold' ? (
                      <>
                        <option value="22K">22K (916 BIS Hallmark)</option>
                        <option value="24K">24K (99.9% Pure Gold)</option>
                        <option value="18K">18K (Diamond Jewellery)</option>
                        <option value="14K">14K (Modern Gold)</option>
                      </>
                    ) : (
                      <>
                        <option value="925">925 (Sterling Silver)</option>
                        <option value="999">999 (Pure Fine Silver)</option>
                      </>
                    )}
                  </select>
                </div>

                {/* Estimated Price */}
                <div>
                  <label className="block font-semibold mb-1 text-[#2D211C]">
                    Estimated Price (₹)
                  </label>
                  <input
                    type="number"
                    value={formData.fixedPrice}
                    onChange={(e) => setFormData({ ...formData, fixedPrice: e.target.value })}
                    placeholder="e.g. 185000"
                    className="w-full p-2.5 bg-white border border-[#DDD4C0] rounded-xl font-mono text-sm focus:outline-none"
                  />
                </div>
              </div>

              {/* Photo Upload or URL */}
              <div>
                <label className="block font-semibold mb-1 text-[#2D211C]">
                  4. Jewellery Photo (Upload or Paste URL)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={formData.images}
                    onChange={(e) => setFormData({ ...formData, images: e.target.value })}
                    placeholder="Image URL or upload from phone/computer..."
                    className="flex-1 p-2.5 bg-white border border-[#DDD4C0] rounded-xl text-xs focus:outline-none"
                  />
                  <label className="px-3.5 py-2.5 bg-[#FAF7F0] border border-[#DDD4C0] hover:bg-[#F0E7D6] rounded-xl flex items-center gap-1.5 cursor-pointer text-xs font-semibold text-[#2D211C]">
                    <UploadCloud className="w-4 h-4 text-[#C49338]" />
                    <span>{uploadingImage ? 'Uploading...' : 'Upload'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Instant Photo Preview */}
                {formData.images && (
                  <div className="mt-2 flex items-center gap-3 bg-white p-2.5 rounded-xl border border-[#DDD4C0]">
                    <img
                      src={resolveImageUrl(formData.images.split(',')[0].trim())}
                      alt="Preview"
                      className="w-14 h-14 object-cover rounded-lg border border-[#DDD4C0]"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                    <div className="text-[11px] text-[#74685F]">
                      <span className="font-semibold text-emerald-800 block">Photo attached successfully</span>
                      <span className="truncate max-w-xs block font-mono text-[10px]">
                        {formData.images.split(',')[0].trim()}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Description */}
              <div>
                <label className="block font-semibold mb-1 text-[#2D211C]">
                  5. Short Description / Craft Details (Optional)
                </label>
                <textarea
                  rows="2"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="e.g. BIS Hallmarked, handcrafted with fine antique finish in Behror..."
                  className="w-full p-2.5 bg-white border border-[#DDD4C0] rounded-xl text-xs leading-relaxed focus:outline-none"
                />
              </div>

              {/* Stock Toggle & SKU */}
              <div className="flex items-center justify-between pt-2">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-[#2D211C]">
                  <input
                    type="checkbox"
                    checked={formData.inStock}
                    onChange={(e) => setFormData({ ...formData, inStock: e.target.checked })}
                    className="w-4 h-4 rounded text-[#193C32]"
                  />
                  <span>Currently In Stock</span>
                </label>

                {formData.sku && (
                  <span className="text-[11px] font-mono text-[#8C7E72]">
                    SKU: {formData.sku}
                  </span>
                )}
              </div>

              {/* Form Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-[#DDD4C0]">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-5 py-2.5 border border-[#DDD4C0] rounded-xl text-[#74685F] hover:bg-neutral-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-7 py-2.5 bg-[#193C32] hover:bg-[#132419] text-white font-semibold rounded-xl flex items-center gap-2 cursor-pointer shadow-sm"
                >
                  {saving && <RefreshCw className="w-4 h-4 animate-spin text-[#C49338]" />}
                  <span>{editingProduct ? 'Update Jewellery' : 'Save Jewellery Piece'}</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default ProductsTab;
