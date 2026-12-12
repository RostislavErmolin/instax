/* === Стоимость кадров. Mini — базовый тариф, Square на 30 ₽ дороже за кадр. === */
const FRAMES_MINI = {0:0, 10:1700, 20:3300, 30:4800, 40:6200, 50:7500, 60:8700, 70:9800, 80:10800, 90:11700, 100:12500, 110:13750, 120:15000, 130:16250, 140:17500, 150:18750, 160:20000, 170:21250, 180:22500, 190:23750, 200:25000, 210:26250, 220:27500, 230:28750, 240:30000, 250:31250, 260:32500, 270:33750, 280:35000, 290:36250, 300:37500};
const BOOKING = 350;
const MAX_FRAMES = 1000;
const FRAMES_STEP = 10;
const FRAME_PRICE_INCREASE = 20;
const DATA = {
  mini9:      {name:"Instax Mini 9", short:"Mini 9", steps:[400,800,1200,1600], extra:300, dep:3000, format:"mini"},
  mini11:     {name:"Instax Mini 11", short:"Mini 11", steps:[500,1000,1500,2000], extra:400, dep:4000, format:"mini"},
  mini12:     {name:"Instax Mini 12", short:"Mini 12", steps:[600,1200,1800,2400], extra:500, dep:5000, format:"mini", stock:2},
  link3:      {name:"Instax Mini Link 3", short:"Mini Link 3", steps:[1400,2800,4200,5600], extra:700, dep:7000, format:"mini"},
  mini13:     {name:"Instax Mini 13", short:"Mini 13", steps:[700,1400,2100,2800], extra:600, dep:6000, format:"mini"},
  "evo-black":{name:"Instax Mini Evo · чёрная", short:"Mini Evo · чёрная", steps:[2800,5600,8400,11200], extra:2700, dep:9000, format:"mini"},
  "evo-brown":{name:"Instax Mini Evo · коричневая", short:"Mini Evo · коричневая", steps:[2800,5600,8400,11200], extra:2700, dep:9000, format:"mini"},
  sq1:        {name:"Instax SQ1", short:"Instax SQ1", steps:[1200,2400,3600,4800], extra:1100, dep:7000, format:"square"},
  rekam:      {name:"Rekam iLook-735", short:"Rekam iLook-735", steps:[800,1600,2400,3200], extra:700, dep:3000},
  sony:       {name:"Sony Cyber-shot", short:"Sony Cyber-shot", steps:[1000,2000,3000,4000], extra:900, dep:4000}
};
let days = 2;
const selected = {};
const frames = {mini:0, square:0};

const fmt = n => Math.round(n).toLocaleString("ru-RU").replace(/ /g,"\u00a0") + "\u00a0₽";
const wordDays = n => (n % 10 === 1 && n % 100 !== 11) ? "сутки" : "суток";
const wordDevices = n => n % 10 === 1 && n % 100 !== 11 ? "устройство" : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "устройства" : "устройств");
const priceFor = (device, count) => count <= 4 ? device.steps[count - 1] : device.steps[3] + Math.max(0, count - 5) * device.extra;
const $ = id => document.getElementById(id);
const countSelected = () => Object.values(selected).reduce((sum, count) => sum + count, 0);
const activeFormats = () => new Set(Object.keys(selected).filter(key => selected[key] > 0).map(key => DATA[key].format).filter(Boolean));
const miniFilmPrice = amount => amount <= 300
  ? (FRAMES_MINI[amount] || 0)
  : FRAMES_MINI[300] + ((amount - 300) / FRAMES_STEP) * 1250;
const filmPrice = (format, amount) => miniFilmPrice(amount) + amount * (FRAME_PRICE_INCREASE + (format === "square" ? 40 : 0));

