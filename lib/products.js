// دیتای نمایشی محصولات. وقتی بک‌اند آماده شد، فقط توابع انتهای فایل (و مسیرهای /api) را به دیتابیس وصل کنید.
export const COLORS = {
  black: { name: "مشکی", hex: "#17171a" },
  white: { name: "سفید", hex: "#f1efe9" },
  red: { name: "قرمز", hex: "#e0212f" },
  gray: { name: "طوسی", hex: "#8b8d92" },
  navy: { name: "سرمه‌ای", hex: "#1f2d52" },
  lime: { name: "لیمویی", hex: "#c6f432" },
  olive: { name: "زیتونی", hex: "#6d7556" },
  sand: { name: "شنی", hex: "#c9b79c" },
  pink: { name: "صورتی", hex: "#f08aa6" },
  blue: { name: "آبی", hex: "#2f6fe0" },
};

export const CATEGORIES = [
  { id: "tshirt", label: "تی‌شرت" },
  { id: "polo", label: "پولوشرت" },
  { id: "longsleeve", label: "آستین بلند" },
  { id: "hoodie", label: "هودی" },
  { id: "leggings", label: "لگینگ" },
  { id: "shorts", label: "شلوارک" },
  { id: "shoes", label: "کفش" },
  { id: "socks", label: "جوراب" },
  { id: "cap", label: "کلاه" },
  { id: "bag", label: "کیف" },
];

export const ACTIVITIES = [
  { id: "run", label: "دویدن", hint: "سبک و تنفس‌پذیر" },
  { id: "gym", label: "باشگاه", hint: "مقاوم و کشسان" },
  { id: "yoga", label: "یوگا و پیلاتس", hint: "نرم و بدون درز" },
  { id: "daily", label: "هر روز", hint: "راحت برای بیرون" },
];

export const GENDERS = [
  { id: "men", label: "مردانه" },
  { id: "women", label: "زنانه" },
];

export const CLOTH = ["S", "M", "L", "XL", "XXL", "XXXL"];
const CLOTH_W = ["S", "M", "L", "XL"];
const SHOES_M = ["40", "41", "42", "43", "44", "45"];
const SHOES_W = ["36", "37", "38", "39", "40", "41"];

export function sizesFor(category, gender) {
  if (category === "shoes") return gender === "women" ? SHOES_W : SHOES_M;
  if (category === "socks") return ["36-40", "41-45"];
  if (category === "cap" || category === "bag") return ["یک‌سایز"];
  return gender === "women" ? CLOTH_W : CLOTH;
}

export const FEATURES = {
  tshirt: ["پارچه‌ی دوفیس خنک‌کننده", "دوخت تخت بدون ساییدگی", "برچسب‌ بدون خارش پشت یقه"],
  polo: ["بافت پیکه ضدچروک", "یقه‌ی مقاوم با حفظ فرم", "مناسب باشگاه و بیرون"],
  longsleeve: ["لایه‌ی میانی سبک برای هوای سرد", "سرانگشتی برای گرمای بیشتر", "بازتاب‌دهنده در پشت"],
  hoodie: ["فلیس نرم دورو", "جیب کانگورویی عمیق", "کلاه سه‌تکه با بند محکم"],
  leggings: ["کمر بلند با کشسانی چهارطرفه", "جیب مخفی برای موبایل", "ضد‌شفافیت در حالت اسکات"],
  shorts: ["آستر توری داخلی", "کش کمر با بند", "جیب زیپ‌دار کناری"],
  shoes: ["کفی دوچگالی با برگشت انرژی", "رویه‌ی توری تنفس‌پذیر", "زیره‌ی ضدلغزش"],
  socks: ["پنجه و پاشنه‌ی تقویت‌شده", "قوس‌دار با نگه‌داری عالی", "الیاف ضدبو"],
  cap: ["پارچه‌ی خشک‌شونده", "بند تنظیم پشت", "نوار عرق‌گیر داخلی"],
  bag: ["فضای مجزا برای کفش", "جیب ضدآب برای وسایل خیس", "بند شانه‌ی نرم و قابل تنظیم"],
};

