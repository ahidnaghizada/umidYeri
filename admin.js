/* ================= Ümid Yeri — admin.js ================= */

const DB_KEY = 'umidyeri_db';
const AUTH_KEY = 'umidyeri_auth';
const SITE_KEY = 'umidyeri_site';

// ---------- Default bazanın dublikatı (saytdakı ilə eyni struktur) ----------
const DEFAULT_DB = {
  stats: [
    { id:1, value:3000, suffix:'+', label:{az:'Dəstək göstərilən uşaq', en:'Children supported', ru:'Детей получили поддержку'} },
    { id:2, value:10000, suffix:'+', label:{az:'Dəstək olan insanlar', en:'Supporters', ru:'Поддерживающих людей'} },
    { id:3, value:100, suffix:'+', label:{az:'Tərəfdaş təşkilatlar', en:'Partner organizations', ru:'Партнёрских организаций'} },
    { id:4, value:50, suffix:'+', label:{az:'Həyata keçirilən layihə', en:'Projects implemented', ru:'Реализованных проектов'} },
    { id:5, value:30, suffix:'', label:{az:'İllik təcrübə', en:'Years of experience', ru:'Лет опыта'} }
  ],
  news: [
    { id:1, date:'2026-11-15', img:'images/news1.jpg',
      title:{az:'Yeni tədris ilinə hazırlıq proqramı başladı', en:'New school year preparation program launched', ru:'Запущена программа подготовки к новому учебному году'} },
    { id:2, date:'2026-11-02', img:'images/news2.jpg',
      title:{az:'Könüllülərimizlə görüş keçirildi', en:'Meeting with our volunteers', ru:'Встреча с нашими волонтёрами'} },
    { id:3, date:'2026-10-20', img:'images/news3.jpg',
      title:{az:'İllik fəaliyyət hesabatı dərc olundu', en:'Annual activity report published', ru:'Опубликован годовой отчёт'} }
  ],
  projects: [
    { id:1, status:'active', img:'images/project1.jpg',
      title:{az:'Ümid Məktəbi', en:'Umid School', ru:'Ümid School'},
      desc:{az:'Uşaqlar üçün təhsil və fərdi inkişaf proqramı.', en:'Education and development program for children.', ru:'Программа образования и развития для детей.'} },
    { id:2, status:'done', img:'images/project2.jpg',
      title:{az:'Ümid Media', en:'Umid Media', ru:'Ümid Media'},
      desc:{az:'Uşaqların yaradıcılığı: video, müsahibə və uşaq radiosu.', en:"Children's creativity: videos, interviews and kids' radio.", ru:'Детское творчество: видео, интервью и детское радио.'} },
    { id:3, status:'new', img:'images/project3.jpg',
      title:{az:'Ümid Məzunları', en:'Umid Alumni', ru:'Ümid Alumni'},
      desc:{az:'Sığınacaqdan ayrılmış gənclərin sosial inteqrasiyası.', en:'Social integration of youth who left the shelter.', ru:'Социальная интеграция выпускников приюта.'} }
  ],
  products: [
    { id:1, price:25, img:'images/shop1.jpg', name:{az:'Əl işi dəsti', en:'Craft set', ru:'Набор рукоделия'} },
    { id:2, price:15, img:'images/shop2.jpg', name:{az:'Suvenir', en:'Souvenir', ru:'Сувенир'} },
    { id:3, price:40, img:'images/shop3.jpg', name:{az:'Rəsm əsəri', en:'Artwork', ru:'Картина'} },
    { id:4, price:30, img:'images/shop4.jpg', name:{az:'Xeyriyyə dəsti', en:'Charity set', ru:'Благотворительный набор'} }
  ],
  partners: [
    { id:1, name:'Partner 1', img:'images/partner1.png' }, { id:2, name:'Partner 2', img:'images/partner2.png' },
    { id:3, name:'Partner 3', img:'images/partner3.png' }, { id:4, name:'Partner 4', img:'images/partner4.png' },
    { id:5, name:'Partner 5', img:'images/partner5.png' }, { id:6, name:'Partner 6', img:'images/partner6.png' }
  ],
  reports: [ { id:1, name:'2025 İllik hesabat', url:'reports/hesabat-2025.pdf' } ],
  applications: [], messages: [], orders: []
};