function renderDevices(){
  const list = $("selected-devices");
  list.replaceChildren();
  const keys = Object.keys(selected).filter(key => selected[key] > 0);
  if (!keys.length) {
    const empty = document.createElement("p");
    empty.className = "selected-empty";
    empty.textContent = "Выберите модели выше";
    list.append(empty);
  }
  keys.forEach(key => {
    const device = DATA[key];
    const row = document.createElement("div");
    row.className = "selected-device";
    const name = document.createElement("span");
    name.className = "selected-device-name";
    name.textContent = device.short;
    row.append(name);
    if (device.stock) {
      const quantity = document.createElement("div");
      quantity.className = "quantity-control";
      const minus = document.createElement("button");
      minus.type = "button"; minus.textContent = "−"; minus.setAttribute("aria-label", `Убрать ${device.short}`);
      minus.addEventListener("click", () => { if (selected[key] <= 1) delete selected[key]; else selected[key]--; render(); });
      const value = document.createElement("span");
      value.textContent = selected[key];
      const plus = document.createElement("button");
      plus.type = "button"; plus.textContent = "+"; plus.setAttribute("aria-label", `Добавить ${device.short}`);
      plus.disabled = selected[key] >= device.stock;
      plus.addEventListener("click", () => { selected[key] = Math.min(device.stock, selected[key] + 1); render(); });
      quantity.append(minus, value, plus);
      row.append(quantity);
    } else {
      const remove = document.createElement("button");
      remove.type = "button"; remove.className = "remove-device"; remove.textContent = "×";
      remove.setAttribute("aria-label", `Убрать ${device.short} из заказа`);
      remove.addEventListener("click", () => { delete selected[key]; render(); });
      row.append(remove);
    }
    list.append(row);
  });
  document.querySelectorAll("#seg-model button[data-model]").forEach(button => {
    const key = button.dataset.model;
    button.setAttribute("aria-pressed", String((selected[key] || 0) > 0));
    button.disabled = Boolean(DATA[key].stock && selected[key] >= DATA[key].stock);
  });
}

function renderFilm(format){
  const amount = frames[format];
  const total = filmPrice(format, amount);
  const id = format === "mini" ? "mini" : "square";
  const input = $("frames-" + id);
  if (document.activeElement !== input) input.value = amount;
  $("row-frames-" + id).classList.toggle("is-blank", amount === 0);
  $("l-frames-" + id + "-name").textContent = `Плёнка ${format === "mini" ? "Mini" : "Square"} · ${amount} кадров`;
  $("l-frames-" + id).textContent = fmt(total);
  const hint = $("frame-price-" + id);
  hint.classList.toggle("is-blank", amount === 0);
  hint.innerHTML = amount ? `<b>${fmt(total / amount)}</b> за кадр` : "&nbsp;";
  document.querySelector(`[data-own="${format}"]`).setAttribute("aria-pressed", String(amount === 0));
}

function render(){
  renderDevices();
  const formats = activeFormats();
  $("film-mini-field").classList.toggle("is-hidden", !formats.has("mini"));
  $("film-square-field").classList.toggle("is-hidden", !formats.has("square"));
  renderFilm("mini");
  renderFilm("square");

  let rent = 0, deposit = 0;
  Object.entries(selected).forEach(([key, count]) => {
    rent += priceFor(DATA[key], days) * count;
    deposit += DATA[key].dep * count;
  });
  const miniFilm = formats.has("mini") ? filmPrice("mini", frames.mini) : 0;
  const squareFilm = formats.has("square") ? filmPrice("square", frames.square) : 0;
  const filmTotal = miniFilm + squareFilm;
  const total = rent + filmTotal + (countSelected() ? BOOKING : 0);

  $("l-model").textContent = `Аренда техники · ${countSelected()} ${wordDevices(countSelected())} · ${days} ${wordDays(days)}`;
  $("l-rent").textContent = fmt(rent);
  $("row-booking").classList.toggle("is-blank", countSelected() === 0);
  $("l-booking").textContent = fmt(countSelected() ? BOOKING : 0);
  $("row-frames-mini").classList.toggle("is-blank", !miniFilm);
  $("row-frames-square").classList.toggle("is-blank", !squareFilm);
  $("l-total").textContent = fmt(total);
  $("l-dep").textContent = fmt(deposit);
  $("l-grand").textContent = fmt(total + deposit);
  $("days-word").textContent = wordDays(days);
}

