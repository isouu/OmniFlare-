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
      slug: 'business-systems',
      iconName: 'Workflow',
      title: 'E-Commerce & Business Systems',
      shortDescription: 'Online stores, ERP, and management dashboards.',
    },
    {
      slug: 'ui-ux-design',
      iconName: 'Layers',
      title: 'UI/UX Design',
      shortDescription: 'Clean interfaces built for clarity.',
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
      slug: 'business-systems',
      iconName: 'Workflow',
      title: 'E-Commerce & Systèmes de Gestion',
      shortDescription: 'Boutiques en ligne, ERP et tableaux de bord.',
    },
    {
      slug: 'ui-ux-design',
      iconName: 'Layers',
      title: 'Design UI/UX',
      shortDescription: 'Interfaces claires et intuitives.',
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
      slug: 'business-systems',
      iconName: 'Workflow',
      title: 'المتاجر الإلكترونية وأنظمة التسيير',
      shortDescription: 'متاجر احترافية، برامج إدارة المخزون ولوحات تحكم.',
    },
    {
      slug: 'ui-ux-design',
      iconName: 'Layers',
      title: 'تصميم واجهات وتجربة المستخدم',
      shortDescription: 'واجهات واضحة وسهلة الاستخدام.',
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
