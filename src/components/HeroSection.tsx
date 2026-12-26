import React, { useState } from 'react';
import { Sparkles, Ticket, PlusCircle, Stamp, ArrowDown, Check } from 'lucide-react';

interface HeroSectionProps {
  onShopNow: () => void;
  onOpenAdmin: () => void;
  onOpenStampCard: () => void;
  onCopyPromo: (code: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onShopNow,
  onOpenAdmin,
  onOpenStampCard,
  onCopyPromo,
}) => {
  const [copied, setCopied] = useState(false);
  const [peeledCount, setPeeledCount] = useState(0);

  const handlePromoClick = () => {
    onCopyPromo('HONGHING10');
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <section className="relative overflow-hidden border-b-[3px] border-[#1E1814] bg-[#F4EBDA]">
      {/* Subtle vintage sunburst radial glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            'radial-gradient(circle at 75% 45%, #F2B70533 0%, transparent 48%), radial-gradient(circle at 20% 25%, #15614B22 0%, transparent 42%)',
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-10 lg:py-12">
        <div className="grid lg:grid-cols-12 gap-8 items-center">
          {/* Left Copy + Interactive Actions */}
          <div className="lg:col-span-7 space-y-5">
            {/* Top die-cut pills */}
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="sticker-pill inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#15614B] text-[#FFFDF8] text-xs font-bold -rotate-1">
                <Sparkles className="w-3.5 h-3.5 text-[#F2B705]" />
                马来西亚南洋老字号 · EST. 1978
              </span>
              <span className="sticker-pill inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#FFFDF8] text-[#D93829] text-xs font-extrabold rotate-1">
                满 RM 80 全马免运
              </span>
            </div>

            <h1 className="font-serif-zh text-4xl sm:text-5xl lg:text-[56px] font-black leading-[1.12] tracking-tight text-[#1E1814]">
              把整条槟城老街的
              <span className="relative inline-block mx-1.5 px-2.5 py-0.5 bg-[#F2B705] border-[2.5px] border-[#1E1814] rounded-xl shadow-[4px_4px_0px_#1E1814] -rotate-1">
                古早味
              </span>
              装进红白胶袋
            </h1>

            <p className="text-base sm:text-lg text-[#4A3F35] max-w-xl leading-relaxed font-medium">
              从怡保炭烤 <span className="font-bold text-[#15614B]">Kopi-O</span>、现熬班兰{' '}
              <span className="font-bold text-[#15614B]">Kaya</span> 到铁桶乒乓饼。
              像逛街角杂货铺一样好玩，点击贴纸领优惠，还能自己当老板上架新货！
            </p>

            {/* Primary CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={onShopNow}
                className="sticker-btn inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#D93829] hover:bg-[#c52f21] text-[#FFFDF8] font-bold text-base cursor-pointer"
              >
                <span>马上逛杂货架</span>
                <ArrowDown className="w-4 h-4" />
              </button>
              <button
                onClick={onOpenAdmin}
                className="sticker-btn inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-[#FFFDF8] hover:bg-[#F2B705]/30 text-[#1E1814] font-bold text-base cursor-pointer"
              >
                <PlusCircle className="w-5 h-5 text-[#15614B]" />
                <span>老板后台 · 上架商品</span>
              </button>
            </div>

            {/* Interactive Peelable Sticker Strip */}
            <div className="pt-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#6D5E50] mb-2.5 flex items-center gap-1.5">
                <span>👇 互动贴纸角 · 点一点试试看</span>
                {peeledCount > 0 && (
                  <span className="font-mono-price text-[11px] bg-[#15614B] text-white px-2 py-0.5 rounded-full">
                    已戳 {peeledCount} 下
                  </span>
                )}
              </p>
              <div className="flex flex-wrap items-center gap-3">
                {/* Promo Code Sticker */}
                <button
                  onClick={() => {
                    handlePromoClick();
                    setPeeledCount((c) => c + 1);
                  }}
                  className="peel-sticker -rotate-2 flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[#F2B705] text-[#1E1814] text-xs font-extrabold"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-[#15614B]" />
                      <span>已复制 HONGHING10 (9折)!</span>
                    </>
                  ) : (
                    <>
                      <Ticket className="w-4 h-4 text-[#D93829]" />
                      <span>点我领 9 折码: HONGHING10</span>
                    </>
                  )}
                </button>

                {/* Stamp Card Sticker */}
                <button
                  onClick={() => {
                    onOpenStampCard();
                    setPeeledCount((c) => c + 1);
                  }}
                  className="peel-sticker rotate-2 flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[#15614B] text-[#FFFDF8] text-xs font-extrabold"
                >
                  <Stamp className="w-4 h-4 text-[#F2B705]" />
                  <span>每满 RM30 盖 1 个鸿兴印章</span>
                </button>

                {/* Fun Malaysian Slang Sticker */}
                <button
                  onClick={() => setPeeledCount((c) => c + 1)}
                  className="peel-sticker -rotate-1 px-3.5 py-2 rounded-full bg-[#E8748D] text-[#1E1814] text-xs font-extrabold"
                >
                  🧋 IKAT TEPI · 打包带走!
                </button>
              </div>
            </div>
          </div>

          {/* Right Sticker Collage Showcase */}
          <div className="lg:col-span-5 relative flex justify-center">
            <div className="relative w-full max-w-[440px]">
              {/* Main Storefront Sticker */}
              <div className="sticker-panel rounded-3xl p-3 bg-[#FFFDF8] rotate-1 hover:rotate-0 transition-transform duration-300">
                <div className="relative rounded-2xl overflow-hidden border-2 border-[#1E1814] bg-[#FBF6EC] aspect-square">
                  <img
                    src="/images/kedai-hero.jpg"
                    alt="鸿兴杂货老店插画"
                    className="w-full h-full object-cover"
                  />
                  {/* Corner Vintage Seal */}
                  <div className="absolute top-3 left-3 bg-[#D93829] text-[#FFFDF8] border-2 border-[#1E1814] px-2.5 py-1 rounded-lg shadow-[2px_2px_0px_#1E1814] -rotate-3">
                    <div className="text-[10px] font-mono-price font-bold tracking-wider">
                      BUKA SETIAP HARI
                    </div>
                    <div className="text-xs font-extrabold">每日新鲜补货</div>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between px-1">
                  <div>
                    <div className="text-sm font-extrabold text-[#1E1814]">
                      Kedai Runcit Hong Hing
                    </div>
                    <div className="text-xs text-[#6D5E50]">
                      No. 88 Lebuh Kimberly · 槟城老街直发
                    </div>
                  </div>
                  <div className="font-mono-price text-xs font-bold bg-[#15614B] text-[#FFFDF8] px-2.5 py-1 rounded-lg border border-[#1E1814]">
                    HALAL ✓
                  </div>
                </div>
              </div>

              {/* Floating Mini Die-Cut Product Stickers */}
              <div className="hidden sm:block absolute -left-8 -bottom-5 w-24 h-24 rounded-2xl bg-[#FFFDF8] p-1.5 border-2 border-[#1E1814] shadow-[4px_4px_0px_#1E1814] -rotate-12 hover:rotate-0 hover:scale-110 transition-all cursor-pointer">
                <img
                  src="/images/kopi-tin.jpg"
                  alt="Kopi-O"
                  className="w-full h-full object-cover rounded-xl"
                />
              </div>
              <div className="hidden sm:block absolute -right-5 -top-5 w-20 h-20 rounded-full bg-[#F2B705] border-2 border-[#1E1814] shadow-[3px_3px_0px_#1E1814] rotate-12 flex items-center justify-center text-center p-2 leading-tight">
                <div>
                  <div className="text-[10px] font-mono-price font-bold">100%</div>
                  <div className="text-xs font-black">地道大马</div>
                  <div className="text-[9px] font-bold">AUTHENTIC</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Retro Bilingual Marquee Ribbon */}
      <div className="border-t-[2.5px] border-[#1E1814] bg-[#15614B] text-[#FFFDF8] py-2.5 overflow-hidden">
        <div className="animate-marquee flex items-center gap-8 text-xs sm:text-sm font-bold tracking-wide">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-8 shrink-0">
              <span>☕ 怡保炭烤 KOPI-O KAW</span>
              <span className="text-[#F2B705]">✦</span>
              <span>🥥 每日现熬班兰 KAYA</span>
              <span className="text-[#F2B705]">✦</span>
              <span>🍪 麻坡铁桶乒乓饼</span>
              <span className="text-[#F2B705]">✦</span>
              <span>🌶️ 槟城古法峇拉煎叁巴</span>
              <span className="text-[#F2B705]">✦</span>
              <span>🏷️ 优惠码 HONGHING10 立享 9 折</span>
              <span className="text-[#F2B705]">✦</span>
              <span>🛵 支持 DUITNOW QR &amp; TNG EWALLET</span>
              <span className="text-[#F2B705]">✦</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
