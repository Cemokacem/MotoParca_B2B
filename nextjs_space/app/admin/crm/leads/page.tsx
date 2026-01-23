'use client';

import { useState, useEffect } from 'react';
import { UserPlus, Search, Filter, Phone, Mail, Building2, DollarSign, TrendingUp, MoreVertical, Plus, X } from 'lucide-react';
import { toast } from 'sonner';

const statusColors: Record<string, string> = {
  NEW: 'bg-blue-100 text-blue-800',
  CONTACTED: 'bg-yellow-100 text-yellow-800',
  QUALIFIED: 'bg-purple-100 text-purple-800',
  PROPOSAL: 'bg-orange-100 text-orange-800',
  NEGOTIATION: 'bg-indigo-100 text-indigo-800',
  WON: 'bg-green-100 text-green-800',
  LOST: 'bg-red-100 text-red-800',
};

const statusLabels: Record<string, string> = {
  NEW: 'Yeni',
  CONTACTED: 'İletişime Geçildi',
  QUALIFIED: 'Nitelikli',
  PROPOSAL: 'Teklif Verildi',
  NEGOTIATION: 'Müzakere',
  WON: 'Kazanıldı',
  LOST: 'Kaybedildi',
};

const sourceLabels: Record<string, string> = {
  WEBSITE: 'Web Sitesi',
  PHONE: 'Telefon',
  EMAIL: 'E-posta',
  REFERRAL: 'Referans',
  SOCIAL_MEDIA: 'Sosyal Medya',
  TRADE_SHOW: 'Fuar',
  COLD_CALL: 'Soğuk Arama',
  OTHER: 'Diğer',
};

export default function LeadsPage() {
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', company: '', position: '', source: 'WEBSITE', budget: '', notes: ''
  });

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    try {
      const res = await fetch('/api/admin/crm/leads');
      const data = await res.json();
      setLeads(data);
    } catch (error) {
      toast.error('Veriler yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/crm/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, budget: formData.budget ? Number(formData.budget) : null }),
      });
      if (res.ok) {
        toast.success('Müşteri adayı oluşturuldu');
        setShowModal(false);
        setFormData({ name: '', email: '', phone: '', company: '', position: '', source: 'WEBSITE', budget: '', notes: '' });
        fetchLeads();
      }
    } catch (error) {
      toast.error('Hata oluştu');
    }
  };

  const updateStatus = async (id: string, status: string) => {
    try {
      await fetch(`/api/admin/crm/leads/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      toast.success('Durum güncellendi');
      fetchLeads();
    } catch (error) {
      toast.error('Hata oluştu');
    }
  };

  const filteredLeads = leads.filter(lead => {
    const matchSearch = lead.name.toLowerCase().includes(search.toLowerCase()) ||
      lead.company?.toLowerCase().includes(search.toLowerCase()) ||
      lead.email?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = !statusFilter || lead.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const stats = {
    total: leads.length,
    new: leads.filter(l => l.status === 'NEW').length,
    qualified: leads.filter(l => l.status === 'QUALIFIED').length,
    won: leads.filter(l => l.status === 'WON').length,
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Müşteri Adayları (Leads)</h1>
          <p className="text-gray-500">Potansiyel bayi adaylarını yönetin</p>
        </div>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
          <Plus className="w-5 h-5" /> Yeni Lead
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg border"><div className="text-2xl font-bold">{stats.total}</div><div className="text-sm text-gray-500">Toplam Lead</div></div>
        <div className="bg-white p-4 rounded-lg border"><div className="text-2xl font-bold text-blue-600">{stats.new}</div><div className="text-sm text-gray-500">Yeni</div></div>
        <div className="bg-white p-4 rounded-lg border"><div className="text-2xl font-bold text-purple-600">{stats.qualified}</div><div className="text-sm text-gray-500">Nitelikli</div></div>
        <div className="bg-white p-4 rounded-lg border"><div className="text-2xl font-bold text-green-600">{stats.won}</div><div className="text-sm text-gray-500">Kazanılan</div></div>
      </div>

      {/* Filters */}
      <div className="flex gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input type="text" placeholder="Ara..." value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2 border rounded-lg" />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="border rounded-lg px-4 py-2">
          <option value="">Tüm Durumlar</option>
          {Object.entries(statusLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Ad / Firma</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Iletişim</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Kaynak</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Bütçe</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Olasılık</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Durum</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {loading ? (
              <tr><td colSpan={6} className="text-center py-8 text-gray-500">Yükleniyor...</td></tr>
            ) : filteredLeads.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-8 text-gray-500">Lead bulunamadı</td></tr>
            ) : filteredLeads.map(lead => (
              <tr key={lead.id} className="hover:bg-gray-50">
                <td className="px-4 py-3">
                  <div className="font-medium">{lead.name}</div>
                  {lead.company && <div className="text-sm text-gray-500 flex items-center gap-1"><Building2 className="w-3 h-3" />{lead.company}</div>}
                </td>
                <td className="px-4 py-3 text-sm">
                  {lead.email && <div className="flex items-center gap-1"><Mail className="w-3 h-3" />{lead.email}</div>}
                  {lead.phone && <div className="flex items-center gap-1"><Phone className="w-3 h-3" />{lead.phone}</div>}
                </td>
                <td className="px-4 py-3 text-sm">{sourceLabels[lead.source]}</td>
                <td className="px-4 py-3 text-sm">{lead.budget ? `${Number(lead.budget).toLocaleString('tr-TR')} ₺` : '-'}</td>
                <td className="px-4 py-3"><div className="flex items-center gap-2"><TrendingUp className="w-4 h-4" />{lead.probability}%</div></td>
                <td className="px-4 py-3">
                  <select value={lead.status} onChange={e => updateStatus(lead.id, e.target.value)} className={`text-xs px-2 py-1 rounded-full font-medium ${statusColors[lead.status]}`}>
                    {Object.entries(statusLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold">Yeni Müşteri Adayı</h2>
              <button onClick={() => setShowModal(false)}><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input type="text" placeholder="Ad Soyad *" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full border rounded-lg px-3 py-2" />
              <input type="email" placeholder="E-posta" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full border rounded-lg px-3 py-2" />
              <input type="tel" placeholder="Telefon" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full border rounded-lg px-3 py-2" />
              <input type="text" placeholder="Firma" value={formData.company} onChange={e => setFormData({...formData, company: e.target.value})} className="w-full border rounded-lg px-3 py-2" />
              <select value={formData.source} onChange={e => setFormData({...formData, source: e.target.value})} className="w-full border rounded-lg px-3 py-2">
                {Object.entries(sourceLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
              <input type="number" placeholder="Tahmini Bütçe (₺)" value={formData.budget} onChange={e => setFormData({...formData, budget: e.target.value})} className="w-full border rounded-lg px-3 py-2" />
              <textarea placeholder="Notlar" value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} className="w-full border rounded-lg px-3 py-2" rows={3} />
              <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700">Oluştur</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
