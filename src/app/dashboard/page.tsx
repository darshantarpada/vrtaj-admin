'use client';

import { useEffect, useState } from 'react';
import { Package, Star, MessageSquare, CheckCircle } from 'lucide-react';
import { getAdminProducts, getAdminReviews, getInquiries, getContactStats } from '@/lib/api';
import { getAdminUser } from '@/lib/auth';

interface Stats {
  totalProducts: number;
  totalReviews: number;
  pendingReviews: number;
  totalInquiries: number;
  unreadInquiries: number;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const user = getAdminUser();

  useEffect(() => {
    async function load() {
      try {
        const [products, reviews, contactStats] = await Promise.all([
          getAdminProducts({ limit: 1 }),
          getAdminReviews(),
          getContactStats(),
        ]);
        const pending = reviews.filter((r: any) => !r.isApproved).length;
        setStats({
          totalProducts: products.meta?.total || 0,
          totalReviews: reviews.length,
          pendingReviews: pending,
          totalInquiries: contactStats.total,
          unreadInquiries: contactStats.unread,
        });
      } catch {
        // silently fail
      }
    }
    load();
  }, []);

  const cards = [
    { label: 'Total Products', value: stats?.totalProducts ?? '—', Icon: Package, color: 'bg-blue-50 text-blue-600' },
    { label: 'Total Reviews', value: stats?.totalReviews ?? '—', sub: `${stats?.pendingReviews ?? 0} pending`, Icon: Star, color: 'bg-amber-50 text-amber-600' },
    { label: 'Inquiries', value: stats?.totalInquiries ?? '—', sub: `${stats?.unreadInquiries ?? 0} unread`, Icon: MessageSquare, color: 'bg-purple-50 text-purple-600' },
    { label: 'Approved Reviews', value: stats ? stats.totalReviews - (stats.pendingReviews || 0) : '—', Icon: CheckCircle, color: 'bg-green-50 text-green-600' },
  ];

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Welcome back{user ? `, ${user.name}` : ''}!</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {cards.map(({ label, value, sub, Icon, color }) => (
          <div key={label} className="card p-6">
            <div className={`w-11 h-11 rounded-xl ${color} flex items-center justify-center mb-4`}>
              <Icon className="w-5 h-5" />
            </div>
            <div className="text-2xl font-bold text-gray-900">{value}</div>
            <div className="text-sm font-medium text-gray-700 mt-1">{label}</div>
            {sub && <div className="text-xs text-gray-400 mt-0.5">{sub}</div>}
          </div>
        ))}
      </div>

      {/* Quick links */}
      <div className="mt-10">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[
            { href: '/dashboard/products/new', label: 'Add New Product', Icon: Package },
            { href: '/dashboard/reviews', label: 'Review Approvals', Icon: Star },
            { href: '/dashboard/inquiries', label: 'View Inquiries', Icon: MessageSquare },
          ].map(({ href, label, Icon }) => (
            <a
              key={href}
              href={href}
              className="card p-4 flex items-center gap-3 hover:border-brand-200 hover:shadow-md transition-all"
            >
              <Icon className="w-5 h-5 text-brand-600" />
              <span className="text-sm font-medium text-gray-700">{label}</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
