const $ = (s) => document.querySelector(s),
  I = (k) => icons[k],
  nav = $("nav"),
  modal = $("dialog"),
  main = $("main");
const key = "famor-demo-1";
let d = {
  en: false,
  bag: {},
  likes: {},
  orders: [],
  name: "",
  note: "",
  memo: "",
  take: false,
  reward: false,
};
try {
  Object.assign(d, JSON.parse(localStorage.getItem(key)));
} catch {}
let cat = 0,
  q = "",
  search = false,
  page,
  timer,
  installPrompt;
const t = (fa, en) => (d.en ? en : fa),
  n = (x) => x.toLocaleString(t("fa-IR", "en-US")),
  money = (x) => n(x * 1000) + " <small>" + t("تومان", "toman") + "</small>";
const esc = (x) =>
  String(x)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
const routes = ["menu", "basket", "club", "points", "profile"],
  symbols = ["coffee", "shopping-bag", "users-round", "gift", "user-round"];
const labels = () =>
  t(
    ["منو", "سبد", "باشگاه", "امتیاز", "پروفایل"],
    ["Menu", "Basket", "Club", "Points", "Profile"],
  );
const products = [
  [
    "brew",
    1,
    240,
    "قهوه دمی دونفره",
    "Pour-over for two",
    "قوری قهوه با دو کوکی",
    "A carafe and two cookies",
    "coffee",
  ],
  [
    "almond",
    3,
    165,
    "کروسان بادام",
    "Almond croissant",
    "خمیر کره‌ای با پرک بادام",
    "Buttery layers, flaked almonds",
    "pastry",
  ],
  [
    "ice",
    2,
    120,
    "کُن یِلو",
    "Con Hielo",
    "اسپرسو روی یخ",
    "Espresso over ice",
    "hielo",
  ],
  [
    "butter",
    3,
    125,
    "کروسان کره‌ای",
    "Butter croissant",
    "لایه‌های ترد و طلایی",
    "Flaky, golden layers",
    "pastry",
  ],
  [
    "siphon",
    1,
    210,
    "قهوه سایفون",
    "Siphon coffee",
    "دم‌آوری با سایفون شیشه‌ای",
    "Brewed in a glass siphon",
    "bar",
  ],
  [
    "roll",
    3,
    145,
    "رول دارچین",
    "Cinnamon roll",
    "خمیر پیچیده با دارچین",
    "A swirl of cinnamon",
    "pastry",
  ],
];
const title = (i) => products[i][d.en ? 4 : 3],
  desc = (i) => products[i][d.en ? 6 : 5],
  img = (k) => "a/" + k + ".webp";
const count = () => Object.values(d.bag).reduce((a, b) => a + b, 0),
  points = () =>
    30 + d.orders.reduce((v, o) => v + 10 - (o.reward ? 50 : 0), 0);
const badge = (v) => (v ? `<b class="badge">${n(v)}</b>` : "");
const round = (icon, action, label, style = "", extra = "") =>
  `<button class="round ${style}" aria-label="${label}" onclick="${action}">${I(icon)}${extra}</button>`;
const btn = (label, action, style = "cta") =>
  `<button class="${style}" onclick="${action}">${label}</button>`;
