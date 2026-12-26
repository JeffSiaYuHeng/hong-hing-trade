import React, { useEffect, useState } from 'react';
import {
  X,
  PlusCircle,
  Package,
  Tags,
  ClipboardList,
  Upload,
  Trash2,
  Edit3,
  Store,
  Check,
  Sparkles,
} from 'lucide-react';
import { api, setStoredToken } from '../api';
import { PRESET_STICKER_IMAGES, type Category, type Order, type Product, type User } from '../types';

interface AdminModalProps {
  open: boolean;
  user: User | null;
  categories: Category[];
  products: Product[];
  onClose: () => void;
  onAuthChange: (user: User) => void;
  onDataChanged: () => void;
  onNotify: (msg: string) => void;
}

const BADGE_PRESETS = [
  { text: '新品 BARU', color: '#15614B' },
  { text: '镇店招牌', color: '#D93829' },
  { text: '特价 PROMO', color: '#E06D2B' },
  { text: '童年回忆', color: '#F2B705' },
  { text: '每日限量', color: '#E8748D' },
  { text: '东马直送', color: '#2A7B88' },
];

const CAT_COLORS = ['#15614B', '#D93829', '#F2B705', '#E06D2B', '#2A7B88', '#74B878', '#E8748D'];

export const AdminModal: React.FC<AdminModalProps> = ({
  open,
  user,
  categories,
  products,
  onClose,
  onAuthChange,
  onDataChanged,
  onNotify,
}) => {
  const [tab, setTab] = useState<'add' | 'inventory' | 'categories' | 'orders'>('add');
  const [editingId, setEditingId] = useState<string | null>(null);

  // Product Form State
  const [nameZh, setNameZh] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || 'kopi-teh');
  const [price, setPrice] = useState('14.90');
  const [originalPrice, setOriginalPrice] = useState('');
  const [unit, setUnit] = useState('500g / 复古罐装');
  const [stock, setStock] = useState('30');
  const [origin, setOrigin] = useState('槟城 Penang');
  const [image, setImage] = useState(PRESET_STICKER_IMAGES[0].url);
  const [badge, setBadge] = useState('新品 BARU');
  const [badgeColor, setBadgeColor] = useState('#15614B');
  const [halal, setHalal] = useState(true);
  const [featured, setFeatured] = useState(true);
  const [description, setDescription] = useState('');
  const [variantsText, setVariantsText] = useState('标准装, 家庭大包装');
  const [saving, setSaving] = useState(false);

  // Category Form State
  const [catZh, setCatZh] = useState('');
  const [catEn, setCatEn] = useState('');
  const [catEmoji, setCatEmoji] = useState('🥥');
  const [catColor, setCatColor] = useState('#15614B');
  const [catDesc, setCatDesc] = useState('');

  // Orders State
  const [orders, setOrders] = useState<Order[]>([]);
  const [invSearch, setInvSearch] = useState('');

  useEffect(() => {
    if (open && user?.role === 'admin' && tab === 'orders') {
      api.getOrders().then((r) => setOrders(r.orders)).catch(() => {});
    }
  }, [open, user, tab]);

  useEffect(() => {
    if (categories.length > 0 && !categories.some((c) => c.id === categoryId)) {
      setCategoryId(categories[0].id);
    }
  }, [categories, categoryId]);

  if (!open) return null;

  const isBoss = user?.role === 'admin';

  const handleQuickBossLogin = async () => {
    try {
      const res = await api.login('boss@honghing.my', '123456');
      setStoredToken(res.token);
      onAuthChange(res.user);
      onNotify('已切换至「林老板」管理员账号，现在可以自由上架商品！');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : '登录失败');
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setNameZh('');
    setNameEn('');
    setPrice('14.90');
    setOriginalPrice('');
    setUnit('500g / 复古罐装');
    setStock('30');
    setOrigin('槟城 Penang');
    setImage(PRESET_STICKER_IMAGES[0].url);
    setBadge('新品 BARU');
    setBadgeColor('#15614B');
    setHalal(true);
    setFeatured(true);
    setDescription('');
    setVariantsText('标准装, 家庭大包装');
  };

  const startEditProduct = (p: Product) => {
    setEditingId(p.id);
    setNameZh(p.nameZh);
    setNameEn(p.nameEn);
    setCategoryId(p.categoryId);
    setPrice(String(p.price));
    setOriginalPrice(p.originalPrice ? String(p.originalPrice) : '');
    setUnit(p.unit);
    setStock(String(p.stock));
    setOrigin(p.origin);
    setImage(p.image);
    setBadge(p.badge || '');
    setBadgeColor(p.badgeColor || '#D93829');
    setHalal(p.halal);
    setFeatured(p.featured);
    setDescription(p.description);
    setVariantsText((p.variants || [p.unit]).join(', '));
    setTab('add');
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameZh.trim()) return;
    setSaving(true);
    try {
      const payload = {
        nameZh,
        nameEn: nameEn || nameZh,
        categoryId,
        price: Number(price),
        originalPrice: originalPrice ? Number(originalPrice) : undefined,
        unit,
        stock: Number(stock),
        origin,
        image,
        badge: badge || undefined,
        badgeColor,
        halal,
        featured,
        description,
        variants: variantsText
          .split(/[,，]/)
          .map((s) => s.trim())
          .filter(Boolean),
      };

      if (editingId) {
        await api.updateProduct(editingId, payload);
        onNotify(`已更新商品「${nameZh}」`);
      } else {
        await api.createProduct(payload);
        onNotify(`🎉 新商品「${nameZh}」已贴上货架！`);
      }
      resetForm();
      onDataChanged();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : '保存失败');
    } finally {
      setSaving(false);
    }
  };

  const handleAdjustStock = async (p: Product, delta: number) => {
    try {
      await api.updateProduct(p.id, { stock: Math.max(0, p.stock + delta) });
      onDataChanged();
    } catch {
      onNotify('更新库存失败');
    }
  };

  const handleDeleteProduct = async (p: Product) => {
    if (!confirm(`确定要从货架下架「${p.nameZh}」吗？`)) return;
    try {
      await api.deleteProduct(p.id);
      onNotify(`已下架「${p.nameZh}」`);
      onDataChanged();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : '删除失败');
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catZh.trim() || !catEn.trim()) return;
    try {
      await api.createCategory({
        nameZh: catZh,
        nameEn: catEn,
        emoji: catEmoji,
        color: catColor,
        description: catDesc,
      });
      setCatZh('');
      setCatEn('');
      setCatDesc('');
      onNotify(`🏷️ 已新增分类「${catZh}」`);
      onDataChanged();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : '新增分类失败');
    }
  };

  const handleDeleteCategory = async (cat: Category) => {
    try {
      await api.deleteCategory(cat.id);
      onNotify(`已删除分类「${cat.nameZh}」`);
      onDataChanged();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : '删除失败');
    }
  };

  const handleOrderStatus = async (orderId: string, status: Order['status']) => {
    try {
      const res = await api.updateOrderStatus(orderId, status);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? res.order : o)));
      onNotify('已更新订单状态');
    } catch {
      onNotify('更新失败');
    }
  };

  const filteredProducts = products.filter(
    (p) =>
      !invSearch.trim() ||
      p.nameZh.toLowerCase().includes(invSearch.toLowerCase()) ||
      p.nameEn.toLowerCase().includes(invSearch.toLowerCase()) ||
      p.sku.toLowerCase().includes(invSearch.toLowerCase())
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#1E1814]/65 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="sticker-panel animate-pop w-full max-w-5xl rounded-3xl overflow-hidden max-h-[92vh] flex flex-col bg-[#FBF6EC]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Admin Header */}
        <div className="bg-[#F2B705] px-5 sm:px-6 py-4 border-b-[2.5px] border-[#1E1814] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#D93829] text-white border-2 border-[#1E1814] shadow-[2px_2px_0px_#1E1814] flex items-center justify-center">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[10px] font-mono-price font-extrabold tracking-widest uppercase">
                TOWKAY STUDIO · KEDAI ADMIN
              </div>
              <h2 className="font-serif-zh text-xl font-black text-[#1E1814]">
                鸿兴老板后台 · 商品上架与分类管理
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[#FFFDF8] border-2 border-[#1E1814] flex items-center justify-center hover:bg-[#D93829] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Gate for non-admin users */}
        {!isBoss ? (
          <div className="p-8 sm:p-12 text-center space-y-5">
            <div className="w-20 h-20 mx-auto rounded-3xl bg-[#FFFDF8] border-2 border-[#1E1814] shadow-[4px_4px_0px_#1E1814] flex items-center justify-center text-4xl -rotate-3">
              🏮
            </div>
            <div className="space-y-2 max-w-md mx-auto">
              <h3 className="font-serif-zh text-2xl font-black">请先切换为「店家老板」身份</h3>
              <p className="text-sm text-[#5C4E42]">
                只有老板权限可以添加新商品、自定义贴纸标签、管理分类和处理顾客订单。点击下方按钮即可一键进入演示老板模式！
              </p>
            </div>
            <button
              onClick={handleQuickBossLogin}
              className="sticker-btn inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#D93829] text-white font-extrabold text-sm cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#F2B705]" />
              <span>一键登录「林老板」体验完整后台</span>
            </button>
          </div>
        ) : (
          <>
            {/* Navigation Tabs */}
            <div className="px-5 sm:px-6 pt-4 pb-3 bg-[#F4EBDA] border-b-2 border-[#1E1814] flex flex-wrap gap-2">
              {[
                { id: 'add' as const, label: editingId ? '编辑商品' : '上架新商品', icon: PlusCircle },
                { id: 'inventory' as const, label: `货架库存 (${products.length})`, icon: Package },
                { id: 'categories' as const, label: `分类贴纸 (${categories.length})`, icon: Tags },
                { id: 'orders' as const, label: '顾客订单', icon: ClipboardList },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold border-2 border-[#1E1814] cursor-pointer transition-all ${
                    tab === id
                      ? 'bg-[#15614B] text-white shadow-[3px_3px_0px_#1E1814]'
                      : 'bg-[#FFFDF8] text-[#1E1814] hover:bg-[#F2B705]/35'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            {/* Tab Panels */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6">
              {/* TAB 1: ADD / EDIT PRODUCT */}
              {tab === 'add' && (
                <div className="grid lg:grid-cols-12 gap-6 items-start">
                  <form onSubmit={handleSaveProduct} className="lg:col-span-8 space-y-4">
                    <div className="grid sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="text-xs font-extrabold block mb-1">商品中文名 *</label>
                        <input
                          required
                          value={nameZh}
                          onChange={(e) => setNameZh(e.target.value)}
                          placeholder="例：怡保古早味白咖啡铁罐"
                          className="w-full px-3 py-2 text-sm bg-[#FFFDF8] border-2 border-[#1E1814] rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-extrabold block mb-1">英文 / 马来文名</label>
                        <input
                          value={nameEn}
                          onChange={(e) => setNameEn(e.target.value)}
                          placeholder="Ipoh Heritage White Coffee Tin"
                          className="w-full px-3 py-2 text-sm bg-[#FFFDF8] border-2 border-[#1E1814] rounded-xl"
                        />
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-3 gap-3.5">
                      <div>
                        <label className="text-xs font-extrabold block mb-1">所属分类 *</label>
                        <select
                          value={categoryId}
                          onChange={(e) => setCategoryId(e.target.value)}
                          className="w-full px-3 py-2 text-sm bg-[#FFFDF8] border-2 border-[#1E1814] rounded-xl font-bold"
                        >
                          {categories.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.emoji} {c.nameZh}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="text-xs font-extrabold block mb-1">售价 (RM) *</label>
                        <input
                          required
                          type="number"
                          step="0.10"
                          min="0.1"
                          value={price}
                          onChange={(e) => setPrice(e.target.value)}
                          className="w-full px-3 py-2 text-sm font-mono-price bg-[#FFFDF8] border-2 border-[#1E1814] rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-extrabold block mb-1">划线原价 (选填)</label>
                        <input
                          type="number"
                          step="0.10"
                          min="0"
                          value={originalPrice}
                          onChange={(e) => setOriginalPrice(e.target.value)}
                          placeholder="留空则无折扣"
                          className="w-full px-3 py-2 text-sm font-mono-price bg-[#FFFDF8] border-2 border-[#1E1814] rounded-xl"
                        />
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-3 gap-3.5">
                      <div>
                        <label className="text-xs font-extrabold block mb-1">规格 / 单位</label>
                        <input
                          value={unit}
                          onChange={(e) => setUnit(e.target.value)}
                          placeholder="450g / 铁罐"
                          className="w-full px-3 py-2 text-sm bg-[#FFFDF8] border-2 border-[#1E1814] rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-extrabold block mb-1">初始库存</label>
                        <input
                          type="number"
                          min="0"
                          value={stock}
                          onChange={(e) => setStock(e.target.value)}
                          className="w-full px-3 py-2 text-sm font-mono-price bg-[#FFFDF8] border-2 border-[#1E1814] rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-extrabold block mb-1">产地来源</label>
                        <input
                          value={origin}
                          onChange={(e) => setOrigin(e.target.value)}
                          placeholder="怡保 Ipoh / 槟城 Penang"
                          className="w-full px-3 py-2 text-sm bg-[#FFFDF8] border-2 border-[#1E1814] rounded-xl"
                        />
                      </div>
                    </div>

                    {/* Image Upload + Preset Sticker Gallery */}
                    <div className="p-4 rounded-2xl bg-[#FFFDF8] border-2 border-[#1E1814] space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="text-xs font-extrabold">商品贴纸图片 (上传或选复古插画)</label>
                        <label className="sticker-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F2B705] text-xs font-extrabold cursor-pointer">
                          <Upload className="w-3.5 h-3.5" />
                          <span>上传本地图片</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="hidden"
                          />
                        </label>
                      </div>
                      <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                        {PRESET_STICKER_IMAGES.map((preset) => (
                          <button
                            key={preset.url}
                            type="button"
                            onClick={() => setImage(preset.url)}
                            title={preset.label}
                            className={`aspect-square rounded-xl overflow-hidden border-2 cursor-pointer transition-transform ${
                              image === preset.url
                                ? 'border-[#D93829] scale-105 ring-2 ring-[#F2B705]'
                                : 'border-[#1E1814]/40 hover:scale-105'
                            }`}
                          >
                            <img src={preset.url} alt={preset.label} className="w-full h-full object-cover" />
                          </button>
                        ))}
                      </div>
                      <input
                        type="text"
                        value={image.startsWith('data:') ? '（已选择本地上传图片）' : image}
                        onChange={(e) => setImage(e.target.value)}
                        placeholder="或粘贴图片链接 URL..."
                        className="w-full px-3 py-1.5 text-xs bg-[#FBF6EC] border border-[#1E1814]/40 rounded-lg"
                      />
                    </div>

                    {/* Sticker Badge Customizer */}
                    <div className="grid sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="text-xs font-extrabold block mb-1">角标贴纸文案</label>
                        <input
                          value={badge}
                          onChange={(e) => setBadge(e.target.value)}
                          placeholder="例：新品 BARU / 老板推荐"
                          className="w-full px-3 py-2 text-sm bg-[#FFFDF8] border-2 border-[#1E1814] rounded-xl"
                        />
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {BADGE_PRESETS.map((bp) => (
                            <button
                              key={bp.text}
                              type="button"
                              onClick={() => {
                                setBadge(bp.text);
                                setBadgeColor(bp.color);
                              }}
                              style={{ backgroundColor: bp.color }}
                              className="text-[10px] font-bold text-white px-2 py-0.5 rounded-md border border-[#1E1814] cursor-pointer"
                            >
                              {bp.text}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="text-xs font-extrabold block mb-1">
                          可选包装规格 (用逗号隔开)
                        </label>
                        <input
                          value={variantsText}
                          onChange={(e) => setVariantsText(e.target.value)}
                          placeholder="标准装, 家庭装"
                          className="w-full px-3 py-2 text-sm bg-[#FFFDF8] border-2 border-[#1E1814] rounded-xl"
                        />
                        <div className="flex items-center gap-4 mt-2.5 text-xs font-bold">
                          <label className="inline-flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={halal}
                              onChange={(e) => setHalal(e.target.checked)}
                              className="w-4 h-4 accent-[#15614B]"
                            />
                            <span>HALAL 认证</span>
                          </label>
                          <label className="inline-flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={featured}
                              onChange={(e) => setFeatured(e.target.checked)}
                              className="w-4 h-4 accent-[#D93829]"
                            />
                            <span>设为招牌推荐</span>
                          </label>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-extrabold block mb-1">商品故事 / 风味描述</label>
                      <textarea
                        rows={2}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="写几句南洋古早味介绍，吸引街坊邻里下单..."
                        className="w-full px-3 py-2 text-sm bg-[#FFFDF8] border-2 border-[#1E1814] rounded-xl"
                      />
                    </div>

                    <div className="flex items-center gap-3 pt-1">
                      <button
                        type="submit"
                        disabled={saving}
                        className="sticker-btn flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#D93829] hover:bg-[#c52f21] text-white font-extrabold text-sm cursor-pointer disabled:opacity-50"
                      >
                        <Check className="w-4 h-4" />
                        <span>{saving ? '正在上架...' : editingId ? '保存修改' : '立刻上架到杂货铺'}</span>
                      </button>
                      {editingId && (
                        <button
                          type="button"
                          onClick={resetForm}
                          className="px-4 py-3 rounded-2xl border-2 border-[#1E1814] bg-[#FFFDF8] text-xs font-bold cursor-pointer"
                        >
                          取消编辑
                        </button>
                      )}
                    </div>
                  </form>

                  {/* Live Die-Cut Sticker Card Preview */}
                  <div className="lg:col-span-4 space-y-2.5">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-[#5C4E42]">
                      ✨ 实时贴纸卡片预览
                    </div>
                    <div className="sticker-card rounded-2xl overflow-hidden bg-[#FFFDF8]">
                      <div className="relative bg-[#FBF6EC] p-3 border-b-2 border-[#1E1814]">
                        <div className="aspect-square rounded-xl overflow-hidden border border-[#1E1814]/15">
                          <img src={image} alt="preview" className="w-full h-full object-cover" />
                        </div>
                        {badge && (
                          <span
                            style={{ backgroundColor: badgeColor }}
                            className="absolute top-2 left-2 px-2.5 py-0.5 rounded-lg text-[11px] font-extrabold text-white border-2 border-[#1E1814] shadow-[2px_2px_0px_#1E1814] -rotate-3"
                          >
                            {badge}
                          </span>
                        )}
                        {halal && (
                          <span className="absolute bottom-4 right-4 px-1.5 py-0.5 rounded bg-[#15614B] text-white text-[9px] font-mono-price font-bold border border-[#1E1814]">
                            HALAL
                          </span>
                        )}
                      </div>
                      <div className="p-3.5 space-y-1">
                        <div className="text-xs text-[#6D5E50]">{origin || '马来西亚'}</div>
                        <div className="font-bold text-sm text-[#1E1814]">
                          {nameZh || '新商品中文名称'}
                        </div>
                        <div className="text-xs text-[#6D5E50]">{nameEn || 'English / BM Name'}</div>
                        <div className="flex items-baseline gap-2 pt-2">
                          <span className="font-mono-price text-lg font-extrabold text-[#D93829]">
                            RM {(Number(price) || 0).toFixed(2)}
                          </span>
                          {originalPrice && Number(originalPrice) > Number(price) && (
                            <span className="font-mono-price text-xs text-[#8E7F70] line-through">
                              RM {Number(originalPrice).toFixed(2)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: INVENTORY */}
              {tab === 'inventory' && (
                <div className="space-y-4">
                  <input
                    type="text"
                    value={invSearch}
                    onChange={(e) => setInvSearch(e.target.value)}
                    placeholder="搜索货架商品名称或 SKU..."
                    className="w-full max-w-sm px-3.5 py-2 text-sm bg-[#FFFDF8] border-2 border-[#1E1814] rounded-xl"
                  />
                  <div className="grid sm:grid-cols-2 gap-3">
                    {filteredProducts.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center gap-3 p-3 rounded-2xl bg-[#FFFDF8] border-2 border-[#1E1814] shadow-[3px_3px_0px_#1E1814]"
                      >
                        <img
                          src={p.image}
                          alt={p.nameZh}
                          className="w-14 h-14 rounded-xl object-cover border border-[#1E1814] shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="font-bold text-sm truncate">{p.nameZh}</div>
                          <div className="text-xs font-mono-price text-[#D93829] font-extrabold">
                            RM {p.price.toFixed(2)}{' '}
                            <span className="text-[#6D5E50] font-normal">· 库存 {p.stock}</span>
                          </div>
                          <div className="flex items-center gap-1.5 mt-1.5">
                            <button
                              onClick={() => handleAdjustStock(p, 5)}
                              className="px-2 py-0.5 text-[11px] font-bold rounded bg-[#15614B] text-white cursor-pointer"
                            >
                              +5 补货
                            </button>
                            <button
                              onClick={() => startEditProduct(p)}
                              className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-bold rounded bg-[#F2B705] border border-[#1E1814] cursor-pointer"
                            >
                              <Edit3 className="w-3 h-3" /> 编辑
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(p)}
                              className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-bold rounded bg-[#FBF6EC] text-[#D93829] border border-[#D93829] cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" /> 下架
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 3: CATEGORIES */}
              {tab === 'categories' && (
                <div className="grid md:grid-cols-12 gap-6">
                  <form
                    onSubmit={handleAddCategory}
                    className="md:col-span-5 p-4 rounded-2xl bg-[#FFFDF8] border-2 border-[#1E1814] shadow-[4px_4px_0px_#1E1814] space-y-3 h-fit"
                  >
                    <h3 className="font-serif-zh text-lg font-black">新增杂货分类贴纸</h3>
                    <div>
                      <label className="text-xs font-extrabold block mb-1">分类中文名 *</label>
                      <input
                        required
                        value={catZh}
                        onChange={(e) => setCatZh(e.target.value)}
                        placeholder="例：节庆礼盒"
                        className="w-full px-3 py-2 text-sm bg-[#FBF6EC] border-2 border-[#1E1814] rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-extrabold block mb-1">英文 / 马来文名 *</label>
                      <input
                        required
                        value={catEn}
                        onChange={(e) => setCatEn(e.target.value)}
                        placeholder="Festive Hampers"
                        className="w-full px-3 py-2 text-sm bg-[#FBF6EC] border-2 border-[#1E1814] rounded-xl"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="text-xs font-extrabold block mb-1">贴纸图标 Emoji</label>
                        <input
                          value={catEmoji}
                          onChange={(e) => setCatEmoji(e.target.value)}
                          className="w-full px-3 py-2 text-sm bg-[#FBF6EC] border-2 border-[#1E1814] rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-extrabold block mb-1">贴纸底色</label>
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {CAT_COLORS.map((c) => (
                            <button
                              key={c}
                              type="button"
                              onClick={() => setCatColor(c)}
                              style={{ backgroundColor: c }}
                              className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                                catColor === c ? 'border-[#1E1814] scale-115' : 'border-transparent'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-extrabold block mb-1">简短介绍</label>
                      <input
                        value={catDesc}
                        onChange={(e) => setCatDesc(e.target.value)}
                        placeholder="农历新年、开斋节送礼佳品"
                        className="w-full px-3 py-2 text-sm bg-[#FBF6EC] border-2 border-[#1E1814] rounded-xl"
                      />
                    </div>
                    <button
                      type="submit"
                      className="sticker-btn w-full py-2.5 rounded-xl bg-[#15614B] text-white font-extrabold text-sm cursor-pointer"
                    >
                      + 创建新分类
                    </button>
                  </form>

                  <div className="md:col-span-7 space-y-2.5">
                    {categories.map((cat) => (
                      <div
                        key={cat.id}
                        className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#FFFDF8] border-2 border-[#1E1814]"
                      >
                        <div className="flex items-center gap-3">
                          <span
                            style={{ backgroundColor: cat.color }}
                            className="w-10 h-10 rounded-xl border-2 border-[#1E1814] flex items-center justify-center text-xl"
                          >
                            {cat.emoji}
                          </span>
                          <div>
                            <div className="font-extrabold text-sm">
                              {cat.nameZh}{' '}
                              <span className="text-xs font-normal text-[#6D5E50]">
                                {cat.nameEn}
                              </span>
                            </div>
                            <div className="text-xs text-[#6D5E50]">
                              {cat.description || '南洋精选分类'} ·{' '}
                              <span className="font-mono-price font-bold">{cat.count ?? 0} 件商品</span>
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => handleDeleteCategory(cat)}
                          className="p-2 rounded-xl text-[#D93829] hover:bg-[#D93829]/10 cursor-pointer"
                          title="删除空分类"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 4: ORDERS */}
              {tab === 'orders' && (
                <div className="space-y-3">
                  {orders.length === 0 ? (
                    <div className="text-center py-10 text-sm text-[#6D5E50]">暂无顾客订单</div>
                  ) : (
                    orders.map((ord) => (
                      <div
                        key={ord.id}
                        className="p-4 rounded-2xl bg-[#FFFDF8] border-2 border-[#1E1814] space-y-2.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="font-mono-price font-extrabold text-sm">
                              {ord.receiptNo}
                            </span>
                            <span className="text-xs text-[#5C4E42] ml-2">
                              {ord.customerName} · {ord.customerPhone}
                            </span>
                          </div>
                          <span className="font-mono-price text-base font-black text-[#D93829]">
                            RM {ord.total.toFixed(2)}
                          </span>
                        </div>
                        <div className="text-xs text-[#4A3F35]">
                          {ord.items.map((i) => `${i.nameZh} ×${i.quantity}`).join(' / ')}
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-dashed border-[#1E1814]/20">
                          <span className="text-[11px] text-[#6D5E50]">{ord.deliveryAddress}</span>
                          <div className="flex items-center gap-1.5">
                            {(['pending', 'packing', 'delivering', 'completed'] as const).map(
                              (st) => (
                                <button
                                  key={st}
                                  onClick={() => handleOrderStatus(ord.id, st)}
                                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border border-[#1E1814] cursor-pointer ${
                                    ord.status === st
                                      ? 'bg-[#15614B] text-white'
                                      : 'bg-[#FBF6EC] text-[#1E1814]'
                                  }`}
                                >
                                  {st === 'pending'
                                    ? '待确认'
                                    : st === 'packing'
                                      ? '打包中'
                                      : st === 'delivering'
                                        ? '配送中'
                                        : '已完成'}
                                </button>
                              )
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