export const DESC = {
  tshirt: "تی‌شرتی که از تمرین اول تا آخر کنارته؛ سبک، خنک و بدون چسبیدن به بدن.",
  polo: "پولوشرتی برای کسی که از زمین ورزش مستقیم می‌رود سر قرار.",
  longsleeve: "لایه‌ی دوم برای صبح‌های سرد. چسبان، سبک و آماده‌ی حرکت.",
  hoodie: "هودی‌ای که بعد از تمرین هم از تنت درش نمی‌آوری؛ نرم، گرم و سبک.",
  leggings: "لگینگی که با تو می‌دود، می‌پرد و زانو می‌زند و جایش را عوض نمی‌کند.",
  shorts: "شلوارکی برای روزهایی که فقط یک چیز مهم است: سرعت.",
  shoes: "کفشی که کیلومترها را کوتاه می‌کند. سبک، فنری و پایدار.",
  socks: "جورابی که نمی‌لغزد، نمی‌چروکد و بو نمی‌گیرد.",
  cap: "کلاه سبکی که آفتاب را از صورتت دور می‌کند و عرق را از چشمت.",
  bag: "کیفی که کل تمرینت را در خودش جا می‌دهد؛ از کفش تا شیکر.",
};

let n = 0;
function p(slug, name, gender, category, activity, colors, price, extra = {}) {
  n += 1;
  const sizes = sizesFor(category, gender);
  // «تمام‌شدن» موجودی برای بعضی سایزها، به‌صورت ثابت (قابل پیش‌بینی برای ارائه)
  const soldOut = sizes.filter((_, i) => (n * 7 + i * 3) % 11 === 0 && sizes.length > 2);
  return {
    id: n,
    slug,
    name,
    gender,
    category,
    activity,
    colors,
    price,
    old: extra.old || null,
    tag: extra.tag || null,
    rating: extra.rating || 4.6,
    reviews: extra.reviews || 40 + n * 7,
    sizes,
    soldOut,
    stats: extra.stats || [78, 84, 70],
    desc: DESC[category],
    features: FEATURES[category],
  };
}