function loadDB() {
  try { const raw = localStorage.getItem(DB_KEY); if (raw) return JSON.parse(raw); } catch(e) {}
  localStorage.setItem(DB_KEY, JSON.stringify(DEFAULT_DB));
  return JSON.parse(JSON.stringify(DEFAULT_DB));
}
function saveDB() { localStorage.setItem(DB_KEY, JSON.stringify(db)); }
let db = loadDB();

// ---------- Auth ----------
const DEFAULT_AUTH = { user: 'admin', pass: 'umid2026' };
function getAuth() {
  try { return JSON.parse(localStorage.getItem(AUTH_KEY)) || DEFAULT_AUTH; } catch(e) { return DEFAULT_AUTH; }
}
function isLogged() { return sessionStorage.getItem('umidyeri_admin') === '1'; }

const loginScreen = document.getElementById('loginScreen');
const adminEl = document.getElementById('admin');
function refreshAuthUI() {
  const ok = isLogged();
  loginScreen.style.display = ok ? 'none' : 'flex';
  adminEl.classList.toggle('active', ok);
  if (ok) renderAll();
}
document.getElementById('loginBtn').addEventListener('click', tryLogin);
['loginUser','loginPass'].forEach(id => document.getElementById(id).addEventListener('keydown', e => { if (e.key === 'Enter') tryLogin(); }));
function tryLogin() {
  const a = getAuth();
  if (document.getElementById('loginUser').value.trim() === a.user &&
      document.getElementById('loginPass').value === a.pass) {
    sessionStorage.setItem('umidyeri_admin', '1');
    refreshAuthUI();
  } else {
    document.getElementById('loginErr').style.display = 'block';
  }
}
document.getElementById('logoutBtn').addEventListener('click', () => { sessionStorage.removeItem('umidyeri_admin'); refreshAuthUI(); });

// ---------- Toast ----------
const toast = document.getElementById('toast');
let toastTimer;
function showToast(msg) {
  toast.textContent = msg; toast.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}

// ---------- Tab keçidləri ----------
const tabTitles = { dashboard:'Panel', applications:'Müraciətlər', messages:'Mesajlar', news:'Xəbərlər',
  projects:'Layihələr', shop:'Mağaza', orders:'Sifarişlər', partners:'Tərəfdaşlar',
  stats:'Statistika', reports:'Hesabatlar', backup:'Ehtiyat nüsxə', settings:'Parametrlər' };
document.querySelectorAll('.sidebar a[data-tab]').forEach(a => a.addEventListener('click', e => {
  e.preventDefault();
  document.querySelectorAll('.sidebar a[data-tab]').forEach(x => x.classList.remove('active'));
  document.querySelectorAll('.tab').forEach(x => x.classList.remove('active'));
  a.classList.add('active');
  document.getElementById('tab-' + a.dataset.tab).classList.add('active');
  document.getElementById('tabTitle').textContent = tabTitles[a.dataset.tab] || '';
}));
document.getElementById('saveAll').addEventListener('click', () => { saveDB(); showToast('Yadda saxlanıldı ✔'); });

// ---------- Yardımçılar ----------
const $ = id => document.getElementById(id);
const appTypeText = { volunteer:'Könüllü', partner:'Tərəfdaşlıq', card:'Dost kartı' };
const statusChip = { new:['status-new','Yeni'], reviewed:['status-reviewed','Baxılıb'], done:['status-done','Həll edilib'] };
const statusLabel = { new:'Yeni', reviewed:'Baxılıb', done:'Həll edilib' };
function cycleStatus(list, id) {
  const order = ['new','reviewed','done'];
  const item = list.find(x => x.id === id);
  item.status = order[(order.indexOf(item.status) + 1) % 3];
  saveDB(); renderAll(); showToast('Status: ' + statusLabel[item.status]);
}
function delItem(listName, id) {
  if (!confirm('Silmək istədiyinizə əminsiniz?')) return;
  db[listName] = db[listName].filter(x => x.id !== id);
  saveDB(); renderAll(); showToast('Silindi ✔');
}
const emptyRow = (cols) => `<tr><td colspan="${cols}" class="empty-state">Hələ məlumat yoxdur.</td></tr>`;

