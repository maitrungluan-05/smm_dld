export const site = {
  stats: { minServices: 10, minPlatforms: 3 },
  contacts: {
    telegram: 'https://t.me/livediedld_bot',
    zalo: '',
    facebook: '',
  },
  address: '',
  phone: '',
  hours: '',
  policyUrl: '',
};

export const contactLinks = [
  { name: 'Telegram', href: site.contacts.telegram },
  { name: 'Zalo', href: site.contacts.zalo },
  { name: 'Facebook', href: site.contacts.facebook },
].filter(({ href }) => href.trim().length > 0);
