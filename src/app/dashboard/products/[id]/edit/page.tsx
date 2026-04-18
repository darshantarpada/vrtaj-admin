'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Plus, X, Upload, ArrowLeft, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';
import Image from 'next/image';
import {
  getProductById,
  updateProduct,
  getCategories,
  uploadImages,
  getImageUrl,
} from '@/lib/api';

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [categories, setCategories] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    name: '',
    sku: '',
    category: '',
    price: '',
    discountPrice: '',
    stock: '',
    description: '',
    shortDescription: '',
    isActive: true,
    isFeatured: false,
  });
  const [images, setImages] = useState<string[]>([]);
  const [specs, setSpecs] = useState<{ key: string; value: string }[]>([]);

  useEffect(() => {
    async function loadData() {
      try {
        const [product, cats] = await Promise.all([
          getProductById(id),
          getCategories(),
        ]);

        setCategories(cats);

        setForm({
          name: product.name || '',
          sku: product.sku || '',
          category: product.category?._id || product.category || '',
          price: product.price?.toString() || '',
          discountPrice: product.discountPrice ? product.discountPrice.toString() : '',
          stock: product.stock?.toString() || '',
          description: product.description || '',
          shortDescription: product.shortDescription || '',
          isActive: product.isActive ?? true,
          isFeatured: product.isFeatured ?? false,
        });

        setImages(product.images || []);

        const specsEntries = product.specifications
          ? Object.entries(product.specifications as Record<string, string>).map(
              ([key, value]) => ({ key, value }),
            )
          : [];
        setSpecs(specsEntries.length > 0 ? specsEntries : [{ key: '', value: '' }]);
      } catch {
        toast.error('Failed to load product');
        router.push('/dashboard/products');
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [id, router]);

  function update(field: string, value: any) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    if (!e.target.files?.length) return;
    setUploading(true);
    try {
      const urls = await uploadImages(e.target.files);
      setImages((prev) => [...prev, ...urls]);
    } catch {
      toast.error('Image upload failed');
    } finally {
      setUploading(false);
    }
  }

  function addSpec() {
    setSpecs((prev) => [...prev, { key: '', value: '' }]);
  }

  function updateSpec(i: number, field: 'key' | 'value', val: string) {
    setSpecs((prev) =>
      prev.map((s, idx) => (idx === i ? { ...s, [field]: val } : s)),
    );
  }

  function removeSpec(i: number) {
    setSpecs((prev) => prev.filter((_, idx) => idx !== i));
  }

  function removeImage(i: number) {
    setImages((prev) => prev.filter((_, idx) => idx !== i));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.category) return toast.error('Please select a category');

    const specsObj = specs
      .filter((s) => s.key.trim() && s.value.trim())
      .reduce((acc, s) => ({ ...acc, [s.key]: s.value }), {});

    setSaving(true);
    try {
      await updateProduct(id, {
        ...form,
        price: parseFloat(form.price),
        discountPrice: form.discountPrice ? parseFloat(form.discountPrice) : 0,
        stock: parseInt(form.stock),
        images,
        specifications: specsObj,
      });
      toast.success('Product updated successfully!');
      router.push('/dashboard/products');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update product');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-96">
        <Loader2 className="w-6 h-6 animate-spin text-brand-600" />
      </div>
    );
  }

  return (
    <div className="p-8 max-w-4xl">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/dashboard/products" className="btn-outline">
          <ArrowLeft className="w-4 h-4" /> Back
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Edit Product</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div className="card p-6">
          <h2 className="font-semibold text-gray-900 mb-5">Basic Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1.5">
                Product Name *
              </label>
              <input
                required
                value={form.name}
                onChange={(e) => update('name', e.target.value)}
                className="input"
                placeholder="e.g. Premium Chef Knife"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1.5">
                SKU *
              </label>
              <input
                required
                value={form.sku}
                onChange={(e) => update('sku', e.target.value.toUpperCase())}
                className="input font-mono"
                placeholder="e.g. VRT-KNIFE-001"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1.5">
                Category *
              </label>
              <select
                required
                value={form.category}
                onChange={(e) => update('category', e.target.value)}
                className="input"
              >
                <option value="">Select category...</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1.5">
                Price (₹) *
              </label>
              <input
                required
                type="number"
                min="0"
                value={form.price}
                onChange={(e) => update('price', e.target.value)}
                className="input"
                placeholder="0"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1.5">
                Discount Price (₹)
              </label>
              <input
                type="number"
                min="0"
                value={form.discountPrice}
                onChange={(e) => update('discountPrice', e.target.value)}
                className="input"
                placeholder="0 (leave empty for no discount)"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1.5">
                Stock Quantity *
              </label>
              <input
                required
                type="number"
                min="0"
                value={form.stock}
                onChange={(e) => update('stock', e.target.value)}
                className="input"
                placeholder="0"
              />
            </div>
          </div>

          <div className="mt-5">
            <label className="text-sm font-medium text-gray-700 block mb-1.5">
              Short Description
            </label>
            <input
              value={form.shortDescription}
              onChange={(e) => update('shortDescription', e.target.value)}
              className="input"
              placeholder="One-line product summary"
            />
          </div>

          <div className="mt-5">
            <label className="text-sm font-medium text-gray-700 block mb-1.5">
              Full Description *
            </label>
            <textarea
              required
              rows={4}
              value={form.description}
              onChange={(e) => update('description', e.target.value)}
              className="input resize-none"
              placeholder="Detailed product description..."
            />
          </div>

          <div className="flex items-center gap-6 mt-5">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => update('isActive', e.target.checked)}
                className="w-4 h-4 accent-brand-600"
              />
              <span className="text-sm font-medium text-gray-700">
                Active (visible on site)
              </span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => update('isFeatured', e.target.checked)}
                className="w-4 h-4 accent-brand-600"
              />
              <span className="text-sm font-medium text-gray-700">
                Featured on Homepage
              </span>
            </label>
          </div>
        </div>

        {/* Images */}
        <div className="card p-6">
          <h2 className="font-semibold text-gray-900 mb-5">Product Images</h2>
          <div className="flex flex-wrap gap-3 mb-4">
            {images.map((img, i) => (
              <div
                key={i}
                className="relative w-24 h-24 rounded-xl overflow-hidden border border-gray-100"
              >
                <Image
                  src={getImageUrl(img)}
                  alt=""
                  fill
                  className="object-cover"
                />
                <button
                  type="button"
                  onClick={() => removeImage(i)}
                  className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
            <label className="w-24 h-24 rounded-xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center cursor-pointer hover:border-brand-400 transition-colors">
              {uploading ? (
                <span className="text-xs text-gray-400">Uploading...</span>
              ) : (
                <>
                  <Upload className="w-5 h-5 text-gray-400 mb-1" />
                  <span className="text-xs text-gray-400">Add Image</span>
                </>
              )}
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>
          </div>
          <p className="text-xs text-gray-400">
            Upload up to 10 images. Max 5MB each. JPEG, PNG, WebP.
          </p>
        </div>

        {/* Specifications */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold text-gray-900">Specifications</h2>
            <button type="button" onClick={addSpec} className="btn-outline text-xs">
              <Plus className="w-3.5 h-3.5" /> Add Row
            </button>
          </div>
          <div className="space-y-3">
            {specs.map((spec, i) => (
              <div key={i} className="flex gap-3 items-center">
                <input
                  value={spec.key}
                  onChange={(e) => updateSpec(i, 'key', e.target.value)}
                  className="input flex-1"
                  placeholder="e.g. Material"
                />
                <input
                  value={spec.value}
                  onChange={(e) => updateSpec(i, 'value', e.target.value)}
                  className="input flex-1"
                  placeholder="e.g. Stainless Steel"
                />
                <button
                  type="button"
                  onClick={() => removeSpec(i)}
                  className="p-2 text-gray-400 hover:text-red-500"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
            {specs.length === 0 && (
              <p className="text-sm text-gray-400">
                No specifications yet. Click &quot;Add Row&quot; to add one.
              </p>
            )}
          </div>
        </div>

        <div className="flex gap-4">
          <button
            type="submit"
            disabled={saving}
            className="btn-primary disabled:opacity-60 flex items-center gap-2"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            {saving ? 'Saving...' : 'Update Product'}
          </button>
          <Link href="/dashboard/products" className="btn-outline">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
