import React, { useState } from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  Ticket,
  Truck,
  Store,
  CreditCard,
  QrCode,
  CheckCircle2,
  Stamp,
} from 'lucide-react';
import { api } from '../api';
import type { CartItem, Order, User } from '../types';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  user: User | null;
  promoCode: string;
  onPromoCodeChange: (code: string) => void;
  onClose: () => void;
  onUpdateQty: (productId: string, variant: string, delta: number) => void;
  onRemove: (productId: string, variant: string) => void;
  onClearCart: () => void;
  onRequireAuth: () => void;
  onOrderComplete: (order: Order, updatedUser: User) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  items,
  user,
  promoCode,
  onPromoCodeChange,
  onClose,
  onUpdateQty,
  onRemove,
  onClearCart,
  onRequireAuth,
  onOrderComplete,
}) => {
  const [step, setStep] = useState<'bag' | 'checkout'>('bag');
  const [deliveryMethod, setDeliveryMethod] = useState<'pickup' | 'express' | 'postage'>('express');
  const [paymentMethod, setPaymentMethod] = useState<'duitnow' | 'tng' | 'fpx' | 'cod'>('duitnow');
  const [address, setAddress] = useState(user?.address || '12A, Jalan SS15/4, Subang Jaya, Selangor');
  const [phone, setPhone] = useState(user?.phone || '+60 12-345 6789');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const subtotal = Math.round(items.reduce((s, i) => s + i.product.price * i.quantity, 0) * 100) / 100;
  const code = promoCode.trim().toUpperCase();
  const discount =
    code === 'HONGHING10'
      ? Math.round(subtotal * 0.1 * 100) / 100
      : code === 'LEPAK5' && subtotal >= 30
        ? 5
        : code === 'MERDEKA'
          ? Math.round(subtotal * 0.15 * 100) / 100
          : 0;
  const deliveryFee =
    items.length === 0
      ? 0
      : deliveryMethod === 'pickup'
        ? 0
        : subtotal >= 80
          ? 0
          : deliveryMethod === 'express'
            ? 6
            : 8;
  const total = Math.max(0, Math.round((subtotal - discount + deliveryFee) * 100) / 100);
  const freeShipRemaining = Math.max(0, Math.round((80 - subtotal) * 100) / 100);

  const handleCheckout = async () => {
    if (!user) {
      onRequireAuth();
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const res = await api.createOrder({
        items: items.map((i) => ({
          productId: i.product.id,
          quantity: i.quantity,
          variant: i.variant,
        })),
        deliveryMethod,
        deliveryAddress: address || user.address,
        paymentMethod,
        promoCode: discount > 0 ? code : undefined,
        note,
        customerName: user.name,
        customerPhone: phone || user.phone,
      });
      onClearCart();
      setStep('bag');
      onOrderComplete(res.order, res.user);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : '下单失败，请稍后重试');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#1E1814]/55 backdrop-blur-xs" onClick={onClose}>
      <aside
        className="relative w-full max-w-md bg-[#FBF6EC] border-l-[3px] border-[#1E1814] h-full flex flex-col shadow-[-8px_0px_0px_rgba(30,24,20,0.25)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Malaysian Iconic Red-White Plastic Bag Top Stripe */}
        <div className="h-3.5 w-full plastic-bag-stripes border-b-2 border-[#1E1814]" />

        {/* Header */}
        <div className="px-5 py-4 bg-[#FFFDF8] border-b-2 border-[#1E1814] flex items-center justify-between">
          <div>
            <div className="text-[10px] font-mono-price font-bold text-[#D93829] tracking-widest">
              BAKUL BELANJA · IKAT TEPI
            </div>
            <h2 className="font-serif-zh text-xl font-black">
              {step === 'bag' ? `我的红白胶袋 (${items.reduce((s, i) => s + i.quantity, 0)})` : '确认结算与付款'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#FBF6EC] border-2 border-[#1E1814] flex items-center justify-center hover:bg-[#D93829] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Free delivery progress */}
        {items.length > 0 && (
          <div className="px-5 py-2.5 bg-[#15614B] text-[#FFFDF8] text-xs font-bold border-b-2 border-[#1E1814]">
            {freeShipRemaining > 0 ? (
              <span>
                再买 <span className="font-mono-price text-[#F2B705]">RM {freeShipRemaining.toFixed(2)}</span> 即可享全马免运费！
              </span>
            ) : (
              <span>🎉 恭喜！已满 RM 80，享免费配送！</span>
            )}
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {items.length === 0 ? (
            <div className="text-center py-16 space-y-3">
              <div className="text-5xl">🛍️</div>
              <p className="font-serif-zh text-lg font-black text-[#1E1814]">红白袋还是空的</p>
              <p className="text-xs text-[#6D5E50]">
                去挑一罐炭烤 Kopi-O 或铁桶乒乓饼吧！
              </p>
            </div>
          ) : step === 'bag' ? (
            <>
              {items.map((item) => (
                <div
                  key={`${item.product.id}-${item.variant}`}
                  className="flex gap-3 p-3 rounded-2xl bg-[#FFFDF8] border-2 border-[#1E1814] shadow-[3px_3px_0px_#1E1814]"
                >
                  <img
                    src={item.product.image}
                    alt={item.product.nameZh}
                    className="w-16 h-16 rounded-xl object-cover border border-[#1E1814] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-bold text-sm text-[#1E1814] truncate">
                        {item.product.nameZh}
                      </h4>
                      <button
                        onClick={() => onRemove(item.product.id, item.variant)}
                        className="text-[#8E7F70] hover:text-[#D93829] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-[11px] text-[#6D5E50]">{item.variant}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="font-mono-price text-sm font-extrabold text-[#D93829]">
                        RM {(item.product.price * item.quantity).toFixed(2)}
                      </span>
                      <div className="flex items-center border-2 border-[#1E1814] rounded-lg bg-[#FBF6EC]">
                        <button
                          onClick={() => onUpdateQty(item.product.id, item.variant, -1)}
                          className="px-2 py-0.5 hover:bg-[#F2B705] cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-mono-price px-2.5 text-xs font-bold">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => onUpdateQty(item.product.id, item.variant, 1)}
                          className="px-2 py-0.5 hover:bg-[#F2B705] cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {/* Promo Code Box */}
              <div className="p-3.5 rounded-2xl bg-[#F4EBDA] border-2 border-dashed border-[#1E1814] space-y-2">
                <label className="text-xs font-extrabold flex items-center gap-1.5 text-[#1E1814]">
                  <Ticket className="w-4 h-4 text-[#D93829]" /> 优惠贴纸码 (Promo Code)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoCode}
                    onChange={(e) => onPromoCodeChange(e.target.value)}
                    placeholder="输入 HONGHING10"
                    className="flex-1 px-3 py-1.5 text-xs font-mono-price uppercase bg-[#FFFDF8] border-2 border-[#1E1814] rounded-xl"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {['HONGHING10', 'LEPAK5'].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => onPromoCodeChange(c)}
                      className="text-[10px] font-mono-price font-bold px-2 py-0.5 rounded-md bg-[#F2B705] border border-[#1E1814] cursor-pointer hover:bg-[#f8c72a]"
                    >
                      点用: {c}
                    </button>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-[#D93829]/12 border-2 border-[#D93829] text-xs font-bold text-[#D93829]">
                  {error}
                </div>
              )}

              {/* Delivery */}
              <div className="space-y-2">
                <label className="text-xs font-extrabold text-[#1E1814]">取货 / 配送方式</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'express' as const, label: '同城闪送', sub: subtotal >= 80 ? '免运' : 'RM 6', icon: Truck },
                    { id: 'pickup' as const, label: '老店自取', sub: '免费', icon: Store },
                    { id: 'postage' as const, label: 'PosLaju', sub: subtotal >= 80 ? '免运' : 'RM 8', icon: Truck },
                  ].map(({ id, label, sub, icon: Icon }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setDeliveryMethod(id)}
                      className={`p-2.5 rounded-xl border-2 border-[#1E1814] text-left cursor-pointer ${
                        deliveryMethod === id
                          ? 'bg-[#F2B705] shadow-[2px_2px_0px_#1E1814]'
                          : 'bg-[#FFFDF8]'
                      }`}
                    >
                      <Icon className="w-4 h-4 mb-1" />
                      <div className="text-xs font-extrabold">{label}</div>
                      <div className="text-[10px] font-mono-price text-[#4A3F35]">{sub}</div>
                    </button>
                  ))}
                </div>
              </div>

              {deliveryMethod !== 'pickup' && (
                <div className="space-y-2">
                  <label className="text-xs font-extrabold text-[#1E1814]">收货地址与电话</label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="完整马来西亚地址"
                    className="w-full px-3 py-2 text-xs bg-[#FFFDF8] border-2 border-[#1E1814] rounded-xl"
                  />
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+60 12-345 6789"
                    className="w-full px-3 py-2 text-xs bg-[#FFFDF8] border-2 border-[#1E1814] rounded-xl"
                  />
                </div>
              )}

              {/* Payment */}
              <div className="space-y-2">
                <label className="text-xs font-extrabold text-[#1E1814]">大马常用付款方式</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'duitnow' as const, label: 'DuitNow QR', icon: QrCode },
                    { id: 'tng' as const, label: "Touch 'n Go eWallet", icon: CreditCard },
                    { id: 'fpx' as const, label: 'FPX 网上银行', icon: CreditCard },
                    { id: 'cod' as const, label: '货到付款 COD', icon: Store },
                  ].map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setPaymentMethod(id)}
                      className={`flex items-center gap-2 p-2.5 rounded-xl border-2 border-[#1E1814] text-xs font-extrabold cursor-pointer ${
                        paymentMethod === id
                          ? 'bg-[#15614B] text-white shadow-[2px_2px_0px_#1E1814]'
                          : 'bg-[#FFFDF8] text-[#1E1814]'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-extrabold text-[#1E1814] block mb-1">
                  给老板留句话 (选填)
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="例：咖啡粉帮我磨细一点，谢谢老板！"
                  className="w-full px-3 py-2 text-xs bg-[#FFFDF8] border-2 border-[#1E1814] rounded-xl"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer Summary */}
        {items.length > 0 && (
          <div className="p-5 bg-[#FFFDF8] border-t-2 border-[#1E1814] space-y-3">
            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-[#5C4E42]">
                <span>商品小计</span>
                <span className="font-mono-price font-bold">RM {subtotal.toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#15614B] font-bold">
                  <span>优惠码 ({code})</span>
                  <span className="font-mono-price">- RM {discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#5C4E42]">
                <span>配送费</span>
                <span className="font-mono-price font-bold">
                  {deliveryFee === 0 ? '免运 FREE' : `RM ${deliveryFee.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between items-baseline pt-2 border-t border-dashed border-[#1E1814]/25">
                <span className="font-extrabold text-sm">合计应付</span>
                <span className="font-mono-price text-xl font-black text-[#D93829]">
                  RM {total.toFixed(2)}
                </span>
              </div>
            </div>

            {step === 'bag' ? (
              <button
                onClick={() => {
                  if (!user) {
                    onRequireAuth();
                  } else {
                    setStep('checkout');
                  }
                }}
                className="sticker-btn w-full py-3 rounded-2xl bg-[#D93829] hover:bg-[#c52f21] text-white font-extrabold text-sm cursor-pointer"
              >
                {user ? '去结算下单 →' : '登录并去结算 →'}
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={() => setStep('bag')}
                  className="px-4 py-3 rounded-2xl border-2 border-[#1E1814] bg-[#FBF6EC] text-xs font-extrabold cursor-pointer"
                >
                  返回
                </button>
                <button
                  disabled={submitting}
                  onClick={handleCheckout}
                  className="sticker-btn flex-1 py-3 rounded-2xl bg-[#15614B] hover:bg-[#11503e] text-white font-extrabold text-sm cursor-pointer disabled:opacity-50"
                >
                  {submitting ? '打印收据中...' : `确认付款 · RM ${total.toFixed(2)}`}
                </button>
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
};

/* Retro Thermal Sundry Shop Receipt Modal */
export const ReceiptModal: React.FC<{ order: Order | null; onClose: () => void }> = ({
  order,
  onClose,
}) => {
  if (!order) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1E1814]/65 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="animate-pop relative w-full max-w-sm bg-[#FFFDF8] border-[2.5px] border-[#1E1814] shadow-[8px_8px_0px_#1E1814] rounded-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 font-mono-price text-xs space-y-4">
          {/* Top Receipt Header */}
          <div className="text-center space-y-1 border-b-2 border-dashed border-[#1E1814] pb-4">
            <div className="inline-flex items-center gap-1 text-[#15614B] font-bold text-xs mb-1">
              <CheckCircle2 className="w-4 h-4" /> 下单成功 · TERIMA KASIH!
            </div>
            <h3 className="font-serif-zh text-xl font-black tracking-widest">鸿兴杂货贸易</h3>
            <p className="text-[11px] font-bold">HONG HING TRADE (EST. 1978)</p>
            <p className="text-[10px] text-[#6D5E50]">No. 88, Lebuh Kimberly, 10100 Penang</p>
            <div className="pt-2 flex justify-between text-[10px] text-[#5C4E42]">
              <span>单号: {order.receiptNo}</span>
              <span>{new Date(order.createdAt).toLocaleString('zh-CN')}</span>
            </div>
          </div>

          {/* Items */}
          <div className="space-y-2 border-b-2 border-dashed border-[#1E1814] pb-4">
            {order.items.map((item, idx) => (
              <div key={idx} className="flex justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-sans font-bold text-[#1E1814] truncate">{item.nameZh}</div>
                  <div className="text-[10px] text-[#6D5E50]">
                    {item.variant} × {item.quantity}
                  </div>
                </div>
                <span className="font-bold shrink-0">
                  RM {(item.price * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          {/* Totals */}
          <div className="space-y-1">
            <div className="flex justify-between">
              <span>小计 SUBTOTAL</span>
              <span>RM {order.subtotal.toFixed(2)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-[#15614B]">
                <span>优惠 ({order.promoCode})</span>
                <span>- RM {order.discount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>运费 DELIVERY</span>
              <span>{order.deliveryFee === 0 ? 'FREE' : `RM ${order.deliveryFee.toFixed(2)}`}</span>
            </div>
            <div className="flex justify-between text-base font-black text-[#D93829] pt-2 border-t border-[#1E1814]">
              <span>实付 TOTAL</span>
              <span>RM {order.total.toFixed(2)}</span>
            </div>
          </div>

          {/* Stamp Earned Banner */}
          <div className="p-2.5 rounded-xl bg-[#F2B705]/30 border-2 border-[#1E1814] flex items-center justify-center gap-2 font-sans font-extrabold text-xs">
            <Stamp className="w-4 h-4 text-[#D93829]" />
            <span>本次消费获得 +{order.stampsEarned} 个鸿兴集点印章！</span>
          </div>

          <button
            onClick={onClose}
            className="sticker-btn w-full py-2.5 rounded-xl bg-[#1E1814] text-[#FFFDF8] font-sans font-extrabold text-xs cursor-pointer"
          >
            收好单据 · 继续逛店
          </button>
        </div>
      </div>
    </div>
  );
};
