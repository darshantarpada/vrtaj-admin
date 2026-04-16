'use client';

import { useEffect, useState } from 'react';
import { Trash2, Mail, Phone } from 'lucide-react';
import toast from 'react-hot-toast';
import { getInquiries, updateInquiryStatus, deleteInquiry } from '@/lib/api';

const STATUS_COLORS = {
  unread: 'bg-red-100 text-red-700',
  read: 'bg-blue-100 text-blue-700',
  replied: 'bg-green-100 text-green-700',
};

export default function InquiriesPage() {
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  async function load() {
    setLoading(true);
    try {
      const data = await getInquiries(filter === 'all' ? undefined : filter);
      setInquiries(data);
    } catch {
      toast.error('Failed to load inquiries');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [filter]);

  async function handleStatus(id: string, status: string) {
    try {
      await updateInquiryStatus(id, status);
      setInquiries((prev) => prev.map((i) => i._id === id ? { ...i, status } : i));
    } catch {
      toast.error('Failed to update status');
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this inquiry?')) return;
    try {
      await deleteInquiry(id);
      setInquiries((prev) => prev.filter((i) => i._id !== id));
      toast.success('Deleted');
    } catch {
      toast.error('Failed to delete');
    }
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Contact Inquiries</h1>
        <div className="flex gap-2">
          {['all', 'unread', 'read', 'replied'].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${filter === s ? 'bg-brand-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}
            >
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="card p-10 text-center text-gray-400">Loading...</div>
        ) : inquiries.length === 0 ? (
          <div className="card p-10 text-center text-gray-400">No inquiries found</div>
        ) : (
          inquiries.map((inquiry) => (
            <div key={inquiry._id} className="card p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2 flex-wrap">
                    <span className="font-semibold text-gray-900">{inquiry.name}</span>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_COLORS[inquiry.status as keyof typeof STATUS_COLORS]}`}>
                      {inquiry.status}
                    </span>
                    <span className="text-xs text-gray-400">{new Date(inquiry.createdAt).toLocaleDateString()}</span>
                  </div>

                  <div className="flex items-center gap-4 text-sm text-gray-500 mb-3">
                    <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5" />{inquiry.email}</span>
                    {inquiry.phone && <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5" />{inquiry.phone}</span>}
                  </div>

                  <p className="text-sm font-medium text-gray-800 mb-1">{inquiry.subject}</p>
                  <p className="text-sm text-gray-600 leading-relaxed">{inquiry.message}</p>
                </div>

                <div className="flex flex-col items-end gap-2 shrink-0">
                  <select
                    value={inquiry.status}
                    onChange={(e) => handleStatus(inquiry._id, e.target.value)}
                    className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:border-brand-400"
                  >
                    <option value="unread">Unread</option>
                    <option value="read">Read</option>
                    <option value="replied">Replied</option>
                  </select>
                  <button
                    onClick={() => handleDelete(inquiry._id)}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
