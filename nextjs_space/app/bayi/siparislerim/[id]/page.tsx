'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Package, MapPin, FileText, Truck, Loader2, Clock } from 'lucide-react';
import { OrderStatusBadge } from '@/components/order-status-badge';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import type { Order } from '@/lib/types';

export default function OrderDetailPage() {
  const params = useParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await fetch(`/api/orders/${params?.id}`);
        if (res.ok) {
          const data = await res.json();
          setOrder(data?.order ?? null);
        }
      } catch (error) {
        console.error('Fetch order error:', error);
      } finally {
        setLoading(false);
      }
    };
    if (params?.id) fetchOrder();
  }, [params?.id]);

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
        <Link href="/bayi/siparislerim" className="text-blue-600 hover:underline">
          Siparişlerime Dön
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back link */}
      <Link
        href="/bayi/siparislerim"
        className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft className="w-4 h-4" />
        Siparişlerime Dön
      </Link>

      {/* Header */}
      <div className="sap-card p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Sipariş #{order?.orderNumber}</h1>
            <p className="text-gray-500 mt-1 flex items-center gap-2">
              <Clock className="w-4 h-4" />
              {formatDateTime(order?.createdAt)}
            </p>
          </div>
          <OrderStatusBadge status={order?.status ?? 'PENDING'} />
        </div>

        {/* Tracking */}
        {order?.trackingNumber && (
          <div className="mt-4 p-3 bg-blue-50 rounded-lg flex items-center gap-2">
            <Truck className="w-5 h-5 text-blue-600" />
            <span className="text-sm">
              Kargo Takip No: <strong>{order.trackingNumber}</strong>
            </span>
          </div>
        )}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Order Items */}
        <div className="lg:col-span-2">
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
        </div>

        {/* Summary */}
        <div className="space-y-4">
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

          {/* Note */}
          {order?.customerNote && (
            <div className="sap-card p-4">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Sipariş Notu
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
