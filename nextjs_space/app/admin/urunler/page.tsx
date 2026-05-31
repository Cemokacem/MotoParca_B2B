'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Package, Search, Plus, Edit, Trash2, Loader2, Filter, X, Save, AlertTriangle } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { toast } from 'sonner';
import type { Product, Category } from '@/lib/types';

interface ProductFormData {
  sku: string;
  name: string;
  description: string;
  categoryId: string;
  listPrice: number;
  dealerPrice: number;
  stockQuantity: number;
  minOrderQty: number;
  unit: string;
  brand: string;
  modelYear: string;
  weight: string;
  dimensions: string;
  imageUrl: string;
}

const emptyForm: ProductFormData = {
  sku: '',
  name: '',
  description: '',
  categoryId: '',
  listPrice: 0,
  dealerPrice: 0,
  stockQuantity: 0,
  minOrderQty: 1,
  unit: 'ADET',
  brand: '',
  modelYear: '',
  weight: '',
  dimensions: '',
  imageUrl: '',
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState<ProductFormData>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [productsRes, categoriesRes] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/categories'),
      ]);

      if (productsRes.ok) {
        const data = await productsRes.json();
        setProducts(data?.products ?? []);
      }
      if (categoriesRes.ok) {
        const data = await categoriesRes.json();
        setCategories(data?.categories ?? []);
      }
    } catch (error) {
      console.error('Fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setEditingProduct(null);
    setFormData(emptyForm);
    setShowModal(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      sku: product.sku || '',
      name: product.name || '',
      description: product.description || '',
      categoryId: product.categoryId || '',
      listPrice: Number(product.listPrice) || 0,
      dealerPrice: Number(product.dealerPrice) || 0,
      stockQuantity: product.stockQuantity ?? 0,
      minOrderQty: product.minOrderQty ?? 1,
      unit: product.unit || 'ADET',
      brand: product.brand || '',
      modelYear: product.modelYear || '',
      weight: product.weight ? String(product.weight) : '',
      dimensions: product.dimensions || '',
      imageUrl: product.imageUrl || '',
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!formData.name || !formData.sku || !formData.categoryId) {
      toast.error('Lütfen zorunlu alanları doldurun');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...formData,
        listPrice: Number(formData.listPrice),
        dealerPrice: Number(formData.dealerPrice),
        stockQuantity: Number(formData.stockQuantity),
        minOrderQty: Number(formData.minOrderQty),
        weight: formData.weight ? Number(formData.weight) : null,
      };

      const url = editingProduct
        ? `/api/admin/products/${editingProduct.id}`
        : '/api/admin/products';
      const method = editingProduct ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        toast.success(editingProduct ? 'Ürün güncellendi' : 'Ürün eklendi');
        setShowModal(false);
        fetchData();
      } else {
        const err = await res.json();
        toast.error(err?.error || 'İşlem başarısız');
      }
    } catch (error) {
      toast.error('Bir hata oluştu');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (productId: string) => {
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/products/${productId}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Ürün silindi');
        setDeleteConfirm(null);
        fetchData();
      } else {
        const err = await res.json();
        toast.error(err?.error || 'Ürün silinemedi');
      }
    } catch (error) {
      toast.error('Silme işlemi başarısız');
    } finally {
      setDeleting(false);
    }
  };

  const filteredProducts = (products ?? []).filter((product) => {
    const matchesSearch =
      (product?.name ?? '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (product?.sku ?? '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !selectedCategory || product?.categoryId === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Ürün Yönetimi</h1>
          <p className="text-gray-500 mt-1">{products.length} ürün kayıtlı</p>
        </div>
        <button onClick={openAddModal} className="sap-button flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Yeni Ürün Ekle
        </button>
      </div>

      {/* Filters */}
      <div className="sap-card p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Ürün adı veya SKU ile ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="sap-input pl-10"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="sap-input pl-10 pr-8 min-w-[200px]"
            >
              <option value="">Tüm Kategoriler</option>
              {(categories ?? []).map((cat) => (
                <option key={cat?.id} value={cat?.id}>
                  {cat?.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Products Table */}
      <div className="sap-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ürün</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">SKU</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Kategori</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Liste Fiyatı</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Bayi Fiyatı</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Stok</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-gray-500">
                    <Package className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                    Ürün bulunamadı.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => (
                  <tr key={product?.id} className="hover:bg-gray-50">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="relative w-12 h-12 bg-gray-100 rounded-lg flex-shrink-0">
                          {product?.imageUrl ? (
                            <Image
                              src={product.imageUrl}
                              alt={product?.name ?? 'Ürün'}
                              fill
                              className="object-contain p-1"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Package className="w-5 h-5 text-gray-300" />
                            </div>
                          )}
                        </div>
                        <div>
                          <span className="font-medium text-gray-900 block">{product?.name ?? '-'}</span>
                          {product?.brand && <span className="text-xs text-gray-500">{product.brand}</span>}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-gray-600 font-mono text-sm">{product?.sku ?? '-'}</td>
                    <td className="px-4 py-4">
                      <span className="px-2 py-1 bg-gray-100 text-gray-700 text-sm rounded">
                        {product?.category?.name ?? '-'}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-gray-600">{formatCurrency(product?.listPrice)}</td>
                    <td className="px-4 py-4 font-medium text-blue-600">{formatCurrency(product?.dealerPrice)}</td>
                    <td className="px-4 py-4">
                      <span className={`font-medium ${(product?.stockQuantity ?? 0) <= 5 ? 'text-red-600' : 'text-gray-900'}`}>
                        {product?.stockQuantity ?? 0}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEditModal(product)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Düzenle"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(product.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Sil"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-white border-b border-gray-100 p-4 flex items-center justify-between rounded-t-xl z-10">
              <h2 className="text-lg font-semibold text-gray-900">
                {editingProduct ? 'Ürün Düzenle' : 'Yeni Ürün Ekle'}
              </h2>
              <button onClick={() => setShowModal(false)} className="p-1 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-6">
              {/* Basic Info */}
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-3">Temel Bilgiler</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">SKU / Stok Kodu <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      value={formData.sku}
                      onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                      className="sap-input"
                      disabled={!!editingProduct}
                      placeholder="ÖRN: MP-001"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Ürün Adı <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="sap-input"
                      placeholder="Ürün adı"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm text-gray-600 mb-1">Açıklama</label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="sap-input min-h-[80px]"
                      placeholder="Ürün açıklaması"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Kategori <span className="text-red-500">*</span></label>
                    <select
                      value={formData.categoryId}
                      onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                      className="sap-input"
                    >
                      <option value="">Kategori seçin</option>
                      {(categories ?? []).map((cat) => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Marka</label>
                    <input
                      type="text"
                      value={formData.brand}
                      onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                      className="sap-input"
                      placeholder="Marka"
                    />
                  </div>
                </div>
              </div>

              {/* Pricing */}
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-3">Fiyatlandırma & Stok</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Liste Fiyatı (₺) <span className="text-red-500">*</span></label>
                    <input
                      type="number"
                      value={formData.listPrice}
                      onChange={(e) => setFormData({ ...formData, listPrice: parseFloat(e.target.value) || 0 })}
                      className="sap-input"
                      min="0"
                      step="0.01"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Bayi Fiyatı (₺) <span className="text-red-500">*</span></label>
                    <input
                      type="number"
                      value={formData.dealerPrice}
                      onChange={(e) => setFormData({ ...formData, dealerPrice: parseFloat(e.target.value) || 0 })}
                      className="sap-input"
                      min="0"
                      step="0.01"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Stok Miktarı</label>
                    <input
                      type="number"
                      value={formData.stockQuantity}
                      onChange={(e) => setFormData({ ...formData, stockQuantity: parseInt(e.target.value) || 0 })}
                      className="sap-input"
                      min="0"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Min. Sipariş Adedi</label>
                    <input
                      type="number"
                      value={formData.minOrderQty}
                      onChange={(e) => setFormData({ ...formData, minOrderQty: parseInt(e.target.value) || 1 })}
                      className="sap-input"
                      min="1"
                    />
                  </div>
                </div>
              </div>

              {/* Additional Info */}
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-3">Ek Bilgiler</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Birim</label>
                    <select
                      value={formData.unit}
                      onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                      className="sap-input"
                    >
                      <option value="ADET">Adet</option>
                      <option value="KG">Kilogram</option>
                      <option value="MT">Metre</option>
                      <option value="LT">Litre</option>
                      <option value="SET">Set</option>
                      <option value="PAKET">Paket</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Model Yılı</label>
                    <input
                      type="text"
                      value={formData.modelYear}
                      onChange={(e) => setFormData({ ...formData, modelYear: e.target.value })}
                      className="sap-input"
                      placeholder="2024"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Ağırlık (kg)</label>
                    <input
                      type="number"
                      value={formData.weight}
                      onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                      className="sap-input"
                      min="0"
                      step="0.001"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Boyutlar</label>
                    <input
                      type="text"
                      value={formData.dimensions}
                      onChange={(e) => setFormData({ ...formData, dimensions: e.target.value })}
                      className="sap-input"
                      placeholder="10x20x5 cm"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm text-gray-600 mb-1">Görsel URL</label>
                    <input
                      type="text"
                      value={formData.imageUrl}
                      onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                      className="sap-input"
                      placeholder="https://..."
                    />
                  </div>
                </div>
              </div>
            </div>
            <div className="sticky bottom-0 bg-white border-t border-gray-100 p-4 flex justify-end gap-3 rounded-b-xl">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg">
                İptal
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="sap-button flex items-center gap-2"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {editingProduct ? 'Güncelle' : 'Kaydet'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-xl w-full max-w-md p-6 shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-red-100 rounded-lg">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Ürünü Sil</h3>
            </div>
            <p className="text-gray-600 mb-6">
              Bu ürünü silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.
            </p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg">
                İptal
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm)}
                disabled={deleting}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center gap-2"
              >
                {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                Sil
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
