import React, { useState } from 'react';
import { X, Plus, Minus, ShoppingBag, MapPin, ShieldCheck, Package } from 'lucide-react';
import type { Category, Product } from '../types';

interface ProductDetailModalProps {
  product: Product | null;
  category?: Category;
  onClose: () => void;
  onAddToCart: (product: Product, variant: string, quantity: number) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  category,
  onClose,
  onAddToCart,
}) => {
  const [selectedVariant, setSelectedVariant] = useState(
    product?.variants?.[0] || product?.unit || ''
  );
  const [qty, setQty] = useState(1);

  if (!product) return null;

  const variants = product.variants?.length ? product.variants : [product.unit];
  const currentVariant = variants.includes(selectedVariant) ? selectedVariant : variants[0];

  const handleAdd = () => {
    onAddToCart(product, currentVariant, qty);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1E1814]/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="sticker-panel animate-pop relative w-full max-w-2xl rounded-3xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between px-5 py-3 bg-[#F4EBDA] border-b-2 border-[#1E1814]">
          <div className="flex items-center gap-2 text-xs font-bold text-[#5C4E42]">
            <span className="font-mono-price bg-[#FFFDF8] px-2 py-0.5 rounded border border-[#1E1814]">
              SKU: {product.sku}
            </span>
            {category && (
              <span>
                {category.emoji} {category.nameZh}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#FFFDF8] border-2 border-[#1E1814] flex items-center justify-center hover:bg-[#D93829] hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-5 sm:p-6 grid sm:grid-cols-2 gap-6">
          {/* Image */}
          <div className="space-y-3">
            <div className="relative aspect-square rounded-2xl overflow-hidden border-2 border-[#1E1814] bg-[#FBF6EC] shadow-[4px_4px_0px_#1E1814]">
              <img
                src={product.image}
                alt={product.nameZh}
                className="w-full h-full object-cover"
              />
              {product.badge && (
                <span
                  style={{ backgroundColor: product.badgeColor || '#D93829' }}
                  className="absolute top-3 left-3 px-3 py-1 rounded-xl text-xs font-extrabold text-white border-2 border-[#1E1814] shadow-[2px_2px_0px_#1E1814] -rotate-3"
                >
                  {product.badge}
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-2 text-xs font-bold">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F4EBDA] border border-[#1E1814]">
                <MapPin className="w-3.5 h-3.5 text-[#D93829]" /> 产地: {product.origin}
              </span>
              {product.halal && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#15614B] text-white border border-[#1E1814]">
                  <ShieldCheck className="w-3.5 h-3.5" /> HALAL 清真认证
                </span>
              )}
            </div>
          </div>

          {/* Details */}
          <div className="flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div>
                <h2 className="font-serif-zh text-2xl font-black text-[#1E1814] leading-tight">
                  {product.nameZh}
                </h2>
                <p className="text-sm text-[#6D5E50] font-medium mt-0.5">{product.nameEn}</p>
              </div>

              <div className="flex items-baseline gap-2.5">
                <span className="font-mono-price text-3xl font-extrabold text-[#D93829]">
                  RM {product.price.toFixed(2)}
                </span>
                {product.originalPrice && product.originalPrice > product.price && (
                  <span className="font-mono-price text-sm text-[#8E7F70] line-through">
                    RM {product.originalPrice.toFixed(2)}
                  </span>
                )}
              </div>

              <p className="text-sm text-[#4A3F35] leading-relaxed bg-[#FBF6EC] p-3 rounded-xl border border-dashed border-[#1E1814]/35">
                {product.description}
              </p>

              {/* Variants */}
              <div>
                <label className="text-xs font-extrabold uppercase tracking-wider text-[#5C4E42] flex items-center gap-1 mb-2">
                  <Package className="w-3.5 h-3.5" /> 选择规格 / 包装
                </label>
                <div className="flex flex-wrap gap-2">
                  {variants.map((v) => (
                    <button
                      key={v}
                      onClick={() => setSelectedVariant(v)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border-2 border-[#1E1814] cursor-pointer transition-all ${
                        currentVariant === v
                          ? 'bg-[#15614B] text-white shadow-[2px_2px_0px_#1E1814]'
                          : 'bg-[#FFFDF8] text-[#1E1814] hover:bg-[#F4EBDA]'
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Qty + Add */}
            <div className="space-y-3 pt-3 border-t-2 border-dashed border-[#1E1814]/20">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#5C4E42]">
                  购买数量 (剩余 {product.stock} 件)
                </span>
                <div className="flex items-center border-2 border-[#1E1814] rounded-xl overflow-hidden bg-[#FFFDF8]">
                  <button
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="px-2.5 py-1.5 hover:bg-[#F4EBDA] cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-mono-price px-3.5 text-sm font-extrabold">{qty}</span>
                  <button
                    onClick={() => setQty((q) => Math.min(product.stock || 1, q + 1))}
                    className="px-2.5 py-1.5 hover:bg-[#F4EBDA] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <button
                onClick={handleAdd}
                disabled={product.stock <= 0}
                className="sticker-btn w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-[#D93829] hover:bg-[#c52f21] text-white font-extrabold text-sm cursor-pointer disabled:opacity-40"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>
                  {product.stock > 0
                    ? `加入红白袋 · RM ${(product.price * qty).toFixed(2)}`
                    : '暂时缺货'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
