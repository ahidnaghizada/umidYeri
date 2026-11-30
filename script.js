/* ================= Ümid Yeri — script.js ================= */

// ---------- Mobil menyu ----------
const burger = document.getElementById('burger');
const nav = document.getElementById('nav');
burger.addEventListener('click', () => nav.classList.toggle('open'));
nav.querySelectorAll('.nav__link').forEach(l => l.addEventListener('click', () => nav.classList.remove('open')));

// ---------- Toast bildiriş ----------
const toast = document.getElementById('toast');
let toastTimer;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
}

// ---------- Statistika sayğacı (scroll ilə işə düşür) ----------
let countersDone = false;
function animateCounters() {
  document.querySelectorAll('.stat-num').forEach(el => {
    const target = +el.dataset.count;
    const dur = 1800;
    const start = performance.now();
    function tick(now) {
      const p = Math.min((now - start) / dur, 1);
      el.textContent = Math.floor(target * (1 - Math.pow(1 - p, 3))).toLocaleString('az-Latn-AZ');
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
}
// İntersectionObserver — bölmə görünən anda sayğaclar avtomatik başlayır
const counterObserver = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (en.isIntersecting && !countersDone) {
      countersDone = true;
      animateCounters();
      counterObserver.unobserve(en.target);
    }
  });
}, { threshold: 0.3 });

function observeStats() {
  countersDone = false;
  const grid = document.getElementById('statsGrid');
  if (grid) counterObserver.observe(grid);
}

// ---------- İanə formu ----------
const amountBtns = document.querySelectorAll('.amount-btn');
const customAmount = document.getElementById('customAmount');
let selectedAmount = 50;
amountBtns.forEach(btn => btn.addEventListener('click', () => {
  amountBtns.forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  selectedAmount = +btn.dataset.amount;
  customAmount.value = '';
}));
customAmount.addEventListener('input', () => {
  if (customAmount.value) amountBtns.forEach(b => b.classList.remove('active'));
});
document.getElementById('donateForm').addEventListener('submit', e => {
  e.preventDefault();
  const amount = customAmount.value || selectedAmount;
  const type = document.querySelector('input[name="dtype"]:checked').value;
  // TODO: Ödəniş sistemi (Stripe, Payoneer, yerli bank gateway) inteqrasiyası burada qurulacaq.
  showToast(`Təşəkkürlər! ${amount} ₼ (${type === 'monthly' ? 'aylıq' : 'birdəfəlik'}) ianəniz qəbul edildi. (demo)`);
  e.target.reset();
  amountBtns.forEach(b => b.classList.remove('active'));
  amountBtns[2].classList.add('active');
});

// ---------- Modal (könüllü / tərəfdaş / dost kartı) ----------
const modal = document.getElementById('modal');
const modalTitle = document.getElementById('modalTitle');
const modalForm = document.getElementById('modalForm');
const modalTexts = {
  az: { volunteer: 'Könüllü müraciəti', partner: 'Tərəfdaşlıq təklifi', card: '"Ümid Yeri Dostu" kartı', sent: 'Müraciətiniz göndərildi. Təşəkkürlər!' },
  en: { volunteer: 'Volunteer application', partner: 'Partnership proposal', card: '"Umid Yeri Friend" card', sent: 'Your application has been sent. Thank you!' },
  ru: { volunteer: 'Заявка волонтёра', partner: 'Предложение о сотрудничестве', card: 'Карта "Друг Ümid Yeri"', sent: 'Заявка отправлена. Спасибо!' }
};
let currentModal = 'volunteer';
document.querySelectorAll('.open-modal').forEach(btn => btn.addEventListener('click', () => {
  currentModal = btn.dataset.modal;
  modalTitle.textContent = modalTexts[currentLang][currentModal];
  modal.classList.add('open');
}));
document.getElementById('modalClose').addEventListener('click', () => modal.classList.remove('open'));
modal.addEventListener('click', e => { if (e.target === modal) modal.classList.remove('open'); });
modalForm.addEventListener('submit', e => {
  e.preventDefault();
  const f = modalForm.elements;
  saveApplication(currentModal, { name: f[0].value, email: f[1].value, phone: f[2].value, note: f[3].value });
  showToast(modalTexts[currentLang].sent);
  modal.classList.remove('open');
  modalForm.reset();
});