export const products = [
  p("flex-tee-men", "تی‌شرت فلکس مردانه", "men", "tshirt", ["run", "gym"], ["black", "white", "red", "lime"], 790000, { tag: "new", stats: [72, 90, 88] }),
  p("flex-polo-men", "پولوشرت فلامنت مردانه", "men", "polo", ["daily", "gym"], ["black", "navy", "white"], 591000, { old: 1690000, tag: "sale", rating: 4.8, stats: [60, 82, 66] }),
  p("raglan-tee-men", "تی‌شرت رگلان فلامنت", "men", "tshirt", ["gym", "daily"], ["gray", "black", "sand"], 1180000, { old: 1690000, tag: "sale" }),
  p("pulse-long-men", "آستین‌بلند پالس", "men", "longsleeve", ["run"], ["black", "olive", "blue"], 1350000, { tag: "new", stats: [80, 78, 74] }),
  p("storm-hoodie-men", "هودی استورم", "men", "hoodie", ["daily", "gym"], ["black", "gray", "red"], 2290000, { tag: "best", rating: 4.9, stats: [55, 60, 40] }),
  p("sprint-short-men", "شلوارک اسپرینت", "men", "shorts", ["run"], ["black", "navy", "lime"], 880000, { tag: "best", stats: [70, 94, 95] }),
  p("grip-tight-men", "لگینگ مردانه گریپ", "men", "leggings", ["gym", "run"], ["black", "gray"], 1490000, { stats: [92, 80, 70] }),
  p("zoom-run-men", "کفش دویدن زوم", "men", "shoes", ["run"], ["white", "black", "red", "blue"], 4850000, { tag: "new", rating: 4.9, stats: [66, 86, 80] }),
  p("trail-run-men", "کفش تریل بلیزر", "men", "shoes", ["run", "daily"], ["olive", "black"], 5390000, { stats: [50, 70, 58] }),
  p("lift-tee-men", "تی‌شرت لیفت جذب", "men", "tshirt", ["gym"], ["black", "navy", "red"], 960000, { old: 1250000, tag: "sale", stats: [85, 76, 74] }),

  p("flow-bra-women", "نیم‌تنه‌ی فلو", "women", "tshirt", ["yoga", "gym"], ["pink", "black", "sand"], 690000, { tag: "new", stats: [90, 82, 90] }),
  p("air-tee-women", "تی‌شرت ایر زنانه", "women", "tshirt", ["run", "daily"], ["white", "lime", "pink", "black"], 820000, { stats: [70, 92, 90] }),
  p("seamless-legging-women", "لگینگ بدون درز سیم‌لس", "women", "leggings", ["yoga", "gym"], ["black", "olive", "navy", "pink"], 1620000, { tag: "best", rating: 4.9, stats: [96, 84, 82] }),
  p("rise-legging-women", "لگینگ کمربلند رایز", "women", "leggings", ["gym", "run"], ["black", "red", "gray"], 1390000, { old: 1790000, tag: "sale", stats: [90, 80, 76] }),
  p("breeze-short-women", "شلوارک بریز", "women", "shorts", ["run", "yoga"], ["black", "lime", "blue"], 750000, { stats: [76, 92, 94] }),
  p("cloud-hoodie-women", "هودی کلاود", "women", "hoodie", ["daily", "yoga"], ["sand", "pink", "black"], 2150000, { tag: "new", stats: [58, 62, 42] }),
  p("form-long-women", "آستین‌بلند فرم", "women", "longsleeve", ["yoga", "run"], ["white", "black", "olive"], 1240000, { stats: [86, 80, 78] }),
  p("glide-run-women", "کفش دویدن گلاید", "women", "shoes", ["run"], ["white", "pink", "black"], 4590000, { tag: "best", rating: 4.8, stats: [68, 88, 82] }),
  p("studio-polo-women", "پولوشرت استودیو", "women", "polo", ["daily"], ["white", "navy", "sand"], 980000, { stats: [62, 80, 68] }),

  p("aren-cap", "کلاه ران آرن", "unisex", "cap", ["run", "daily"], ["black", "red", "white", "lime"], 420000, { stats: [30, 80, 90] }),
  p("grip-sock", "جوراب گریپ (بسته‌ی سه‌تایی)", "unisex", "socks", ["run", "gym", "daily"], ["white", "black", "gray"], 360000, { old: 480000, tag: "sale", stats: [60, 88, 90] }),
  p("lap-sock", "جوراب مچی لپ", "unisex", "socks", ["run", "gym"], ["white", "black", "red"], 290000, { stats: [55, 90, 94] }),
  p("duffel-35", "کیف باشگاه دافل ۳۵", "unisex", "bag", ["gym", "daily"], ["black", "navy", "olive"], 1790000, { tag: "best", stats: [35, 40, 50] }),
  p("sling-bag", "کیف کراس اسلینگ", "unisex", "bag", ["run", "daily"], ["black", "red", "sand"], 890000, { tag: "new", stats: [30, 50, 80] }),
  p("daily-sneaker", "کفش اسنیکر دیلی", "unisex", "shoes", ["daily"], ["white", "black", "sand"], 3990000, { stats: [45, 70, 62] }),
];

// ----- توابع «بک‌اندنما»؛ همین امضا را بعداً با دیتابیس عوض کنید -----
export const allProducts = () => products;
export const getProduct = (slug) => products.find((x) => x.slug === slug) || null;

export function relatedTo(product, limit = 4, list = products) {
  const same = list.filter((x) => x.id !== product.id && x.activity.some((a) => product.activity.includes(a)));
  const rest = list.filter((x) => x.id !== product.id && !same.includes(x));
  return [...same, ...rest].slice(0, limit);
}

export function filterProducts({ q = "", gender = "all", category = "", activity = "", sale = false } = {}, list = products) {
  const term = q.trim();
  return list.filter((x) => {
    if (term && !x.name.includes(term) && !(CATEGORIES.find((c) => c.id === x.category)?.label || "").includes(term)) return false;
    if (gender !== "all" && x.gender !== gender && x.gender !== "unisex") return false;
    if (category && x.category !== category) return false;
    if (activity && !x.activity.includes(activity)) return false;
    if (sale && !x.old) return false;
    return true;
  });
}

export const categoryLabel = (id) => CATEGORIES.find((c) => c.id === id)?.label || "";
export const percentOff = (x) => (x.old ? Math.round((1 - x.price / x.old) * 100) : 0);
