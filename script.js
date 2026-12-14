// ---------------------------------------------------------------
// 02 Миний аялал — картууд энэ массиваас үүснэ (HTML-д гараар бичээгүй)
// ---------------------------------------------------------------
const journey = [
  {
    step: '1',
    color: '#ff6b6b',
    title: 'HTML ба CSS',
    learned: 'Shop.mn-ийн хуудсанд CSS-ээ <head>-д холбож, .product-card, .btn-add-ыг загварчилсан. Барааг Grid-ээр 2 баганад, header-ийг Flexbox-оор зэрэгцүүлж, viewport ба media query-гээр утсанд тохируулсан.',
    code: '.product-list {\n  display: grid;\n  grid-template-columns: repeat(2, 1fr);\n  gap: 16px;\n}',
  },
  {
    step: '2',
    color: '#f59e0b',
    title: 'JavaScript',
    learned: 'DOM-ыг кодоор өөрчлөх, event сонсох, өгөгдлийг localStorage-д JSON болгож хадгалахыг сурсан.',
    code: "localStorage.setItem('list', JSON.stringify(list));",
  },
  {
    step: '3',
    color: '#3b82f6',
    title: 'React',
    learned: 'Интерфэйсийг жижиг компонентуудад хувааж, state өөрчлөгдөхөд дэлгэц өөрөө шинэчлэгддэгийг ойлгосон.',
    code: 'const [count, setCount] = useState(0);',
  },
  {
    step: '7',
    color: '#8b5cf6',
    title: 'Сервер тал',
    learned: 'Хөтчөөс ирсэн хүсэлтийг сервер хүлээн авч, хариу буцаадаг замыг өөрөө бичсэн. Routing хийж, байхгүй хаягт 404, буруу өгөгдөлд 400, амжилттай нэмэхэд 201 буцаадаг болгосон. Бараагаа GET, POST, PUT, DELETE-ээр удирддаг API гаргасан.',
    code: "app.post('/api/products', (req, res) => {\n  const { name, price } = req.body;\n  if (!name || price <= 0) {\n    return res.status(400).json({ error: 'Буруу өгөгдөл' });\n  }\n  res.status(201).json({ id: 3, name, price });\n});",
  },
  {
    step: '9',
    color: '#10b981',
    title: 'Deploy ба production',
    top: true,
    learned: 'Код зөвхөн миний компьютер дээр ажиллах биш, бусдад найдвартай хүрэх ёстойг ойлгосон. Нууц түлхүүрийг орчны хувьсагчид нууж, health check ба аюулгүй байдлын толгой нэмж, GitHub Actions-оор тест ногоон биш бол merge хийхгүй болгосон. Docker, лог, rolling update-ийг ч туршсан.',
    code: 'on: [push, pull_request]\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: npm ci && npm test',
  },
  {
    step: '12',
    color: '#ec4899',
    title: 'TypeScript',
    learned: 'Сагсны бараа ямар талбартайг interface-ээр тодорхойлж, cartTotal функцэд төрөл өгсөн. Төрөлгүй параметр any болдог тул хөрвүүлэгч алдааг ажиллуулахаас өмнө барьж өгдөг.',
    code: 'interface CartItem {\n  id: number; name: string;\n  price: number; quantity: number;\n}\nconst cartTotal = (items: CartItem[]): number =>\n  items.reduce((sum, item) => sum + item.price * item.quantity, 0);',
  },
];

const journeyList = document.getElementById('journey-list');
journey.forEach((item) => {
  const li = document.createElement('li');
  li.className = 'stop';
  li.style.setProperty('--c', item.color); // карт бүр өөрийн өнгөтэй

  const badge = document.createElement('span');
  badge.className = 'stop-badge';
  badge.textContent = item.step;
  badge.setAttribute('aria-hidden', 'true');

  const h3 = document.createElement('h3');
  h3.textContent = `${item.step}-р шат · ${item.title}`;

  const p = document.createElement('p');
  p.textContent = item.learned;

  const pre = document.createElement('pre');
  const code = document.createElement('code');
  code.textContent = item.code; // кодыг текст болгож харуулна
  pre.appendChild(code);

  li.append(badge);
  if (item.top) {
    li.classList.add('stop-top');
    const flag = document.createElement('span');
    flag.className = 'stop-flag';
    flag.textContent = 'Надад хамгийн их зүйл өгсөн шат';
    li.append(flag);
  }
  li.append(h3, p, pre);
  journeyList.appendChild(li);
});

// ---------------------------------------------------------------
// 05 Кофе хандив
// ---------------------------------------------------------------
const PRICE = 5000; // 1 кофе = 5,000₮
const STORAGE_KEY = 'coffee-supporters';

const form = document.getElementById('coffee-form');
const nameInput = document.getElementById('donor-name');
const messageInput = document.getElementById('donor-message');
const nameError = document.getElementById('name-error');
const donateBtn = document.getElementById('donate-btn');
const thanks = document.getElementById('thanks');
const list = document.getElementById('supporters');
const empty = document.getElementById('board-empty');
const total = document.getElementById('total');
const sizeButtons = document.querySelectorAll('.size');

