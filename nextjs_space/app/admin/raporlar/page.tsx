'use client';

import { useEffect, useState } from 'react';
import { BarChart3, TrendingUp, Package, Users, Loader2 } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { SalesChart } from '@/components/sales-chart';
import { TopProductsChart } from '@/components/top-products-chart';
import { OrderStatusChart } from '@/components/order-status-chart';

export default function AdminReportsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch('/api/admin/reports');
        if (res.ok) {
          const result = await res.json();
          setData(result);
        }
      } catch (error) {
        console.error('Fetch reports error:', error);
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
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Raporlar</h1>
        <p className="text-gray-500 mt-1">Satış ve performans raporları</p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="sap-card p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-50 rounded-lg">
              <TrendingUp className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Bu Ay Satış</p>
              <p className="text-lg font-bold">{formatCurrency(data?.monthlyRevenue ?? 0)}</p>
            </div>
          </div>
        </div>
        <div className="sap-card p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-50 rounded-lg">
              <Package className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Bu Ay Sipariş</p>
              <p className="text-lg font-bold">{data?.monthlyOrders ?? 0}</p>
            </div>
          </div>
        </div>
        <div className="sap-card p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-50 rounded-lg">
              <BarChart3 className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Ort. Sipariş Tutarı</p>
              <p className="text-lg font-bold">{formatCurrency(data?.avgOrderValue ?? 0)}</p>
            </div>
          </div>
        </div>
        <div className="sap-card p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-yellow-50 rounded-lg">
              <Users className="w-5 h-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Aktif Bayi</p>
              <p className="text-lg font-bold">{data?.activeDealers ?? 0}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Sales Trend */}
        <div className="sap-card p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Satış Trendi (Son 30 Gün)</h2>
          <div className="h-[300px]">
            <SalesChart data={data?.dailySales ?? []} />
          </div>
        </div>

        {/* Order Status Distribution */}
        <div className="sap-card p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Sipariş Durum Dağılımı</h2>
          <div className="h-[300px]">
            <OrderStatusChart data={data?.orderStatusDistribution ?? []} />
          </div>
        </div>
      </div>

      {/* Top Products */}
      <div className="sap-card p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">En Çok Satan Ürünler</h2>
        <div className="h-[300px]">
          <TopProductsChart data={data?.topProducts ?? []} />
        </div>
      </div>

      {/* Top Dealers */}
      <div className="sap-card">
        <div className="p-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">En İyi Bayiler</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sıra</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Bayi</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sipariş Sayısı</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Toplam Harcama</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {(data?.topDealers ?? []).map((dealer: any, index: number) => (
                <tr key={dealer?.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <span className="w-6 h-6 flex items-center justify-center bg-blue-100 text-blue-600 rounded-full text-sm font-medium">
                      {index + 1}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-900">{dealer?.companyName ?? '-'}</td>
                  <td className="px-4 py-3 text-gray-600">{dealer?.orderCount ?? 0}</td>
                  <td className="px-4 py-3 font-medium text-blue-600">
                    {formatCurrency(dealer?.totalSpent ?? 0)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
