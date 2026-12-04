import React, { useState, useEffect } from 'react';
import { 
  UploadCloud, 
  Folder, 
  Search, 
  Trash2, 
  Copy, 
  Check, 
  Image as ImageIcon, 
  Eye, 
  RefreshCw, 
  AlertCircle,
  FileText
} from 'lucide-react';
import { API_BASE } from '../../config/api';
import { resolveImageUrl } from '../../utils/priceCalculator';
import { compressImageForUpload } from '../../utils/imageOptimizer';

const FOLDERS = [
  { id: 'all', label: 'All Media' },
  { id: 'hero', label: 'Hero Slides' },
  { id: 'models', label: 'Jewellery Models' },
  { id: 'products', label: 'Product Photos' },
  { id: 'categories', label: 'Categories' },
  { id: 'bridal', label: 'Bridal Campaign' },
  { id: 'custom_design', label: 'Custom Karigar' },
  { id: 'gold_banners', label: 'Gold Banners' },
  { id: 'silver_banners', label: 'Silver Banners' },
  { id: 'general', label: 'General / Store' },
];

const MediaLibraryTab = ({ token }) => {
  const [mediaList, setMediaList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFolder, setActiveFolder] = useState('all');
  const [search, setSearch] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadFolder, setUploadFolder] = useState('products');
  const [copiedUrl, setCopiedUrl] = useState('');

  const fetchMedia = async () => {
    setLoading(true);
    try {
      let url = `${API_BASE}/media?limit=100`;
      if (activeFolder !== 'all') url += `&folder=${activeFolder}`;
      if (search) url += `&search=${encodeURIComponent(search)}`;

      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (json.success) {
        setMediaList(json.media || []);
      }
    } catch (err) {
      console.warn('Error fetching media');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedia();
  }, [activeFolder]);

  const handleFileUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    const formData = new FormData();
    for (let i = 0; i < files.length; i++) {
      const optimizedFile = await compressImageForUpload(files[i]);
      formData.append('images', optimizedFile);
    }
    formData.append('folder', uploadFolder);

    try {
      const res = await fetch(`${API_BASE}/media/upload`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const json = await res.json();
      if (json.success) {
        fetchMedia();
      } else {
        alert(json.message || 'Upload failed');
      }
    } catch (err) {
      alert('Error uploading media');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete image "${title}" from library?`)) return;

    try {
      const res = await fetch(`${API_BASE}/media/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (json.success) {
        fetchMedia();
      } else {
        alert(json.message || 'Deletion failed');
      }
    } catch (err) {
      alert('Error deleting image');
    }
  };

  const handleCopy = (url) => {
    navigator.clipboard.writeText(url);
    setCopiedUrl(url);
    setTimeout(() => setCopiedUrl(''), 2500);
  };

  return (
    <div className="space-y-6 text-left">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl text-[#2D211C] font-normal">
            Central Media Library
          </h2>
          <p className="text-xs text-[#74685F] font-light">
            Upload, organize, preview, and replace high-resolution jewellery photographs and banner visuals.
          </p>
        </div>

        {/* Upload Button */}
        <div className="flex items-center gap-3">
          <select
            value={uploadFolder}
            onChange={(e) => setUploadFolder(e.target.value)}
            className="px-3 py-2 bg-white border border-[#DDD4C0] rounded-xl text-xs text-[#2D211C] focus:outline-none"
          >
            {FOLDERS.filter(f => f.id !== 'all').map(f => (
              <option key={f.id} value={f.id}>Upload into: {f.label}</option>
            ))}
          </select>

          <label className="px-5 py-2.5 bg-[#1A3025] hover:bg-[#132419] text-[#E8DFC8] font-sans text-xs tracking-wider uppercase font-semibold rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer">
            <UploadCloud className="w-4 h-4" />
            <span>{uploading ? 'Uploading...' : 'Upload Photos'}</span>
            <input
              type="file"
              multiple
              accept="image/*"
              className="hidden"
              onChange={handleFileUpload}
              disabled={uploading}
            />
          </label>
        </div>
      </div>

      {/* Folders Tab Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-[#DDD4C0]">
        {FOLDERS.map((folder) => (
          <button
            key={folder.id}
            onClick={() => setActiveFolder(folder.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all flex items-center gap-1.5 ${
              activeFolder === folder.id
                ? 'bg-[#1A3025] text-[#E8DFC8] shadow-xs'
                : 'bg-white border border-[#DDD4C0] text-[#5A4F46] hover:bg-neutral-50'
            }`}
          >
            <Folder className="w-3.5 h-3.5" />
            <span>{folder.label}</span>
          </button>
        ))}
      </div>

      {/* Media Grid */}
      {loading ? (
        <div className="py-24 text-center text-sm text-[#74685F]">Loading media assets...</div>
      ) : mediaList.length === 0 ? (
        <div className="py-24 text-center bg-white rounded-2xl border border-[#DDD4C0]">
          <ImageIcon className="w-12 h-12 text-[#8C7E72] mx-auto mb-2 opacity-50" />
          <p className="text-sm text-[#74685F]">No images in this collection yet.</p>
          <p className="text-xs text-[#8C7E72] mt-1">Upload high-res photos to use on your homepage, products, or banners.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {mediaList.map((item) => (
            <div
              key={item._id}
              className="group bg-white rounded-xl border border-[#DDD4C0] overflow-hidden shadow-2xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div className="relative aspect-square bg-[#FAF7F0] overflow-hidden">
                <img
                  src={resolveImageUrl(item.url)}
                  alt={item.title || item.filename}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <button
                    onClick={() => handleCopy(item.url)}
                    className="p-2 bg-white text-[#2D211C] rounded-lg shadow-sm hover:bg-[#FAF7F0]"
                    title="Copy URL"
                  >
                    {copiedUrl === item.url ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => handleDelete(item._id, item.title || item.filename)}
                    className="p-2 bg-white text-red-600 rounded-lg shadow-sm hover:bg-red-50"
                    title="Delete Image"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="p-3 text-left space-y-1">
                <p className="text-xs font-medium text-[#2D211C] truncate" title={item.title || item.filename}>
                  {item.title || item.filename}
                </p>
                <div className="flex items-center justify-between text-[10px] text-[#8C7E72]">
                  <span className="capitalize">{item.folder}</span>
                  <span>{(item.size / 1024).toFixed(0)} KB</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};

export default MediaLibraryTab;
