import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { WebsiteSettings, Product, Order, Coupon } from './src/types';

const app = express();
const PORT = 3000;
const DB_FILE = path.join(process.cwd(), 'db.json');

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Default DB Initialization
const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'canva-pro-1y',
    name: 'ক্যানভা প্রো ১ বছর মেয়াদ (Canva Pro 1 Year)',
    description: 'ক্যানভা প্রো ১ বছরের জন্য প্রফেশনাল ডিজাইন তৈরি করতে প্রিমিয়াম সাবস্ক্রিপশন। আপনার নিজস্ব ইমেইলে অ্যাক্টিভ করে দেওয়া হবে। ১০০% গ্যারান্টি এবং দ্রুত ডেলিভারি!',
    price: 190,
    originalPrice: 499,
    category: 'ডিজাইন এবং গ্রাফিক্স',
    image: '', // Will fall back to a styled SVG or canvas representation in frontend if empty
    productType: 'link',
    productData: 'ক্যানভা প্রো জিমেইল ইনভাইটেশন লিঙ্ক: https://canva.com/brand/join?invite=HB-CANVA-PRO-9988X',
    reviews: [
      { id: 'r1', reviewerName: 'রাকিব হাসান', rating: 5, comment: 'খুব দ্রুত লিঙ্ক পেয়েছি, সরাসরি প্রো অ্যাক্টিভ হয়েছে। ধন্যবাদ হাট বাজার!', date: '2026-07-08' },
      { id: 'r2', reviewerName: 'তাহমিদ আহমেদ', rating: 4, comment: 'একদম অরিজিনাল প্রো ফিচার কাজ করছে। সার্ভিস খুব ভালো।', date: '2026-07-09' }
    ],
    salesCount: 142,
    averageRating: 4.5
  },
  {
    id: 'netflix-1m',
    name: 'নেটফ্লিক্স প্রিমিয়াম ১ মাস আল্ট্রা এইচডি (Netflix Premium 1 Month)',
    description: '১ মাসের জন্য নেটফ্লিক্স আল্ট্রা এইচডি (4K) স্ক্রিন সাবস্ক্রিপশন। আপনার মোবাইল, টিভি, ট্যাব বা ল্যাপটপে ব্যবহার করতে পারবেন। কোনো বাফারিং ছাড়া প্রিমিয়াম অভিজ্ঞতা!',
    price: 145,
    originalPrice: 350,
    category: 'বিনোদোন ও স্ট্রিমিং',
    image: '',
    productType: 'text',
    productData: 'নেটফ্লিক্স অ্যাকাউন্ট ডিটেইলস: ইমেইল - netflix@hatbazar.com | পাসওয়ার্ড - HBNetflix#7766 | প্রোফাইল - ৩য় স্লট (Profile 3) | পিন - ১২৭৮',
    reviews: [
      { id: 'r3', reviewerName: 'সুমাইয়া আক্তার', rating: 5, comment: 'পেমেন্ট করার ৫ মিনিটের মধ্যেই ডিটেইলস পেয়েছি! অনেক ভালো লাগলো।', date: '2026-07-05' }
    ],
    salesCount: 98,
    averageRating: 5.0
  },
  {
    id: 'win11-pro',
    name: 'উইন্ডোজ ১১ প্রো লাইসেন্স কী (Windows 11 Pro Genuine Key)',
    description: 'উইন্ডোজ ১১ প্রো জেনুইন রিটেইল লাইসেন্স কী। এটি আজীবনের জন্য কাজ করবে (Lifetime Activation) এবং সরাসরি মাইক্রোসফট থেকে রেগুলার সিকিউরিটি আপডেট পাবেন।',
    price: 299,
    originalPrice: 1499,
    category: 'অপারেটিং সিস্টেম ও সফটওয়্যার',
    image: '',
    productType: 'key',
    productData: 'উইন্ডোজ ১১ প্রো জেনুইন রিটেইল কী: W269N-WFGWX-YVC9B-4J6C9-T83GX',
    reviews: [
      { id: 'r4', reviewerName: 'ইমরান খান', rating: 5, comment: 'একদম জেনুইন কী! সরাসরি মাইক্রোসফট থেকে একটিভ করে নিয়েছি।', date: '2026-07-06' }
    ],
    salesCount: 215,
    averageRating: 5.0
  },
  {
    id: 'chatgpt-plus',
    name: 'চ্যাট জিপিটি প্লাস শেয়ার্ড ১ মাস (ChatGPT Plus GPT-4)',
    description: 'চ্যাট জিপিটি প্লাস (GPT-4 / DALL-E) ১ মাসের জন্য শেয়ার্ড অ্যাকাউন্ট অ্যাক্সেস। কোনো ঝামেলা ছাড়াই সরাসরি ব্রাউজার এবং মোবাইলে ব্যবহার করতে পারবেন।',
    price: 249,
    originalPrice: 599,
    category: 'এআই এবং রাইটিং',
    image: '',
    productType: 'text',
    productData: 'চ্যাটজিপিটি প্লাস লগইন ডিটেইলস: ইমেইল - gptplus@hatbazar.com | পাসওয়ার্ড - GPTBazar$1122',
    reviews: [],
    salesCount: 64,
    averageRating: 0
  }
];

