import React, { useState, useEffect } from 'react';
import { 
  Palette, 
  Check, 
  RefreshCw, 
  RotateCcw, 
  Sparkles, 
  Type, 
  Layout, 
  ShieldCheck,
  History
} from 'lucide-react';
import { useShopCMS } from '../../context/ShopCMSContext';
import { API_BASE } from '../../config/api';

const PRESETS = [
  {
    name: 'Cream & Dark Green',
    description: 'Signature Rajasthani royal heritage with silk champagne cream, deep forest green, and pure gold accents.',
    bgPreview: '#FAF7F0',
    accentPreview: '#C49338',
    darkPreview: '#1A3025',
  },
  {
    name: 'Royal Black & Gold',
    description: 'Ultra-luxury midnight black theme with high-contrast radiant gold bullion reflections.',
    bgPreview: '#121212',
    accentPreview: '#D4AF37',
    darkPreview: '#242424',
  },
  {
    name: 'Ivory & Champagne',
    description: 'Subtle high-fashion bridal palette with pristine ivory, warm bronze, and champagne borders.',
    bgPreview: '#FDFCFA',
    accentPreview: '#B8860B',
    darkPreview: '#362B28',
  },
];

const AppearanceTab = ({ token }) => {
  const { refetchCMS } = useShopCMS();
  const [theme, setTheme] = useState(null);
  const [versions, setVersions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const fetchThemeData = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/theme`);
      const json = await res.json();
      if (json.success && json.theme) {
        setTheme(json.theme);
      }

      const verRes = await fetch(`${API_BASE}/theme/versions`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const verJson = await verRes.json();
      if (verJson.success) {
        setVersions(verJson.history || []);
      }
    } catch (err) {
      console.warn('Error loading theme');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchThemeData();
  }, []);

  const handleApplyPreset = async (presetName) => {
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE}/theme`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ presetName }),
      });
      const json = await res.json();
      if (json.success) {
        setTheme(json.theme);
        setSuccessMsg(`Preset "${presetName}" applied and published to public website!`);
        refetchCMS();
        fetchThemeData();
        setTimeout(() => setSuccessMsg(''), 4000);
      }
    } catch (err) {
      alert('Failed to apply preset');
    } finally {
      setSaving(false);
    }
  };

  const handleColorChange = (key, val) => {
    setTheme({
      ...theme,
      presetName: 'Custom',
      colors: {
        ...theme.colors,
        [key]: val,
      },
    });
  };

  const handleSaveCustom = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg('');

    try {
      const res = await fetch(`${API_BASE}/theme`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(theme),
      });
      const json = await res.json();
      if (json.success) {
        setTheme(json.theme);
        setSuccessMsg(`Theme Version ${json.theme.version} published live! Public website colors updated.`);
        refetchCMS();
        fetchThemeData();
        setTimeout(() => setSuccessMsg(''), 4000);
      } else {
        alert(json.message || 'Save failed');
      }
    } catch (err) {
      alert('Error updating theme');
    } finally {
      setSaving(false);
    }
  };

  const handleRollback = async (ver) => {
    if (!window.confirm(`Rollback website appearance to Version ${ver}?`)) return;
    try {
      const res = await fetch(`${API_BASE}/theme/rollback/${ver}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (json.success) {
        setTheme(json.theme);
        setSuccessMsg(`Successfully restored theme to Version ${ver}!`);
        refetchCMS();
        fetchThemeData();
      }
    } catch (err) {
      alert('Error rolling back theme');
    }
  };

  if (loading || !theme) {
    return <div className="py-24 text-center text-sm text-[#74685F]">Loading appearance settings...</div>;
  }

  return (
    <div className="space-y-8 text-left">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#DDD4C0] gap-4">
        <div>
          <h2 className="font-serif text-2xl text-[#2D211C] font-normal">
            Website Appearance & Visual Theme Editor
          </h2>
          <p className="text-xs text-[#74685F] font-light">
            Live theme controls. Changes update the public website via dynamic CSS variables and layout configurations.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {successMsg && (
            <span className="text-xs font-medium text-emerald-800 bg-emerald-100 px-3 py-1.5 rounded-xl border border-emerald-300">
              {successMsg}
            </span>
          )}
          <button
            onClick={handleSaveCustom}
            disabled={saving}
            className="px-6 py-2.5 bg-[#1A3025] hover:bg-[#132419] text-[#E8DFC8] font-sans text-xs tracking-wider uppercase font-semibold rounded-xl shadow-md transition-all flex items-center gap-2"
          >
            {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
            <span>Publish Theme Live</span>
          </button>
        </div>
      </div>

      {/* 1. Theme Presets Grid */}
      <div className="bg-white p-6 rounded-2xl border border-[#DDD4C0] shadow-xs space-y-4">
        <h3 className="font-serif text-lg text-[#2D211C] font-normal pb-3 border-b border-[#F0E7D6]">
          Luxury Theme Presets
        </h3>
        <p className="text-xs text-[#74685F] font-light">
          Switch the visual atmosphere of your jewellery store with 1-click curated colour palettes.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
          {PRESETS.map((preset) => {
            const isSelected = theme.presetName === preset.name;
            return (
              <div
                key={preset.name}
                className={`p-5 rounded-xl border transition-all space-y-3 cursor-pointer ${
                  isSelected
                    ? 'border-[#C49338] bg-[#F0E7D6]/30 shadow-sm'
                    : 'border-[#DDD4C0] hover:border-[#8C7E72]'
                }`}
                onClick={() => handleApplyPreset(preset.name)}
              >
                <div className="flex items-center justify-between">
                  <span className="font-serif text-base font-normal text-[#2D211C]">{preset.name}</span>
                  {isSelected && (
                    <span className="w-5 h-5 rounded-full bg-[#C49338] text-white flex items-center justify-center text-[10px]">
                      ✓
                    </span>
                  )}
                </div>

                {/* Color swatches */}
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full border border-black/10" style={{ backgroundColor: preset.bgPreview }}></span>
                  <span className="w-6 h-6 rounded-full border border-black/10" style={{ backgroundColor: preset.accentPreview }}></span>
                  <span className="w-6 h-6 rounded-full border border-black/10" style={{ backgroundColor: preset.darkPreview }}></span>
                </div>

                <p className="text-[11px] text-[#74685F] font-light leading-relaxed">
                  {preset.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Custom Color Customizer */}
      <div className="bg-white p-6 rounded-2xl border border-[#DDD4C0] shadow-xs space-y-5">
        <h3 className="font-serif text-lg text-[#2D211C] font-normal pb-3 border-b border-[#F0E7D6]">
          Fine-Grained Color Controls
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 text-xs">
          {[
            { label: 'Main Website Background', key: 'mainBg', val: theme.colors?.mainBg },
            { label: 'Secondary / Card Background', key: 'secondaryBg', val: theme.colors?.secondaryBg },
            { label: 'Header / Navbar Background', key: 'headerBg', val: theme.colors?.headerBg },
            { label: 'Footer Background', key: 'footerBg', val: theme.colors?.footerBg },
            { label: 'Accent Luxury Gold', key: 'accentGold', val: theme.colors?.accentGold },
            { label: 'Primary Headings & Text', key: 'textPrimary', val: theme.colors?.textPrimary },
            { label: 'Secondary Captions', key: 'textSecondary', val: theme.colors?.textSecondary },
            { label: 'Primary Button Background', key: 'buttonBg', val: theme.colors?.buttonBg },
            { label: 'Primary Button Text', key: 'buttonText', val: theme.colors?.buttonText },
          ].map((item) => (
            <div key={item.key} className="bg-[#FAF7F0] p-4 rounded-xl border border-[#DDD4C0] space-y-2">
              <label className="block text-[11px] font-medium text-[#5A4F46]">{item.label}</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={item.val || '#ffffff'}
                  onChange={(e) => handleColorChange(item.key, e.target.value)}
                  className="w-9 h-9 rounded-lg border border-[#DDD4C0] cursor-pointer bg-transparent"
                />
                <input
                  type="text"
                  value={item.val || ''}
                  onChange={(e) => handleColorChange(item.key, e.target.value)}
                  className="w-full p-2 bg-white border border-[#DDD4C0] rounded-lg font-mono text-xs text-[#2D211C]"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Branding & Logo */}
      <div className="bg-white p-6 rounded-2xl border border-[#DDD4C0] shadow-xs space-y-4">
        <h3 className="font-serif text-lg text-[#2D211C] font-normal pb-3 border-b border-[#F0E7D6]">
          Store Branding & Logo Settings
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-medium mb-1 text-[#5A4F46]">Brand Store Name</label>
            <input
              type="text"
              value={theme.branding?.brandName || ''}
              onChange={(e) =>
                setTheme({
                  ...theme,
                  branding: { ...theme.branding, brandName: e.target.value },
                })
              }
              className="w-full p-2.5 bg-[#FAF7F0] border border-[#DDD4C0] rounded-xl font-serif"
            />
          </div>

          <div>
            <label className="block font-medium mb-1 text-[#5A4F46]">Brand Tagline</label>
            <input
              type="text"
              value={theme.branding?.tagline || ''}
              onChange={(e) =>
                setTheme({
                  ...theme,
                  branding: { ...theme.branding, tagline: e.target.value },
                })
              }
              className="w-full p-2.5 bg-[#FAF7F0] border border-[#DDD4C0] rounded-xl"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block font-medium mb-1 text-[#5A4F46]">Logo Image URL</label>
            <input
              type="text"
              value={theme.branding?.logoUrl || ''}
              onChange={(e) =>
                setTheme({
                  ...theme,
                  branding: { ...theme.branding, logoUrl: e.target.value },
                })
              }
              className="w-full p-2.5 bg-[#FAF7F0] border border-[#DDD4C0] rounded-xl"
            />
          </div>
        </div>
      </div>

      {/* 4. Version History & Rollback */}
      <div className="bg-white p-6 rounded-2xl border border-[#DDD4C0] shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#F0E7D6]">
          <h3 className="font-serif text-lg text-[#2D211C] font-normal flex items-center gap-2">
            <History className="w-4 h-4 text-[#8C7E72]" />
            <span>Theme Version History & Rollback</span>
          </h3>
          <span className="text-xs text-[#8C7E72]">Current: Version {theme.version}</span>
        </div>

        <div className="divide-y divide-[#F0E7D6]">
          {versions.map((ver) => (
            <div key={ver._id} className="py-2.5 flex items-center justify-between text-xs">
              <div>
                <span className="font-mono font-bold text-[#1A3025]">v{ver.version}</span>
                <span className="text-[#8C7E72] ml-2">({ver.presetName})</span>
                <span className="text-[10px] text-[#A6978C] block">
                  Published {new Date(ver.createdAt).toLocaleString('en-IN')} by {ver.updatedBy}
                </span>
              </div>

              {ver.version !== theme.version && (
                <button
                  onClick={() => handleRollback(ver.version)}
                  className="px-3 py-1 bg-[#FAF7F0] hover:bg-[#F0E7D6] text-[#2D211C] border border-[#DDD4C0] rounded-lg text-xs font-medium transition-colors"
                >
                  Restore v{ver.version}
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

export default AppearanceTab;
