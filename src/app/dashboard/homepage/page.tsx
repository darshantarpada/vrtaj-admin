'use client';

import { useEffect, useState } from 'react';
import { Save, Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { getHomepageContent, updateHomepageContent } from '@/lib/api';

export default function HomepageContentPage() {
  const [content, setContent] = useState<any>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getHomepageContent()
      .then(setContent)
      .catch(() => toast.error('Failed to load content'));
  }, []);

  function update(field: string, value: any) {
    setContent((prev: any) => ({ ...prev, [field]: value }));
  }

  function updateFeature(i: number, field: string, value: string) {
    setContent((prev: any) => {
      const features = [...prev.whyChooseFeatures];
      features[i] = { ...features[i], [field]: value };
      return { ...prev, whyChooseFeatures: features };
    });
  }

  function addFeature() {
    setContent((prev: any) => ({
      ...prev,
      whyChooseFeatures: [...prev.whyChooseFeatures, { title: '', description: '', icon: 'shield' }],
    }));
  }

  function removeFeature(i: number) {
    setContent((prev: any) => ({
      ...prev,
      whyChooseFeatures: prev.whyChooseFeatures.filter((_: any, idx: number) => idx !== i),
    }));
  }

  async function handleSave() {
    setSaving(true);
    try {
      await updateHomepageContent(content);
      toast.success('Homepage content saved!');
    } catch {
      toast.error('Failed to save changes');
    } finally {
      setSaving(false);
    }
  }

  if (!content) return <div className="p-8 text-gray-400">Loading...</div>;

  const inputClass = 'input';

  return (
    <div className="p-8 max-w-3xl">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Homepage Content</h1>
        <button onClick={handleSave} disabled={saving} className="btn-primary disabled:opacity-60">
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      <div className="space-y-6">
        {/* Hero */}
        <div className="card p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Hero Section</h2>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1.5">Title</label>
              <input value={content.heroTitle || ''} onChange={(e) => update('heroTitle', e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1.5">Subtitle</label>
              <textarea rows={2} value={content.heroSubtitle || ''} onChange={(e) => update('heroSubtitle', e.target.value)} className={`${inputClass} resize-none`} />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1.5">CTA Button Text</label>
              <input value={content.heroCta || ''} onChange={(e) => update('heroCta', e.target.value)} className={inputClass} />
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="card p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Stats</h2>
          <div className="grid grid-cols-3 gap-4">
            {[
              { field: 'statCustomers', label: 'Happy Customers' },
              { field: 'statProducts', label: 'Unique Products' },
              { field: 'statSatisfaction', label: 'Satisfaction Rate' },
            ].map(({ field, label }) => (
              <div key={field}>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">{label}</label>
                <input value={content[field] || ''} onChange={(e) => update(field, e.target.value)} className={inputClass} placeholder="e.g. 500+" />
              </div>
            ))}
          </div>
        </div>

        {/* Featured Products section */}
        <div className="card p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Featured Products Section</h2>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1.5">Section Title</label>
              <input value={content.featuredTitle || ''} onChange={(e) => update('featuredTitle', e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1.5">Description</label>
              <textarea rows={2} value={content.featuredDescription || ''} onChange={(e) => update('featuredDescription', e.target.value)} className={`${inputClass} resize-none`} />
            </div>
          </div>
        </div>

        {/* Why Choose Features */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">Why Choose Features</h2>
            <button type="button" onClick={addFeature} className="btn-outline text-xs">
              <Plus className="w-3.5 h-3.5" /> Add Feature
            </button>
          </div>
          <div className="space-y-4">
            {(content.whyChooseFeatures || []).map((feature: any, i: number) => (
              <div key={i} className="border border-gray-100 rounded-xl p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="text-xs font-medium text-gray-600 block mb-1">Title</label>
                      <input value={feature.title} onChange={(e) => updateFeature(i, 'title', e.target.value)} className={inputClass} placeholder="Feature title" />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-600 block mb-1">Icon (shield/tag/sparkles/truck)</label>
                      <input value={feature.icon} onChange={(e) => updateFeature(i, 'icon', e.target.value)} className={inputClass} placeholder="shield" />
                    </div>
                    <div className="md:col-span-3">
                      <label className="text-xs font-medium text-gray-600 block mb-1">Description</label>
                      <textarea rows={2} value={feature.description} onChange={(e) => updateFeature(i, 'description', e.target.value)} className={`${inputClass} resize-none`} />
                    </div>
                  </div>
                  <button type="button" onClick={() => removeFeature(i)} className="p-1.5 text-gray-400 hover:text-red-500 mt-1">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Reviews section */}
        <div className="card p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Reviews Section</h2>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1.5">Section Title</label>
              <input value={content.reviewsTitle || ''} onChange={(e) => update('reviewsTitle', e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1.5">Subtitle</label>
              <input value={content.reviewsSubtitle || ''} onChange={(e) => update('reviewsSubtitle', e.target.value)} className={inputClass} />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <button onClick={handleSave} disabled={saving} className="btn-primary disabled:opacity-60">
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save All Changes'}
        </button>
      </div>
    </div>
  );
}