// ================= PANEL =================
function renderDashboard() {
  const newApps = db.applications.filter(a => a.status === 'new').length;
  const newMsgs = db.messages.filter(m => m.status === 'new').length;
  $('kpiGrid').innerHTML = `
    <div class="kpi"><b>${db.news.length}</b><p>Xəbər</p></div>
    <div class="kpi"><b>${db.projects.length}</b><p>Layihə</p></div>
    <div class="kpi"><b>${db.products.length}</b><p>Məhsul</p></div>
    <div class="kpi"><b>${db.applications.length}</b><p>Müraciət (${newApps} yeni)</p></div>
    <div class="kpi"><b>${db.messages.length}</b><p>Mesaj (${newMsgs} yeni)</p></div>
    <div class="kpi"><b>${db.orders.length}</b><p>Sifariş</p></div>
    <div class="kpi"><b>${db.partners.length}</b><p>Tərəfdaş</p></div>
    <div class="kpi"><b>${db.reports.length}</b><p>Hesabat</p></div>`;
  $('appBadge').textContent = newApps ? `(${newApps})` : '';
  $('msgBadge').textContent = newMsgs ? `(${newMsgs})` : '';
  const latest = [...db.applications].sort((a,b) => b.id - a.id).slice(0, 5);
  $('latestApps').innerHTML = latest.length ? latest.map(a => `
    <tr><td>${appTypeText[a.type] || a.type}</td><td>${a.name}</td><td>${a.email}</td><td>${a.date}</td>
    <td><span class="status-chip ${statusChip[a.status][0]}">${statusChip[a.status][1]}</span></td></tr>`).join('')
    : emptyRow(5);
}

// ================= MÜRACİƏTLƏR & MESAJLAR =================
function renderApplications() {
  const sorted = [...db.applications].sort((a,b) => b.id - a.id);
  $('appsTable').innerHTML = sorted.length ? sorted.map(a => `
    <tr><td>${appTypeText[a.type] || a.type}</td><td>${a.name}</td><td>${a.email}</td><td>${a.phone || '—'}</td>
    <td>${a.note || '—'}</td><td>${a.date}</td>
    <td><span class="status-chip ${statusChip[a.status][0]}" onclick="cycleStatus(db.applications,${a.id})" title="Statusu dəyiş">${statusChip[a.status][1]}</span></td>
    <td class="row-actions"><button class="btn-del" onclick="delItem('applications',${a.id})">Sil</button></td></tr>`).join('')
    : emptyRow(8);
}
function renderMessages() {
  const sorted = [...db.messages].sort((a,b) => b.id - a.id);
  $('msgsTable').innerHTML = sorted.length ? sorted.map(m => `
    <tr><td>${m.name}</td><td>${m.email}</td><td>${m.subject || '—'}</td><td>${m.text}</td><td>${m.date}</td>
    <td><span class="status-chip ${statusChip[m.status][0]}" onclick="cycleStatus(db.messages,${m.id})">${statusChip[m.status][1]}</span></td>
    <td class="row-actions"><button class="btn-del" onclick="delItem('messages',${m.id})">Sil</button></td></tr>`).join('')
    : emptyRow(7);
}

// ================= XƏBƏRLƏR =================
function renderNewsTable() {
  const sorted = [...db.news].sort((a,b) => b.date.localeCompare(a.date));
  $('newsTable').innerHTML = sorted.length ? sorted.map(n => `
    <tr><td><img src="${n.img}" onerror="this.style.opacity=.25"></td><td>${n.date}</td><td>${n.title.az}</td>
    <td class="row-actions"><button class="btn-edit" onclick="editNews(${n.id})">Redaktə</button><button class="btn-del" onclick="delItem('news',${n.id})">Sil</button></td></tr>`).join('')
    : emptyRow(4);
}
$('newsSave').addEventListener('click', () => {
  const id = $('newsId').value;
  const data = { date: $('newsDate').value || new Date().toISOString().slice(0,10), img: $('newsImg').value || 'images/news1.jpg',
    title: { az: $('newsTitleAz').value, en: $('newsTitleEn').value || $('newsTitleAz').value, ru: $('newsTitleRu').value || $('newsTitleAz').value } };
  if (!data.title.az) return showToast('Başlıq (AZ) boş qala bilməz');
  if (id) { Object.assign(db.news.find(x => x.id == id), data); }
  else db.news.push({ id: Date.now(), ...data });
  saveDB(); resetNewsForm(); renderAll(); showToast('Xəbər yadda saxlanıldı ✔');
});
function editNews(id) {
  const n = db.news.find(x => x.id === id);
  $('newsId').value = n.id; $('newsImg').value = n.img; $('newsDate').value = n.date;
  $('newsTitleAz').value = n.title.az; $('newsTitleEn').value = n.title.en; $('newsTitleRu').value = n.title.ru;
  $('newsFormTitle').textContent = 'Xəbəri redaktə et'; $('newsSave').textContent = 'Yadda saxla'; $('newsCancel').style.display = 'inline-block';
}
function resetNewsForm() {
  ['newsId','newsImg','newsDate','newsTitleAz','newsTitleEn','newsTitleRu'].forEach(i => $(i).value = '');
  $('newsFormTitle').textContent = 'Yeni xəbər əlavə et'; $('newsSave').textContent = 'Əlavə et'; $('newsCancel').style.display = 'none';
}
$('newsCancel').addEventListener('click', resetNewsForm);

