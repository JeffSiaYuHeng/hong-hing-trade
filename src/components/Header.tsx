import React from 'react';
import { Search, ShoppingBag, PlusCircle, User as UserIcon, Stamp, Store, X } from 'lucide-react';
import type { User } from '../types';

interface HeaderProps {
  user: User | null;
  cartCount: number;
  search: string;
  onSearchChange: (val: string) => void;
  onOpenCart: () => void;
  onOpenAuth: () => void;
  onOpenAccount: () => void;
  onOpenAdmin: () => void;
  onLogoClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  user,
  cartCount,
  search,
  onSearchChange,
  onOpenCart,
  onOpenAuth,
  onOpenAccount,
  onOpenAdmin,
  onLogoClick,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-[#FBF6EC]/95 backdrop-blur-md border-b-[3px] border-[#1E1814]">
      {/* Top Kopitiam Mosaic Accent */}
      <div className="h-2 w-full kopitiam-tiles border-b border-[#1E1814]/25" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        {/* Retro Signboard Brand */}
        <button
          onClick={onLogoClick}
          className="group flex items-center gap-3 text-left focus:outline-none"
        >
          <div className="relative flex items-center justify-center w-11 h-11 rounded-xl bg-[#D93829] text-[#FFFDF8] border-2 border-[#1E1814] shadow-[3px_3px_0px_#1E1814] group-hover:-rotate-6 transition-transform">
            <Store className="w-6 h-6" />
            <span className="absolute -top-2 -right-2 text-[10px] font-mono-price font-bold bg-[#F2B705] text-[#1E1814] px-1 rounded border border-[#1E1814] rotate-6">
              1978
            </span>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-serif-zh text-xl sm:text-2xl font-black tracking-wider text-[#1E1814] leading-none">
                鸿兴杂货
              </span>
              <span className="hidden sm:inline-block text-[10px] font-bold uppercase tracking-widest bg-[#15614B] text-[#FFFDF8] px-1.5 py-0.5 rounded border border-[#1E1814]">
                KEDAI RUNCIT
              </span>
            </div>
            <p className="text-[11px] font-display font-semibold tracking-wide text-[#5C4E42] mt-0.5">
              HONG HING TRADE · PENANG &amp; KL
            </p>
          </div>
        </button>

        {/* Search Input */}
        <div className="order-3 md:order-2 w-full md:w-auto md:flex-1 max-w-md">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-[#5C4E42] absolute left-3.5 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="搜咖啡乌、加央、白咖喱面、槟城..."
              className="w-full pl-10 pr-9 py-2 text-sm bg-[#FFFDF8] border-2 border-[#1E1814] rounded-full shadow-[2px_2px_0px_#1E1814] focus:outline-none focus:bg-white focus:shadow-[3px_3px_0px_#15614B] transition-shadow placeholder:text-[#8E7F70]"
            />
            {search && (
              <button
                onClick={() => onSearchChange('')}
                className="absolute right-3 text-[#5C4E42] hover:text-[#D93829]"
                aria-label="清空搜索"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Right Action Stickers */}
        <div className="order-2 md:order-3 flex items-center gap-2 sm:gap-2.5">
          {/* Add Product / Boss Studio Button */}
          <button
            onClick={onOpenAdmin}
            className="sticker-btn flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#F2B705] hover:bg-[#f7c62c] text-[#1E1814] text-xs sm:text-sm font-bold cursor-pointer"
            title="老板后台 · 添加与管理商品"
          >
            <PlusCircle className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">上架商品</span>
            <span className="sm:hidden">上架</span>
          </button>

          {/* Auth / Member Account Button */}
          {user ? (
            <button
              onClick={onOpenAccount}
              className="sticker-btn flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#FFFDF8] hover:bg-[#F4EBDA] text-[#1E1814] text-xs sm:text-sm font-bold cursor-pointer"
            >
              <span className="text-base leading-none">{user.avatarSticker}</span>
              <div className="hidden lg:flex flex-col items-start leading-tight">
                <span className="max-w-[96px] truncate">{user.name}</span>
                <span className="text-[10px] font-mono-price text-[#15614B] flex items-center gap-0.5">
                  <Stamp className="w-2.5 h-2.5" /> {user.stamps} 印章
                </span>
              </div>
              {user.role === 'admin' && (
                <span className="text-[10px] bg-[#D93829] text-white px-1.5 py-0.5 rounded font-bold">
                  老板
                </span>
              )}
            </button>
          ) : (
            <button
              onClick={onOpenAuth}
              className="sticker-btn flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FFFDF8] hover:bg-[#F4EBDA] text-[#1E1814] text-xs sm:text-sm font-bold cursor-pointer"
            >
              <UserIcon className="w-4 h-4" />
              <span>登录 / 注册</span>
            </button>
          )}

          {/* Red Plastic Bag Cart Button */}
          <button
            onClick={onOpenCart}
            className="sticker-btn relative flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#D93829] hover:bg-[#c52f21] text-[#FFFDF8] text-xs sm:text-sm font-bold cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">红白袋</span>
            {cartCount > 0 && (
              <span className="font-mono-price min-w-[20px] h-5 px-1 flex items-center justify-center rounded-full bg-[#F2B705] text-[#1E1814] text-xs font-extrabold border border-[#1E1814]">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
