// KAPSEL — copy + product data, Arabic (default) and English.
export const STYLES = [
  {
    id: 'capsule', name: 'Capsule', shell: '#e9eaee', dark: '#1b1d22', accent: '#6fe4ef',
    art: 'city',
    ar: { finish: 'أبيض · أزرق ثلجي' }, en: { finish: 'White · Ice blue' },
    swatch: 'linear-gradient(135deg,#ffffff 0%,#dff8fb 45%,#6fe4ef 100%)'
  },
  {
    id: 'onyx', name: 'Onyx', shell: '#191b1f', dark: '#0d0e11', accent: '#ff4d5e',
    art: 'mecha',
    ar: { finish: 'أسود · قرمزي' }, en: { finish: 'Black · Crimson' },
    swatch: 'linear-gradient(135deg,#2a2d33 0%,#111318 50%,#ff4d5e 100%)'
  },
  {
    id: 'sakura', name: 'Sakura', shell: '#ece9ec', dark: '#20191d', accent: '#ffb3c7',
    art: 'city',
    ar: { finish: 'أبيض · وردي' }, en: { finish: 'White · Blush' },
    swatch: 'linear-gradient(135deg,#ffffff 0%,#ffe4ec 45%,#ffb3c7 100%)'
  },
  {
    id: 'verde', name: 'Verde', shell: '#161d1a', dark: '#0a0f0d', accent: '#2bf39a',
    art: 'corridor',
    ar: { finish: 'أخضر غامق · زمردي' }, en: { finish: 'Forest · Emerald' },
    swatch: 'linear-gradient(135deg,#22322b 0%,#0f1714 50%,#2bf39a 100%)'
  }
];

export const BASE_PRICE = 6900;

export const ITEMS = [
  { id: 'screens', price: 2400, ar: { name: 'الشاشات', note: '٣ شاشات منحنية' }, en: { name: 'Screens', note: '3 curved panels' }, icon: 'screens' },
  { id: 'sound',   price: 500,  ar: { name: 'الصوت', note: 'سماعتين + هيدفون' }, en: { name: 'Sound', note: 'Monitors + headphones' }, icon: 'sound' },
  { id: 'desk',    price: 300,  ar: { name: 'عِدة المكتب', note: 'كيبورد · ماوس · ستريم ديك' }, en: { name: 'Desk kit', note: 'Keyboard · mouse · deck' }, icon: 'desk' },
  { id: 'tower',   price: 1200, ar: { name: 'الكيسة', note: 'زجاج وإضاءة داخلية' }, en: { name: 'Tower', note: 'Glass build, lit inside' }, icon: 'tower' },
  { id: 'chair',   price: 540,  ar: { name: 'الكرسي', note: 'شيل أبيض، ظهر طبي' }, en: { name: 'Chair', note: 'White shell, lumbar back' }, icon: 'chair' },
  { id: 'light',   price: 450,  ar: { name: 'الإضاءة', note: 'شرايط مخفية، أي لون' }, en: { name: 'Light', note: 'Hidden strips, any colour' }, icon: 'light' }
];

