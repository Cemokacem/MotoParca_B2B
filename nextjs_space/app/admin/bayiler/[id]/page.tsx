'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Building2, User, MapPin, Package, Loader2, CheckCircle, XCircle, Save } from 'lucide-react';
import { OrderStatusBadge } from '@/components/order-status-badge';
import { formatCurrency, formatDate } from '@/lib/utils';
import { toast } from 'sonner';

export default function AdminDealerDetailPage() {
  const params = useParams();
  const [dealer, setDealer] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [discountRate, setDiscountRate] = useState(0);
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    const fetchDealer = async () => {
      try {
        const res = await fetch(`/api/admin/dealers/${params?.id}`);
        if (res.ok) {
          const data = await res.json();
          setDealer(data?.dealer ?? null);
          setDiscountRate(Number(data?.dealer?.discountRate ?? 0));
          setIsActive(data?.dealer?.isActive ?? true);
        }
      } catch (error) {
        console.error('Fetch dealer error:', error);
      } finally {
        setLoading(false);
      }
    };
    if (params?.id) fetchDealer();
  }, [params?.id]);

  const handleUpdate = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/dealers/${params?.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ discountRate, isActive }),
      });

      if (res.ok) {
        toast.success('Bayi bilgileri güncellendi');
      }
    } catch (error) {
      toast.error('Güncelleme sırasında hata oluştu');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!dealer) {
    return (
      <div className="sap-card p-12 text-center">
        <Building2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Bayi Bulunamadı</h3>
        <Link href="/admin/bayiler" className="text-blue-600 hover:underline">
          Bayilere Dön
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        href="/admin/bayiler"
        className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft className="w-4 h-4" />
        Bayilere Dön
      </Link>

      {/* Header */}
      <div className="sap-card p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-50 rounded-lg">
              <Building2 className="w-8 h-8 text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{dealer?.companyName ?? '-'}</h1>
              <p className="text-gray-500">Vergi No: {dealer?.taxId ?? '-'}</p>
            </div>
          </div>
          {dealer?.isActive ? (
            <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 rounded-full">
              <CheckCircle className="w-4 h-4" />
              Aktif
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-3 py-1 bg-red-100 text-red-700 rounded-full">
              <XCircle className="w-4 h-4" />
              Pasif
            </span>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Dealer Info */}
          <div className="sap-card p-6">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <User className="w-5 h-5" />
              Bayi Bilgileri
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-500">Şirket Adı</label>
                <p className="font-medium">{dealer?.companyName ?? '-'}</p>
              </div>
              <div>
                <label className="block text-sm text-gray-500">Vergi No</label>
                <p className="font-medium">{dealer?.taxId ?? '-'}</p>
              </div>
              <div>
                <label className="block text-sm text-gray-500">Vergi Dairesi</label>
                <p className="font-medium">{dealer?.taxOffice ?? '-'}</p>
              </div>
              <div>
                <label className="block text-sm text-gray-500">Telefon</label>
                <p className="font-medium">{dealer?.phone ?? '-'}</p>
              </div>
              <div>
                <label className="block text-sm text-gray-500">Yetkili Kişi</label>
                <p className="font-medium">{dealer?.user?.name ?? '-'}</p>
              </div>
              <div>
                <label className="block text-sm text-gray-500">E-posta</label>
                <p className="font-medium">{dealer?.user?.email ?? '-'}</p>
              </div>
            </div>
          </div>

          {/* Recent Orders */}
          <div className="sap-card">
            <div className="p-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-900">Son Siparişler</h2>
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
                  {(dealer?.orders ?? []).length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                        Sipariş bulunamadı.
                      </td>
                    </tr>
                  ) : (
                    (dealer?.orders ?? []).slice(0, 10).map((order: any) => (
                      <tr key={order?.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3">
                          <Link
                            href={`/admin/siparisler/${order?.id}`}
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

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Settings */}
          <div className="sap-card p-4">
            <h3 className="font-semibold text-gray-900 mb-4">Bayi Ayarları</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-500 mb-1">İndirim Oranı (%)</label>
                <input
                  type="number"
                  value={discountRate}
                  onChange={(e) => setDiscountRate(parseFloat(e.target.value) || 0)}
                  className="sap-input"
                  min="0"
                  max="100"
                  step="0.5"
                />
              </div>
              <div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                  <span className="text-sm text-gray-700">Aktif Bayi</span>
                </label>
              </div>
              <button
                onClick={handleUpdate}
                disabled={saving}
                className="w-full sap-button flex items-center justify-center gap-2"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Kaydet
              </button>
            </div>
          </div>

          {/* Stats */}
          <div className="sap-card p-4">
            <h3 className="font-semibold text-gray-900 mb-4">İstatistikler</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-500">Toplam Sipariş</span>
                <span className="font-medium">{dealer?.orders?.length ?? 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Toplam Harcama</span>
                <span className="font-medium text-blue-600">
                  {formatCurrency(dealer?.totalSpent ?? 0)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Kayıt Tarihi</span>
                <span className="font-medium">{formatDate(dealer?.createdAt)}</span>
              </div>
            </div>
          </div>

          {/* Addresses */}
          <div className="sap-card p-4">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <MapPin className="w-5 h-5" />
              Teslimat Adresleri
            </h3>
            {(dealer?.addresses ?? []).length === 0 ? (
              <p className="text-sm text-gray-500">Kayıtlı adres yok.</p>
            ) : (
              <div className="space-y-3">
                {(dealer?.addresses ?? []).map((address: any) => (
                  <div key={address?.id} className="p-3 bg-gray-50 rounded-lg text-sm">
                    <p className="font-medium">{address?.title}</p>
                    <p className="text-gray-600">{address?.street}, {address?.city}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