// ---------- Əlaqə formu ----------
document.getElementById('contactForm').addEventListener('submit', e => {
  e.preventDefault();
  // Backend qoşulana qədər müraciətlər lokal bazada (admin paneldə görünür) saxlanılır.
  saveMessage({ name: document.getElementById('cName').value, email: document.getElementById('cEmail').value,
                subject: document.getElementById('cSubject').value, text: document.getElementById('cMsg').value });
  showToast(i18n[currentLang].contact_sent);
  e.target.reset();
});

// ---------- Axtarış ----------
document.getElementById('searchInput').addEventListener('input', e => {
  const q = e.target.value.toLowerCase();
  document.querySelectorAll('#newsGrid .news-card').forEach(card => {
    card.style.display = card.textContent.toLowerCase().includes(q) ? '' : 'none';
  });
});

// ---------- Çoxdilli sistem (AZ / EN / RU) ----------
let currentLang = 'az';
const i18n = {
  az: {
    nav_home:'Ana səhifə', nav_about:'Haqqımızda', nav_activities:'Fəaliyyətimiz', nav_projects:'Layihələrimiz',
    nav_results:'Nəticələrimiz', nav_partners:'Tərəfdaşlarımız', nav_media:'Media', nav_contact:'Əlaqə', nav_donate:'İanə et',
    hero_title:'Hər uşağın gələcəyə açılan qapısı',
    hero_text:'Ümid Yeri — uşaqlara təhlükəsiz mühit, qayğı, təhsil və müstəqil həyata hazırlıq təqdim edən sosial təşkilatdır. Dəstəyinizlə daha çox uşağın həyatına toxuna bilərik.',
    hero_btn1:'Dəstək ol', hero_btn2:'Daha ətraflı',
    stats_title:'Rəqəmlərlə Ümid Yeri', stat1:'Dəstək göstərilən uşaq', stat2:'Dəstək olan insanlar', stat3:'Tərəfdaş təşkilatlar', stat4:'Həyata keçirilən layihə', stat5:'İllik təcrübə',
    stat_note:'İllik fəaliyyət hesabatları PDF formatında Media bölməsində yerləşdirilir.',
    about_title:'Haqqımızda',
    about_p1:'Ümid Yeri sosial müdafiəyə ehtiyacı olan uşaqlara təhlükəsiz mühit, gündəlik qayğı, psixoloji dəstək, təhsil və müstəqil həyata hazırlıq təqdim edir.',
    about_p2:'Missiyamız — hər uşağın öz qabiliyyətlərini aşkar etməsi, cəmiyyətə inteqrasiyası və layiqli gələcək qazanması üçün bərabər imkan yaratmaqdır.',
    about_li1:'Missiya və məqsədlər', about_li2:'Fəaliyyət prinsipləri və dəyərlər', about_li3:'Rəhbərlik və komanda', about_li4:'Hüquqi məlumatlar', about_btn:'Bizimlə əlaqə',
    act_title:'Fəaliyyətimiz',
    act1:'Uşaqların sosial müdafiəsi', act1_t:'Təhlükəsiz mühit və hüquqi müdafiə.',
    act2:'Sosial reabilitasiya', act2_t:'Psixoloji dəstək və reabilitasiya xidmətləri.',
    act3:'Təhsil və fərdi inkişaf', act3_t:'Məktəb dəstəyi, dərnəklər və inkişaf proqramları.',
    act4:'Sosial adaptasiya', act4_t:'Cəmiyyətə inteqrasiya və ünsiyyət bacarıqları.',
    act5:'Ailə ilə iş', act5_t:'Ailə reinteqrasiyası və gücləndirilməsi.',
    act6:'Günərzi qayğı', act6_t:'Gündəlik qayğı və isti qida xidməti.',
    act7:'Yaradıcılıq və idman', act7_t:'İncəsənət, əl işləri və idman dərnəkləri.',
    act8:'Müstəqil həyata hazırlıq', act8_t:'Peşə hazırlığı və özünüidarə bacarıqları.',
    path_title:'Uşağın inkişaf yolu',
    path1:'İlkin qəbul və sosial qiymətləndirmə', path2:'Təhlükəsizlik və gündəlik qayğı', path3:'Psixoloji və sosial reabilitasiya',
    path4:'Təhsil və fərdi inkişaf', path5:'Sosial adaptasiya və inteqrasiya', path6:'Müstəqil həyata hazırlıq',
    proj_title:'Layihələrimiz', badge_active:'Davam edir', badge_done:'Tamamlanıb', badge_new:'Yeni',
    proj1:'Ümid Məktəbi', proj1_t:'Uşaqlar üçün təhsil və fərdi inkişaf proqramı.',
    proj2:'Ümid Media', proj2_t:'Uşaqların yaradıcılığı: video, müsahibə və uşaq radiosu.',
    proj3:'Ümid Məzunları', proj3_t:'Sığınacaqdan ayrılmış gənclərin sosial inteqrasiyası.',
    shop_title:'Onlayn mağaza', shop_sub:'Uşaqların əl işləri və xeyriyyə məhsulları. Hər alış bir uşağa dəstəkdir.',
    shop1:'Əl işi dəsti', shop2:'Suvenir', shop3:'Rəsm əsəri', shop4:'Xeyriyyə dəsti',
    shop_btn:'Sifariş et', shop_btn2:'Sifariş et', shop_btn3:'Sifariş et', shop_btn4:'Sifariş et',
    donate_title:'Dəstək olun, ümid yaradın', donate_text:'Birdəfəlik və ya aylıq ianəniz uşaqlara qayğı, təhsil və gələcək bəxş edir.',
    donate_once:'Birdəfəlik', donate_monthly:'Aylıq', donate_btn:'İanə et', donate_note:'Ödəniş təhlükəsiz şəkildə həyata keçirilir. Bank kartı məlumatlarınız saxlanılmır.',
    partners_title:'Tərəfdaşlarımız',
    media_title:'Media və xəbərlər', search_ph:'Xəbər axtar...',
    news1:'Yeni tədris ilinə hazırlıq proqramı başladı', news2:'Könüllülərimizlə görüş keçirildi', news3:'İllik fəaliyyət hesabatı dərc olundu',
    news_more:'Ətraflı oxu →', news_more2:'Ətraflı oxu →', news_more3:'Ətraflı oxu →',
    media_gal:'Fotoqalereya', media_vid:'Videolar', media_press:'Mətbuatda biz', media_reports:'Hesabatlar (PDF)',
    involve_title:'Bizə qoşulun',
    inv1:'Könüllü ol', inv1_t:'Vaxtınız və bacarıqlarınızla uşaqlara dəstək olun.', inv1_btn:'Müraciət et',
    inv2:'Tərəfdaşlıq', inv2_t:'Şirkətinizlə əməkdaşlıq və korporativ dəstək imkanları.', inv2_btn:'Təklif göndər',
    inv3:'Dost kartı', inv3_t:'"Mən Ümid Yeri Dostuyam" dəstək kartı ilə fərq yaradın.', inv3_btn:'Kart əldə et',
    contact_title:'Əlaqə', c_addr:'Ünvan:', c_phone:'Telefon:', map_ph:'Xəritə (Google Maps embed əlavə edin)',
    f_name:'Adınız', f_email:'E-poçtunuz', f_subject:'Mövzu', f_msg:'Mesajınız', f_btn:'Göndər',
    f_note:'Abunəlik: yeniliklər barədə məlumat almaq üçün e-poçtunuzu qeyd edin.',
    m_name:'Ad, soyad', m_email:'E-poçt', m_phone:'Telefon', m_note:'Qeydləriniz', m_btn:'Göndər',
    footer_tag:'Hər uşağın gələcəyə açılan qapısı.', footer_rights:'Bütün hüquqlar qorunur.',
    contact_sent:'Mesajınız göndərildi. Təşəkkürlər!', order_prompt:'Sifariş üçün adınızı daxil edin:', order_done:'Sifarişiniz qəbul edildi. Təşəkkürlər!'
  },
  en: {
    nav_home:'Home', nav_about:'About us', nav_activities:'Our work', nav_projects:'Projects',
    nav_results:'Results', nav_partners:'Partners', nav_media:'Media', nav_contact:'Contact', nav_donate:'Donate',
    hero_title:'A door to the future for every child',
    hero_text:'Umid Yeri is a social organization providing children with a safe environment, care, education and preparation for independent life. With your support we can reach even more children.',
    hero_btn1:'Support us', hero_btn2:'Learn more',
    stats_title:'Umid Yeri in numbers', stat1:'Children supported', stat2:'Supporters', stat3:'Partner organizations', stat4:'Projects implemented', stat5:'Years of experience',
    stat_note:'Annual reports are published in PDF format in the Media section.',
    about_title:'About us',
    about_p1:'Umid Yeri provides a safe environment, daily care, psychological support, education and preparation for independent life to children in need of social protection.',
    about_p2:'Our mission is to create equal opportunities for every child to discover their abilities, integrate into society and build a dignified future.',
    about_li1:'Mission and goals', about_li2:'Principles and values', about_li3:'Leadership and team', about_li4:'Legal information', about_btn:'Contact us',
    act_title:'Our work',
    act1:'Child social protection', act1_t:'Safe environment and legal protection.',
    act2:'Social rehabilitation', act2_t:'Psychological support and rehabilitation services.',
    act3:'Education and development', act3_t:'School support, clubs and development programs.',
    act4:'Social adaptation', act4_t:'Integration into society and communication skills.',
    act5:'Family work', act5_t:'Family reunification and strengthening.',
    act6:'Day care', act6_t:'Daily care and warm meals.',
    act7:'Arts and sports', act7_t:'Art, crafts and sports clubs.',
    act8:'Preparation for independent life', act8_t:'Vocational training and self-care skills.',
    path_title:"A child's development path",
    path1:'Initial intake and social assessment', path2:'Safety and daily care', path3:'Psychological and social rehabilitation',
    path4:'Education and personal development', path5:'Social adaptation and integration', path6:'Preparation for independent life',
    proj_title:'Our projects', badge_active:'Ongoing', badge_done:'Completed', badge_new:'New',
    proj1:'Umid School', proj1_t:'Education and personal development program for children.',
    proj2:'Umid Media', proj2_t:'Children\'s creativity: videos, interviews and a kids\' radio.',
    proj3:'Umid Alumni', proj3_t:'Social integration of youth who left the shelter.',
    shop_title:'Online shop', shop_sub:'Children\'s crafts and charity products. Every purchase supports a child.',
    shop1:'Craft set', shop2:'Souvenir', shop3:'Artwork', shop4:'Charity set',
    shop_btn:'Order', shop_btn2:'Order', shop_btn3:'Order', shop_btn4:'Order',
    donate_title:'Support us, create hope', donate_text:'Your one-time or monthly donation gives children care, education and a future.',
    donate_once:'One-time', donate_monthly:'Monthly', donate_btn:'Donate', donate_note:'Payment is processed securely. Your card details are not stored.',
    partners_title:'Our partners',
    media_title:'Media & news', search_ph:'Search news...',
    news1:'New school year preparation program launched', news2:'Meeting with our volunteers', news3:'Annual activity report published',
    news_more:'Read more →', news_more2:'Read more →', news_more3:'Read more →',
    media_gal:'Photo gallery', media_vid:'Videos', media_press:'In the press', media_reports:'Reports (PDF)',
    involve_title:'Get involved',
    inv1:'Volunteer', inv1_t:'Support children with your time and skills.', inv1_btn:'Apply',
    inv2:'Partnership', inv2_t:'Cooperation and corporate support opportunities.', inv2_btn:'Send proposal',
    inv3:'Friend card', inv3_t:'Make a difference with the "I am an Umid Yeri Friend" card.', inv3_btn:'Get the card',
    contact_title:'Contact', c_addr:'Address:', c_phone:'Phone:', map_ph:'Map (add Google Maps embed)',
    f_name:'Your name', f_email:'Your email', f_subject:'Subject', f_msg:'Your message', f_btn:'Send',
    f_note:'Subscribe: leave your email to receive updates.',
    m_name:'Full name', m_email:'Email', m_phone:'Phone', m_note:'Notes', m_btn:'Send',
    footer_tag:'A door to the future for every child.', footer_rights:'All rights reserved.',
    contact_sent:'Your message has been sent. Thank you!', order_prompt:'Enter your name to order:', order_done:'Your order has been placed. Thank you!'
  },
  ru: {
    nav_home:'Главная', nav_about:'О нас', nav_activities:'Наша работа', nav_projects:'Проекты',
    nav_results:'Результаты', nav_partners:'Партнёры', nav_media:'Медиа', nav_contact:'Контакты', nav_donate:'Пожертвовать',
    hero_title:'Дверь в будущее для каждого ребёнка',
    hero_text:'Ümid Yeri — социальная организация, обеспечивающая детям безопасную среду, заботу, образование и подготовку к самостоятельной жизни. С вашей поддержкой мы поможем ещё большему числу детей.',
    hero_btn1:'Поддержать', hero_btn2:'Подробнее',
    stats_title:'Ümid Yeri в цифрах', stat1:'Детей получили поддержку', stat2:'Поддерживающих людей', stat3:'Партнёрских организаций', stat4:'Реализованных проектов', stat5:'Лет опыта',
    stat_note:'Годовые отчёты публикуются в формате PDF в разделе «Медиа».',
    about_title:'О нас',
    about_p1:'Ümid Yeri обеспечивает детям, нуждающимся в социальной защите, безопасную среду, ежедневную заботу, психологическую поддержку, образование и подготовку к самостоятельной жизни.',
    about_p2:'Наша миссия — создавать равные возможности для каждого ребёнка, чтобы он раскрыл свои способности, интегрировался в общество и построил достойное будущее.',
    about_li1:'Миссия и цели', about_li2:'Принципы и ценности', about_li3:'Руководство и команда', about_li4:'Юридическая информация', about_btn:'Связаться с нами',
    act_title:'Наша работа',
    act1:'Социальная защита детей', act1_t:'Безопасная среда и правовая защита.',
    act2:'Социальная реабилитация', act2_t:'Психологическая поддержка и реабилитационные услуги.',
    act3:'Образование и развитие', act3_t:'Школьная поддержка, кружки и программы развития.',
    act4:'Социальная адаптация', act4_t:'Интеграция в общество и коммуникативные навыки.',
    act5:'Работа с семьёй', act5_t:'Возвращение в семью и укрепление семьи.',
    act6:'Дневная забота', act6_t:'Ежедневный уход и горячее питание.',
    act7:'Творчество и спорт', act7_t:'Искусство, рукоделие и спортивные кружки.',
    act8:'Подготовка к самостоятельной жизни', act8_t:'Профессиональная подготовка и навыки самообслуживания.',
    path_title:'Путь развития ребёнка',
    path1:'Первичный приём и социальная оценка', path2:'Безопасность и ежедневная забота', path3:'Психологическая и социальная реабилитация',
    path4:'Образование и личное развитие', path5:'Социальная адаптация и интеграция', path6:'Подготовка к самостоятельной жизни',
    proj_title:'Наши проекты', badge_active:'Активный', badge_done:'Завершён', badge_new:'Новый',
    proj1:'Ümid School', proj1_t:'Программа образования и личного развития для детей.',
    proj2:'Ümid Media', proj2_t:'Детское творчество: видео, интервью и детское радио.',
    proj3:'Ümid Alumni', proj3_t:'Социальная интеграция выпускников приюта.',
    shop_title:'Интернет-магазин', shop_sub:'Детские поделки и благотворительные товары. Каждая покупка — поддержка ребёнка.',
    shop1:'Набор рукоделия', shop2:'Сувенир', shop3:'Картина', shop4:'Благотворительный набор',
    shop_btn:'Заказать', shop_btn2:'Заказать', shop_btn3:'Заказать', shop_btn4:'Заказать',
    donate_title:'Поддержите нас, создайте надежду', donate_text:'Ваше разовое или ежемесячное пожертвование дарит детям заботу, образование и будущее.',
    donate_once:'Разово', donate_monthly:'Ежемесячно', donate_btn:'Пожертвовать', donate_note:'Платёж обрабатывается безопасно. Данные вашей карты не сохраняются.',
    partners_title:'Наши партнёры',
    media_title:'Медиа и новости', search_ph:'Поиск новостей...',
    news1:'Запущена программа подготовки к новому учебному году', news2:'Встреча с нашими волонтёрами', news3:'Опубликован годовой отчёт',
    news_more:'Читать далее →', news_more2:'Читать далее →', news_more3:'Читать далее →',
    media_gal:'Фотогалерея', media_vid:'Видео', media_press:'В прессе', media_reports:'Отчёты (PDF)',
    involve_title:'Присоединяйтесь',
    inv1:'Волонтёрство', inv1_t:'Поддержите детей своим временем и навыками.', inv1_btn:'Подать заявку',
    inv2:'Партнёрство', inv2_t:'Сотрудничество и корпоративная поддержка.', inv2_btn:'Отправить предложение',
    inv3:'Карта друга', inv3_t:'Меняйте мир с картой «Я друг Ümid Yeri».', inv3_btn:'Получить карту',
    contact_title:'Контакты', c_addr:'Адрес:', c_phone:'Телефон:', map_ph:'Карта (добавьте Google Maps embed)',
    f_name:'Ваше имя', f_email:'Ваш email', f_subject:'Тема', f_msg:'Ваше сообщение', f_btn:'Отправить',
    f_note:'Подписка: укажите email, чтобы получать новости.',
    m_name:'Имя, фамилия', m_email:'Email', m_phone:'Телефон', m_note:'Примечания', m_btn:'Отправить',
    footer_tag:'Дверь в будущее для каждого ребёнка.', footer_rights:'Все права защищены.',
    contact_sent:'Ваше сообщение отправлено. Спасибо!', order_prompt:'Введите имя для заказа:', order_done:'Ваш заказ принят. Спасибо!'
  }
};

