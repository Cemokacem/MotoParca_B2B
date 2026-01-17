'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Package, Search, Filter, Loader2, Eye } from 'lucide-react';
import { OrderStatusBadge } from '@/components/order-status-badge';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { Order, OrderStatus } from '@/lib/types';

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await fetch('/api/dealer/orders');
        if (res.ok) {
          const data = await res.json();
          setOrders(data?.orders ?? []);
        }
      } catch (error) {
        console.error('Fetch orders error:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const filteredOrders = (orders ?? []).filter((order) => {
    const matchesSearch = (order?.orderNumber ?? '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !statusFilter || order?.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Siparişlerim</h1>
        <p className="text-gray-500 mt-1">Tüm siparişlerinizi ve durumlarını takip edin</p>
      </div>

      {/* Filters */}
      <div className="sap-card p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Sipariş numarası ile ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="sap-input pl-10"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="sap-input pl-10 pr-8 min-w-[180px]"
            >
              <option value="">Tüm Durumlar</option>
              <option value="PENDING">Beklemede</option>
              <option value="CONFIRMED">Onaylandı</option>
              <option value="PROCESSING">Hazırlanıyor</option>
              <option value="SHIPPED">Kargoda</option>
              <option value="DELIVERED">Teslim Edildi</option>
              <option value="CANCELLED">İptal Edildi</option>
            </select>
          </div>
        </div>
      </div>

      {/* Orders list */}
      {filteredOrders.length === 0 ? (
        <div className="sap-card p-12 text-center">
          <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Sipariş Bulunamadı</h3>
          <p className="text-gray-500">
            {searchTerm || statusFilter
              ? 'Arama kriterlerinize uygun sipariş bulunamadı.'
              : 'Henüz siparişiniz bulunmuyor.'}
          </p>
        </div>
      ) : (
        <div className="sap-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sipariş No</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tarih</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ürün Sayısı</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tutar</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Durum</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">İşlemler</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredOrders.map((order) => (
                  <tr key={order?.id} className="hover:bg-gray-50">
                    <td className="px-4 py-4">
                      <span className="font-medium text-gray-900">{order?.orderNumber ?? '-'}</span>
                    </td>
                    <td className="px-4 py-4 text-gray-600">
                      {formatDate(order?.createdAt)}
                    </td>
                    <td className="px-4 py-4 text-gray-600">
                      {order?.items?.length ?? 0} ürün
                    </td>
                    <td className="px-4 py-4 font-medium">
                      {formatCurrency(Number(order?.totalAmount ?? 0))}
                    </td>
                    <td className="px-4 py-4">
                      <OrderStatusBadge status={order?.status ?? 'PENDING'} />
                    </td>
                    <td className="px-4 py-4 text-right">
                      <Link
                        href={`/bayi/siparislerim/${order?.id}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg text-sm font-medium transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                        Detay
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
