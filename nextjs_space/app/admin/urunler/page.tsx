'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Package, Search, Plus, Edit, Trash2, Loader2, Filter } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { toast } from 'sonner';
import type { Product, Category } from '@/lib/types';

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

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

  const handleUpdateStock = async (productId: string, newStock: number) => {
    try {
      const res = await fetch(`/api/admin/products/${productId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stockQuantity: newStock }),
      });

      if (res.ok) {
        toast.success('Stok güncellendi');
        fetchData();
      }
    } catch (error) {
      toast.error('Stok güncellenirken hata oluştu');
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
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-gray-500">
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
                        <span className="font-medium text-gray-900">{product?.name ?? '-'}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-gray-600 font-mono text-sm">{product?.sku ?? '-'}</td>
                    <td className="px-4 py-4">
                      <span className="px-2 py-1 bg-gray-100 text-gray-700 text-sm rounded">
                        {product?.category?.name ?? '-'}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-gray-600">
                      {formatCurrency(product?.listPrice)}
                    </td>
                    <td className="px-4 py-4 font-medium text-blue-600">
                      {formatCurrency(product?.dealerPrice)}
                    </td>
                    <td className="px-4 py-4">
                      <input
                        type="number"
                        value={product?.stockQuantity ?? 0}
                        onChange={(e) => handleUpdateStock(product?.id, parseInt(e.target.value) || 0)}
                        className="w-20 px-2 py-1 border border-gray-200 rounded text-center"
                        min="0"
                      />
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
