'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { ShoppingCart, Trash2, Plus, Minus, Package, ArrowRight, Loader2, MessageSquare } from 'lucide-react';
import { useCartStore } from '@/lib/cart-store';
import { formatCurrency } from '@/lib/utils';
import { toast } from 'sonner';

export default function CartPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [addresses, setAddresses] = useState<any[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [note, setNote] = useState('');
  const { items, updateQuantity, removeItem, clearCart, getTotal } = useCartStore();

  useEffect(() => {
    setMounted(true);
    fetchAddresses();
  }, []);

  const fetchAddresses = async () => {
    try {
      const res = await fetch('/api/dealer/addresses');
      if (res.ok) {
        const data = await res.json();
        setAddresses(data?.addresses ?? []);
        const defaultAddr = (data?.addresses ?? []).find((a: any) => a?.isDefault);
        if (defaultAddr) setSelectedAddressId(defaultAddr.id);
      }
    } catch (error) {
      console.error('Fetch addresses error:', error);
    }
  };

  const handleCheckout = async () => {
    if ((items ?? []).length === 0) {
      toast.error('Sepetiniz boş');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: (items ?? []).map((item) => ({
            productId: item?.product?.id,
            quantity: item?.quantity,
          })),
          addressId: selectedAddressId || null,
          customerNote: note,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        clearCart();
        toast.success('Siparişiniz başarıyla oluşturuldu!');
        router.push(`/bayi/siparislerim/${data?.order?.id}`);
      } else {
        const error = await res.json();
        throw new Error(error?.message || 'Sipariş oluşturulamadı');
      }
    } catch (error: any) {
      toast.error(error?.message ?? 'Sipariş sırasında bir hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  if (!mounted) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  const total = getTotal();
  const taxAmount = total * 0.20; // %20 KDV
  const grandTotal = total + taxAmount;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Sepetim</h1>
        <p className="text-gray-500 mt-1">Sipariş vermeden önce sepetinizi kontrol edin</p>
      </div>

      {(items ?? []).length === 0 ? (
        <div className="sap-card p-12 text-center">
          <ShoppingCart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Sepetiniz Boş</h3>
          <p className="text-gray-500 mb-6">Ürün kataloğuna göz atın ve sipariş verin.</p>
          <Link
            href="/bayi/urunler"
            className="inline-flex items-center gap-2 sap-button"
          >
            <Package className="w-5 h-5" />
            Ürünlere Göz At
          </Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {(items ?? []).map((item) => (
              <div key={item?.product?.id} className="sap-card p-4">
                <div className="flex gap-4">
                  {/* Image */}
                  <div className="relative w-24 h-24 bg-gray-100 rounded-lg flex-shrink-0">
                    {item?.product?.imageUrl ? (
                      <Image
                        src={item.product.imageUrl}
                        alt={item?.product?.name ?? 'Ürün'}
                        fill
                        className="object-contain p-2"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Package className="w-8 h-8 text-gray-300" />
                      </div>
                    )}
                  </div>

                  {/* Details */}
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{item?.product?.name ?? 'Ürün'}</h3>
                    <p className="text-sm text-gray-500">SKU: {item?.product?.sku ?? '-'}</p>
                    <p className="text-blue-600 font-medium mt-1">
                      {formatCurrency(item?.product?.dealerPrice)}
                    </p>
                  </div>

                  {/* Quantity & Remove */}
                  <div className="flex flex-col items-end justify-between">
                    <button
                      onClick={() => removeItem(item?.product?.id)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                    
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item?.product?.id, (item?.quantity ?? 1) - 1)}
                        className="p-1 border border-gray-200 rounded hover:bg-gray-50"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-8 text-center font-medium">{item?.quantity ?? 0}</span>
                      <button
                        onClick={() => updateQuantity(item?.product?.id, (item?.quantity ?? 0) + 1)}
                        className="p-1 border border-gray-200 rounded hover:bg-gray-50"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    
                    <p className="font-semibold text-gray-900">
                      {formatCurrency((item?.product?.dealerPrice ?? 0) * (item?.quantity ?? 0))}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="space-y-4">
            {/* Address Selection */}
            <div className="sap-card p-4">
              <h3 className="font-semibold text-gray-900 mb-3">Teslimat Adresi</h3>
              {(addresses ?? []).length > 0 ? (
                <select
                  value={selectedAddressId}
                  onChange={(e) => setSelectedAddressId(e.target.value)}
                  className="sap-input"
                >
                  <option value="">Adres seçin</option>
                  {(addresses ?? []).map((addr) => (
                    <option key={addr?.id} value={addr?.id}>
                      {addr?.title} - {addr?.city}
                    </option>
                  ))}
                </select>
              ) : (
                <p className="text-sm text-gray-500">
                  Kayıtlı adresiniz yok. Profil sayfasından ekleyebilirsiniz.
                </p>
              )}
            </div>

            {/* Note */}
            <div className="sap-card p-4">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <MessageSquare className="w-5 h-5" />
                Sipariş Notu
              </h3>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Siparişinize ait notunuzu yazın (opsiyonel)"
                className="sap-input min-h-[80px] resize-none"
              />
            </div>

            {/* Summary */}
            <div className="sap-card p-4">
              <h3 className="font-semibold text-gray-900 mb-4">Sipariş Özeti</h3>
              
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Ara Toplam</span>
                  <span className="font-medium">{formatCurrency(total)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">KDV (%20)</span>
                  <span className="font-medium">{formatCurrency(taxAmount)}</span>
                </div>
                <div className="border-t pt-2 mt-2">
                  <div className="flex justify-between text-lg">
                    <span className="font-semibold">Toplam</span>
                    <span className="font-bold text-blue-600">{formatCurrency(grandTotal)}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                disabled={loading}
                className="w-full sap-button py-3 mt-4 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Sipariş Oluşturuluyor...
                  </>
                ) : (
                  <>
                    Sipariş Ver
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