const DEFAULT_SETTINGS: WebsiteSettings = {
  logo: '',
  address: 'ঢাকা, গাজীপুর',
  phone: '01712345678',
  email: 'support@hatbazar.com',
  whatsapp: '8801712345678',
  telegram: 'https://t.me/hatbazar_digital',
  facebook: 'https://facebook.com/hatbazar.digital',
  bKashNumber: '01712345678',
  bKashLogo: '',
  bKashQrCode: '',
  nagadNumber: '01987654321',
  nagadLogo: '',
  nagadQrCode: '',
  heroTitle: 'প্রিমিয়াম ডিজিটাল প্রোডাক্টের বিশ্বস্ত হাট!',
  heroSubtitle: 'Hat Bazar থেকে সরাসরি জেনুইন লাইসেন্স কী, প্রিমিয়াম সাবস্ক্রিপশন ও প্রফেশনাল সফটওয়্যার কিনুন সেরা দামে। ১০০% নিরাপদ এবং মাত্র ২ মিনিটে ডেলিভারি!',
  heroImage: '',
  heroButtonText: 'প্রোডাক্টগুলো দেখুন',
  // WhatsApp Automation Defaults
  waAutomationEnabled: true,
  waGatewayType: 'generic',
  waInstanceId: '',
  waToken: '',
  waGenericUrl: '',
  waCustomMessageTemplate: `প্রিয় {customerName},
হাট বাজার (Hat Bazar) থেকে আপনার অর্ডারটি সফলভাবে অনুমোদিত হয়েছে! 🎉

📋 অর্ডার আইডি: {orderId}
📦 প্রোডাক্ট: {productName}
💰 পরিশোধিত মূল্য: ৳{amountPaid}

🔑 আপনার ডিজিটাল প্রোডাক্ট অ্যাক্সেস কোড/লিঙ্ক নিচে দেওয়া হলো:
---------------------------------------------
{productData}
---------------------------------------------

⏳ আপনার পূর্ববর্তী অর্ডারসমূহ (অর্ডার হিস্টোরি):
{orderHistory}

ধন্যবাদ,
হাট বাজার টিম।`
};

const DEFAULT_COUPONS: Coupon[] = [
  { id: 'c1', code: 'HAT20', discountType: 'percentage', discountValue: 20, minPurchase: 100, isActive: true },
  { id: 'c2', code: 'FREE50', discountType: 'fixed', discountValue: 50, minPurchase: 200, isActive: true }
];

const DEFAULT_ORDERS: Order[] = [
  {
    id: 'ORD-1001',
    customerName: 'সাকিব আল হাসান',
    customerPhone: '01711111111',
    customerEmail: 'sakib@gmail.com',
    productId: 'win11-pro',
    productName: 'উইন্ডোজ ১১ প্রো লাইসেন্স কী (Windows 11 Pro Genuine Key)',
    price: 299,
    paymentMethod: 'bKash',
    senderNumber: '01711111111',
    trxId: 'BKB76TRX98',
    amountPaid: 299,
    status: 'approved',
    productData: 'উইন্ডোজ ১১ প্রো জেনুইন রিটেইল কী: W269N-WFGWX-YVC9B-4J6C9-T83GX',
    createdAt: '2026-07-08T14:32:00.000Z'
  },
  {
    id: 'ORD-1002',
    customerName: 'আরিফ রহমান',
    customerPhone: '01922222222',
    customerEmail: 'arif@gmail.com',
    productId: 'netflix-1m',
    productName: 'নেটফ্লিক্স প্রিমিয়াম ১ মাস আল্ট্রা এইচডি (Netflix Premium 1 Month)',
    price: 145,
    paymentMethod: 'Nagad',
    senderNumber: '01922222222',
    trxId: 'NGD55YTRE3',
    amountPaid: 145,
    status: 'pending',
    createdAt: '2026-07-09T18:15:00.000Z'
  }
];

