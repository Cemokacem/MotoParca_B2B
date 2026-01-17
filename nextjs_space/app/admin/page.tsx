'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Package, ShoppingCart, Users, TrendingUp, Loader2, ArrowRight, DollarSign, Clock } from 'lucide-react';
import { StatCard } from '@/components/stat-card';
import { OrderStatusBadge } from '@/components/order-status-badge';
import { formatCurrency, formatDate } from '@/lib/utils';
import { SalesChart } from '@/components/sales-chart';
import type { Order } from '@/lib/types';

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [chartData, setChartData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch('/api/admin/dashboard');
        if (res.ok) {
          const data = await res.json();
          setStats(data?.stats ?? null);
          setRecentOrders(data?.recentOrders ?? []);
          setChartData(data?.chartData ?? []);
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
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-500 mt-1">Satış ve sipariş yönetim paneli</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Toplam Satış"
          value={stats?.totalRevenue ?? 0}
          icon={DollarSign}
          format="currency"
          change="Bu ay"
          changeType="positive"
        />
        <StatCard
          title="Toplam Sipariş"
          value={stats?.totalOrders ?? 0}
          icon={ShoppingCart}
          change={`${stats?.pendingOrders ?? 0} beklemede`}
        />
        <StatCard
          title="Aktif Bayi"
          value={stats?.totalDealers ?? 0}
          icon={Users}
        />
        <StatCard
          title="Toplam Ürün"
          value={stats?.totalProducts ?? 0}
          icon={Package}
        />
      </div>

      {/* Chart */}
      <div className="sap-card p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Son 7 Gün Satış Grafiği</h2>
        <div className="h-[300px]">
          <SalesChart data={chartData} />
        </div>
      </div>

      {/* Quick Links & Recent Orders */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Quick Links */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">Hızlı Erişim</h2>
          
          <Link href="/admin/siparisler" className="sap-card p-4 block hover:border-blue-300 group">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-yellow-50 rounded-lg">
                  <Clock className="w-5 h-5 text-yellow-600" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">Bekleyen Siparişler</h3>
                  <p className="text-sm text-gray-500">{stats?.pendingOrders ?? 0} adet</p>
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-blue-600" />
            </div>
          </Link>

          <Link href="/admin/urunler" className="sap-card p-4 block hover:border-blue-300 group">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-50 rounded-lg">
                  <Package className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">Ürün Yönetimi</h3>
                  <p className="text-sm text-gray-500">{stats?.totalProducts ?? 0} ürün</p>
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-blue-600" />
            </div>
          </Link>

          <Link href="/admin/bayiler" className="sap-card p-4 block hover:border-blue-300 group">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-50 rounded-lg">
                  <Users className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">Bayi Yönetimi</h3>
                  <p className="text-sm text-gray-500">{stats?.totalDealers ?? 0} bayi</p>
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-blue-600" />
            </div>
          </Link>
        </div>

        {/* Recent Orders */}
        <div className="lg:col-span-2 sap-card">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Son Siparişler</h2>
            <Link
              href="/admin/siparisler"
              className="text-blue-600 hover:underline text-sm font-medium"
            >
              Tümünü Gör
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sipariş</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Bayi</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tutar</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Durum</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {(recentOrders ?? []).length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                      Henüz sipariş bulunmuyor.
                    </td>
                  </tr>
                ) : (
                  (recentOrders ?? []).map((order) => (
                    <tr key={order?.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <Link
                          href={`/admin/siparisler/${order?.id}`}
                          className="text-blue-600 hover:underline font-medium"
                        >
                          {order?.orderNumber ?? '-'}
                        </Link>
                        <p className="text-xs text-gray-500">{formatDate(order?.createdAt)}</p>
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        {(order?.user as any)?.dealer?.companyName ?? order?.user?.name ?? '-'}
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
    </div>
  );
}
