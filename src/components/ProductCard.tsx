import React, { useState } from 'react';
import { Plus, Check, MapPin, Flame } from 'lucide-react';
import type { Category, Product } from '../types';

interface ProductCardProps {
  product: Product;
  category?: Category;
  onAddToCart: (product: Product, variant?: string) => void;
  onSelect: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  category,
  onAddToCart,
  onSelect,
}) => {
  const [justAdded, setJustAdded] = useState(false);

  const discountPct =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (product.stock <= 0) return;
    onAddToCart(product, product.variants?.[0] || product.unit);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 900);
  };

  return (
    <article
      onClick={() => onSelect(product)}
      className="sticker-card group relative rounded-2xl overflow-hidden flex flex-col cursor-pointer"
    >
      {/* Image Canvas */}
      <div className="relative bg-[#FBF6EC] p-3 border-b-2 border-[#1E1814]">
        <div className="relative aspect-square rounded-xl overflow-hidden bg-[#FBF6EC] border border-[#1E1814]/15">
          <img
            src={product.image}
            alt={product.nameZh}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          {product.stock <= 0 && (
            <div className="absolute inset-0 bg-[#1E1814]/55 flex items-center justify-center">
              <span className="px-3 py-1 bg-[#D93829] text-white font-black text-sm tracking-widest border-2 border-white -rotate-12 shadow">
                售罄 HABIS
              </span>
            </div>
          )}
        </div>

        {/* Top-left Die-Cut Badge Sticker */}
        {product.badge && (
          <span
            style={{ backgroundColor: product.badgeColor || '#D93829' }}
            className="absolute top-2 left-2 px-2.5 py-0.5 rounded-lg text-[11px] font-extrabold text-white border-2 border-[#1E1814] shadow-[2px_2px_0px_#1E1814] -rotate-3"
          >
            {product.badge}
          </span>
        )}

        {/* Top-right Discount Tag */}
        {discountPct > 0 && (
          <span className="absolute top-2 right-2 font-mono-price px-2 py-0.5 rounded-full bg-[#F2B705] text-[#1E1814] text-[11px] font-extrabold border-2 border-[#1E1814] shadow-[2px_2px_0px_#1E1814] rotate-6">
            -{discountPct}%
          </span>
        )}

        {/* Bottom-left Origin Pill */}
        <span className="absolute bottom-4 left-4 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#FFFDF8]/95 text-[#1E1814] text-[10px] font-bold border border-[#1E1814]">
          <MapPin className="w-2.5 h-2.5 text-[#D93829]" />
          {product.origin}
        </span>

        {/* Bottom-right Halal Seal */}
        {product.halal && (
          <span className="absolute bottom-4 right-4 px-1.5 py-0.5 rounded bg-[#15614B] text-[#FFFDF8] text-[9px] font-mono-price font-bold border border-[#1E1814]">
            HALAL
          </span>
        )}
      </div>

      {/* Card Body */}
      <div className="p-3.5 flex flex-col flex-1 justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            {category && (
              <span className="text-[11px] font-bold text-[#6D5E50] truncate">
                {category.emoji} {category.nameZh}
              </span>
            )}
            <span className="text-[10px] font-mono-price text-[#8E7F70] flex items-center gap-0.5 shrink-0">
              <Flame className="w-3 h-3 text-[#E06D2B]" /> 已售 {product.soldCount}
            </span>
          </div>

          <h3 className="font-bold text-[15px] text-[#1E1814] leading-snug line-clamp-1 group-hover:text-[#D93829] transition-colors">
            {product.nameZh}
          </h3>
          <p className="text-xs text-[#6D5E50] line-clamp-1 mt-0.5">{product.nameEn}</p>
          <p className="text-[11px] text-[#8E7F70] mt-1">{product.unit}</p>
        </div>

        {/* Price & Quick Add */}
        <div className="flex items-end justify-between gap-2 pt-2 border-t border-dashed border-[#1E1814]/20">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono-price text-lg font-extrabold text-[#D93829]">
                RM {product.price.toFixed(2)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="font-mono-price text-xs text-[#8E7F70] line-through">
                  RM {product.originalPrice.toFixed(2)}
                </span>
              )}
            </div>
            <div className="text-[10px] text-[#6D5E50]">
              库存: <span className="font-mono-price font-bold">{product.stock}</span>
            </div>
          </div>

          <button
            onClick={handleQuickAdd}
            disabled={product.stock <= 0}
            className={`sticker-btn flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-extrabold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
              justAdded
                ? 'bg-[#15614B] text-[#FFFDF8]'
                : 'bg-[#F2B705] hover:bg-[#f8c72a] text-[#1E1814]'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>已入袋</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" />
                <span>入袋</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
};
