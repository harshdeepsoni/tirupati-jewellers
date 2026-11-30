import React, { useState, useEffect } from 'react';
import { 
  Check, 
  RefreshCw, 
  Eye, 
  Plus, 
  Trash2, 
  ArrowUp, 
  ArrowDown, 
  Sparkles,
  Sliders,
  Layout,
  Layers,
  Image as ImageIcon
} from 'lucide-react';
import { API_BASE } from '../../config/api';

const HomepageEditorTab = ({ token }) => {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const fetchConfig = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/homepage`);
      const json = await res.json();
      if (json.success && json.config) {
        setConfig(json.config);
      }
    } catch (err) {
      console.warn('Error fetching homepage config');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConfig();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg('');

    try {
      const res = await fetch(`${API_BASE}/homepage`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(config),
      });
      const json = await res.json();
      if (json.success) {
        setConfig(json.config);
        setSuccessMsg('Homepage content & section ordering successfully published to live website!');
        setTimeout(() => setSuccessMsg(''), 4000);
      } else {
        alert(json.message || 'Save failed');
      }
    } catch (err) {
      alert('Error updating homepage configuration');
    } finally {
      setSaving(false);
    }
  };

  const handleSlideChange = (idx, field, val) => {
    const updated = [...config.heroCarousel.slides];
    updated[idx] = { ...updated[idx], [field]: val };
    setConfig({
      ...config,
      heroCarousel: { ...config.heroCarousel, slides: updated },
    });
  };

  const handleAddSlide = () => {
    const newSlide = {
      id: `slide-${Date.now()}`,
      title: 'New Royal Jewellery Milestone',
      subtitle: 'Handcrafted with reverence in 22K hallmark gold.',
      image: '/src/assets/hero-slide-1.jpg',
      tag: 'NEW CEREMONIAL COLLECTION',
      buttonText: 'Explore Collection',
      buttonLink: '/gold',
      active: true,
      order: (config.heroCarousel?.slides?.length || 0) + 1,
    };
    setConfig({
      ...config,
      heroCarousel: {
        ...config.heroCarousel,
        slides: [...(config.heroCarousel?.slides || []), newSlide],
      },
    });
  };

  const handleDeleteSlide = (idx) => {
    const updated = config.heroCarousel.slides.filter((_, i) => i !== idx);
    setConfig({
      ...config,
      heroCarousel: { ...config.heroCarousel, slides: updated },
    });
  };

  const handleMoveSlide = (idx, direction) => {
    const slides = [...config.heroCarousel.slides];
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= slides.length) return;

    const temp = slides[idx];
    slides[idx] = slides[targetIdx];
    slides[targetIdx] = temp;

    setConfig({
      ...config,
      heroCarousel: { ...config.heroCarousel, slides },
    });
  };

  const handleToggleSection = (secId) => {
    const sections = config.sections.map((s) =>
      s.id === secId ? { ...s, enabled: !s.enabled } : s
    );
    setConfig({ ...config, sections });
  };

  const handleMoveSection = (idx, direction) => {
    const sections = [...config.sections];
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= sections.length) return;

    const temp = sections[idx];
    sections[idx] = sections[targetIdx];
    sections[targetIdx] = temp;

    setConfig({ ...config, sections });
  };

  if (loading || !config) {
    return <div className="py-24 text-center text-sm text-[#74685F]">Loading homepage editor...</div>;
  }

  return (
    <div className="space-y-8 text-left">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#DDD4C0] gap-4">
        <div>
          <h2 className="font-serif text-2xl text-[#2D211C] font-normal">
            Homepage Visual Content Editor
          </h2>
          <p className="text-xs text-[#74685F] font-light">
            Control the announcement ribbon, hero slides, section visibility, and karigar custom design banner.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {successMsg && (
            <span className="text-xs font-medium text-emerald-800 bg-emerald-100 px-3 py-1.5 rounded-xl border border-emerald-300">
              {successMsg}
            </span>
          )}
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2.5 bg-[#1A3025] hover:bg-[#132419] text-[#E8DFC8] font-sans text-xs tracking-wider uppercase font-semibold rounded-xl shadow-md transition-all flex items-center gap-2"
          >
            {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
            <span>Publish Changes</span>
          </button>
        </div>
      </div>

      {/* 1. Announcement Bar Settings */}
      <div className="bg-white p-6 rounded-2xl border border-[#DDD4C0] shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#F0E7D6]">
          <h3 className="font-serif text-lg text-[#2D211C] font-normal flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#C49338]" />
            <span>Top Announcement Ribbon</span>
          </h3>
          <label className="flex items-center gap-2 cursor-pointer text-xs">
            <input
              type="checkbox"
              checked={config.announcementBar?.enabled}
              onChange={(e) =>
                setConfig({
                  ...config,
                  announcementBar: { ...config.announcementBar, enabled: e.target.checked },
                })
              }
            />
            <span className="font-medium text-[#2D211C]">Enable Bar</span>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="md:col-span-2">
            <label className="block font-medium mb-1 text-[#5A4F46]">Ribbon Text Announcement</label>
            <input
              type="text"
              value={config.announcementBar?.text || ''}
              onChange={(e) =>
                setConfig({
                  ...config,
                  announcementBar: { ...config.announcementBar, text: e.target.value },
                })
              }
              className="w-full p-2.5 bg-[#FAF7F0] border border-[#DDD4C0] rounded-xl text-xs"
            />
          </div>
          <div>
            <label className="block font-medium mb-1 text-[#5A4F46]">Click Destination Link</label>
            <input
              type="text"
              value={config.announcementBar?.link || ''}
              onChange={(e) =>
                setConfig({
                  ...config,
                  announcementBar: { ...config.announcementBar, link: e.target.value },
                })
              }
              placeholder="/gold"
              className="w-full p-2.5 bg-[#FAF7F0] border border-[#DDD4C0] rounded-xl text-xs"
            />
          </div>
        </div>
      </div>

      {/* 2. Hero Carousel Slides Management */}
      <div className="bg-white p-6 rounded-2xl border border-[#DDD4C0] shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#F0E7D6]">
          <div>
            <h3 className="font-serif text-lg text-[#2D211C] font-normal">
              Hero Carousel Slides ({config.heroCarousel?.slides?.length || 0})
            </h3>
            <p className="text-xs text-[#74685F] font-light">
              High-impact luxury slides displayed on the homepage with models and collections.
            </p>
          </div>
          <button
            onClick={handleAddSlide}
            className="px-4 py-2 bg-[#F0E7D6] hover:bg-[#E8DFC8] text-[#2D211C] rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Slide</span>
          </button>
        </div>

        <div className="space-y-4">
          {config.heroCarousel?.slides?.map((slide, idx) => (
            <div
              key={slide.id || idx}
              className="bg-[#FAF7F0] p-4 rounded-xl border border-[#DDD4C0] space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-xs text-[#C49338] uppercase tracking-wider">
                  Slide #{idx + 1}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleMoveSlide(idx, 'up')}
                    disabled={idx === 0}
                    className="p-1 hover:bg-white rounded text-[#5A4F46] disabled:opacity-30"
                    title="Move Up"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleMoveSlide(idx, 'down')}
                    disabled={idx === config.heroCarousel.slides.length - 1}
                    className="p-1 hover:bg-white rounded text-[#5A4F46] disabled:opacity-30"
                    title="Move Down"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDeleteSlide(idx)}
                    className="p-1 hover:bg-red-50 text-red-600 rounded ml-2"
                    title="Remove Slide"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="block text-[10px] text-[#8C7E72] uppercase font-semibold mb-1">Tagline</label>
                  <input
                    type="text"
                    value={slide.tag || ''}
                    onChange={(e) => handleSlideChange(idx, 'tag', e.target.value)}
                    className="w-full p-2 bg-white border border-[#DDD4C0] rounded-lg"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-[10px] text-[#8C7E72] uppercase font-semibold mb-1">Slide Title</label>
                  <input
                    type="text"
                    value={slide.title || ''}
                    onChange={(e) => handleSlideChange(idx, 'title', e.target.value)}
                    className="w-full p-2 bg-white border border-[#DDD4C0] rounded-lg font-serif"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="md:col-span-2">
                  <label className="block text-[10px] text-[#8C7E72] uppercase font-semibold mb-1">Subtitle / Description</label>
                  <input
                    type="text"
                    value={slide.subtitle || ''}
                    onChange={(e) => handleSlideChange(idx, 'subtitle', e.target.value)}
                    className="w-full p-2 bg-white border border-[#DDD4C0] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-[#8C7E72] uppercase font-semibold mb-1">Image URL</label>
                  <input
                    type="text"
                    value={slide.image || ''}
                    onChange={(e) => handleSlideChange(idx, 'image', e.target.value)}
                    className="w-full p-2 bg-white border border-[#DDD4C0] rounded-lg"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Sections Reordering & Visibility Toggles */}
      <div className="bg-white p-6 rounded-2xl border border-[#DDD4C0] shadow-xs space-y-4">
        <h3 className="font-serif text-lg text-[#2D211C] font-normal pb-3 border-b border-[#F0E7D6]">
          Homepage Sections Visibility & Order
        </h3>
        <p className="text-xs text-[#74685F] font-light">
          Enable or disable sections, or reorder where they appear on the live homepage.
        </p>

        <div className="divide-y divide-[#F0E7D6]">
          {config.sections?.map((sec, idx) => (
            <div key={sec.id} className="py-3 flex items-center justify-between text-xs">
              <div className="flex items-center gap-3">
                <span className="w-5 font-mono text-[#8C7E72] font-semibold">#{idx + 1}</span>
                <span className={`font-medium ${sec.enabled ? 'text-[#2D211C]' : 'text-[#8C7E72] line-through'}`}>
                  {sec.title}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sec.enabled}
                    onChange={() => handleToggleSection(sec.id)}
                  />
                  <span className="text-[11px] font-medium">{sec.enabled ? 'Visible' : 'Hidden'}</span>
                </label>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleMoveSection(idx, 'up')}
                    disabled={idx === 0}
                    className="p-1 hover:bg-[#FAF7F0] rounded disabled:opacity-30"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleMoveSection(idx, 'down')}
                    disabled={idx === config.sections.length - 1}
                    className="p-1 hover:bg-[#FAF7F0] rounded disabled:opacity-30"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Custom Karigar Studio Section */}
      <div className="bg-white p-6 rounded-2xl border border-[#DDD4C0] shadow-xs space-y-4">
        <h3 className="font-serif text-lg text-[#2D211C] font-normal pb-3 border-b border-[#F0E7D6]">
          Custom Karigar Section ("Apna Design, Hamare Karigar")
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-medium mb-1 text-[#5A4F46]">Section Heading</label>
            <input
              type="text"
              value={config.customDesign?.heading || ''}
              onChange={(e) =>
                setConfig({
                  ...config,
                  customDesign: { ...config.customDesign, heading: e.target.value },
                })
              }
              className="w-full p-2.5 bg-[#FAF7F0] border border-[#DDD4C0] rounded-xl"
            />
          </div>

          <div>
            <label className="block font-medium mb-1 text-[#5A4F46]">Jewellery Box Image URL</label>
            <input
              type="text"
              value={config.customDesign?.image || ''}
              onChange={(e) =>
                setConfig({
                  ...config,
                  customDesign: { ...config.customDesign, image: e.target.value },
                })
              }
              className="w-full p-2.5 bg-[#FAF7F0] border border-[#DDD4C0] rounded-xl"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block font-medium mb-1 text-[#5A4F46]">Description Paragraph</label>
            <textarea
              rows="3"
              value={config.customDesign?.description || ''}
              onChange={(e) =>
                setConfig({
                  ...config,
                  customDesign: { ...config.customDesign, description: e.target.value },
                })
              }
              className="w-full p-2.5 bg-[#FAF7F0] border border-[#DDD4C0] rounded-xl"
            ></textarea>
          </div>
        </div>
      </div>

    </div>
  );
};

export default HomepageEditorTab;
