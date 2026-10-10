export const site = {
  name: "Aren Wear",
  title: "فروشگاه لباس ورزشی آرن",
  tagline: "MOVE & OUTRUN",
  phone: { display: "۰۳۱-۹۱۰۹۰۰۰۲", tel: "+983191090002" },
};

export const branches = [
  { name: "مجتمع آیینه‌شهر", place: "اصفهان، چهارباغ بالا، آیینه‌شهر، طبقه‌ی همکف", q: "Aren Wear آیینه شهر چهارباغ بالا اصفهان" },
  { name: "مجتمع فیروزه", place: "اصفهان، چهارباغ بالا، مجتمع فیروزه، طبقه‌ی همکف", q: "Aren Wear مجتمع فیروزه چهارباغ بالا اصفهان" },
  { name: "فدک مال", place: "اصفهان، فدک مال، طبقه‌ی اول، پلاک C1-57", q: "Aren Wear فدک مال اصفهان" },
  { name: "خاقانی", place: "اصفهان، حکیم نظامی، خاقانی، بین افشین و چمن (محله‌ی مارنان)", q: "Aren Wear خاقانی حکیم نظامی اصفهان" },
];

export const mapUrl = (q) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