function setLang(lang) {
  currentLang = lang;
  document.documentElement.lang = lang;
  document.querySelectorAll('.lang-btn').forEach(b => b.classList.toggle('active', b.dataset.lang === lang));
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    if (i18n[lang][key] !== undefined) el.textContent = i18n[lang][key];
  });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => {
    const key = el.dataset.i18nPh;
    if (i18n[lang][key]) el.placeholder = i18n[lang][key];
  });
  modalTitle.textContent = modalTexts[lang][currentModal];
  renderNews(); renderProjects(); renderShop();
}
document.querySelectorAll('.lang-btn').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));

// Scroll zamanı header kölgəsi
window.addEventListener('scroll', () => {
  document.getElementById('header').style.boxShadow =
    window.scrollY > 20 ? '0 4px 18px rgba(0,0,0,.1)' : '0 2px 12px rgba(0,0,0,.06)';
});

/* ================= Lokal "baza" (admin panel ilə paylaşılır) ================= */
const DB_KEY = 'umidyeri_db';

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
  reports: [
    { id:1, name:'2025 İllik hesabat', url:'reports/hesabat-2025.pdf' }
  ],
  applications: [],   // könüllü / tərəfdaş / dost kartı müraciətləri
  messages: [],       // əlaqə formu mesajları
  orders: []          // mağaza sifarişləri
};