interface DBStructure {
  products: Product[];
  settings: WebsiteSettings;
  coupons: Coupon[];
  orders: Order[];
}

function loadDB(): DBStructure {
  if (!fs.existsSync(DB_FILE)) {
    const initialDB: DBStructure = {
      products: DEFAULT_PRODUCTS,
      settings: DEFAULT_SETTINGS,
      coupons: DEFAULT_COUPONS,
      orders: DEFAULT_ORDERS
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialDB, null, 2), 'utf-8');
    return initialDB;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error parsing DB file, recreating with defaults...', err);
    const initialDB: DBStructure = {
      products: DEFAULT_PRODUCTS,
      settings: DEFAULT_SETTINGS,
      coupons: DEFAULT_COUPONS,
      orders: DEFAULT_ORDERS
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialDB, null, 2), 'utf-8');
    return initialDB;
  }
}

function saveDB(data: DBStructure) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

// Automatically Dispatch WhatsApp Notification to Customer
async function sendWhatsAppNotification(order: Order, settings: WebsiteSettings, allOrders: Order[]) {
  if (settings.waAutomationEnabled === false || settings.waGatewayType === 'none') {
    console.log(`[WhatsApp Automation] Disabled or set to none for order ${order.id}`);
    return { success: false, reason: 'Automation is disabled in settings.' };
  }

  // 1. Generate Order History for this specific customer phone number
  const orderWA = order.customerWhatsApp || order.customerPhone || '';
  const previousOrders = allOrders.filter(
    o => {
      const oWA = o.customerWhatsApp || o.customerPhone || '';
      return (oWA === orderWA || o.customerPhone === order.customerPhone) && o.id !== order.id;
    }
  );
  
  let orderHistoryText = '';
  if (previousOrders.length > 0) {
    orderHistoryText = previousOrders
      .slice(0, 5) // Limit to top 5
      .map(o => {
        const statusMap: Record<string, string> = {
          approved: 'অনুমোদিত ✅',
          pending: 'অপেক্ষমাণ ⏳',
          rejected: 'প্রত্যাখ্যাত ❌'
        };
        return `- ${o.id}: ${o.productName} (৳${o.price}) [${statusMap[o.status] || o.status}]`;
      })
      .join('\n');
  } else {
    orderHistoryText = 'পূর্ববর্তী কোনো অর্ডারের রেকর্ড পাওয়া যায়নি। এটিই আপনার প্রথম অর্ডার!';
  }

  // 2. Resolve template placeholders
  let template = settings.waCustomMessageTemplate || `প্রিয় {customerName},
হাট বাজার (Hat Bazar) থেকে আপনার অর্ডারটি সফলভাবে অনুমোদিত হয়েছে! 🎉

📋 অর্ডার আইডি: {orderId}
📦 প্রোডাক্ট: {productName}
💰 পরিশোধিত মূল্য: ৳{amountPaid}

🔑 আপনার ডিজিটাল প্রোডাক্ট অ্যাক্সেস কোড/লিঙ্ক নিচে দেওয়া হলো:
---------------------------------------------
{productData}
---------------------------------------------

⏳ আপনার পূর্ববর্তী অর্ডারসমূহ (অর্ডার হিস্টোরি):
{orderHistory}

ধন্যবাদ,
হাট বাজার টিম।`;

  const messageText = template
    .replace(/{customerName}/g, order.customerName)
    .replace(/{orderId}/g, order.id)
    .replace(/{productName}/g, order.productName)
    .replace(/{amountPaid}/g, String(order.amountPaid))
    .replace(/{productData}/g, order.productData || 'কোনো ডেটা পাওয়া যায়নি')
    .replace(/{orderHistory}/g, orderHistoryText);

  // 3. Format customer phone number (ensure country code like 880 is present if not already)
  let cleanPhone = (order.customerWhatsApp || order.customerPhone || '').trim();
  // Remove leading +, spaces, dashes
  cleanPhone = cleanPhone.replace(/[+\s-]/g, '');
  if (cleanPhone.startsWith('01') && cleanPhone.length === 11) {
    cleanPhone = '88' + cleanPhone; // add Bangladesh country code by default
  }

  const gatewayType = settings.waGatewayType || 'generic';
  console.log(`[WhatsApp Automation] Triggering send via gateway: ${gatewayType} for recipient: ${cleanPhone}`);

  try {
    if (gatewayType === 'ultramsg') {
      const instanceId = settings.waInstanceId || '';
      const token = settings.waToken || '';
      if (!instanceId || !token) {
        throw new Error('Ultramsg config missing instanceId or token');
      }
      const url = `https://api.ultramsg.com/${instanceId}/messages/chat`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          token: token,
          to: cleanPhone,
          body: messageText
        })
      });
      const data = await response.json();
      console.log(`[WhatsApp Automation] Ultramsg response:`, data);
      return { success: true, response: data };

    } else if (gatewayType === 'greenapi') {
      const instanceId = settings.waInstanceId || '';
      const token = settings.waToken || '';
      if (!instanceId || !token) {
        throw new Error('Green API config missing instanceId or token');
      }
      const url = `https://api.green-api.com/waInstance${instanceId}/sendMessage/${token}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chatId: `${cleanPhone}@c.us`,
          message: messageText
        })
      });
      const data = await response.json();
      console.log(`[WhatsApp Automation] Green API response:`, data);
      return { success: true, response: data };

    } else if (gatewayType === 'generic') {
      // Send a general POST webhook, or mock if none configured
      const url = settings.waGenericUrl || '';
      if (!url) {
        console.log(`[WhatsApp Automation] Generic URL empty. Mocking dispatch to console:`);
        console.log(`-------------------------------\nRECIPIENT: ${cleanPhone}\nMESSAGE:\n${messageText}\n-------------------------------`);
        return { success: true, simulated: true, message: 'Simulated dispatch (no gateway URL configured).' };
      }
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: cleanPhone,
          message: messageText,
          orderId: order.id,
          productData: order.productData
        })
      });
      const dataText = await response.text();
      console.log(`[WhatsApp Automation] Generic Webhook response text:`, dataText);
      return { success: true, response: dataText };
    }

    return { success: false, reason: 'No active gateway type selected.' };
  } catch (error: any) {
    console.error(`[WhatsApp Automation] Failed to dispatch WhatsApp message:`, error);
    return { success: false, error: error.message };
  }
}

// REST APIs
// -------------------------------------------------------------

// 1. Get Website Settings
app.get('/api/settings', (req, res) => {
  const dbData = loadDB();
  res.json(dbData.settings);
});

// Update Website Settings (Admin only check done inside UI or by route)
app.put('/api/settings', (req, res) => {
  const dbData = loadDB();
  dbData.settings = { ...dbData.settings, ...req.body };
  saveDB(dbData);
  res.json({ message: 'ওয়েবসাইট সেটিংস সফলভাবে আপডেট করা হয়েছে!', settings: dbData.settings });
});

// 2. Products
app.get('/api/products', (req, res) => {
  const dbData = loadDB();
  res.json(dbData.products);
});

// Get single product
app.get('/api/products/:id', (req, res) => {
  const dbData = loadDB();
  const product = dbData.products.find(p => p.id === req.params.id);
  if (!product) {
    return res.status(404).json({ message: 'প্রোডাক্টটি খুঁজে পাওয়া যায়নি।' });
  }
  res.json(product);
});

// Create product (Admin)
app.post('/api/products', (req, res) => {
  const dbData = loadDB();
  const newProduct: Product = {
    id: 'prod_' + Date.now().toString(36),
    name: req.body.name || 'নতুন প্রোডাক্ট',
    description: req.body.description || '',
    price: Number(req.body.price) || 0,
    originalPrice: req.body.originalPrice ? Number(req.body.originalPrice) : undefined,
    category: req.body.category || 'ক্যাটাগরি ছাড়া',
    image: req.body.image || '',
    productType: req.body.productType || 'key',
    productData: req.body.productData || '',
    reviews: [],
    salesCount: 0,
    averageRating: 0
  };
  dbData.products.unshift(newProduct);
  saveDB(dbData);
  res.json({ message: 'প্রোডাক্টটি সফলভাবে তৈরি করা হয়েছে!', product: newProduct });
});

// Update product (Admin)
app.put('/api/products/:id', (req, res) => {
  const dbData = loadDB();
  const index = dbData.products.findIndex(p => p.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ message: 'প্রোডাক্টটি খুঁজে পাওয়া যায়নি।' });
  }
  
  dbData.products[index] = {
    ...dbData.products[index],
    name: req.body.name,
    description: req.body.description,
    price: Number(req.body.price),
    originalPrice: req.body.originalPrice ? Number(req.body.originalPrice) : undefined,
    category: req.body.category,
    image: req.body.image !== undefined ? req.body.image : dbData.products[index].image,
    productType: req.body.productType,
    productData: req.body.productData
  };
  
  saveDB(dbData);
  res.json({ message: 'প্রোডাক্টটি সফলভাবে আপডেট করা হয়েছে!', product: dbData.products[index] });
});

// Delete product (Admin)
app.delete('/api/products/:id', (req, res) => {
  const dbData = loadDB();
  const initialCount = dbData.products.length;
  dbData.products = dbData.products.filter(p => p.id !== req.params.id);
  if (dbData.products.length === initialCount) {
    return res.status(404).json({ message: 'প্রোডাক্টটি খুঁজে পাওয়া যায়নি।' });
  }
  saveDB(dbData);
  res.json({ message: 'প্রোডাক্টটি সফলভাবে মুছে ফেলা হয়েছে!' });
});

// Add Review to Product
app.post('/api/products/:id/reviews', (req, res) => {
  const dbData = loadDB();
  const product = dbData.products.find(p => p.id === req.params.id);
  if (!product) {
    return res.status(404).json({ message: 'প্রোডাক্টটি খুঁজে পাওয়া যায়নি।' });
  }

  const { reviewerName, rating, comment } = req.body;
  if (!reviewerName || !rating || !comment) {
    return res.status(400).json({ message: 'দয়া করে সব তথ্য পূরণ করুন।' });
  }

  const newReview = {
    id: 'rev_' + Date.now().toString(36),
    reviewerName,
    rating: Number(rating),
    comment,
    date: new Date().toISOString().split('T')[0]
  };

  product.reviews.unshift(newReview);
  
  // Calculate average rating
  const totalRating = product.reviews.reduce((acc, rev) => acc + rev.rating, 0);
  product.averageRating = Number((totalRating / product.reviews.length).toFixed(1));

  saveDB(dbData);
  res.json({ message: 'রিভিউটি সফলভাবে যোগ করা হয়েছে!', product });
});


// 3. Coupons
app.get('/api/coupons', (req, res) => {
  const dbData = loadDB();
  res.json(dbData.coupons);
});

// Validate Coupon
app.post('/api/coupons/validate', (req, res) => {
  const dbData = loadDB();
  const { code, amount } = req.body;
  if (!code) {
    return res.status(400).json({ message: 'কুপন কোড দিন।' });
  }
  const coupon = dbData.coupons.find(c => c.code.toUpperCase() === code.toUpperCase() && c.isActive);
  if (!coupon) {
    return res.status(404).json({ message: 'কুপন কোডটি সঠিক নয় অথবা সচল নেই।' });
  }
  if (coupon.minPurchase && Number(amount) < coupon.minPurchase) {
    return res.status(400).json({ message: `এই কুপনটি ব্যবহার করতে ন্যূনতম ৳${coupon.minPurchase} এর অর্ডার করতে হবে।` });
  }
  res.json({ message: 'কুপন সফলভাবে প্রয়োগ করা হয়েছে!', coupon });
});

// Create Coupon (Admin)
app.post('/api/coupons', (req, res) => {
  const dbData = loadDB();
  const code = req.body.code.toUpperCase();
  
  // check duplication
  if (dbData.coupons.some(c => c.code === code)) {
    return res.status(400).json({ message: 'এই কুপন কোডটি ইতিমধ্যে রয়েছে।' });
  }

  const newCoupon: Coupon = {
    id: 'coup_' + Date.now().toString(36),
    code,
    discountType: req.body.discountType || 'percentage',
    discountValue: Number(req.body.discountValue) || 0,
    minPurchase: req.body.minPurchase ? Number(req.body.minPurchase) : undefined,
    isActive: true
  };

  dbData.coupons.unshift(newCoupon);
  saveDB(dbData);
  res.json({ message: 'কুপন সফলভাবে তৈরি হয়েছে!', coupon: newCoupon });
});

// Toggle Coupon Status (Admin)
app.put('/api/coupons/:id/toggle', (req, res) => {
  const dbData = loadDB();
  const coupon = dbData.coupons.find(c => c.id === req.params.id);
  if (!coupon) {
    return res.status(404).json({ message: 'কুপন পাওয়া যায়নি।' });
  }
  coupon.isActive = !coupon.isActive;
  saveDB(dbData);
  res.json({ message: `কুপন সফলভাবে ${coupon.isActive ? 'সচল' : 'অচল'} করা হয়েছে!`, coupon });
});

// Delete Coupon (Admin)
app.delete('/api/coupons/:id', (req, res) => {
  const dbData = loadDB();
  dbData.coupons = dbData.coupons.filter(c => c.id !== req.params.id);
  saveDB(dbData);
  res.json({ message: 'কুপন সফলভাবে মুছে ফেলা হয়েছে!' });
});


// 4. Orders
app.get('/api/orders', (req, res) => {
  const dbData = loadDB();
  res.json(dbData.orders);
});

// Create Order (User)
app.post('/api/orders', (req, res) => {
  const dbData = loadDB();
  const { customerName, customerPhone, customerWhatsApp, customerEmail, productId, paymentMethod, senderNumber, trxId, amountPaid, couponCode, discountAmount } = req.body;

  if (!customerName || !customerPhone || !customerEmail || !productId || !paymentMethod || !senderNumber || !trxId || !amountPaid) {
    return res.status(400).json({ message: 'দয়া করে সব তথ্য পূরণ করুন।' });
  }

  const finalWhatsApp = (customerWhatsApp && customerWhatsApp.trim()) || customerPhone;

  // Same Transaction ID cannot be used twice!
  const isTrxDup = dbData.orders.some(o => o.trxId.toLowerCase() === trxId.toLowerCase());
  if (isTrxDup) {
    return res.status(400).json({ message: 'এই Transaction ID (TrxID) টি ইতিমধ্যে ব্যবহার করা হয়েছে!' });
  }

  const product = dbData.products.find(p => p.id === productId);
  if (!product) {
    return res.status(404).json({ message: 'প্রোডাক্টটি খুঁজে পাওয়া যায়নি।' });
  }

  const newOrder: Order = {
    id: 'ORD-' + Math.floor(1000 + Math.random() * 9000).toString(),
    customerName,
    customerPhone,
    customerWhatsApp: finalWhatsApp,
    customerEmail,
    productId,
    productName: product.name,
    price: product.price,
    paymentMethod,
    senderNumber,
    trxId,
    amountPaid: Number(amountPaid),
    couponCode,
    discountAmount: discountAmount ? Number(discountAmount) : undefined,
    status: 'pending', // "পেমেন্ট যাচাইয়ের অপেক্ষায়" represented by pending in frontend translation
    createdAt: new Date().toISOString()
  };

  dbData.orders.unshift(newOrder);
  saveDB(dbData);
  res.json({ message: 'আপনার অর্ডারটি সফলভাবে গ্রহণ করা হয়েছে! অ্যাডমিন পেমেন্ট ভেরিফাই করার পর আপনার ডিজিটাল প্রোডাক্টটি ডেলিভারি পাবেন।', order: newOrder });
});

// Update Order Status (Admin Approve / Reject)
app.put('/api/orders/:id/status', async (req, res) => {
  const dbData = loadDB();
  const order = dbData.orders.find(o => o.id === req.params.id);
  if (!order) {
    return res.status(404).json({ message: 'অর্ডারটি খুঁজে পাওয়া যায়নি।' });
  }

  const { status, rejectReason } = req.body;
  if (!status || (status !== 'approved' && status !== 'rejected')) {
    return res.status(400).json({ message: 'সঠিক স্ট্যাটাস প্রদান করুন।' });
  }

  order.status = status;
  let waResult = null;

  if (status === 'rejected') {
    order.rejectReason = rejectReason || 'পেমেন্ট ভেরিফিকেশন ব্যর্থ হয়েছে।';
  } else if (status === 'approved') {
    // Reveal digital product data
    const product = dbData.products.find(p => p.id === order.productId);
    if (product) {
      order.productData = product.productData;
      
      // Increment product sales count
      product.salesCount = (product.salesCount || 0) + 1;
    } else {
      order.productData = 'ডিজিটাল প্রোডাক্ট ডেটা খুঁজে পাওয়া যায়নি। অ্যাডমিনের সাথে যোগাযোগ করুন।';
    }

    // Await sending WhatsApp notification to give direct status feedback
    try {
      waResult = await sendWhatsAppNotification(order, dbData.settings, dbData.orders);
    } catch (err: any) {
      console.error('Failed to send WhatsApp notification:', err);
      waResult = { success: false, error: err.message };
    }
  }

  saveDB(dbData);

  let successMsg = `অর্ডারটি সফলভাবে ${status === 'approved' ? 'অনুমোদিত' : 'প্রত্যাখ্যাত'} করা হয়েছে!`;
  if (status === 'approved' && waResult) {
    if (waResult.success) {
      if (waResult.simulated) {
        successMsg += `\n\n💬 হোয়াটসঅ্যাপ নোটিফিকেশন সিমুলেট করা হয়েছে (কোনো গেটওয়ে ইউআরএল কনফিগার করা নেই)।`;
      } else {
        successMsg += `\n\n💬 হোয়াটসঅ্যাপ মেসেজ সফলভাবে গ্রাহকের ফোনে পাঠানো হয়েছে!`;
      }
    } else {
      successMsg += `\n\n⚠️ কিন্তু হোয়াটসঅ্যাপ নোটিফিকেশন পাঠানো যায়নি। কারণ: ${waResult.reason || waResult.error || 'অজানা ত্রুটি'}`;
    }
  }

  res.json({ message: successMsg, order, waResult });
});

// Resend WhatsApp Notification manually
app.post('/api/orders/:id/resend-whatsapp', async (req, res) => {
  const dbData = loadDB();
  const order = dbData.orders.find(o => o.id === req.params.id);
  if (!order) {
    return res.status(404).json({ message: 'অর্ডারটি খুঁজে পাওয়া যায়নি।' });
  }

  try {
    const waResult = await sendWhatsAppNotification(order, dbData.settings, dbData.orders);
    if (waResult.success) {
      if (waResult.simulated) {
        return res.json({ message: '💬 হোয়াটসঅ্যাপ নোটিফিকেশন সিমুলেট করা হয়েছে (কোনো গেটওয়ে ক্রেনডিশিয়াল কনফিগার করা নেই)।', waResult });
      } else {
        return res.json({ message: '💬 হোয়াটসঅ্যাপ মেসেজ সফলভাবে গ্রাহকের ফোনে পাঠানো হয়েছে!', waResult });
      }
    } else {
      return res.status(500).json({ message: `⚠️ হোয়াটসঅ্যাপ নোটিফিকেশন পাঠানো যায়নি। কারণ: ${waResult.reason || waResult.error || 'অজানা ত্রুটি'}`, waResult });
    }
  } catch (err: any) {
    console.error('Failed to trigger background WhatsApp send:', err);
    res.status(500).json({ message: `ত্রুটি ঘটেছে: ${err.message}` });
  }
});


// 5. Admin Auth Login (No Signup)
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (email === 'rashedislamvk11@gmail.com' && password === 'Rashed@700') {
    return res.json({
      success: true,
      token: 'admin_session_token_' + Date.now(),
      user: { email: 'rashedislamvk11@gmail.com', role: 'admin' }
    });
  }
  res.status(401).json({ message: 'ভুল ইমেইল অথবা পাসওয়ার্ড! আবার চেষ্টা করুন।' });
});


// Vite / Production Asset Hosting Middleware Setup
// -------------------------------------------------------------

async function start() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Hat Bazar Server] running on http://0.0.0.0:${PORT}`);
  });
}

start();
