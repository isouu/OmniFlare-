const COMPANY_DATA = {
  en: {
    why: [
      { iconName: 'Zap', title: 'Innovation', description: 'Modern software and AI.' },
      { iconName: 'ShieldCheck', title: 'Quality', description: 'Clean, tested code.' },
      { iconName: 'Cpu', title: 'Modern Tech', description: 'Up-to-date frameworks.' },
      { iconName: 'LifeBuoy', title: 'Support', description: 'Continued updates.' },
    ],
    values: [
      { title: 'Clarity', description: 'Simple, clean systems.' },
      { title: 'Transparency', description: 'Clear deliverables.' },
      { title: 'Precision', description: 'Detail-focused builds.' },
      { title: 'Support', description: 'Direct communication.' },
    ],
    teamSlots: [
      { role: 'Software & Systems' },
      { role: 'Web & UI/UX' },
      { role: 'AI & Solutions' },
    ],
    faq: [
      {
        q: 'How do we start?',
        a: 'Use the contact form or reach out directly.',
      },
      {
        q: 'Which languages are supported?',
        a: 'English, French, and Arabic.',
      },
    ],
  },
  fr: {
    why: [
      { iconName: 'Zap', title: 'Innovation', description: 'Logiciels modernes et IA.' },
      { iconName: 'ShieldCheck', title: 'Qualité', description: 'Code propre et testé.' },
      { iconName: 'Cpu', title: 'Tech Moderne', description: 'Outils actuels et durables.' },
      { iconName: 'LifeBuoy', title: 'Support', description: 'Suivi continu.' },
    ],
    values: [
      { title: 'Clarté', description: 'Systèmes simples.' },
      { title: 'Transparence', description: 'Livrables clairs.' },
      { title: 'Précision', description: 'Soin des détails.' },
      { title: 'Support', description: 'Contact direct.' },
    ],
    teamSlots: [
      { role: 'Logiciels & Systèmes' },
      { role: 'Web & UI/UX' },
      { role: 'IA & Solutions' },
    ],
    faq: [
      {
        q: 'Comment démarrer ?',
        a: 'Via le formulaire de contact.',
      },
      {
        q: 'Langues disponibles ?',
        a: 'Français, arabe et anglais.',
      },
    ],
  },
  ar: {
    why: [
      { iconName: 'Zap', title: 'الابتكار', description: 'برمجيات حديثة وذكاء اصطناعي.' },
      { iconName: 'ShieldCheck', title: 'الجودة', description: 'كود نظيف ومختبر.' },
      { iconName: 'Cpu', title: 'تقنية حديثة', description: 'تقنيات متطورة.' },
      { iconName: 'LifeBuoy', title: 'الدعم', description: 'متابعة مستمرة.' },
    ],
    values: [
      { title: 'الوضوح', description: 'أنظمة بسيطة.' },
      { title: 'الشفافية', description: 'تسليم واضح.' },
      { title: 'الدقة', description: 'اهتمام بالتفاصيل.' },
      { title: 'الدعم', description: 'تواصل مباشر.' },
    ],
    teamSlots: [
      { role: 'البرمجيات والأنظمة' },
      { role: 'الويب و UI/UX' },
      { role: 'الذكاء الاصطناعي والحلول الذكية' },
    ],
    faq: [
      {
        q: 'كيف نبدأ؟',
        a: 'أرسل رسالة عبر نموذج التواصل.',
      },
      {
        q: 'ما اللغات المتوفرة؟',
        a: 'العربية، الفرنسية، والإنجليزية.',
      },
    ],
  },
};

export function getCompanyData(lang = 'en') {
  return COMPANY_DATA[lang] || COMPANY_DATA.en;
}