export const COPY = {
  ar: {
    dir: 'rtl',
    title: 'KAPSEL — غرفة جوّه غرفتك',
    desc: 'كبسولة عمل متكاملة: بانوهات وسقف ومكتب مقصوصين على مقاس غرفتك، بتركّب وتشتغل في يوم واحد.',
    nav: { build: 'البناء', configure: 'كوّنها', styles: 'الستايلات', book: 'احجز', lang: 'EN' },
    hero: {
      eyebrow: 'كبسولة عمل متكاملة',
      title: 'غرفة جوّه<br>غرفتك.',
      sub: 'بانوهات وسقف ومكتب، مقصوصين على مقاس غرفتك. بتركّب وتشتغل في يوم واحد.',
      cta: 'كوّنها دلوقتي',
      cta2: 'شوف الستايلات',
      scroll: 'انزل'
    },
    chapters: [
      { n: '01', label: 'الهيكل', title: 'يبدأ بالحيطان.', desc: 'بانوهات وسقف ومكتب، مقصوصين على مقاس غرفتك بالملّي.' },
      { n: '02', label: 'الشاشات', title: 'تلات شاشات.<br>أفق واحد.', desc: 'منحنية على مستوى النظر، وبتلف معاك.', bullets: ['٣ شاشات منحنية ٣٢″', '‏4K · 144Hz', 'كابل واحد للكل'] },
      { n: '03', label: 'الصوت', title: 'صوت يفضل<br>جوّه الأوضة.', desc: 'بانوهات صوتية مدمجة، مفيش دوش بيرن برّه.', bullets: ['سماعتين ٥″', 'هيدفون على ستاند', 'عزل جوّه الهيكل'] },
      { n: '04', label: 'عِدة المكتب', title: 'كل حاجة في<br>متناول إيدك.', desc: '', bullets: ['كيبورد ميكانيكال', 'ماوس لاسلكي', 'ستريم ديك'] },
      { n: '05', label: 'الإضاءة', title: 'أي لون،<br>أي خامة.', desc: 'شرايط إضاءة مخفية بتتظبط من الموبايل.', bullets: ['٤ ستايلات', 'شرايط مخفية', 'تتظبط بالتاتش'] }
    ],
    cfg: {
      places: 'المكان',
      stylesTab: 'الستايلات',
      title: 'اختار البناء بتاعك.',
      sub: 'اختار خطوة. كل خطوة بتيجي باللي قبلها.',
      total: 'الإجمالي، مركّب',
      book: 'احجز البناء ده',
      base: 'الهيكل الأساسي',
      on: 'مضاف',
      off: 'مش مضاف'
    },
    st: {
      places: 'المكان',
      stylesTab: 'الستايلات',
      same: 'نفس الأوضة.',
      right: 'أي لون، أي خامة',
      book: 'احجز الستايل ده'
    },
    stats: [
      { k: '٦–١٤ م²', v: 'مقاس الغرفة' },
      { k: 'يوم واحد', v: 'تركيب وتشغيل' },
      { k: '٤', v: 'ستايلات جاهزة' },
      { k: '١٠ سنين', v: 'ضمان البانوهات' }
    ],
    why: {
      title: 'مش ديكور. غرفة بتتبني وتتفك.',
      items: [
        { t: 'بتتفك وتتنقل', d: 'كل بانوه بتتفك لوحدها. لو اتغيّرت الشقة، الغرفة بتيجي معاك.' },
        { t: 'مفيش تكسير', d: 'بتركّب على الهيكل نفسه، مش على الحيطة. ولا مسمار في مبانيك.' },
        { t: 'كل حاجة مخفية', d: 'الكهربا والكابلات والصوت كله جوّه البانوهات.' }
      ]
    },
    faq: {
      title: 'أسئلة بتتكرر',
      items: [
        { q: 'بتدخل من باب عادي؟', a: 'أيوه. البانوهات بتتفك وبتدخل من أي باب ٨٠ سم، وبتتركّب جوّه الأوضة.' },
        { q: 'بتاخد مساحة قد إيه؟', a: 'من ٦ لـ١٤ متر مربع. بنقصّ على مقاس أوضتك، وبنقولك السعر النهائي بعد القياس.' },
        { q: 'التركيب بياخد وقت قد إيه؟', a: 'يوم واحد. بنيجي الصبح، وبنسيبها شغالة.' },
        { q: 'الكهربا محتاجة حاجة خاصة؟', a: 'خط واحد ١٦ أمبير. الباقي كله جوّه الهيكل.' },
        { q: 'بتتنقل معايا لو نقلت؟', a: 'أيوه، بنفكها في نص يوم وبنركّبها في المكان الجديد.' }
      ]
    },
    book: {
      eyebrow: 'احجز البناء',
      title: 'تلات خطوات.<br>يوم واحد في المكان.',
      steps: [
        { n: '01', t: 'بنقيس', d: 'ابعت مقاس الغرفة، أو احجز زيارة.' },
        { n: '02', t: 'بنصمّم', d: 'بتشوف أوضتك 3D وسعر ثابت.' },
        { n: '03', t: 'بنركّب', d: 'مركّبة، موصّلة، وشغالة في يوم.' }
      ],
      name: 'الاسم',
      email: 'الإيميل',
      room: 'مقاس الغرفة',
      roomOpts: ['٦–٨ م²', '٨–١٤ م²', '١٤–٢٠ م²'],
      style: 'الستايل',
      your: 'البناء بتاعك',
      full: 'الغرفة كاملة، الإضاءة داخلة',
      submit: 'ابعت الطلب',
      okTitle: 'وصلنا طلبك.',
      okBody: 'هنرجعلك خلال يوم عمل بميعاد القياس.',
      demo: 'موقع تجريبي — الطلب مش بيتبعت لحد.'
    },
    footer: {
      tagline: 'غرفة جوّه غرفتك.',
      cols: [
        { t: 'المنتج', l: ['البناء', 'كوّنها', 'الستايلات', 'احجز'] },
        { t: 'المكان', l: ['القاهرة', 'دبي', 'الرياض'] }
      ],
      contact: 'hello@kapsel.studio',
      rights: 'كل الحقوق محفوظة',
      demo: 'موقع تجريبي — العلامة والبيانات للعرض.'
    }
  },

  en: {
    dir: 'ltr',
    title: 'KAPSEL — a room inside your room',
    desc: 'A modular capsule workspace: panels, ceiling and desk cut to your room, installed and switched on in one day.',
    nav: { build: 'The build', configure: 'Configure', styles: 'Styles', book: 'Book', lang: 'AR' },
    hero: {
      eyebrow: 'Modular capsule workspace',
      title: 'A room inside<br>your room.',
      sub: 'Panels, ceiling and desk, cut to the size of your room. Installed and switched on in one day.',
      cta: 'Configure yours',
      cta2: 'See the styles',
      scroll: 'Scroll'
    },
    chapters: [
      { n: '01', label: 'SHELL', title: 'It starts with<br>the walls.', desc: 'Panels, ceiling and desk, cut to the size of your room.' },
      { n: '02', label: 'SCREENS', title: 'Three panels.<br>One horizon.', desc: 'Curved, at eye level, and they turn with you.', bullets: ['3 × 32″ curved', '4K · 144Hz', 'One cable'] },
      { n: '03', label: 'SOUND', title: 'Sound that stays<br>in the room.', desc: 'Acoustic panels built into the shell. Nothing leaks out.', bullets: ['2 × 5″ monitors', 'Headphones on a stand', 'Sealed inside'] },
      { n: '04', label: 'DESK KIT', title: 'Everything<br>within reach.', desc: '', bullets: ['Mechanical keyboard', 'Wireless mouse', 'Stream deck'] },
      { n: '05', label: 'LIGHT', title: 'Any colour,<br>any finish.', desc: 'Hidden strips, set from your phone.', bullets: ['4 styles', 'Hidden strips', 'Tap to change'] }
    ],
    cfg: {
      places: 'Places',
      stylesTab: 'Styles',
      title: 'Choose your build.',
      sub: 'Select a step. Each includes the ones before it.',
      total: 'TOTAL, INSTALLED',
      book: 'Book this build',
      base: 'The shell',
      on: 'Included',
      off: 'Not included'
    },
    st: {
      places: 'Places',
      stylesTab: 'Styles',
      same: 'Same room.',
      right: 'ANY COLOUR, ANY FINISH',
      book: 'Book this style'
    },
    stats: [
      { k: '6–14 m²', v: 'Room size' },
      { k: 'One day', v: 'Install and power-up' },
      { k: '4', v: 'Finishes' },
      { k: '10 years', v: 'Panel warranty' }
    ],
    why: {
      title: 'Not a fit-out. A room you build and unbuild.',
      items: [
        { t: 'It moves with you', d: 'Every panel comes off on its own. Change flats, take the room.' },
        { t: 'Nothing gets drilled', d: 'It mounts on its own frame, not your walls.' },
        { t: 'Everything hidden', d: 'Power, cables and sound all live inside the panels.' }
      ]
    },
    faq: {
      title: 'Asked before',
      items: [
        { q: 'Does it fit through a door?', a: 'Yes. The panels flat-pack through any 80 cm door and go up inside the room.' },
        { q: 'How much room does it take?', a: 'From 6 to 14 m². We cut to your measurements and fix the price after the visit.' },
        { q: 'How long is the install?', a: 'One day. We arrive in the morning and leave it switched on.' },
        { q: 'What power does it need?', a: 'One 16 A line. Everything else lives inside the shell.' },
        { q: 'Can I take it with me?', a: 'Yes. Half a day to take down, half a day to put up again.' }
      ]
    },
    book: {
      eyebrow: 'BOOK YOUR BUILD',
      title: 'Three steps.<br>One day on site.',
      steps: [
        { n: '01', t: 'We measure', d: 'Send the room size or book a visit.' },
        { n: '02', t: 'We design', d: 'You get your room in 3D and a fixed price.' },
        { n: '03', t: 'We build', d: 'Installed, wired and switched on in one day.' }
      ],
      name: 'Name',
      email: 'Email',
      room: 'Room size',
      roomOpts: ['6–8 m²', '8–14 m²', '14–20 m²'],
      style: 'Style',
      your: 'Your build',
      full: 'Full room, light included',
      submit: 'Request my build',
      okTitle: 'Request received.',
      okBody: 'We come back within one working day with a measuring slot.',
      demo: 'Demo site — the request is not sent anywhere.'
    },
    footer: {
      tagline: 'A room inside your room.',
      cols: [
        { t: 'Product', l: ['The build', 'Configure', 'Styles', 'Book'] },
        { t: 'Places', l: ['Cairo', 'Dubai', 'Riyadh'] }
      ],
      contact: 'hello@kapsel.studio',
      rights: 'All rights reserved',
      demo: 'Demo build — brand and data are for showcase.'
    }
  }
};
