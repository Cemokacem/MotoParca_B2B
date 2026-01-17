'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Package, MapPin, FileText, Truck, Loader2, Save, User, Building2 } from 'lucide-react';
import { OrderStatusBadge } from '@/components/order-status-badge';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import { toast } from 'sonner';
import type { Order, OrderStatus } from '@/lib/types';

export default function AdminOrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<OrderStatus>('PENDING');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [internalNote, setInternalNote] = useState('');

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await fetch(`/api/orders/${params?.id}`);
        if (res.ok) {
          const data = await res.json();
          setOrder(data?.order ?? null);
          setStatus(data?.order?.status ?? 'PENDING');
          setTrackingNumber(data?.order?.trackingNumber ?? '');
          setInternalNote(data?.order?.internalNote ?? '');
        }
      } catch (error) {
        console.error('Fetch order error:', error);
      } finally {
        setLoading(false);
      }
    };
    if (params?.id) fetchOrder();
  }, [params?.id]);

  const handleUpdate = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/orders/${params?.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, trackingNumber, internalNote }),
      });

      if (res.ok) {
        toast.success('Sipariş güncellendi');
        const data = await res.json();
        setOrder(data?.order);
      } else {
        throw new Error('Güncelleme başarısız');
      }
    } catch (error) {
      toast.error('Sipariş güncellenirken hata oluştu');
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

  if (!order) {
    return (
      <div className="sap-card p-12 text-center">
        <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Sipariş Bulunamadı</h3>
        <Link href="/admin/siparisler" className="text-blue-600 hover:underline">
          Siparişlere Dön
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        href="/admin/siparisler"
        className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft className="w-4 h-4" />
        Siparişlere Dön
      </Link>

      {/* Header */}
      <div className="sap-card p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Sipariş #{order?.orderNumber}</h1>
            <p className="text-gray-500 mt-1">{formatDateTime(order?.createdAt)}</p>
          </div>
          <OrderStatusBadge status={order?.status ?? 'PENDING'} />
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Order Items */}
        <div className="lg:col-span-2 space-y-4">
          <div className="sap-card">
            <div className="p-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-900">Sipariş Kalemleri</h2>
            </div>
            <div className="divide-y divide-gray-100">
              {(order?.items ?? []).map((item) => (
                <div key={item?.id} className="p-4 flex gap-4">
                  <div className="relative w-16 h-16 bg-gray-100 rounded-lg flex-shrink-0">
                    {item?.product?.imageUrl ? (
                      <Image
                        src={item.product.imageUrl}
                        alt={item?.product?.name ?? 'Ürün'}
                        fill
                        className="object-contain p-2"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Package className="w-6 h-6 text-gray-300" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900">{item?.product?.name ?? 'Ürün'}</h3>
                    <p className="text-sm text-gray-500">SKU: {item?.product?.sku ?? '-'}</p>
                    <p className="text-sm text-gray-500">
                      {item?.quantity ?? 0} x {formatCurrency(Number(item?.unitPrice ?? 0))}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">
                      {formatCurrency(Number(item?.totalPrice ?? 0))}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Dealer Info */}
          <div className="sap-card p-4">
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <Building2 className="w-5 h-5" />
              Bayi Bilgileri
            </h3>
            <div className="grid md:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-500">Şirket Adı</p>
                <p className="font-medium">{(order?.user as any)?.dealer?.companyName ?? '-'}</p>
              </div>
              <div>
                <p className="text-gray-500">Vergi No</p>
                <p className="font-medium">{(order?.user as any)?.dealer?.taxId ?? '-'}</p>
              </div>
              <div>
                <p className="text-gray-500">Yetkili</p>
                <p className="font-medium">{order?.user?.name ?? '-'}</p>
              </div>
              <div>
                <p className="text-gray-500">E-posta</p>
                <p className="font-medium">{order?.user?.email ?? '-'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Status Update */}
          <div className="sap-card p-4">
            <h3 className="font-semibold text-gray-900 mb-3">Durum Güncelle</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm text-gray-500 mb-1">Sipariş Durumu</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as OrderStatus)}
                  className="sap-input"
                >
                  <option value="PENDING">Beklemede</option>
                  <option value="CONFIRMED">Onaylandı</option>
                  <option value="PROCESSING">Hazırlanıyor</option>
                  <option value="SHIPPED">Kargoda</option>
                  <option value="DELIVERED">Teslim Edildi</option>
                  <option value="CANCELLED">İptal Edildi</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-500 mb-1">Kargo Takip No</label>
                <input
                  type="text"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  className="sap-input"
                  placeholder="Kargo takip numarası"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-500 mb-1">İç Not</label>
                <textarea
                  value={internalNote}
                  onChange={(e) => setInternalNote(e.target.value)}
                  className="sap-input min-h-[80px] resize-none"
                  placeholder="Dahili not..."
                />
              </div>
              <button
                onClick={handleUpdate}
                disabled={saving}
                className="w-full sap-button flex items-center justify-center gap-2"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Güncelle
              </button>
            </div>
          </div>

          {/* Delivery Address */}
          {order?.address && (
            <div className="sap-card p-4">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                Teslimat Adresi
              </h3>
              <div className="text-sm text-gray-600">
                <p className="font-medium">{order.address.title}</p>
                <p>{order.address.street}</p>
                <p>{order.address.district}, {order.address.city}</p>
                {order.address.contactPerson && (
                  <p className="mt-2">Yetkili: {order.address.contactPerson}</p>
                )}
                {order.address.contactPhone && (
                  <p>Tel: {order.address.contactPhone}</p>
                )}
              </div>
            </div>
          )}

          {/* Customer Note */}
          {order?.customerNote && (
            <div className="sap-card p-4">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Müşteri Notu
              </h3>
              <p className="text-sm text-gray-600">{order.customerNote}</p>
            </div>
          )}

          {/* Totals */}
          <div className="sap-card p-4">
            <h3 className="font-semibold text-gray-900 mb-4">Sipariş Tutarı</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Ara Toplam</span>
                <span className="font-medium">{formatCurrency(Number(order?.subtotal ?? 0))}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">İndirim</span>
                <span className="font-medium text-green-600">-{formatCurrency(Number(order?.discountAmount ?? 0))}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">KDV</span>
                <span className="font-medium">{formatCurrency(Number(order?.taxAmount ?? 0))}</span>
              </div>
              <div className="border-t pt-2 mt-2">
                <div className="flex justify-between text-lg">
                  <span className="font-semibold">Toplam</span>
                  <span className="font-bold text-blue-600">{formatCurrency(Number(order?.totalAmount ?? 0))}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