document.querySelectorAll("#seg-model button[data-model]").forEach(button => button.addEventListener("click", () => {
  const key = button.dataset.model;
  const device = DATA[key];
  if (device.stock) {
    selected[key] = Math.min(device.stock, (selected[key] || 0) + 1);
  } else if (selected[key]) {
    delete selected[key];
  } else {
    selected[key] = 1;
  }
  render();
}));

["mini", "square"].forEach(format => {
  const input = $("frames-" + format);
  const setFrames = amount => { frames[format] = Math.min(MAX_FRAMES, Math.max(0, Math.round(amount / FRAMES_STEP) * FRAMES_STEP)); render(); };
  input.addEventListener("input", event => {
    const value = parseInt(event.target.value, 10);
    if (!Number.isNaN(value)) setFrames(value);
  });
  input.addEventListener("blur", () => { input.value = frames[format]; });
  document.querySelectorAll(`[data-frame-step="${format}"]`).forEach(button => button.addEventListener("click", () => setFrames(frames[format] + Number(button.dataset.step))));
  document.querySelector(`[data-own="${format}"]`).addEventListener("click", () => setFrames(0));
});

const daysInput = $("days");
daysInput.addEventListener("input", event => {
  const value = parseInt(event.target.value, 10);
  if (!Number.isNaN(value)) { days = Math.min(60, Math.max(1, value)); render(); }
});
daysInput.addEventListener("blur", () => { daysInput.value = days; });
$("d-minus").addEventListener("click", () => { days = Math.max(1, days - 1); daysInput.value = days; render(); });
$("d-plus").addEventListener("click", () => { days = Math.min(60, days + 1); daysInput.value = days; render(); });

render();

const evoPhoto = document.querySelector("[data-evo-photo]");
if (evoPhoto) {
  const evoSource = evoPhoto.querySelector("[data-evo-source]");
  const evoImage = evoPhoto.querySelector("[data-evo-image]");
  const evoButtons = [...document.querySelectorAll(".evo-controls [data-evo-base]")];
  const evoBadge = document.querySelector("[data-evo-badge]");
  let selectedEvoColor = 0;
  const selectEvoColor = index => {
    selectedEvoColor = (index + evoButtons.length) % evoButtons.length;
    const button = evoButtons[selectedEvoColor];
    const base = button.dataset.evoBase;
    evoSource.srcset = base + "-600.webp 600w, " + base + ".webp 1200w";
    evoImage.srcset = base + "-600.jpg 600w, " + base + ".jpg 1200w";
    evoImage.src = base + ".jpg";
    evoImage.alt = button.dataset.evoAlt;
    evoPhoto.dataset.evoActive = selectedEvoColor === 0 ? "black" : "brown";
    evoBadge.textContent = "Mini · " + button.dataset.evoColor;
    evoButtons.forEach((item, itemIndex) => item.setAttribute("aria-pressed", String(itemIndex === selectedEvoColor)));
  };
  evoButtons.forEach((button, index) => button.addEventListener("click", () => selectEvoColor(index)));
  let swipeStartX = null;
  evoPhoto.addEventListener("pointerdown", event => { if (event.pointerType === "touch") swipeStartX = event.clientX; }, {passive:true});
  evoPhoto.addEventListener("pointerup", event => {
    if (swipeStartX === null) return;
    const distance = event.clientX - swipeStartX;
    swipeStartX = null;
    if (Math.abs(distance) >= 40) selectEvoColor(selectedEvoColor + (distance < 0 ? 1 : -1));
  }, {passive:true});
  evoPhoto.addEventListener("pointercancel", () => { swipeStartX = null; }, {passive:true});
}
