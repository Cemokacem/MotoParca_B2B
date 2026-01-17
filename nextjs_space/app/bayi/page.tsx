'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { Package, ShoppingCart, Clock, TrendingUp, ArrowRight, Loader2 } from 'lucide-react';
import { StatCard } from '@/components/stat-card';
import { OrderStatusBadge } from '@/components/order-status-badge';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { Order } from '@/lib/types';

export default function BayiDashboard() {
  const { data: session } = useSession() || {};
  const [stats, setStats] = useState({ totalOrders: 0, pendingOrders: 0, totalSpent: 0 });
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const companyName = (session?.user as any)?.companyName;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch('/api/dealer/dashboard');
        if (res.ok) {
          const data = await res.json();
          setStats(data?.stats ?? { totalOrders: 0, pendingOrders: 0, totalSpent: 0 });
          setRecentOrders(data?.recentOrders ?? []);
        }
      } catch (error) {
        console.error('Dashboard fetch error:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div className="sap-card p-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Hoş Geldiniz, {session?.user?.name ?? 'Bayi'}!
        </h1>
        <p className="text-gray-500 mt-1">{companyName}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          title="Toplam Sipariş"
          value={stats?.totalOrders ?? 0}
          icon={Package}
          change="Bu ay"
        />
        <StatCard
          title="Bekleyen Sipariş"
          value={stats?.pendingOrders ?? 0}
          icon={Clock}
          changeType={stats?.pendingOrders > 0 ? 'negative' : 'neutral'}
        />
        <StatCard
          title="Toplam Harcama"
          value={stats?.totalSpent ?? 0}
          icon={TrendingUp}
          format="currency"
        />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link href="/bayi/urunler" className="sap-card p-6 hover:border-blue-300 group">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-50 rounded-lg group-hover:bg-blue-100 transition-colors">
                <ShoppingCart className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Ürün Kataloğu</h3>
                <p className="text-sm text-gray-500">Parçalara göz atın ve sipariş verin</p>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-blue-600 transition-colors" />
          </div>
        </Link>

        <Link href="/bayi/siparislerim" className="sap-card p-6 hover:border-blue-300 group">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-50 rounded-lg group-hover:bg-green-100 transition-colors">
                <Package className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Siparişlerim</h3>
                <p className="text-sm text-gray-500">Sipariş durumlarınızı takip edin</p>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-green-600 transition-colors" />
          </div>
        </Link>
      </div>

      {/* Recent Orders */}
      <div className="sap-card">
        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Son Siparişler</h2>
          <Link
            href="/bayi/siparislerim"
            className="text-blue-600 hover:underline text-sm font-medium"
          >
            Tümünü Gör
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sipariş No</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tarih</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tutar</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Durum</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {(recentOrders ?? []).length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                    Henüz siparişiniz bulunmuyor.
                  </td>
                </tr>
              ) : (
                (recentOrders ?? []).map((order) => (
                  <tr key={order?.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <Link
                        href={`/bayi/siparislerim/${order?.id}`}
                        className="text-blue-600 hover:underline font-medium"
                      >
                        {order?.orderNumber ?? '-'}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {formatDate(order?.createdAt)}
                    </td>
                    <td className="px-4 py-3 font-medium">
                      {formatCurrency(Number(order?.totalAmount ?? 0))}
                    </td>
                    <td className="px-4 py-3">
                      <OrderStatusBadge status={order?.status ?? 'PENDING'} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
