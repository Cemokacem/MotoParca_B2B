'use client';

import { useState, useEffect } from 'react';
import { Handshake, DollarSign, Calendar, TrendingUp, Plus, X, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';

const stageColors: Record<string, string> = {
  INITIAL_CONTACT: 'bg-gray-100 text-gray-800 border-gray-300',
  QUALIFICATION: 'bg-blue-100 text-blue-800 border-blue-300',
  PROPOSAL: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  NEGOTIATION: 'bg-purple-100 text-purple-800 border-purple-300',
  CLOSED_WON: 'bg-green-100 text-green-800 border-green-300',
  CLOSED_LOST: 'bg-red-100 text-red-800 border-red-300',
};

const stageLabels: Record<string, string> = {
  INITIAL_CONTACT: 'İlk Temas',
  QUALIFICATION: 'Değerlendirme',
  PROPOSAL: 'Teklif',
  NEGOTIATION: 'Müzakere',
  CLOSED_WON: 'Kazanıldı',
  CLOSED_LOST: 'Kaybedildi',
};

const stages = ['INITIAL_CONTACT', 'QUALIFICATION', 'PROPOSAL', 'NEGOTIATION', 'CLOSED_WON'];

export default function DealsPage() {
  const [deals, setDeals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');

  useEffect(() => {
    fetchDeals();
  }, []);

  const fetchDeals = async () => {
    try {
      const res = await fetch('/api/admin/crm/deals');
      const data = await res.json();
      setDeals(data);
    } catch (error) {
      toast.error('Veriler yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const totalValue = deals.reduce((sum, d) => sum + Number(d.amount || 0), 0);
  const wonValue = deals.filter(d => d.stage === 'CLOSED_WON').reduce((sum, d) => sum + Number(d.amount || 0), 0);

  const DealCard = ({ deal }: { deal: any }) => (
    <div className="bg-white p-4 rounded-lg border shadow-sm mb-3 hover:shadow-md transition-shadow">
      <div className="font-medium text-gray-900 mb-2">{deal.title}</div>
      {deal.lead && <div className="text-sm text-gray-500 mb-2">{deal.lead.company || deal.lead.name}</div>}
      <div className="flex items-center justify-between text-sm">
        <span className="flex items-center gap-1 text-green-600 font-medium">
          <DollarSign className="w-4 h-4" />
          {Number(deal.amount).toLocaleString('tr-TR')} ₺
        </span>
        <span className="flex items-center gap-1 text-gray-500">
          <TrendingUp className="w-4 h-4" />
          {deal.probability}%
        </span>
      </div>
      {deal.expectedCloseDate && (
        <div className="flex items-center gap-1 text-xs text-gray-400 mt-2">
          <Calendar className="w-3 h-3" />
          {new Date(deal.expectedCloseDate).toLocaleDateString('tr-TR')}
        </div>
      )}
    </div>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Anlaşmalar (Deals)</h1>
          <p className="text-gray-500">Satış fırsatlarını takip edin</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button onClick={() => setViewMode('kanban')} className={`px-3 py-1 rounded-md text-sm ${viewMode === 'kanban' ? 'bg-white shadow' : ''}`}>Kanban</button>
            <button onClick={() => setViewMode('list')} className={`px-3 py-1 rounded-md text-sm ${viewMode === 'list' ? 'bg-white shadow' : ''}`}>Liste</button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg border">
          <div className="text-2xl font-bold">{deals.length}</div>
          <div className="text-sm text-gray-500">Toplam Anlaşma</div>
        </div>
        <div className="bg-white p-4 rounded-lg border">
          <div className="text-2xl font-bold text-blue-600">{totalValue.toLocaleString('tr-TR')} ₺</div>
          <div className="text-sm text-gray-500">Toplam Değer</div>
        </div>
        <div className="bg-white p-4 rounded-lg border">
          <div className="text-2xl font-bold text-green-600">{wonValue.toLocaleString('tr-TR')} ₺</div>
          <div className="text-sm text-gray-500">Kazanılan</div>
        </div>
        <div className="bg-white p-4 rounded-lg border">
          <div className="text-2xl font-bold text-purple-600">{deals.filter(d => d.stage === 'NEGOTIATION').length}</div>
          <div className="text-sm text-gray-500">Müzakerede</div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">Yükleniyor...</div>
      ) : viewMode === 'kanban' ? (
        /* Kanban View */
        <div className="flex gap-4 overflow-x-auto pb-4">
          {stages.map(stage => {
            const stageDeals = deals.filter(d => d.stage === stage);
            const stageTotal = stageDeals.reduce((sum, d) => sum + Number(d.amount || 0), 0);
            return (
              <div key={stage} className="flex-shrink-0 w-72">
                <div className={`px-3 py-2 rounded-t-lg border-t-4 ${stageColors[stage]} bg-gray-50`}>
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{stageLabels[stage]}</span>
                    <span className="text-sm">{stageDeals.length}</span>
                  </div>
                  <div className="text-xs text-gray-500 mt-1">{stageTotal.toLocaleString('tr-TR')} ₺</div>
                </div>
                <div className="bg-gray-50 p-2 min-h-[200px] rounded-b-lg">
                  {stageDeals.map(deal => <DealCard key={deal.id} deal={deal} />)}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* List View */
        <div className="bg-white rounded-lg border overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Anlaşma</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Lead</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Değer</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Olasılık</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Aşama</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Kapanış</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {deals.map(deal => (
                <tr key={deal.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{deal.title}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">{deal.lead?.company || deal.lead?.name || '-'}</td>
                  <td className="px-4 py-3 text-sm font-medium text-green-600">{Number(deal.amount).toLocaleString('tr-TR')} ₺</td>
                  <td className="px-4 py-3 text-sm">{deal.probability}%</td>
                  <td className="px-4 py-3"><span className={`text-xs px-2 py-1 rounded-full ${stageColors[deal.stage]}`}>{stageLabels[deal.stage]}</span></td>
                  <td className="px-4 py-3 text-sm text-gray-500">{deal.expectedCloseDate ? new Date(deal.expectedCloseDate).toLocaleDateString('tr-TR') : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