function loadDB() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) return JSON.parse(raw);
  } catch(e) {}
  localStorage.setItem(DB_KEY, JSON.stringify(DEFAULT_DB));
  return JSON.parse(JSON.stringify(DEFAULT_DB));
}
function saveDB(db) { localStorage.setItem(DB_KEY, JSON.stringify(db)); }
const db = loadDB();

// ---------- Dinamik render ----------
function tr(field) { return field[currentLang] || field.az || ''; }
const statusBadge = { active:'badge--active', done:'badge--done', new:'badge--new' };
const statusText  = { active:{az:'Davam edir',en:'Ongoing',ru:'Активный'}, done:{az:'Tamamlanıb',en:'Completed',ru:'Завершён'}, new:{az:'Yeni',en:'New',ru:'Новый'} };

function renderStats() {
  const grid = document.getElementById('statsGrid');
  if (!grid) return;
  grid.innerHTML = db.stats.map(s =>
    `<div class="stat-card"><span class="stat-num" data-count="${s.value}">0</span><span class="stat-plus">${s.suffix}</span><p>${tr(s.label)}</p></div>`
  ).join('');
  observeStats();
}

function renderNews() {
  const grid = document.getElementById('newsGrid');
  if (!grid) return;
  const sorted = [...db.news].sort((a,b) => b.date.localeCompare(a.date));
  grid.innerHTML = sorted.map(n => `
    <article class="news-card">
      <div class="news-card__img img-frame"><img src="${n.img}" alt="" onerror="this.parentElement.classList.add('img-placeholder')"></div>
      <div class="news-card__body">
        <span class="news-date">${n.date.split('-').reverse().join('.')}</span>
        <h3>${tr(n.title)}</h3>
        <a href="#" class="link-more">${i18n[currentLang].news_more}</a>
      </div>
    </article>`).join('');
}

