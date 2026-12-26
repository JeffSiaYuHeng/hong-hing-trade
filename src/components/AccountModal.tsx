import React, { useEffect, useState } from 'react';
import { X, Stamp, Receipt, User as UserIcon, LogOut, Check, Sparkles } from 'lucide-react';
import { api, setStoredToken } from '../api';
import type { Order, User } from '../types';

interface AccountModalProps {
  open: boolean;
  initialTab?: 'stamps' | 'orders' | 'profile';
  user: User | null;
  onClose: () => void;
  onUserUpdate: (user: User) => void;
  onLogout: () => void;
  onViewReceipt: (order: Order) => void;
}

const AVATAR_STICKERS = ['🐯', '🏮', '🧋', '🥥', '🌶️', '🍪', '🧁', '🛵'];

const STATUS_LABELS: Record<Order['status'], { label: string; color: string }> = {
  pending: { label: '待老板确认', color: '#F2B705' },
  packing: { label: '打包红白袋中', color: '#2A7B88' },
  delivering: { label: '摩哆配送中', color: '#E06D2B' },
  completed: { label: '已完成签收', color: '#15614B' },
};

export const AccountModal: React.FC<AccountModalProps> = ({
  open,
  initialTab = 'stamps',
  user,
  onClose,
  onUserUpdate,
  onLogout,
  onViewReceipt,
}) => {
  const [tab, setTab] = useState<'stamps' | 'orders' | 'profile'>(initialTab);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.address || '');
  const [avatarSticker, setAvatarSticker] = useState(user?.avatarSticker || '🐯');
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      if (user) {
        setName(user.name);
        setPhone(user.phone);
        setAddress(user.address);
        setAvatarSticker(user.avatarSticker);
      }
    }
  }, [open, initialTab, user]);

  useEffect(() => {
    if (open && user && tab === 'orders') {
      setLoadingOrders(true);
      api
        .getOrders()
        .then((res) => setOrders(res.orders))
        .catch(() => setOrders([]))
        .finally(() => setLoadingOrders(false));
    }
  }, [open, user, tab]);

  if (!open || !user) return null;

  const filledStamps = Math.min(8, user.stamps % 8 === 0 && user.stamps > 0 ? 8 : user.stamps % 8);
  const completedCards = Math.floor(user.stamps / 8);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.updateProfile({ name, phone, address, avatarSticker });
      onUserUpdate(res.user);
      setSavedToast(true);
      setTimeout(() => setSavedToast(false), 1800);
    } finally {
      setSaving(false);
    }
  };

  const handleLogoutClick = async () => {
    await api.logout().catch(() => {});
    setStoredToken(null);
    onLogout();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1E1814]/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="sticker-panel animate-pop w-full max-w-xl rounded-3xl overflow-hidden max-h-[88vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#F4EBDA] px-6 py-4 border-b-2 border-[#1E1814] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#FFFDF8] border-2 border-[#1E1814] shadow-[3px_3px_0px_#1E1814] flex items-center justify-center text-2xl">
              {user.avatarSticker}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-serif-zh text-lg font-black">{user.name}</h2>
                {user.role === 'admin' && (
                  <span className="text-[10px] bg-[#D93829] text-white px-2 py-0.5 rounded-full font-bold">
                    店家老板
                  </span>
                )}
              </div>
              <p className="text-xs text-[#6D5E50] font-mono-price">{user.email}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#FFFDF8] border-2 border-[#1E1814] flex items-center justify-center hover:bg-[#D93829] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-3 gap-2 px-6 pt-4 pb-2 bg-[#FFFDF8]">
          {[
            { id: 'stamps' as const, label: '鸿兴集点卡', icon: Stamp },
            { id: 'orders' as const, label: '我的订单', icon: Receipt },
            { id: 'profile' as const, label: '个人资料', icon: UserIcon },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-extrabold border-2 border-[#1E1814] cursor-pointer transition-all ${
                tab === id
                  ? 'bg-[#F2B705] text-[#1E1814] shadow-[2px_2px_0px_#1E1814]'
                  : 'bg-[#FBF6EC] text-[#5C4E42] hover:bg-[#F4EBDA]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          {tab === 'stamps' && (
            <div className="space-y-4">
              {/* Vintage Punch Card */}
              <div className="relative rounded-2xl bg-[#FBF6EC] border-[2.5px] border-[#1E1814] shadow-[4px_4px_0px_#1E1814] p-5">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="text-[10px] font-mono-price font-bold text-[#15614B] tracking-widest">
                      KAD COP SETIA · LOYALTY CARD
                    </div>
                    <h3 className="font-serif-zh text-xl font-black text-[#1E1814]">
                      鸿兴老街集点卡
                    </h3>
                    <p className="text-xs text-[#6D5E50]">
                      每消费 RM 30 获盖 1 个红章 · 集满 8 章免费换招牌咖啡乌一罐！
                    </p>
                  </div>
                  <div className="text-right font-mono-price">
                    <div className="text-2xl font-black text-[#D93829]">{user.stamps}</div>
                    <div className="text-[10px] font-bold text-[#6D5E50]">累计印章</div>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-3">
                  {Array.from({ length: 8 }).map((_, i) => {
                    const stamped = i < filledStamps;
                    return (
                      <div
                        key={i}
                        className={`aspect-square rounded-2xl border-2 border-dashed flex flex-col items-center justify-center relative ${
                          stamped
                            ? 'border-[#D93829] bg-[#D93829]/8'
                            : 'border-[#1E1814]/25 bg-[#FFFDF8]'
                        }`}
                      >
                        {stamped ? (
                          <div className="animate-stamp w-12 h-12 rounded-full border-[2.5px] border-[#D93829] flex flex-col items-center justify-center text-[#D93829] leading-none -rotate-12">
                            <span className="text-[9px] font-mono-price font-bold">HONG HING</span>
                            <span className="text-xs font-serif-zh font-black">鸿兴印</span>
                          </div>
                        ) : (
                          <span className="font-mono-price text-xs font-bold text-[#B0A292]">
                            #{i + 1}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {completedCards > 0 && (
                  <div className="mt-4 p-3 rounded-xl bg-[#15614B] text-[#FFFDF8] text-xs font-bold flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#F2B705]" />
                    <span>太棒了！您已集满 {completedCards} 张卡，下单备注即可免费领取咖啡乌！</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'orders' && (
            <div className="space-y-3">
              {loadingOrders ? (
                <div className="text-center py-8 text-sm text-[#6D5E50]">正在翻找账本...</div>
              ) : orders.length === 0 ? (
                <div className="text-center py-10 bg-[#FBF6EC] rounded-2xl border-2 border-dashed border-[#1E1814]/25">
                  <div className="text-3xl mb-2">🛍️</div>
                  <p className="text-sm font-bold text-[#5C4E42]">还没有订单记录</p>
                  <p className="text-xs text-[#8E7F70] mt-1">快去挑几罐古早味装进红白袋吧！</p>
                </div>
              ) : (
                orders.map((ord) => {
                  const st = STATUS_LABELS[ord.status];
                  return (
                    <div
                      key={ord.id}
                      className="rounded-2xl bg-[#FBF6EC] border-2 border-[#1E1814] p-4 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <span className="font-mono-price text-xs font-extrabold text-[#1E1814]">
                            {ord.receiptNo}
                          </span>
                          <span className="text-[11px] text-[#6D5E50] ml-2">
                            {new Date(ord.createdAt).toLocaleDateString('zh-CN')}
                          </span>
                        </div>
                        <span
                          style={{ backgroundColor: st.color }}
                          className="text-[10px] font-extrabold text-white px-2.5 py-0.5 rounded-full border border-[#1E1814]"
                        >
                          {st.label}
                        </span>
                      </div>
                      <div className="text-xs text-[#4A3F35] line-clamp-1">
                        {ord.items.map((it) => `${it.nameZh} ×${it.quantity}`).join(' · ')}
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-dashed border-[#1E1814]/20">
                        <span className="font-mono-price text-sm font-extrabold text-[#D93829]">
                          RM {ord.total.toFixed(2)}
                        </span>
                        <button
                          onClick={() => onViewReceipt(ord)}
                          className="text-xs font-extrabold text-[#15614B] hover:underline cursor-pointer"
                        >
                          查看复古收据 →
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {tab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="text-xs font-extrabold text-[#4A3F35] block mb-1.5">
                  选择你的南洋头像贴纸
                </label>
                <div className="flex flex-wrap gap-2">
                  {AVATAR_STICKERS.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setAvatarSticker(st)}
                      className={`w-10 h-10 rounded-xl text-xl border-2 border-[#1E1814] cursor-pointer transition-transform ${
                        avatarSticker === st
                          ? 'bg-[#F2B705] scale-110 shadow-[2px_2px_0px_#1E1814]'
                          : 'bg-[#FFFDF8]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-extrabold text-[#4A3F35] block mb-1">姓名</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FFFDF8] border-2 border-[#1E1814] rounded-xl"
                />
              </div>
              <div>
                <label className="text-xs font-extrabold text-[#4A3F35] block mb-1">联系电话</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FFFDF8] border-2 border-[#1E1814] rounded-xl"
                />
              </div>
              <div>
                <label className="text-xs font-extrabold text-[#4A3F35] block mb-1">默认收货地址</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FFFDF8] border-2 border-[#1E1814] rounded-xl"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={handleLogoutClick}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border-2 border-[#1E1814] text-xs font-bold text-[#D93829] hover:bg-[#D93829] hover:text-white transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>退出登录</span>
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="sticker-btn inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#15614B] text-white text-xs font-extrabold cursor-pointer"
                >
                  {savedToast ? (
                    <>
                      <Check className="w-3.5 h-3.5" /> 已保存
                    </>
                  ) : (
                    <span>{saving ? '保存中...' : '保存资料'}</span>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
