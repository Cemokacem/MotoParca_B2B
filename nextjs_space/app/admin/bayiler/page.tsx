'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Users, Search, Loader2, Eye, Building2, CheckCircle, XCircle, Edit, Save, X } from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';
import { toast } from 'sonner';

export default function AdminDealersPage() {
  const [dealers, setDealers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [togglingId, setTogglingId] = useState<string | null>(null);

  useEffect(() => {
    fetchDealers();
  }, []);

  const fetchDealers = async () => {
    try {
      const res = await fetch('/api/admin/dealers');
      if (res.ok) {
        const data = await res.json();
        setDealers(data?.dealers ?? []);
      }
    } catch (error) {
      console.error('Fetch dealers error:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleDealerStatus = async (dealer: any) => {
    setTogglingId(dealer.id);
    try {
      const res = await fetch(`/api/admin/dealers/${dealer.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !dealer.isActive }),
      });
      if (res.ok) {
        toast.success(dealer.isActive ? 'Bayi pasife alındı' : 'Bayi aktif edildi');
        fetchDealers();
      } else {
        toast.error('Durum güncellenemedi');
      }
    } catch {
      toast.error('Bir hata oluştu');
    } finally {
      setTogglingId(null);
    }
  };

  const filteredDealers = (dealers ?? []).filter((dealer) => {
    const matchesSearch =
      (dealer?.companyName ?? '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (dealer?.taxId ?? '').includes(searchTerm) ||
      (dealer?.user?.email ?? '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (dealer?.user?.name ?? '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'active' && dealer?.isActive) ||
      (statusFilter === 'inactive' && !dealer?.isActive);
    return matchesSearch && matchesStatus;
  });

  const activeCount = dealers.filter(d => d?.isActive).length;
  const inactiveCount = dealers.filter(d => !d?.isActive).length;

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
        <h1 className="text-2xl font-bold text-gray-900">Bayi Yönetimi</h1>
        <p className="text-gray-500 mt-1">{dealers.length} bayi kayıtlı • {activeCount} aktif • {inactiveCount} pasif</p>
      </div>

      {/* Filters */}
      <div className="sap-card p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Bayi adı, vergi no, yetkili veya e-posta ile ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="sap-input pl-10"
            />
          </div>
          <div className="flex gap-2">
            {(['all', 'active', 'inactive'] as const).map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  statusFilter === s
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {s === 'all' ? 'Tümü' : s === 'active' ? 'Aktif' : 'Pasif'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Dealers Table */}
      <div className="sap-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Bayi</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Vergi No</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Yetkili</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">İndirim</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sipariş</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Toplam</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Durum</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredDealers.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-gray-500">
                    <Users className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                    Bayi bulunamadı.
                  </td>
                </tr>
              ) : (
                filteredDealers.map((dealer) => (
                  <tr key={dealer?.id} className="hover:bg-gray-50">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-50 rounded-lg">
                          <Building2 className="w-5 h-5 text-blue-600" />
                        </div>
                        <span className="font-medium text-gray-900">{dealer?.companyName ?? '-'}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-gray-600 font-mono text-sm">{dealer?.taxId ?? '-'}</td>
                    <td className="px-4 py-4">
                      <p className="text-gray-900">{dealer?.user?.name ?? '-'}</p>
                      <p className="text-xs text-gray-500">{dealer?.user?.email ?? '-'}</p>
                    </td>
                    <td className="px-4 py-4">
                      <span className="px-2 py-1 bg-green-100 text-green-700 text-sm rounded">
                        %{Number(dealer?.discountRate ?? 0)}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-gray-600">{dealer?._count?.orders ?? 0}</td>
                    <td className="px-4 py-4 font-medium">
                      {formatCurrency(dealer?.totalSpent ?? 0)}
                    </td>
                    <td className="px-4 py-4">
                      <button
                        onClick={() => toggleDealerStatus(dealer)}
                        disabled={togglingId === dealer.id}
                        className="group"
                        title={dealer?.isActive ? 'Pasife al' : 'Aktif et'}
                      >
                        {togglingId === dealer.id ? (
                          <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
                        ) : dealer?.isActive ? (
                          <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 text-sm rounded group-hover:bg-red-100 group-hover:text-red-700 transition-colors cursor-pointer">
                            <CheckCircle className="w-3 h-3" />
                            <span className="group-hover:hidden">Aktif</span>
                            <span className="hidden group-hover:inline">Pasife Al</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-100 text-red-700 text-sm rounded group-hover:bg-green-100 group-hover:text-green-700 transition-colors cursor-pointer">
                            <XCircle className="w-3 h-3" />
                            <span className="group-hover:hidden">Pasif</span>
                            <span className="hidden group-hover:inline">Aktif Et</span>
                          </span>
                        )}
                      </button>
                    </td>
                    <td className="px-4 py-4 text-right">
                      <Link
                        href={`/admin/bayiler/${dealer?.id}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg text-sm font-medium"
                      >
                        <Edit className="w-4 h-4" />
                        Düzenle
                      </Link>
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