// ================= LAYİHƏLƏR =================
function renderProjectsTable() {
  $('projTable').innerHTML = db.projects.length ? db.projects.map(p => `
    <tr><td><img src="${p.img}" onerror="this.style.opacity=.25"></td><td>${p.title.az}</td>
    <td><span class="status-chip ${p.status === 'active' ? 'status-reviewed' : p.status === 'done' ? 'status-done' : 'status-new'}">${statusLabel[p.status] || p.status}</span></td>
    <td class="row-actions"><button class="btn-edit" onclick="editProject(${p.id})">Redaktə</button><button class="btn-del" onclick="delItem('projects',${p.id})">Sil</button></td></tr>`).join('')
    : emptyRow(4);
}
$('projSave').addEventListener('click', () => {
  const id = $('projId').value;
  const az = $('projTitleAz').value;
  if (!az) return showToast('Ad (AZ) boş qala bilməz');
  const data = { status: $('projStatus').value, img: $('projImg').value || 'images/project1.jpg',
    title: { az, en: $('projTitleEn').value || az, ru: $('projTitleRu').value || az },
    desc: { az: $('projDescAz').value, en: $('projDescEn').value || $('projDescAz').value, ru: $('projDescRu').value || $('projDescAz').value } };
  if (id) Object.assign(db.projects.find(x => x.id == id), data);
  else db.projects.push({ id: Date.now(), ...data });
  saveDB(); resetProjForm(); renderAll(); showToast('Layihə yadda saxlanıldı ✔');
});
function editProject(id) {
  const p = db.projects.find(x => x.id === id);
  $('projId').value = p.id; $('projImg').value = p.img; $('projStatus').value = p.status;
  $('projTitleAz').value = p.title.az; $('projTitleEn').value = p.title.en; $('projTitleRu').value = p.title.ru;
  $('projDescAz').value = p.desc.az; $('projDescEn').value = p.desc.en; $('projDescRu').value = p.desc.ru;
  $('projFormTitle').textContent = 'Layihəni redaktə et'; $('projSave').textContent = 'Yadda saxla'; $('projCancel').style.display = 'inline-block';
}
function resetProjForm() {
  ['projId','projImg','projTitleAz','projTitleEn','projTitleRu','projDescAz','projDescEn','projDescRu'].forEach(i => $(i).value = '');
  $('projStatus').value = 'active';
  $('projFormTitle').textContent = 'Yeni layihə əlavə et'; $('projSave').textContent = 'Əlavə et'; $('projCancel').style.display = 'none';
}
$('projCancel').addEventListener('click', resetProjForm);

