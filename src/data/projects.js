const PROJECT_SLOTS = {
  en: [
    {
      id: 'slot-1',
      name: 'Project 01',
      shortDescription: 'Project details coming soon.',
    },
    {
      id: 'slot-2',
      name: 'Project 02',
      shortDescription: 'Project details coming soon.',
    },
    {
      id: 'slot-3',
      name: 'Project 03',
      shortDescription: 'Project details coming soon.',
    },
  ],
  fr: [
    {
      id: 'slot-1',
      name: 'Projet 01',
      shortDescription: 'Détails bientôt disponibles.',
    },
    {
      id: 'slot-2',
      name: 'Projet 02',
      shortDescription: 'Détails bientôt disponibles.',
    },
    {
      id: 'slot-3',
      name: 'Projet 03',
      shortDescription: 'Détails bientôt disponibles.',
    },
  ],
  ar: [
    {
      id: 'slot-1',
      name: 'مشروع 01',
      shortDescription: 'تفاصيل المشروع قريباً.',
    },
    {
      id: 'slot-2',
      name: 'مشروع 02',
      shortDescription: 'تفاصيل المشروع قريباً.',
    },
    {
      id: 'slot-3',
      name: 'مشروع 03',
      shortDescription: 'تفاصيل المشروع قريباً.',
    },
  ],
};

export function getProjects(lang = 'en') {
  return PROJECT_SLOTS[lang] || PROJECT_SLOTS.en;
}
