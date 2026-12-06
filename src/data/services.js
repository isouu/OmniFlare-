const SERVICES_DATA = {
  en: [
    {
      slug: 'software-development',
      iconName: 'Code2',
      title: 'Software Development',
      shortDescription: 'Custom apps and backend systems.',
    },
    {
      slug: 'web-development',
      iconName: 'Globe',
      title: 'Web Development',
      shortDescription: 'Fast, responsive websites and web apps.',
    },
    {
      slug: 'ai-machine-learning',
      iconName: 'Cpu',
      title: 'AI & Machine Learning',
      shortDescription: 'Practical AI tools and smart automation.',
    },
    {
      slug: 'ui-ux-design',
      iconName: 'Layers',
      title: 'UI/UX Design',
      shortDescription: 'Clean interfaces built for clarity.',
    },
    {
      slug: 'automation-integrations',
      iconName: 'Workflow',
      title: 'Automation & Integrations',
      shortDescription: 'Connected workflows and automated tasks.',
    },
    {
      slug: 'custom-digital-solutions',
      iconName: 'Compass',
      title: 'Custom Digital Solutions',
      shortDescription: 'Tailored systems built from scratch.',
    },
  ],
  fr: [
    {
      slug: 'software-development',
      iconName: 'Code2',
      title: 'Développement Logiciel',
      shortDescription: 'Applications et systèmes sur mesure.',
    },
    {
      slug: 'web-development',
      iconName: 'Globe',
      title: 'Développement Web',
      shortDescription: 'Sites web et applications responsives.',
    },
    {
      slug: 'ai-machine-learning',
      iconName: 'Cpu',
      title: 'IA & Machine Learning',
      shortDescription: 'Outils IA et automatisation intelligente.',
    },
    {
      slug: 'ui-ux-design',
      iconName: 'Layers',
      title: 'Design UI/UX',
      shortDescription: 'Interfaces claires et intuitives.',
    },
    {
      slug: 'automation-integrations',
      iconName: 'Workflow',
      title: 'Automatisation & Intégrations',
      shortDescription: 'Outils connectés et flux automatisés.',
    },
    {
      slug: 'custom-digital-solutions',
      iconName: 'Compass',
      title: 'Solutions Digitales Sur Mesure',
      shortDescription: 'Systèmes complets conçus pour vous.',
    },
  ],
  ar: [
    {
      slug: 'software-development',
      iconName: 'Code2',
      title: 'تطوير البرمجيات',
      shortDescription: 'تطبيقات وأنظمة مخصصة لعملك.',
    },
    {
      slug: 'web-development',
      iconName: 'Globe',
      title: 'تطوير المواقع الإلكترونية',
      shortDescription: 'مواقع وتطبيقات ويب سريعة ومتجاوبة.',
    },
    {
      slug: 'ai-machine-learning',
      iconName: 'Cpu',
      title: 'الذكاء الاصطناعي وتعلم الآلة',
      shortDescription: 'أدوات ذكاء اصطناعي وحلول ذكية.',
    },
    {
      slug: 'ui-ux-design',
      iconName: 'Layers',
      title: 'تصميم واجهات وتجربة المستخدم',
      shortDescription: 'واجهات واضحة وسهلة الاستخدام.',
    },
    {
      slug: 'automation-integrations',
      iconName: 'Workflow',
      title: 'الأتمتة وربط الأنظمة',
      shortDescription: 'ربط الأدوات وأتمتة المهام.',
    },
    {
      slug: 'custom-digital-solutions',
      iconName: 'Compass',
      title: 'حلول رقمية مخصصة',
      shortDescription: 'أنظمة متكاملة مبنية من الصفر.',
    },
  ],
};

export function getServices(lang = 'en') {
  return SERVICES_DATA[lang] || SERVICES_DATA.en;
}