// ================= MAĞAZA =================
function renderProductsTable() {
  $('prodTable').innerHTML = db.products.length ? db.products.map(p => `
    <tr><td><img src="${p.img}" onerror="this.style.opacity=.25"></td><td>${p.name.az}</td><td>${p.price} ₼</td>
    <td class="row-actions"><button class="btn-edit" onclick="editProduct(${p.id})">Redaktə</button><button class="btn-del" onclick="delItem('products',${p.id})">Sil</button></td></tr>`).join('')
    : emptyRow(4);
}
$('prodSave').addEventListener('click', () => {
  const id = $('prodId').value;
  const az = $('prodNameAz').value;
  if (!az) return showToast('Ad (AZ) boş qala bilməz');
  const data = { price: parseFloat($('prodPrice').value) || 0, img: $('prodImg').value || 'images/shop1.jpg',
    name: { az, en: $('prodNameEn').value || az, ru: $('prodNameRu').value || az } };
  if (id) Object.assign(db.products.find(x => x.id == id), data);
  else db.products.push({ id: Date.now(), ...data });
  saveDB(); resetProdForm(); renderAll(); showToast('Məhsul yadda saxlanıldı ✔');
});
function editProduct(id) {
  const p = db.products.find(x => x.id === id);
  $('prodId').value = p.id; $('prodImg').value = p.img; $('prodPrice').value = p.price;
  $('prodNameAz').value = p.name.az; $('prodNameEn').value = p.name.en; $('prodNameRu').value = p.name.ru;
  $('prodFormTitle').textContent = 'Məhsulu redaktə et'; $('prodSave').textContent = 'Yadda saxla'; $('prodCancel').style.display = 'inline-block';
}
function resetProdForm() {
  ['prodId','prodImg','prodPrice','prodNameAz','prodNameEn','prodNameRu'].forEach(i => $(i).value = '');
  $('prodFormTitle').textContent = 'Yeni məhsul əlavə et'; $('prodSave').textContent = 'Əlavə et'; $('prodCancel').style.display = 'none';
}
$('prodCancel').addEventListener('click', resetProdForm);

// ================= SİFARİŞLƏR =================
function renderOrders() {
  const sorted = [...db.orders].sort((a,b) => b.id - a.id);
  $('ordersTable').innerHTML = sorted.length ? sorted.map(o => `
    <tr><td>${o.productName}</td><td>${o.price} ₼</td><td>${o.customer}</td><td>${o.date}</td>
    <td><span class="status-chip ${statusChip[o.status || 'new'][0]}" onclick="cycleStatus(db.orders,${o.id})">${statusChip[o.status || 'new'][1]}</span></td>
    <td class="row-actions"><button class="btn-del" onclick="delItem('orders',${o.id})">Sil</button></td></tr>`).join('')
    : emptyRow(6);
}

// ================= TƏRƏFDAŞLAR =================
function renderPartnersTable() {
  $('partnerTable').innerHTML = db.partners.length ? db.partners.map(p => `
    <tr><td><img src="${p.img}" onerror="this.style.opacity=.25" style="width:70px"></td><td>${p.name}</td>
    <td class="row-actions"><button class="btn-edit" onclick="editPartner(${p.id})">Redaktə</button><button class="btn-del" onclick="delItem('partners',${p.id})">Sil</button></td></tr>`).join('')
    : emptyRow(3);
}
$('partnerSave').addEventListener('click', () => {
  const id = $('partnerId').value;
  const name = $('partnerName').value;
  if (!name) return showToast('Ad boş qala bilməz');
  const data = { name, img: $('partnerImg').value || 'images/partner1.png' };
  if (id) Object.assign(db.partners.find(x => x.id == id), data);
  else db.partners.push({ id: Date.now(), ...data });
  saveDB(); resetPartnerForm(); renderAll(); showToast('Tərəfdaş yadda saxlanıldı ✔');
});
function editPartner(id) {
  const p = db.partners.find(x => x.id === id);
  $('partnerId').value = p.id; $('partnerName').value = p.name; $('partnerImg').value = p.img;
  $('partnerFormTitle').textContent = 'Tərəfdaşı redaktə et'; $('partnerSave').textContent = 'Yadda saxla'; $('partnerCancel').style.display = 'inline-block';
}
function resetPartnerForm() {
  ['partnerId','partnerName','partnerImg'].forEach(i => $(i).value = '');
  $('partnerFormTitle').textContent = 'Yeni tərəfdaş əlavə et'; $('partnerSave').textContent = 'Əlavə et'; $('partnerCancel').style.display = 'none';
}
$('partnerCancel').addEventListener('click', resetPartnerForm);

