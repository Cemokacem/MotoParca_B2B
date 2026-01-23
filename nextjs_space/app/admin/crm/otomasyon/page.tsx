'use client';

import { useState, useEffect } from 'react';
import { Zap, Plus, X, Play, Pause, Mail, MessageSquare, CheckSquare, Bell, Settings, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

const triggerLabels: Record<string, string> = {
  NEW_ORDER: 'Yeni Sipariş',
  ORDER_STATUS_CHANGE: 'Sipariş Durumu Değişti',
  NEW_LEAD: 'Yeni Müşteri Adayı',
  LEAD_STATUS_CHANGE: 'Lead Durumu Değişti',
  NEW_DEAL: 'Yeni Anlaşma',
  DEAL_STAGE_CHANGE: 'Anlaşma Aşaması Değişti',
  PAYMENT_OVERDUE: 'Ödeme Gecikti',
  TASK_OVERDUE: 'Görev Gecikti',
};

const actionLabels: Record<string, string> = {
  SEND_EMAIL: 'E-posta Gönder',
  SEND_SMS: 'SMS Gönder',
  SEND_WHATSAPP: 'WhatsApp Gönder',
  CREATE_TASK: 'Görev Oluştur',
  ASSIGN_USER: 'Kullanıcı Ata',
  UPDATE_STATUS: 'Durum Güncelle',
  NOTIFY_ADMIN: 'Admin\'e Bildir',
};

const actionIcons: Record<string, any> = {
  SEND_EMAIL: Mail,
  SEND_SMS: MessageSquare,
  SEND_WHATSAPP: MessageSquare,
  CREATE_TASK: CheckSquare,
  ASSIGN_USER: Settings,
  UPDATE_STATUS: Settings,
  NOTIFY_ADMIN: Bell,
};

export default function OtomasyonPage() {
  const [automations, setAutomations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '', description: '', trigger: 'NEW_ORDER', action: 'SEND_EMAIL'
  });

  useEffect(() => {
    fetchAutomations();
  }, []);

  const fetchAutomations = async () => {
    try {
      const res = await fetch('/api/admin/crm/automations');
      const data = await res.json();
      setAutomations(data);
    } catch (error) {
      toast.error('Veriler yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/crm/automations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        toast.success('Otomasyon oluşturuldu');
        setShowModal(false);
        setFormData({ name: '', description: '', trigger: 'NEW_ORDER', action: 'SEND_EMAIL' });
        fetchAutomations();
      }
    } catch (error) {
      toast.error('Hata oluştu');
    }
  };

  const toggleActive = async (id: string, isActive: boolean) => {
    try {
      await fetch(`/api/admin/crm/automations/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !isActive }),
      });
      toast.success(isActive ? 'Otomasyon durduruldu' : 'Otomasyon aktif edildi');
      fetchAutomations();
    } catch (error) {
      toast.error('Hata oluştu');
    }
  };

  const deleteAutomation = async (id: string) => {
    if (!confirm('Bu otomasyonu silmek istediğinizden emin misiniz?')) return;
    try {
      await fetch(`/api/admin/crm/automations/${id}`, { method: 'DELETE' });
      toast.success('Otomasyon silindi');
      fetchAutomations();
    } catch (error) {
      toast.error('Hata oluştu');
    }
  };

  const activeCount = automations.filter(a => a.isActive).length;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Otomasyon Kuralları</h1>
          <p className="text-gray-500">İş süreçlerinizi otomatikleştirin</p>
        </div>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
          <Plus className="w-5 h-5" /> Yeni Otomasyon
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg border flex items-center gap-3">
          <Zap className="w-8 h-8 text-yellow-500" />
          <div><div className="text-xl font-bold">{automations.length}</div><div className="text-xs text-gray-500">Toplam Otomasyon</div></div>
        </div>
        <div className="bg-white p-4 rounded-lg border flex items-center gap-3">
          <Play className="w-8 h-8 text-green-500" />
          <div><div className="text-xl font-bold">{activeCount}</div><div className="text-xs text-gray-500">Aktif</div></div>
        </div>
        <div className="bg-white p-4 rounded-lg border flex items-center gap-3">
          <Pause className="w-8 h-8 text-gray-400" />
          <div><div className="text-xl font-bold">{automations.length - activeCount}</div><div className="text-xs text-gray-500">Pasif</div></div>
        </div>
      </div>

      {/* Automations List */}
      {loading ? (
        <div className="text-center py-12 text-gray-500">Yükleniyor...</div>
      ) : automations.length === 0 ? (
        <div className="bg-white rounded-lg border p-12 text-center">
          <Zap className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="font-medium text-gray-900 mb-2">Henüz otomasyon yok</h3>
          <p className="text-gray-500 mb-4">İlk otomasyonunuzu oluşturarak iş süreçlerinizi otomatikleştirin.</p>
          <button onClick={() => setShowModal(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
            Otomasyon Oluştur
          </button>
        </div>
      ) : (
        <div className="grid gap-4">
          {automations.map(auto => {
            const ActionIcon = actionIcons[auto.action] || Zap;
            return (
              <div key={auto.id} className={`bg-white rounded-lg border p-4 ${!auto.isActive ? 'opacity-60' : ''}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-lg ${auto.isActive ? 'bg-green-100' : 'bg-gray-100'}`}>
                      <Zap className={`w-6 h-6 ${auto.isActive ? 'text-green-600' : 'text-gray-400'}`} />
                    </div>
                    <div>
                      <div className="font-medium text-gray-900 flex items-center gap-2">
                        {auto.name}
                        {auto.isActive && <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Aktif</span>}
                      </div>
                      {auto.description && <div className="text-sm text-gray-500">{auto.description}</div>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => toggleActive(auto.id, auto.isActive)} className={`p-2 rounded-lg ${auto.isActive ? 'hover:bg-yellow-50 text-yellow-600' : 'hover:bg-green-50 text-green-600'}`}>
                      {auto.isActive ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                    </button>
                    <button onClick={() => deleteAutomation(auto.id)} className="p-2 rounded-lg hover:bg-red-50 text-red-600">
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
                
                <div className="mt-4 flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-2 bg-blue-50 text-blue-700 px-3 py-1.5 rounded-lg">
                    <span className="font-medium">Tetikleyici:</span>
                    {triggerLabels[auto.trigger]}
                  </div>
                  <div className="text-gray-400">→</div>
                  <div className="flex items-center gap-2 bg-purple-50 text-purple-700 px-3 py-1.5 rounded-lg">
                    <ActionIcon className="w-4 h-4" />
                    <span className="font-medium">Aksiyon:</span>
                    {actionLabels[auto.action]}
                  </div>
                </div>

                {auto.executionCount > 0 && (
                  <div className="mt-3 text-xs text-gray-400">
                    {auto.executionCount} kez çalıştı | Son: {auto.lastExecutedAt ? new Date(auto.lastExecutedAt).toLocaleString('tr-TR') : '-'}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold">Yeni Otomasyon</h2>
              <button onClick={() => setShowModal(false)}><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input type="text" placeholder="Otomasyon Adı *" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full border rounded-lg px-3 py-2" />
              <textarea placeholder="Açıklama" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full border rounded-lg px-3 py-2" rows={2} />
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tetikleyici</label>
                <select value={formData.trigger} onChange={e => setFormData({...formData, trigger: e.target.value})} className="w-full border rounded-lg px-3 py-2">
                  {Object.entries(triggerLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Aksiyon</label>
                <select value={formData.action} onChange={e => setFormData({...formData, action: e.target.value})} className="w-full border rounded-lg px-3 py-2">
                  {Object.entries(actionLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              
              <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 flex items-center justify-center gap-2">
                <Zap className="w-4 h-4" /> Otomasyon Oluştur
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
