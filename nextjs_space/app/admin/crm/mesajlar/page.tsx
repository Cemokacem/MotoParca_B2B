'use client';

import { useState, useEffect } from 'react';
import { Mail, MessageSquare, Phone, Send, Plus, X, FileText, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

const typeIcons: Record<string, any> = {
  EMAIL: Mail,
  SMS: MessageSquare,
  WHATSAPP: MessageSquare,
  PUSH_NOTIFICATION: Send,
  INTERNAL: FileText,
};

const typeLabels: Record<string, string> = {
  EMAIL: 'E-posta',
  SMS: 'SMS',
  WHATSAPP: 'WhatsApp',
  PUSH_NOTIFICATION: 'Push Bildirim',
  INTERNAL: 'Dahili',
};

const statusColors: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  SENT: 'bg-blue-100 text-blue-800',
  DELIVERED: 'bg-green-100 text-green-800',
  READ: 'bg-purple-100 text-purple-800',
  FAILED: 'bg-red-100 text-red-800',
};

const statusLabels: Record<string, string> = {
  PENDING: 'Bekliyor',
  SENT: 'Gönderildi',
  DELIVERED: 'Teslim Edildi',
  READ: 'Okundu',
  FAILED: 'Başarısız',
};

export default function MesajlarPage() {
  const [messages, setMessages] = useState<any[]>([]);
  const [templates, setTemplates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'messages' | 'templates'>('messages');
  const [filterType, setFilterType] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    type: 'EMAIL', recipientEmail: '', recipientPhone: '', subject: '', content: '', templateId: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await fetch('/api/admin/crm/messages');
      const data = await res.json();
      setMessages(data.messages || []);
      setTemplates(data.templates || []);
    } catch (error) {
      toast.error('Veriler yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/crm/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          recipientType: 'EXTERNAL',
        }),
      });
      if (res.ok) {
        toast.success('Mesaj gönderildi');
        setShowModal(false);
        setFormData({ type: 'EMAIL', recipientEmail: '', recipientPhone: '', subject: '', content: '', templateId: '' });
        fetchData();
      }
    } catch (error) {
      toast.error('Hata oluştu');
    }
  };

  const selectTemplate = (template: any) => {
    setFormData({
      ...formData,
      templateId: template.id,
      type: template.type,
      subject: template.subject || '',
      content: template.content,
    });
  };

  const filteredMessages = filterType ? messages.filter(m => m.type === filterType) : messages;

  const stats = {
    total: messages.length,
    sent: messages.filter(m => m.status === 'SENT' || m.status === 'DELIVERED' || m.status === 'READ').length,
    delivered: messages.filter(m => m.status === 'DELIVERED' || m.status === 'READ').length,
    failed: messages.filter(m => m.status === 'FAILED').length,
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">İletişim Merkezi</h1>
          <p className="text-gray-500">E-posta, SMS ve WhatsApp mesajlarını yönetin</p>
        </div>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
          <Send className="w-5 h-5" /> Yeni Mesaj
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg border flex items-center gap-3">
          <Mail className="w-8 h-8 text-blue-500" />
          <div><div className="text-xl font-bold">{stats.total}</div><div className="text-xs text-gray-500">Toplam Mesaj</div></div>
        </div>
        <div className="bg-white p-4 rounded-lg border flex items-center gap-3">
          <Send className="w-8 h-8 text-green-500" />
          <div><div className="text-xl font-bold">{stats.sent}</div><div className="text-xs text-gray-500">Gönderilen</div></div>
        </div>
        <div className="bg-white p-4 rounded-lg border flex items-center gap-3">
          <CheckCircle className="w-8 h-8 text-purple-500" />
          <div><div className="text-xl font-bold">{stats.delivered}</div><div className="text-xs text-gray-500">Teslim Edilen</div></div>
        </div>
        <div className="bg-white p-4 rounded-lg border flex items-center gap-3">
          <AlertCircle className="w-8 h-8 text-red-500" />
          <div><div className="text-xl font-bold">{stats.failed}</div><div className="text-xs text-gray-500">Başarısız</div></div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 mb-6 border-b">
        <button onClick={() => setActiveTab('messages')} className={`pb-2 px-1 ${activeTab === 'messages' ? 'border-b-2 border-blue-600 text-blue-600 font-medium' : 'text-gray-500'}`}>
          Mesajlar
        </button>
        <button onClick={() => setActiveTab('templates')} className={`pb-2 px-1 ${activeTab === 'templates' ? 'border-b-2 border-blue-600 text-blue-600 font-medium' : 'text-gray-500'}`}>
          Şablonlar ({templates.length})
        </button>
      </div>

      {activeTab === 'messages' ? (
        <>
          {/* Filter */}
          <div className="flex gap-2 mb-4">
            <button onClick={() => setFilterType('')} className={`px-3 py-1 rounded-full text-sm ${!filterType ? 'bg-blue-100 text-blue-700' : 'bg-gray-100'}`}>Tümü</button>
            {Object.entries(typeLabels).map(([k, v]) => (
              <button key={k} onClick={() => setFilterType(k)} className={`px-3 py-1 rounded-full text-sm ${filterType === k ? 'bg-blue-100 text-blue-700' : 'bg-gray-100'}`}>{v}</button>
            ))}
          </div>

          {/* Messages List */}
          <div className="bg-white rounded-lg border">
            {loading ? (
              <div className="text-center py-8 text-gray-500">Yükleniyor...</div>
            ) : filteredMessages.length === 0 ? (
              <div className="text-center py-8 text-gray-500">Mesaj bulunamadı</div>
            ) : (
              <div className="divide-y">
                {filteredMessages.map(msg => {
                  const Icon = typeIcons[msg.type] || Mail;
                  return (
                    <div key={msg.id} className="p-4 hover:bg-gray-50">
                      <div className="flex items-start gap-4">
                        <div className="p-2 bg-gray-100 rounded-lg"><Icon className="w-5 h-5 text-gray-600" /></div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{msg.subject || typeLabels[msg.type]}</span>
                            <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[msg.status]}`}>{statusLabels[msg.status]}</span>
                          </div>
                          <div className="text-sm text-gray-500 mt-1">
                            {msg.recipientEmail || msg.recipientPhone || 'Alıcı belirtilmemiş'}
                          </div>
                          <div className="text-sm text-gray-400 mt-1 line-clamp-1">{msg.content}</div>
                        </div>
                        <div className="text-xs text-gray-400">
                          {msg.sentAt ? new Date(msg.sentAt).toLocaleString('tr-TR') : '-'}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      ) : (
        /* Templates */
        <div className="grid grid-cols-3 gap-4">
          {templates.map(tpl => {
            const Icon = typeIcons[tpl.type] || Mail;
            return (
              <div key={tpl.id} className="bg-white p-4 rounded-lg border hover:shadow-md transition-shadow">
                <div className="flex items-center gap-2 mb-2">
                  <Icon className="w-5 h-5 text-blue-600" />
                  <span className="font-medium">{tpl.name}</span>
                </div>
                <div className="text-xs text-gray-500 mb-2">{typeLabels[tpl.type]}</div>
                {tpl.subject && <div className="text-sm font-medium mb-1">{tpl.subject}</div>}
                <div className="text-sm text-gray-600 line-clamp-3">{tpl.content}</div>
                <button onClick={() => { selectTemplate(tpl); setShowModal(true); }} className="mt-3 text-sm text-blue-600 hover:underline">
                  Bu şablonu kullan
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Send Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold">Yeni Mesaj Gönder</h2>
              <button onClick={() => setShowModal(false)}><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSend} className="space-y-4">
              <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} className="w-full border rounded-lg px-3 py-2">
                {Object.entries(typeLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
              
              {(formData.type === 'EMAIL') && (
                <input type="email" placeholder="E-posta Adresi *" required value={formData.recipientEmail} onChange={e => setFormData({...formData, recipientEmail: e.target.value})} className="w-full border rounded-lg px-3 py-2" />
              )}
              
              {(formData.type === 'SMS' || formData.type === 'WHATSAPP') && (
                <input type="tel" placeholder="Telefon Numarası *" required value={formData.recipientPhone} onChange={e => setFormData({...formData, recipientPhone: e.target.value})} className="w-full border rounded-lg px-3 py-2" />
              )}
              
              {formData.type === 'EMAIL' && (
                <input type="text" placeholder="Konu" value={formData.subject} onChange={e => setFormData({...formData, subject: e.target.value})} className="w-full border rounded-lg px-3 py-2" />
              )}
              
              <textarea placeholder="Mesaj İçeriği *" required value={formData.content} onChange={e => setFormData({...formData, content: e.target.value})} className="w-full border rounded-lg px-3 py-2" rows={5} />
              
              <div className="text-xs text-gray-500">Değişkenler: {'{{name}}'}, {'{{company}}'}, {'{{orderNumber}}'}, {'{{amount}}'}</div>
              
              <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 flex items-center justify-center gap-2">
                <Send className="w-4 h-4" /> Gönder
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