let cups = 1;
const money = (n) => n.toLocaleString('en-US') + '₮';

// Supabase тохируулсан бол бүх зочин нэг жагсаалт харна (config.js).
// Тохируулаагүй бол зөвхөн энэ хөтчийн localStorage-д хадгална.
const SB_URL = (window.SUPABASE_URL || '').replace(/\/$/, '');
const SB_KEY = window.SUPABASE_ANON_KEY || '';
const useCloud = Boolean(SB_URL && SB_KEY);

// localStorage-оос уншина (алдаатай өгөгдөл байвал хоосон жагсаалтаар эхэлнэ)
function loadSupporters() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}
function saveSupporters(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

// Supabase-ийн мөрийг хуудасны хэлбэрт хөрвүүлнэ
const fromRow = (r) => ({ name: r.name, message: r.message || '', cups: r.cups, date: r.created_at });

async function fetchSupporters() {
  const res = await fetch(
    `${SB_URL}/rest/v1/supporters?select=name,message,cups,created_at&order=created_at.desc&limit=500`,
    { headers: { apikey: SB_KEY } },
  );
  if (!res.ok) throw new Error(`Supabase ${res.status}`);
  return (await res.json()).map(fromRow);
}

async function insertSupporter(entry) {
  const res = await fetch(`${SB_URL}/rest/v1/supporters`, {
    method: 'POST',
    headers: { apikey: SB_KEY, 'Content-Type': 'application/json', Prefer: 'return=representation' },
    body: JSON.stringify({ name: entry.name, message: entry.message, cups: entry.cups }),
  });
  if (!res.ok) throw new Error(`Supabase ${res.status}`);
  const [row] = await res.json();
  return fromRow(row);
}

let supporters = loadSupporters(); // Supabase-аас ирэх хүртэл сүүлд хадгалсныг харуулна

// Кофены хэмжээ сонгох: сонгосон товч тодорно (aria-pressed)
sizeButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    cups = Number(btn.dataset.cups);
    sizeButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    donateBtn.textContent = `Хандивлах · ${money(cups * PRICE)}`;
  });
});

function render() {
  list.replaceChildren();
  supporters.forEach((s) => {
    const li = document.createElement('li');

    const top = document.createElement('div');
    top.className = 'supporter-top';
    const name = document.createElement('strong');
    name.textContent = s.name; // хэрэглэгчийн бичсэн текст → зөвхөн textContent
    const amount = document.createElement('span');
    amount.className = 'pill';
    amount.textContent = `${'☕'.repeat(Math.min(s.cups, 4))} ${money(s.cups * PRICE)}`;
    top.append(name, amount);
    li.appendChild(top);

    if (s.message) {
      const msg = document.createElement('p');
      msg.textContent = s.message;
      li.appendChild(msg);
    }

    const time = document.createElement('time');
    time.dateTime = s.date;
    const d = new Date(s.date);
    time.textContent = `${d.getMonth() + 1}-р сарын ${d.getDate()}, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    li.appendChild(time);

    list.appendChild(li);
  });

  empty.hidden = supporters.length > 0;
  const totalCups = supporters.reduce((sum, s) => sum + s.cups, 0);
  total.textContent = `☕ ${totalCups} кофе · ${money(totalCups * PRICE)}`;
}

nameInput.addEventListener('input', () => {
  if (nameInput.value.trim()) {
    nameError.hidden = true;
    nameInput.removeAttribute('aria-invalid');
  }
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = nameInput.value.trim();
  if (!name) {
    nameError.hidden = false;
    nameInput.setAttribute('aria-invalid', 'true');
    nameInput.focus();
    return; // нэр хоосон бол илгээхгүй
  }

  let entry = { name, message: messageInput.value.trim(), cups, date: new Date().toISOString() };
  thanks.classList.remove('is-error');

  if (useCloud) {
    donateBtn.disabled = true;
    try {
      entry = await insertSupporter(entry);
    } catch {
      thanks.classList.add('is-error');
      thanks.textContent = 'Уучлаарай, хадгалж чадсангүй. Дахин оролдоно уу.';
      donateBtn.disabled = false;
      return;
    }
    donateBtn.disabled = false;
  }

  supporters = [entry, ...supporters];
  saveSupporters(supporters);
  render();

  thanks.textContent = `Баярлалаа, ${name}! ${cups} кофе маань намайг дахиад нэг шөнө код бичүүлэх нь ээ ☕`;
  form.reset();
  messageInput.value = '';
  nameInput.focus();
});

render();

// Supabase-аас бүх зочдын жагсаалтыг татна
if (useCloud) {
  fetchSupporters()
    .then((items) => {
      supporters = items;
      saveSupporters(items);
      render();
    })
    .catch(() => {
      /* сүлжээ тасарсан бол сүүлд хадгалсан жагсаалт харагдсаар байна */
    });
}