const go = (k) => (location.hash = k);
function toast(msg) {
  $("output").textContent = msg;
  clearTimeout(timer);
  timer = setTimeout(() => ($("output").textContent = ""), 1900);
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(d));
  } catch {
    toast(t("ذخیره در مرورگر ممکن نیست", "Browser storage unavailable"));
  }
}
function update() {
  save();
  render();
}
function sheet(content) {
  modal.innerHTML = `<div class="stack"><div class="row"><img width="78" src="a/logo.svg" alt="Famor">${round("x", "modal.close()", t("بستن", "Close"))}</div>${content}</div>`;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
function render() {
  let root = document.documentElement;
  root.dir = t("rtl", "ltr");
  root.lang = t("fa", "en");
  document.title = "FAMOR · " + labels()[page];
  $("header").innerHTML =
    btn(I("globe") + t("EN", "فارسی"), "d.en=!d.en;update()", "pill") +
    btn('<img src="a/logo.svg" alt="Famor">', "go('menu')", "brand") +
    round("shopping-bag", "go('basket')", labels()[1], "", badge(count()));
  let order = d.en ? routes : [...routes].reverse();
  nav.style.setProperty("--i", order.indexOf(routes[page]));
  order.forEach((k, j) => {
    let i = routes.indexOf(k),
      el =
        nav.children[j + 1] ||
        nav.appendChild(document.createElement("button"));
    el.onclick = () => go(k);
    el.className = i === page ? "active" : "";
    el.dir = root.dir;
    el.setAttribute("aria-label", labels()[i]);
    el.setAttribute("aria-current", i === page ? "page" : "false");
    if (!el.children.length) el.innerHTML = "<i></i><span><b></b></span>";
    el.firstChild.innerHTML = I(symbols[i]) + (i === 1 ? badge(count()) : "");
    el.lastChild.firstChild.textContent = labels()[i];
  });
  $("footer").innerHTML =
    t(
      "نسخهٔ نمایشی · منو، قیمت‌ها و امتیازها نمونه‌اند.",
      "Demo · Sample menu, prices and points.",
    ) + "<b>ALPHA AGENCY</b>";
  main.className = page ? "stack" : "";
  main.innerHTML = [menu, basket, club, rewards, profile][page]();
}
function hours() {
  sheet(
    `<h2>${t("ساعت کاری", "Opening hours")}</h2><p>${t("هر روز از ۷ صبح تا ۱۱ شب", "Daily from 7 am to 11 pm")}</p><img class="poster" src="a/hours.webp" alt=""><img class="photo" src="a/guest.webp" alt="">`,
  );
}
function menu() {
  const cats = t(
    ["همه", "قهوه گرم", "قهوه سرد", "شیرینی"],
    ["All", "Hot coffee", "Iced", "Bakery"],
  );
  return `<section class="frame"><div class="hero"><img src="a/bar.webp" alt=""><div><h1>${t("قهوه خوب<br>حال خوب", "Good coffee<br>Good mood")}</h1><svg class="stroke" viewBox="0 0 130 14"><path d="M3 10 Q40 0 126 5 Q80 4 31 12" fill="none" stroke="#efaa69" stroke-width="3" stroke-linecap="round"/></svg>${btn(t("دمی دونفره", "Pour-over") + I("arrow-up-right"), "detail(0)", "pill")}</div></div></section>
<div class="line"><div><h2>${t("منوی فامور", "Our menu")}</h2>${btn(I("clock-3") + t("هر روز · ۷ تا ۲۳", "Daily · 7 am – 11 pm"), "hours()", "hours")}</div><div class="tools">${round("heart", "filter(cat===4?0:4)", t("علاقه‌مندی‌ها", "Favourites"), cat === 4 ? "on" : "")}${round(search ? "x" : "search", "toggleSearch()", t("جستجو", "Search"), search ? "on" : "")}</div></div>
${search ? `<input type="search" id="query" placeholder="${t("جستجو در منو", "Search menu")}" value="${esc(q)}" oninput="q=this.value;$('#list').innerHTML=list()">` : ""}
<div class="filters">${cats.map((v, i) => btn(I(["layout-grid", "coffee", "glass-water", "croissant"][i]) + v, "filter(" + i + ")", i === cat ? "sel" : "")).join("")}</div>
<div id="list">${list()}</div>`;
}
function filter(i) {
  cat = i;
  q = "";
  render();
}
function toggleSearch() {
  search = !search;
  filter(0);
  if (search) $("#query").focus();
}
function empty(icon, msg) {
  return `<div class="box center">${I(icon)}<h3>${msg}</h3>${btn(t("دیدن منو", "Browse menu"), "cat=0;q='';search=false;go('menu');render()")}</div>`;
}
function list() {
  let items = products
    .map((p, i) =>
      (!cat || cat === p[1] || (cat === 4 && d.likes[i])) &&
      p
        .slice(3, 7)
        .join(" ")
        .toLowerCase()
        .replace(/[ً-ْ]/g, "")
        .includes(q.trim().toLowerCase().replace(/[ً-ْ]/g, ""))
        ? `<article class="item"><button class="details" onclick="detail(${i})"><span class="thumb"><img src="${img(p[0])}" alt=""></span><span><strong>${title(i)}</strong><span class="desc">${desc(i)}</span><span class="price">${money(p[2])}</span></span></button>${round("plus", "add(" + i + ",1)", t("افزودن ", "Add ") + title(i), "add", badge(d.bag[i]))}</article>`
        : "",
    )
    .join("");
  return items
    ? '<div class="grid">' + items + "</div>"
    : empty(
        cat === 4 ? "heart" : "search",
        cat === 4 && !q
          ? t(
              "قلب کنار نام هر آیتم را بزنید",
              "Tap the heart in an item’s details",
            )
          : t("موردی پیدا نشد", "No matches"),
      );
}
function detail(i) {
  let p = products[i];
  sheet(
    `<img class="photo" style="object-fit:contain" src="${img(p[7])}" alt=""><div class="row"><h2>${title(i)}</h2>${round("heart", `d.likes[${i}]=!d.likes[${i}];update();detail(${i})`, t("علاقه‌مندی", "Favourite"), d.likes[i] ? "on liked" : "")}</div><p>${desc(i)}</p>${btn(t("افزودن به سبد", "Add to basket") + " · " + money(p[2]), "modal.close();add(" + i + ",1)", "cta full")}`,
  );
}
function add(i, delta) {
  d.bag[i] = (d.bag[i] || 0) + delta;
  if (d.bag[i] <= 0) delete d.bag[i];
  update();
  if (page === 0) toast(t("به سبد اضافه شد", "Added to basket"));
}
const mode = (v) => (v ? t("بیرون‌بر", "Takeaway") : t("داخل کافه", "Dine in"));
const total = () =>
  Object.entries(d.bag).reduce((v, [i, c]) => v + c * products[i][2], 0) -
  (d.reward ? 50 : 0);
function basket() {
  let head = "<h1>" + t("سبد سفارش", "Your basket") + "</h1>";
  if (!count())
    return (
      head + empty("shopping-bag", t("سبدتان خالی است", "Your basket is empty"))
    );
  return (
    head +
    Object.entries(d.bag)
      .map(
        ([i, c]) =>
          `<div class="box"><div class="row"><h3>${title(i)}</h3><span class="price">${money(products[i][2] * c)}</span></div><div class="row"><img style="border-radius:50%" width="60" src="${img(products[i][0])}" alt=""><div class="step">${round(c === 1 ? "trash-2" : "minus", "add(" + i + ",-1)", t("کم کردن", "Remove one"))}<b>${n(c)}</b>${round("plus", "add(" + i + ",1)", t("افزودن", "Add one"))}</div></div></div>`,
      )
      .join("") +
    `<div class="box"><div class="filters" style="margin:0">${[false, true].map((v) => btn(mode(v), "d.take=" + v + ";update()", v === d.take ? "sel" : "")).join("")}</div><label>${t("توضیحات سفارش", "Order note")}<textarea maxlength="200" oninput="d.note=this.value;save()">${esc(d.note)}</textarea></label>${points() >= 50 ? rewardButton() : ""}<div class="row"><b>${t("جمع کل", "Total")}</b><b>${money(total())}</b></div><p>${t("این سفارش فقط در مرورگر شما ثبت می‌شود. پرداختی انجام نمی‌شود.", "Saved in this browser only. No payment or order is sent.")}</p>${btn(t("ثبت سفارش آزمایشی", "Place demo order"), "checkout()", "cta full")}</div>`
  );
}
function checkout() {
  if (!count()) return;
  d.orders.unshift({
    bag: d.bag,
    total: total(),
    take: d.take,
    note: d.note,
    reward: d.reward,
    date: Date.now(),
  });
  d.bag = {};
  d.reward = false;
  d.note = "";
  update();
  sheet(
    `<div class="box center">${I("check")}<h2>${t("سفارش آزمایشی ثبت شد", "Demo order saved")}</h2><p>${t("۱۰ امتیاز گرفتید", "You earned 10 points")}</p>${btn(t("دیدن سفارش‌ها", "View orders"), "modal.close();go('profile')")}</div>`,
  );
}

const guest = () => esc(d.name) || t("مهمان فامور", "Famor guest");
function club() {
  let purchases = products.map((p, i) =>
    d.orders.reduce((v, o) => v + (o.bag[i] || 0), 0),
  );
  return `<h1>${t("باشگاه فامور", "Famor Club")}</h1><div class="box member"><img src="a/logo.svg" alt=""><h2>${guest()}</h2><b>${n(points())} ${labels()[3]}</b></div>
${btn(I("gift") + t("دیدن جایزه", "See reward"), "go('points')", "pill full")}
<div class="box"><h2>${t("پرونده مشتری", "Customer record")} · CRM</h2><p>${t("نمای مدیر · فقط اطلاعات آزمایشی همین مرورگر", "Manager preview · demo data from this browser only")}</p>
${pair(t("سفارش‌ها", "Orders"), n(d.orders.length))}
${pair(t("مجموع خرید", "Total spend"), money(d.orders.reduce((v, o) => v + o.total, 0)))}
${d.orders.length ? pair(t("بیشترین سفارش", "Most ordered"), title(purchases.indexOf(Math.max(...purchases)))) + pair(t("آخرین سفارش", "Last order"), date(d.orders[0])) : ""}
<label>${t("یادداشت مشتری", "Customer notes")}<textarea maxlength="300" oninput="d.memo=this.value;save()">${esc(d.memo)}</textarea></label>
${btn(t("پروفایل و سابقه سفارش", "Profile and order history"), "go('profile')", "pill")}</div>`;
}
const pair = (a, b) => `<div class="row"><p>${a}</p><b>${b}</b></div>`;
const date = (o) => new Date(o.date).toLocaleDateString(t("fa-IR", "en-GB"));
function rewardButton() {
  return btn(
    d.reward
      ? t("حذف تخفیف ۵۰ هزار تومانی", "Remove 50,000 discount")
      : t("استفاده از ۵۰ امتیاز", "Use 50 points"),
    "d.reward=!d.reward;update();if(d.reward)go(count()?'basket':'menu')",
    d.reward ? "pill on" : "cta",
  );
}
function rewards() {
  let v = points();
  return `<h1>${t("امتیازهای من", "My points")}</h1><div class="box"><h2>${n(v)} ${labels()[3]}</h2><div class="stamps">${Array.from({ length: 5 }, (_, i) => `<i class="${v >= 10 * (i + 1) ? "earned" : ""}">${I("coffee")}</i>`).join("")}</div><p>${t("هر سفارش آزمایشی ۱۰ امتیاز دارد. با ۵۰ امتیاز، ۵۰ هزار تومان از سفارش بعدی کم کنید.", "Earn 10 points per demo order. Spend 50 points for 50,000 toman off your next order.")}</p>${v >= 50 ? rewardButton() : pair(t("تا جایزه بعدی", "Points to go"), n(50 - v))}</div>
<div class="box"><h2>${t("گردش امتیاز", "Activity")}</h2>${d.orders.map((o, j) => pair(orderName(j), '<bdi dir="ltr">+' + n(10) + (o.reward ? " / −" + n(50) : "") + "</bdi>")).join("")}${pair(t("هدیه شروع", "Welcome gift"), n(30))}</div>`;
}
const orderName = (j) => t("سفارش ", "Order ") + n(d.orders.length - j);
function profile() {
  return `<h1>${labels()[4]}</h1><div class="box"><label>${t("نام نمایشی", "Display name")}<input maxlength="32" value="${esc(d.name)}" placeholder="${guest()}" oninput="d.name=this.value.trim();save()"></label><p>${t("تغییرات در همین مرورگر ذخیره می‌شوند. از اطلاعات واقعی استفاده نکنید.", "Changes save in this browser. Use sample information only.")}</p>
${btn(I("heart") + t("علاقه‌مندی‌ها", "Favourites"), "cat=4;q='';go('menu')", "pill")}
${matchMedia("(display-mode: standalone)").matches || navigator.standalone ? "" : btn(I("download") + t("نصب فامور", "Install FAMOR"), "install()", "pill")}</div>
<h2>${t("سفارش‌های من", "Order history")}</h2>${
    d.orders
      .map(
        (o, j) =>
          `<div class="box">${pair(orderName(j), money(o.total))}<small>${date(o)} · ${mode(o.take)}</small><p>${Object.entries(
            o.bag,
          )
            .map(([i, c]) => title(i) + " × " + n(c))
            .join(
              "<br>",
            )}</p>${o.note ? "<p>" + esc(o.note) + "</p>" : ""}${o.reward ? pair(t("تخفیف", "Discount"), money(50)) : ""}${btn(t("افزودن دوباره به سبد", "Add items again"), "repeat(" + j + ")", "pill")}</div>`,
      )
      .join("") ||
    empty("receipt-text", t("هنوز سفارشی ندارید", "No orders yet"))
  }`;
}
function repeat(j) {
  for (let [i, c] of Object.entries(d.orders[j].bag))
    d.bag[i] = (d.bag[i] || 0) + c;
  save();
  go("basket");
}
addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  installPrompt = e;
});
function install() {
  if (installPrompt) {
    installPrompt.prompt();
    installPrompt = null;
    return;
  }
  sheet(
    "<h2>" +
      t("نصب فامور", "Install FAMOR") +
      "</h2><p>" +
      t(
        "در سافاری آیفون، Share و سپس Add to Home Screen را بزنید. در کروم اندروید از منوی مرورگر، نصب برنامه یا افزودن به صفحه اصلی را انتخاب کنید.",
        "On iPhone, open in Safari and choose Share → Add to Home Screen. In Chrome on Android, choose Install app or Add to Home screen from the menu.",
      ) +
      "</p>",
  );
}
let anchor = 0;
addEventListener(
  "scroll",
  () => {
    if (modal.open) return;
    let y = Math.max(
      0,
      Math.min(scrollY, document.documentElement.scrollHeight - innerHeight),
    );
    if (y < 38 || Math.abs(y - anchor) > 12) {
      nav.classList.toggle("mini", y > 38 && y > anchor);
      anchor = y;
    }
  },
  { passive: true },
);
function route() {
  if (modal.open) modal.close();
  page = Math.max(0, routes.indexOf(location.hash.slice(1)));
  render();
  scrollTo(0, 0);
  anchor = 0;
  nav.classList.remove("mini");
  if (!matchMedia("(prefers-reduced-motion:reduce)").matches)
    main.animate(
      [
        { opacity: 0.45, transform: "translateY(5px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 230 },
    );
}
history.scrollRestoration = "manual";
addEventListener("hashchange", route);
route();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js");
