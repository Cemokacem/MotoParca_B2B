'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { User, Building2, MapPin, Plus, Trash2, Loader2, Save, Check } from 'lucide-react';
import { toast } from 'sonner';

export default function ProfilePage() {
  const { data: session } = useSession() || {};
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dealer, setDealer] = useState<any>(null);
  const [addresses, setAddresses] = useState<any[]>([]);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState({
    title: '',
    street: '',
    district: '',
    city: '',
    postalCode: '',
    contactPerson: '',
    contactPhone: '',
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await fetch('/api/dealer/profile');
      if (res.ok) {
        const data = await res.json();
        setDealer(data?.dealer ?? null);
        setAddresses(data?.addresses ?? []);
      }
    } catch (error) {
      console.error('Fetch profile error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/dealer/addresses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newAddress),
      });

      if (res.ok) {
        toast.success('Adres eklendi');
        fetchProfile();
        setShowAddressForm(false);
        setNewAddress({
          title: '',
          street: '',
          district: '',
          city: '',
          postalCode: '',
          contactPerson: '',
          contactPhone: '',
        });
      }
    } catch (error) {
      toast.error('Adres eklenirken hata oluştu');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAddress = async (id: string) => {
    if (!confirm('Bu adresi silmek istediğinize emin misiniz?')) return;

    try {
      const res = await fetch(`/api/dealer/addresses/${id}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        toast.success('Adres silindi');
        setAddresses(addresses.filter((a) => a?.id !== id));
      }
    } catch (error) {
      toast.error('Adres silinirken hata oluştu');
    }
  };

  const handleSetDefault = async (id: string) => {
    try {
      const res = await fetch(`/api/dealer/addresses/${id}/default`, {
        method: 'PUT',
      });

      if (res.ok) {
        toast.success('Varsayılan adres güncellendi');
        fetchProfile();
      }
    } catch (error) {
      toast.error('Adres güncellenirken hata oluştu');
    }
  };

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
        <h1 className="text-2xl font-bold text-gray-900">Profil Ayarları</h1>
        <p className="text-gray-500 mt-1">Bayi bilgilerinizi ve teslimat adreslerinizi yönetin</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Company Info */}
        <div className="sap-card p-6">
          <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Building2 className="w-5 h-5" />
            Şirket Bilgileri
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-500 mb-1">Şirket Adı</label>
              <p className="font-medium">{dealer?.companyName ?? '-'}</p>
            </div>
            <div>
              <label className="block text-sm text-gray-500 mb-1">Vergi No</label>
              <p className="font-medium">{dealer?.taxId ?? '-'}</p>
            </div>
            <div>
              <label className="block text-sm text-gray-500 mb-1">Vergi Dairesi</label>
              <p className="font-medium">{dealer?.taxOffice ?? '-'}</p>
            </div>
            <div>
              <label className="block text-sm text-gray-500 mb-1">Telefon</label>
              <p className="font-medium">{dealer?.phone ?? '-'}</p>
            </div>
            <div>
              <label className="block text-sm text-gray-500 mb-1">Bayi İndirim Oranı</label>
              <p className="font-medium text-green-600">%{dealer?.discountRate ?? 0}</p>
            </div>
            <div>
              <label className="block text-sm text-gray-500 mb-1">Ödeme Vadesi</label>
              <p className="font-medium">{dealer?.paymentTerms ?? 30} Gün</p>
            </div>
          </div>
        </div>

        {/* User Info */}
        <div className="sap-card p-6">
          <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <User className="w-5 h-5" />
            Kullanıcı Bilgileri
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-500 mb-1">Ad Soyad</label>
              <p className="font-medium">{session?.user?.name ?? '-'}</p>
            </div>
            <div>
              <label className="block text-sm text-gray-500 mb-1">E-posta</label>
              <p className="font-medium">{session?.user?.email ?? '-'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Addresses */}
      <div className="sap-card">
        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900 flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            Teslimat Adresleri
          </h2>
          <button
            onClick={() => setShowAddressForm(!showAddressForm)}
            className="sap-button text-sm flex items-center gap-1"
          >
            <Plus className="w-4 h-4" />
            Yeni Adres
          </button>
        </div>

        {/* Add Address Form */}
        {showAddressForm && (
          <form onSubmit={handleAddAddress} className="p-4 bg-gray-50 border-b">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Adres Başlığı *</label>
                <input
                  type="text"
                  value={newAddress.title}
                  onChange={(e) => setNewAddress({ ...newAddress, title: e.target.value })}
                  className="sap-input"
                  placeholder="Merkez, Şube vb."
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">İl *</label>
                <input
                  type="text"
                  value={newAddress.city}
                  onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                  className="sap-input"
                  placeholder="Istanbul"
                  required
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Adres *</label>
                <input
                  type="text"
                  value={newAddress.street}
                  onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
                  className="sap-input"
                  placeholder="Sokak, Mahalle, Bina No"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">İlçe</label>
                <input
                  type="text"
                  value={newAddress.district}
                  onChange={(e) => setNewAddress({ ...newAddress, district: e.target.value })}
                  className="sap-input"
                  placeholder="Kadıköy"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Posta Kodu</label>
                <input
                  type="text"
                  value={newAddress.postalCode}
                  onChange={(e) => setNewAddress({ ...newAddress, postalCode: e.target.value })}
                  className="sap-input"
                  placeholder="34000"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Yetkili Kişi</label>
                <input
                  type="text"
                  value={newAddress.contactPerson}
                  onChange={(e) => setNewAddress({ ...newAddress, contactPerson: e.target.value })}
                  className="sap-input"
                  placeholder="Ali Veli"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Telefon</label>
                <input
                  type="text"
                  value={newAddress.contactPhone}
                  onChange={(e) => setNewAddress({ ...newAddress, contactPhone: e.target.value })}
                  className="sap-input"
                  placeholder="0532 xxx xx xx"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <button
                type="button"
                onClick={() => setShowAddressForm(false)}
                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
              >
                İptal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="sap-button flex items-center gap-2"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Kaydet
              </button>
            </div>
          </form>
        )}

        {/* Address List */}
        <div className="divide-y divide-gray-100">
          {(addresses ?? []).length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              Kayıtlı adresiniz bulunmuyor.
            </div>
          ) : (
            (addresses ?? []).map((address) => (
              <div key={address?.id} className="p-4 flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium text-gray-900">{address?.title}</h3>
                    {address?.isDefault && (
                      <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded-full">
                        Varsayılan
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mt-1">
                    {address?.street}, {address?.district} {address?.city}
                  </p>
                  {address?.contactPerson && (
                    <p className="text-sm text-gray-500 mt-1">
                      {address.contactPerson} - {address?.contactPhone}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {!address?.isDefault && (
                    <button
                      onClick={() => handleSetDefault(address?.id)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                      title="Varsayılan yap"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={() => handleDeleteAddress(address?.id)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                    title="Sil"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