function renderProjects() {
  const grid = document.getElementById('projectsGrid');
  if (!grid) return;
  grid.innerHTML = db.projects.map(p => `
    <article class="project-card">
      <div class="project-card__img img-frame"><img src="${p.img}" alt="" onerror="this.parentElement.classList.add('img-placeholder')"></div>
      <div class="project-card__body">
        <span class="badge ${statusBadge[p.status] || 'badge--new'}">${tr(statusText[p.status] || statusText.new)}</span>
        <h3>${tr(p.title)}</h3>
        <p>${tr(p.desc)}</p>
      </div>
    </article>`).join('');
}

function renderShop() {
  const grid = document.getElementById('shopGrid');
  if (!grid) return;
  grid.innerHTML = db.products.map(p => `
    <div class="shop-card">
      <div class="shop-card__img img-frame"><img src="${p.img}" alt="" onerror="this.parentElement.classList.add('img-placeholder')"></div>
      <div class="shop-card__body"><h3>${tr(p.name)}</h3><span class="price">${p.price} ₼</span><button class="btn btn--red btn--sm" onclick="orderProduct(${p.id})">${i18n[currentLang].shop_btn}</button></div>
    </div>`).join('');
}

function renderPartners() {
  const grid = document.getElementById('partnersGrid');
  if (!grid) return;
  grid.innerHTML = db.partners.map(p =>
    `<div class="partner-logo img-frame"><img src="${p.img}" alt="${p.name}" onerror="this.parentElement.classList.add('img-placeholder')"></div>`
  ).join('');
}

