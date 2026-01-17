'use client';

import Image from 'next/image';
import { ShoppingCart, Package, Plus, Minus, Check } from 'lucide-react';
import { useState } from 'react';
import { useCartStore } from '@/lib/cart-store';
import { formatCurrency } from '@/lib/utils';
import type { Product } from '@/lib/types';
import { toast } from 'sonner';

interface ProductCardProps {
  product: Product;
  showDealerPrice?: boolean;
}

export function ProductCard({ product, showDealerPrice = true }: ProductCardProps) {
  const [quantity, setQuantity] = useState(product?.minOrderQty ?? 1);
  const [added, setAdded] = useState(false);
  const addItem = useCartStore((state) => state.addItem);

  const handleAddToCart = () => {
    if (!product) return;
    addItem(product, quantity);
    setAdded(true);
    toast.success(`${product?.name ?? 'Ürün'} sepete eklendi`);
    setTimeout(() => setAdded(false), 2000);
  };

  const stockStatus = (product?.stockQuantity ?? 0) > 10
    ? { text: 'Stokta', color: 'text-green-600 bg-green-50' }
    : (product?.stockQuantity ?? 0) > 0
    ? { text: 'Sınırlı Stok', color: 'text-yellow-600 bg-yellow-50' }
    : { text: 'Stokta Yok', color: 'text-red-600 bg-red-50' };

  return (
    <div className="sap-card overflow-hidden group">
      {/* Image */}
      <div className="relative aspect-square bg-gray-100">
        {product?.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={product?.name ?? 'Ürün'}
            fill
            className="object-contain p-4 group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 768px) 50vw, 25vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Package className="w-16 h-16 text-gray-300" />
          </div>
        )}
        <span
          className={`absolute top-2 right-2 px-2 py-1 rounded text-xs font-medium ${stockStatus.color}`}
        >
          {stockStatus.text}
        </span>
      </div>

      {/* Content */}
      <div className="p-4">
        <p className="text-xs text-gray-400 mb-1">SKU: {product?.sku ?? '-'}</p>
        <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 min-h-[48px]">
          {product?.name ?? 'Ürün Adı'}
        </h3>
        
        {product?.category && (
          <span className="inline-block px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded mb-3">
            {product.category.name}
          </span>
        )}

        {/* Pricing */}
        <div className="mb-3">
          {showDealerPrice ? (
            <>
              <p className="text-lg font-bold text-blue-600">
                {formatCurrency(product?.dealerPrice)}
              </p>
              <p className="text-sm text-gray-400 line-through">
                {formatCurrency(product?.listPrice)}
              </p>
            </>
          ) : (
            <p className="text-lg font-bold text-gray-900">
              {formatCurrency(product?.listPrice)}
            </p>
          )}
        </div>

        {/* Quantity selector */}
        {(product?.stockQuantity ?? 0) > 0 && (
          <div className="flex items-center gap-2 mb-3">
            <button
              onClick={() => setQuantity(Math.max(product?.minOrderQty ?? 1, quantity - 1))}
              className="p-1 border border-gray-200 rounded hover:bg-gray-50"
            >
              <Minus className="w-4 h-4" />
            </button>
            <input
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(Math.max(product?.minOrderQty ?? 1, parseInt(e.target.value) || 1))}
              className="w-16 text-center border border-gray-200 rounded py-1"
              min={product?.minOrderQty ?? 1}
            />
            <button
              onClick={() => setQuantity(quantity + 1)}
              className="p-1 border border-gray-200 rounded hover:bg-gray-50"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Add to cart button */}
        <button
          onClick={handleAddToCart}
          disabled={(product?.stockQuantity ?? 0) === 0 || added}
          className={`w-full py-2 rounded-lg font-medium flex items-center justify-center gap-2 transition-colors ${
            added
              ? 'bg-green-600 text-white'
              : (product?.stockQuantity ?? 0) === 0
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
              : 'bg-blue-600 text-white hover:bg-blue-700'
          }`}
        >
          {added ? (
            <>
              <Check className="w-5 h-5" />
              Eklendi
            </>
          ) : (product?.stockQuantity ?? 0) === 0 ? (
            'Stokta Yok'
          ) : (
            <>
              <ShoppingCart className="w-5 h-5" />
              Sepete Ekle
            </>
          )}
        </button>
      </div>
    </div>
  );
}