// ================= STATİSTİKA =================
function renderStatsEditor() {
  $('statsEditor').innerHTML = db.stats.map((s, i) => `
    <div class="form-grid" style="margin-bottom:14px;border-bottom:1px solid #f0f0f0;padding-bottom:14px">
      <div><label>Göstərici</label><input type="number" value="${s.value}" onchange="db.stats[${i}].value=+this.value;saveDB();showToast('Yeniləndi ✔')"></div>
      <div><label>Şəkilçi</label><input type="text" value="${s.suffix}" onchange="db.stats[${i}].suffix=this.value;saveDB()"></div>
      <div><label>Ad (AZ)</label><input type="text" value="${s.label.az}" onchange="db.stats[${i}].label.az=this.value;saveDB()"></div>
      <div><label>Ad (EN)</label><input type="text" value="${s.label.en}" onchange="db.stats[${i}].label.en=this.value;saveDB()"></div>
      <div><label>Ad (RU)</label><input type="text" value="${s.label.ru}" onchange="db.stats[${i}].label.ru=this.value;saveDB()"></div>
      <div><label>&nbsp;</label><button class="btn-ghost" style="color:#c00" onclick="db.stats.splice(${i},1);saveDB();renderAll()">Sil</button></div>
    </div>`).join('') + `<button class="btn-primary" onclick="db.stats.push({id:Date.now(),value:0,suffix:'+',label:{az:'Yeni göstərici',en:'New metric',ru:'Новый показатель'}});saveDB();renderAll()">+ Göstərici əlavə et</button>`;
}

// ================= HESABATLAR =================
function renderReportsTable() {
  $('reportsTable').innerHTML = db.reports.length ? db.reports.map(r => `
    <tr><td>${r.name}</td><td><a href="${r.url}" target="_blank">${r.url}</a></td>
    <td class="row-actions"><button class="btn-del" onclick="delItem('reports',${r.id})">Sil</button></td></tr>`).join('')
    : emptyRow(3);
}
$('reportFile').addEventListener('change', e => {
  const f = e.target.files[0];
  if (f) $('reportUrl').value = 'reports/' + f.name;
});
$('reportSave').addEventListener('click', () => {
  const name = $('reportName').value, url = $('reportUrl').value;
  if (!name || !url) return showToast('Ad və fayl yolu lazımdır');
  db.reports.push({ id: Date.now(), name, url });
  saveDB(); $('reportName').value = ''; $('reportUrl').value = ''; $('reportFile').value = '';
  renderAll(); showToast('Hesabat əlavə olundu ✔');
});

// ================= NÜSXƏ =================
$('exportBtn').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'umidyeri-backup-' + new Date().toISOString().slice(0,10) + '.json';
  a.click();
  showToast('Nüsxə yükləndi ✔');
});
$('importFile').addEventListener('change', e => {
  const f = e.target.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      db = JSON.parse(r.result); saveDB(); renderAll(); showToast('Nüsxə bərpa edildi ✔');
    } catch { showToast('Fayl yanlış formatdadır'); }
  };
  r.readAsText(f);
});
$('resetBtn').addEventListener('click', () => {
  if (!confirm('Bütün məlumatlar fabrik vəziyyətinə qaytarılacaq. Əminsiniz?')) return;
  db = JSON.parse(JSON.stringify(DEFAULT_DB)); saveDB(); renderAll(); showToast('Sıfırlandı ✔');
});

// ================= PARAMETRLƏR =================
function renderSettings() {
  const a = getAuth();
  $('setUser').value = a.user;
  const site = JSON.parse(localStorage.getItem(SITE_KEY) || '{}');
  $('setAddr').value = site.address || 'Bakı şəh., Azərbaycan';
  $('setPhone').value = site.phone || '+994 12 000 00 00';
  $('setEmail').value = site.email || 'info@umidyeri.az';
}
$('settingsSave').addEventListener('click', () => {
  const a = getAuth();
  a.user = $('setUser').value.trim() || a.user;
  if ($('setPass').value) a.pass = $('setPass').value;
  localStorage.setItem(AUTH_KEY, JSON.stringify(a));
  $('setPass').value = '';
  showToast('Giriş məlumatları yeniləndi ✔');
});
$('siteSave').addEventListener('click', () => {
  localStorage.setItem(SITE_KEY, JSON.stringify({ address: $('setAddr').value, phone: $('setPhone').value, email: $('setEmail').value }));
  showToast('Sayt məlumatları yeniləndi ✔');
});

// ---------- Render hər şey ----------
function renderAll() {
  renderDashboard(); renderApplications(); renderMessages();
  renderNewsTable(); renderProjectsTable(); renderProductsTable();
  renderOrders(); renderPartnersTable(); renderStatsEditor();
  renderReportsTable(); renderSettings();
}

// Qlobal funksiyalar (HTML onclick üçün)
window.db = db; window.cycleStatus = cycleStatus; window.delItem = delItem;
window.editNews = editNews; window.editProject = editProject; window.editProduct = editProduct; window.editPartner = editPartner;

refreshAuthUI();