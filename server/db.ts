import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import os from 'node:os';
import type { StoreData } from './types.js';

const IS_VERCEL = Boolean(process.env.VERCEL);
const DATA_DIR = IS_VERCEL
  ? path.join(os.tmpdir(), 'hong-hing-trade-data')
  : path.resolve(process.cwd(), 'server', 'data');
const DATA_FILE = path.join(DATA_DIR, 'store.json');
export const UPLOADS_DIR = IS_VERCEL
  ? path.join(os.tmpdir(), 'hong-hing-trade-uploads')
  : path.resolve(process.cwd(), 'public', 'uploads');

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, key] = stored.split(':');
  if (!salt || !key) return false;
  const hash = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, 'hex');
  if (hash.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(hash, keyBuf);
}

function createInitialData(): StoreData {
  const now = new Date().toISOString();
  return {
    categories: [
      {
        id: 'kopi-teh',
        nameZh: '咖啡茶饮',
        nameEn: 'Kopi & Teh',
        emoji: '☕',
        color: '#15614B',
        description: '传统南洋炭烤咖啡、拉茶与经典麦芽饮品',
      },
      {
        id: 'sauces',
        nameZh: '酱料干货',
        nameEn: 'Sauces & Rempah',
        emoji: '🌶️',
        color: '#D93829',
        description: '古法头抽、叁巴辣椒酱、海南咖椰与娘惹香料',
      },
      {
        id: 'snacks',
        nameZh: '童年零食',
        nameEn: 'Biskut & Jajan',
        emoji: '🍪',
        color: '#F2B705',
        description: '铁桶乒乓较较饼、怀旧糖果与南洋饼干',
      },
      {
        id: 'noodles',
        nameZh: '泡面粮油',
        nameEn: 'Mee & Staples',
        emoji: '🍜',
        color: '#E06D2B',
        description: '槟城白咖喱面、经典快熟面与上等香米',
      },
      {
        id: 'kuih',
        nameZh: '南洋糕点',
        nameEn: 'Kuih & Bakery',
        emoji: '🧁',
        color: '#74B878',
        description: '班兰九层糕、椰丝球与手工加央面包',
      },
      {
        id: 'essentials',
        nameZh: '日用百货',
        nameEn: 'Barang Harian',
        emoji: '🧺',
        color: '#2A7B88',
        description: '传统药油、老字号肥皂与居家杂货好物',
      },
    ],
    products: [
      {
        id: 'prod-kopi-o',
        sku: 'HH-KP-001',
        nameZh: '鸿兴招牌炭烤咖啡乌',
        nameEn: 'Cap Hong Hing Kopi-O Kaw Tin',
        categoryId: 'kopi-teh',
        price: 16.9,
        originalPrice: 19.9,
        unit: '450g / 复古铁罐',
        stock: 48,
        origin: '怡保 Ipoh',
        image: '/images/kopi-tin.jpg',
        badge: '镇店招牌',
        badgeColor: '#D93829',
        halal: true,
        featured: true,
        description:
          '采用传统牛油与白糖慢火炭焙罗布斯塔咖啡豆，香气浓郁醇厚，入口回甘。附赠传统滤袋，在家也能冲出茶室老师傅的 Kaw Kaw 风味。',
        variants: ['复古铁罐 450g', '滤袋礼盒 20包', '家庭装 1kg'],
        soldCount: 318,
        createdAt: now,
      },
      {
        id: 'prod-kaya',
        sku: 'HH-SC-002',
        nameZh: '海南古早味班兰加央酱',
        nameEn: 'Hainanese Pandan Kaya Jar',
        categoryId: 'sauces',
        price: 11.5,
        originalPrice: 13.5,
        unit: '280g / 玻璃罐',
        stock: 36,
        origin: '马六甲 Melaka',
        image: '/images/kaya-jar.jpg',
        badge: '每日现熬',
        badgeColor: '#15614B',
        halal: true,
        featured: true,
        description:
          '新鲜班兰叶榨汁、甘榜鸡蛋与头道浓椰浆隔水慢炖 4 小时，零防腐剂。配烤吐司与冰冷牛油，绝配南洋早餐！',
        variants: ['班兰原味 280g', '焦糖古早味 280g', '双罐早餐组'],
        soldCount: 274,
        createdAt: now,
      },
      {
        id: 'prod-biscuit',
        sku: 'HH-SN-003',
        nameZh: '老字号铁桶乒乓苏打饼',
        nameEn: 'Vintage Tin Cream Crackers',
        categoryId: 'snacks',
        price: 18.8,
        unit: '700g / 怀旧方铁桶',
        stock: 25,
        origin: '麻坡 Muar',
        image: '/images/biscuit-tin.jpg',
        badge: '童年回忆',
        badgeColor: '#F2B705',
        halal: true,
        featured: true,
        description:
          '马来西亚家家户户必备的铁桶较较饼！饼身酥脆带淡淡麦香，最经典吃法是蘸热腾腾的 Kopi-O 或 Milo。铁桶吃完还能收藏零钱和贴纸。',
        variants: ['经典方铁桶 700g', '特大喜庆桶 1.5kg'],
        soldCount: 412,
        createdAt: now,
      },
      {
        id: 'prod-sambal',
        sku: 'HH-SC-004',
        nameZh: '火鸡牌古法辣椒酱 & 峇拉煎叁巴',
        nameEn: 'Cap Ayam Chili Sauce & Sambal Belacan',
        categoryId: 'sauces',
        price: 14.9,
        originalPrice: 17.5,
        unit: '340ml + 180g 组合',
        stock: 42,
        origin: '槟城 Penang',
        image: '/images/sambal-bottle.jpg',
        badge: '嗜辣必买',
        badgeColor: '#D93829',
        halal: true,
        featured: true,
        description:
          '精选大红指天椒与槟城炭烤峇拉煎虾膏手工捣制，酸辣开胃。无论是拌饭、蘸炸鸡还是配椰浆饭 Nasi Lemak 都一绝。',
        variants: ['酱料双星组', '单瓶辣椒酱 340ml', '特辣叁巴 180g'],
        soldCount: 229,
        createdAt: now,
      },
      {
        id: 'prod-curry-mee',
        sku: 'HH-ND-005',
        nameZh: '槟城老街特浓白咖喱面',
        nameEn: 'Penang Heritage Kari Mee Pack',
        categoryId: 'noodles',
        price: 12.9,
        originalPrice: 15.0,
        unit: '4包 / 怀旧袋装',
        stock: 65,
        origin: '槟城 Penang',
        image: '/images/curry-mee.jpg',
        badge: 'PROMO -14%',
        badgeColor: '#E06D2B',
        halal: true,
        featured: true,
        description:
          '灵魂咖喱辣椒酱包 + 浓香椰浆粉，3 分钟还原槟城亚依淡老街味道。面条劲道爽滑，宵夜加颗半熟蛋和酸柑简直完美。',
        variants: ['4包家庭装', '12包囤货箱'],
        soldCount: 530,
        createdAt: now,
      },
      {
        id: 'prod-malt',
        sku: 'HH-KP-006',
        nameZh: '大马国民巧克力麦芽铁罐',
        nameEn: 'Tenaga Chocolate Malt Powder Tin',
        categoryId: 'kopi-teh',
        price: 22.5,
        unit: '800g / 经典绿铁罐',
        stock: 54,
        origin: '吉隆坡 KL',
        image: '/images/malt-tin.jpg',
        badge: '热销 TOP 1',
        badgeColor: '#15614B',
        halal: true,
        featured: true,
        description:
          '从小喝到大的经典绿罐能量麦芽饮！加冰摇匀再撒上一大勺干粉，秒变茶室同款「恐龙美禄」Dinosaur 冰饮。',
        variants: ['经典铁罐 800g', '补充袋装 1kg'],
        soldCount: 615,
        createdAt: now,
      },
      {
        id: 'prod-kuih',
        sku: 'HH-KH-007',
        nameZh: '娘惹手作班兰九层糕礼盒',
        nameEn: 'Peranakan Nyonya Kuih Assorted Box',
        categoryId: 'kuih',
        price: 19.5,
        unit: '12件 / 香蕉叶礼盒',
        stock: 18,
        origin: '马六甲 Melaka',
        image: '/images/nyonya-kuih.jpg',
        badge: '每日限量',
        badgeColor: '#E8748D',
        halal: true,
        featured: true,
        description:
          '内含班兰九层糕、爆浆椰糖 Ondeh-Ondeh 与红龟糕。纯天然蝶豆花与班兰叶调色，口感软糯Q弹，下午茶配茶一绝。',
        variants: ['12件综合盒', '24件聚会大拼盘'],
        soldCount: 168,
        createdAt: now,
      },
      {
        id: 'prod-kicap',
        sku: 'HH-SC-008',
        nameZh: '鸿兴古法晒制头抽甜酱油',
        nameEn: 'Cap Hong Hing Kicap Manis',
        categoryId: 'sauces',
        price: 9.9,
        unit: '650ml / 玻璃大瓶',
        stock: 72,
        origin: '槟城 Penang',
        image: '/images/kicap-bottle.jpg',
        badge: '老字号',
        badgeColor: '#2A7B88',
        halal: true,
        featured: false,
        description:
          '天然日晒发酵 180 天酿造，酱香浓厚微甜不死咸。淋在荷包蛋热米饭上，加两颗指天椒，就是最治愈的大马国民美食。',
        variants: ['甜晒油 650ml', '头抽生抽 650ml'],
        soldCount: 289,
        createdAt: now,
      },
      {
        id: 'prod-teh-tarik',
        sku: 'HH-KP-009',
        nameZh: '金马伦高原红茶拉茶粉',
        nameEn: 'Cameron Highlands Teh Tarik Blend',
        categoryId: 'kopi-teh',
        price: 13.8,
        unit: '500g / 锡箔袋',
        stock: 40,
        origin: '金马伦 Cameron',
        image: '/images/kopi-tin.jpg',
        badge: '茶香浓郁',
        badgeColor: '#15614B',
        halal: true,
        featured: false,
        description:
          '选自金马伦高原嫩叶碎红茶，茶色红亮醇厚，搭配炼乳与淡奶轻松拉出绵密奶泡。',
        variants: ['500g 散装茶粉', '15条三合一拉茶'],
        soldCount: 194,
        createdAt: now,
      },
      {
        id: 'prod-white-pepper',
        sku: 'HH-ES-010',
        nameZh: '砂拉越古晋特级白胡椒粒',
        nameEn: 'Sarawak Kuching White Peppercorns',
        categoryId: 'essentials',
        price: 15.5,
        unit: '150g / 复古瓶装',
        stock: 33,
        origin: '砂拉越 Sarawak',
        image: '/images/sambal-bottle.jpg',
        badge: '东马直送',
        badgeColor: '#2A7B88',
        halal: true,
        featured: false,
        description:
          '享誉国际的砂拉越白胡椒，辛香扑鼻而不呛喉。炖肉骨茶、胡椒猪肚汤、煎半熟蛋的灵魂调味。',
        variants: ['原粒 150g', '现磨细粉 120g'],
        soldCount: 147,
        createdAt: now,
      },
    ],
    users: [
      {
        id: 'user-boss',
        name: '林老板 (Towkay Lim)',
        email: 'boss@honghing.my',
        passwordHash: hashPassword('123456'),
        phone: '+60 12-888 1978',
        address: 'No. 88, Lebuh Kimberly, 10100 George Town, Penang',
        role: 'admin',
        stamps: 7,
        avatarSticker: '🏮',
        createdAt: now,
      },
      {
        id: 'user-customer',
        name: '阿明 (Ming)',
        email: 'ming@honghing.my',
        passwordHash: hashPassword('123456'),
        phone: '+60 16-520 8899',
        address: '12A, Jalan SS15/4, 47500 Subang Jaya, Selangor',
        role: 'customer',
        stamps: 5,
        avatarSticker: '🐯',
        createdAt: now,
      },
    ],
    orders: [
      {
        id: 'ord-demo-1',
        receiptNo: 'HH-2026-0881',
        userId: 'user-customer',
        customerName: '阿明 (Ming)',
        customerPhone: '+60 16-520 8899',
        deliveryMethod: 'express',
        deliveryAddress: '12A, Jalan SS15/4, 47500 Subang Jaya, Selangor',
        paymentMethod: 'duitnow',
        items: [
          {
            productId: 'prod-kopi-o',
            nameZh: '鸿兴招牌炭烤咖啡乌',
            nameEn: 'Cap Hong Hing Kopi-O Kaw Tin',
            price: 16.9,
            quantity: 2,
            variant: '复古铁罐 450g',
            image: '/images/kopi-tin.jpg',
          },
          {
            productId: 'prod-kaya',
            nameZh: '海南古早味班兰加央酱',
            nameEn: 'Hainanese Pandan Kaya Jar',
            price: 11.5,
            quantity: 1,
            variant: '班兰原味 280g',
            image: '/images/kaya-jar.jpg',
          },
        ],
        subtotal: 45.3,
        discount: 4.53,
        deliveryFee: 6.0,
        total: 46.77,
        promoCode: 'HONGHING10',
        stampsEarned: 1,
        status: 'completed',
        note: '请附带红白塑胶袋，谢谢老板！',
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      },
    ],
    sessions: {},
  };
}

let cache: StoreData | null = null;

export function loadStore(): StoreData {
  if (cache) return cache;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) {
    cache = createInitialData();
    saveStore(cache);
    return cache;
  }
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    cache = JSON.parse(raw) as StoreData;
    if (!cache.sessions) cache.sessions = {};
    return cache;
  } catch {
    cache = createInitialData();
    saveStore(cache);
    return cache;
  }
}

export function saveStore(data: StoreData): void {
  cache = data;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
}