function renderReports() {
  const wrap = document.getElementById('reportsWrap');
  if (!wrap) return;
  wrap.innerHTML = db.reports.map(r => `<a href="${r.url}" class="btn btn--outline" target="_blank">📄 ${r.name}</a>`).join(' ');
}

// Mağaza sifarişi
function orderProduct(id) {
  const p = db.products.find(x => x.id === id);
  const name = prompt(i18n[currentLang].order_prompt || 'Adınızı daxil edin:');
  if (!name) return;
  db.orders.push({ id: Date.now(), productId:id, productName: tr(p.name), price:p.price, customer:name, date: new Date().toISOString().slice(0,10), status:'new' });
  saveDB(db);
  showToast(i18n[currentLang].order_done);
}

function renderAll() { renderStats(); renderNews(); renderProjects(); renderShop(); renderPartners(); renderReports(); }

// ---------- Müraciət və mesajları bazaya yaz ----------
function saveApplication(type, data) {
  db.applications.push({ id: Date.now(), type, ...data, date: new Date().toISOString().slice(0,10), status:'new' });
  saveDB(db);
}
function saveMessage(data) {
  db.messages.push({ id: Date.now(), ...data, date: new Date().toISOString().slice(0,10), status:'new' });
  saveDB(db);
}

renderAll();

