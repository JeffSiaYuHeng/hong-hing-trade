import React, { useState } from 'react';
import { X, Mail, Lock, User as UserIcon, Phone, MapPin, Sparkles, Store } from 'lucide-react';
import { api, setStoredToken } from '../api';
import type { User } from '../types';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: (user: User) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ open, onClose, onSuccess }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [role, setRole] = useState<'customer' | 'admin'>('customer');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res =
        mode === 'login'
          ? await api.login(email, password)
          : await api.register({ name, email, password, phone, address, role });
      setStoredToken(res.token);
      onSuccess(res.user);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : '操作失败');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (demoEmail: string) => {
    setError('');
    setLoading(true);
    try {
      const res = await api.login(demoEmail, '123456');
      setStoredToken(res.token);
      onSuccess(res.user);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : '演示登录失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1E1814]/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="sticker-panel animate-pop relative w-full max-w-md rounded-3xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#15614B] text-[#FFFDF8] px-6 py-4 border-b-2 border-[#1E1814] flex items-center justify-between">
          <div>
            <div className="text-[11px] font-mono-price text-[#F2B705] font-bold">
              HONG HING MEMBERSHIP
            </div>
            <h2 className="font-serif-zh text-xl font-black">
              {mode === 'login' ? '欢迎回到鸿兴杂货' : '注册鸿兴会员卡'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#FFFDF8] text-[#1E1814] border-2 border-[#1E1814] flex items-center justify-center hover:bg-[#D93829] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">
          {/* Tabs */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-[#F4EBDA] border-2 border-[#1E1814]">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`py-2 rounded-xl text-sm font-extrabold transition-all cursor-pointer ${
                mode === 'login'
                  ? 'bg-[#FFFDF8] text-[#1E1814] border-2 border-[#1E1814] shadow-[2px_2px_0px_#1E1814]'
                  : 'text-[#6D5E50]'
              }`}
            >
              会员登录
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`py-2 rounded-xl text-sm font-extrabold transition-all cursor-pointer ${
                mode === 'register'
                  ? 'bg-[#FFFDF8] text-[#1E1814] border-2 border-[#1E1814] shadow-[2px_2px_0px_#1E1814]'
                  : 'text-[#6D5E50]'
              }`}
            >
              新客注册 (+1 印章)
            </button>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-[#D93829]/12 border-2 border-[#D93829] text-xs font-bold text-[#D93829]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'register' && (
              <>
                <div>
                  <label className="text-xs font-extrabold text-[#4A3F35] block mb-1">
                    称呼 / 姓名 *
                  </label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 text-[#8E7F70] absolute left-3 top-3" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="例：陈阿明 / Siti"
                      className="w-full pl-9 pr-3 py-2.5 text-sm bg-[#FFFDF8] border-2 border-[#1E1814] rounded-xl focus:outline-none focus:border-[#15614B]"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-extrabold text-[#4A3F35] block mb-1">
                    账号身份
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setRole('customer')}
                      className={`py-2 px-3 rounded-xl text-xs font-bold border-2 border-[#1E1814] cursor-pointer ${
                        role === 'customer' ? 'bg-[#F2B705]' : 'bg-[#FFFDF8]'
                      }`}
                    >
                      🛍️ 普通顾客
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole('admin')}
                      className={`py-2 px-3 rounded-xl text-xs font-bold border-2 border-[#1E1814] cursor-pointer ${
                        role === 'admin' ? 'bg-[#F2B705]' : 'bg-[#FFFDF8]'
                      }`}
                    >
                      🏮 店家老板 (可上架)
                    </button>
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="text-xs font-extrabold text-[#4A3F35] block mb-1">
                电子邮箱 *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#8E7F70] absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.my"
                  className="w-full pl-9 pr-3 py-2.5 text-sm bg-[#FFFDF8] border-2 border-[#1E1814] rounded-xl focus:outline-none focus:border-[#15614B]"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-extrabold text-[#4A3F35] block mb-1">
                密码 (至少 6 位) *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#8E7F70] absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••"
                  className="w-full pl-9 pr-3 py-2.5 text-sm bg-[#FFFDF8] border-2 border-[#1E1814] rounded-xl focus:outline-none focus:border-[#15614B]"
                />
              </div>
            </div>

            {mode === 'register' && (
              <>
                <div>
                  <label className="text-xs font-extrabold text-[#4A3F35] block mb-1">
                    手机号码 (选填)
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-[#8E7F70] absolute left-3 top-3" />
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+60 12-345 6789"
                      className="w-full pl-9 pr-3 py-2.5 text-sm bg-[#FFFDF8] border-2 border-[#1E1814] rounded-xl focus:outline-none focus:border-[#15614B]"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-extrabold text-[#4A3F35] block mb-1">
                    收货地址 (选填)
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-[#8E7F70] absolute left-3 top-3" />
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Jalan Bukit Bintang, Kuala Lumpur"
                      className="w-full pl-9 pr-3 py-2.5 text-sm bg-[#FFFDF8] border-2 border-[#1E1814] rounded-xl focus:outline-none focus:border-[#15614B]"
                    />
                  </div>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              className="sticker-btn w-full py-3 rounded-2xl bg-[#D93829] hover:bg-[#c52f21] text-white font-extrabold text-sm cursor-pointer disabled:opacity-50"
            >
              {loading ? '处理中...' : mode === 'login' ? '立即登录' : '注册并领取新人印章'}
            </button>
          </form>

          {/* One-click Demo Logins */}
          <div className="pt-4 border-t-2 border-dashed border-[#1E1814]/20 space-y-2.5">
            <p className="text-xs font-bold text-[#6D5E50] flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-[#F2B705]" />
              快速体验账号 (一键登录):
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={loading}
                onClick={() => handleDemoLogin('boss@honghing.my')}
                className="sticker-btn flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#F2B705] text-[#1E1814] text-xs font-extrabold cursor-pointer"
              >
                <Store className="w-3.5 h-3.5" />
                <span>林老板 (可上架)</span>
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => handleDemoLogin('ming@honghing.my')}
                className="sticker-btn flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#FFFDF8] text-[#1E1814] text-xs font-extrabold cursor-pointer"
              >
                <span>🐯</span>
                <span>阿明 (老顾客)</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
