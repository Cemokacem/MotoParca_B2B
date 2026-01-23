'use client';

import { useState, useEffect } from 'react';
import { CheckSquare, Plus, X, Calendar, AlertTriangle, Clock, CheckCircle2, Circle, MoreVertical } from 'lucide-react';
import { toast } from 'sonner';

const statusLabels: Record<string, string> = {
  TODO: 'Yapılacak',
  IN_PROGRESS: 'Devam Ediyor',
  REVIEW: 'İnceleme',
  DONE: 'Tamamlandı',
  CANCELLED: 'İptal',
};

const statusColors: Record<string, string> = {
  TODO: 'bg-gray-100 border-gray-300',
  IN_PROGRESS: 'bg-blue-100 border-blue-300',
  REVIEW: 'bg-yellow-100 border-yellow-300',
  DONE: 'bg-green-100 border-green-300',
  CANCELLED: 'bg-red-100 border-red-300',
};

const priorityColors: Record<string, string> = {
  LOW: 'text-gray-500',
  MEDIUM: 'text-blue-500',
  HIGH: 'text-orange-500',
  URGENT: 'text-red-500',
};

const priorityLabels: Record<string, string> = {
  LOW: 'Düşük',
  MEDIUM: 'Orta',
  HIGH: 'Yüksek',
  URGENT: 'Acil',
};

const columns = ['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE'];

export default function GorevlerPage() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ title: '', description: '', priority: 'MEDIUM', dueDate: '' });

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await fetch('/api/admin/crm/tasks');
      const data = await res.json();
      setTasks(data);
    } catch (error) {
      toast.error('Görevler yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/crm/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        toast.success('Görev oluşturuldu');
        setShowModal(false);
        setFormData({ title: '', description: '', priority: 'MEDIUM', dueDate: '' });
        fetchTasks();
      }
    } catch (error) {
      toast.error('Hata oluştu');
    }
  };

  const updateTaskStatus = async (taskId: string, status: string) => {
    try {
      await fetch(`/api/admin/crm/tasks/${taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      toast.success('Görev güncellendi');
      fetchTasks();
    } catch (error) {
      toast.error('Hata oluştu');
    }
  };

  const isOverdue = (dueDate: string | null) => {
    if (!dueDate) return false;
    return new Date(dueDate) < new Date();
  };

  const TaskCard = ({ task }: { task: any }) => (
    <div className={`bg-white p-3 rounded-lg border-l-4 shadow-sm mb-2 ${statusColors[task.status]}`}>
      <div className="flex items-start justify-between">
        <div className="font-medium text-sm">{task.title}</div>
        <div className="flex items-center gap-1">
          <span className={`text-xs ${priorityColors[task.priority]}`}>
            {task.priority === 'URGENT' && <AlertTriangle className="w-4 h-4" />}
          </span>
        </div>
      </div>
      {task.description && <div className="text-xs text-gray-500 mt-1 line-clamp-2">{task.description}</div>}
      <div className="flex items-center justify-between mt-2">
        {task.dueDate && (
          <div className={`flex items-center gap-1 text-xs ${isOverdue(task.dueDate) ? 'text-red-500' : 'text-gray-400'}`}>
            <Calendar className="w-3 h-3" />
            {new Date(task.dueDate).toLocaleDateString('tr-TR')}
          </div>
        )}
        <span className={`text-xs px-1.5 py-0.5 rounded ${priorityColors[task.priority]} bg-opacity-20`}>
          {priorityLabels[task.priority]}
        </span>
      </div>
    </div>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Görev Yönetimi</h1>
          <p className="text-gray-500">Kanban panosu ile görevlerinizi yönetin</p>
        </div>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
          <Plus className="w-5 h-5" /> Yeni Görev
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg border flex items-center gap-3">
          <Circle className="w-8 h-8 text-gray-400" />
          <div><div className="text-xl font-bold">{tasks.filter(t => t.status === 'TODO').length}</div><div className="text-xs text-gray-500">Yapılacak</div></div>
        </div>
        <div className="bg-white p-4 rounded-lg border flex items-center gap-3">
          <Clock className="w-8 h-8 text-blue-500" />
          <div><div className="text-xl font-bold">{tasks.filter(t => t.status === 'IN_PROGRESS').length}</div><div className="text-xs text-gray-500">Devam Eden</div></div>
        </div>
        <div className="bg-white p-4 rounded-lg border flex items-center gap-3">
          <AlertTriangle className="w-8 h-8 text-orange-500" />
          <div><div className="text-xl font-bold">{tasks.filter(t => t.priority === 'URGENT' && t.status !== 'DONE').length}</div><div className="text-xs text-gray-500">Acil</div></div>
        </div>
        <div className="bg-white p-4 rounded-lg border flex items-center gap-3">
          <CheckCircle2 className="w-8 h-8 text-green-500" />
          <div><div className="text-xl font-bold">{tasks.filter(t => t.status === 'DONE').length}</div><div className="text-xs text-gray-500">Tamamlanan</div></div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">Yükleniyor...</div>
      ) : (
        /* Kanban Board */
        <div className="flex gap-4 overflow-x-auto pb-4">
          {columns.map(status => {
            const columnTasks = tasks.filter(t => t.status === status);
            return (
              <div key={status} className="flex-shrink-0 w-72">
                <div className={`px-3 py-2 rounded-t-lg border-t-4 ${statusColors[status]} bg-gray-50 flex items-center justify-between`}>
                  <span className="font-medium text-sm">{statusLabels[status]}</span>
                  <span className="text-xs bg-white px-2 py-0.5 rounded-full">{columnTasks.length}</span>
                </div>
                <div className="bg-gray-50 p-2 min-h-[300px] rounded-b-lg">
                  {columnTasks.map(task => (
                    <div key={task.id} draggable className="cursor-move">
                      <TaskCard task={task} />
                      <div className="flex gap-1 mb-2 -mt-1">
                        {columns.filter(s => s !== status).map(s => (
                          <button key={s} onClick={() => updateTaskStatus(task.id, s)} className="text-xs text-gray-400 hover:text-blue-600 px-1">
                            → {statusLabels[s]}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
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
              <h2 className="text-lg font-bold">Yeni Görev</h2>
              <button onClick={() => setShowModal(false)}><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input type="text" placeholder="Görev Başlığı *" required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full border rounded-lg px-3 py-2" />
              <textarea placeholder="Açıklama" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full border rounded-lg px-3 py-2" rows={3} />
              <select value={formData.priority} onChange={e => setFormData({...formData, priority: e.target.value})} className="w-full border rounded-lg px-3 py-2">
                {Object.entries(priorityLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
              <input type="date" value={formData.dueDate} onChange={e => setFormData({...formData, dueDate: e.target.value})} className="w-full border rounded-lg px-3 py-2" />
              <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700">Oluştur</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