/* ================= HERO SLAYDER — 10 saniyədən bir dəyişir ================= */
const heroSlides = document.querySelectorAll('.hero-slide');
const heroDots = document.getElementById('heroDots');
if (heroSlides.length && heroDots) {
  // Şəkli olmayan slaydları gizlət
  heroSlides.forEach(sl => sl.addEventListener('error', () => { sl.style.display = 'none'; }));
  heroSlides.forEach((_, i) => {
    const dot = document.createElement('span');
    if (i === 0) dot.classList.add('active');
    dot.addEventListener('click', () => goSlide(i));
    heroDots.appendChild(dot);
  });
  let heroIndex = 0;
  function goSlide(i) {
    heroSlides[heroIndex].classList.remove('active');
    heroDots.children[heroIndex].classList.remove('active');
    heroIndex = i;
    heroSlides[heroIndex].classList.add('active');
    heroDots.children[heroIndex].classList.add('active');
  }
  setInterval(() => {
    if (heroSlides.length < 2) return;
    goSlide((heroIndex + 1) % heroSlides.length);
  }, 10000);
}

/* ================= LIGHTBOX — hover böyüdür, klik daha çox böyüdür ================= */
const lightbox = document.createElement('div');
lightbox.className = 'lightbox';
lightbox.innerHTML = '<button class="lightbox__close" aria-label="Bağla">✕</button><img src="" alt=""><span class="lightbox__hint">Şəkli böyütmək üçün klikləyin • Bağlamaq üçün ✕</span>';
document.body.appendChild(lightbox);
const lightboxImg = lightbox.querySelector('img');

function openLightbox(src) {
  lightboxImg.src = src;
  lightbox.classList.add('open');
  lightbox.classList.remove('zoomed');
}
lightbox.addEventListener('click', e => {
  if (e.target.classList.contains('lightbox__close')) { lightbox.classList.remove('open'); return; }
  if (e.target === lightboxImg || e.target === lightbox) lightbox.classList.toggle('zoomed');
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') lightbox.classList.remove('open'); });

// Saytdakı bütün kontent şəkillərinə klik hadisəsi bağla (deleqasiya)
document.addEventListener('click', e => {
  const img = e.target.closest('.img-frame img, .hero-slide, .partner-logo img');
  if (img && img.src && !img.src.endsWith('logo.png')) openLightbox(img.src);
});