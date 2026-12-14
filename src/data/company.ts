/**
 * Company facts. Everything public about Varna Solar lives here, once.
 * Anything marked `verified: false` is hidden on the site until the client confirms it
 * (see CLIENT-CHECKLIST.md).
 */

export const company = {
  legalName: 'Varna Solar Pvt. Ltd.',
  name: 'Varna Solar',
  tagline: 'Powering a cleaner future',
  cin: 'U35105TS2025PTC197488',
  tan: 'HYDV28422C',
  incorporated: '2025 · Registrar of Companies, Telangana',
  group: 'Raion Techno Group',
  oem: 'Waaree channel partner',
  phone: { display: '+91 91824 45679', tel: '+919182445679', whatsapp: '919182445679' },
  email: 'info@varnasolar.com',
  hq: {
    name: 'Hyderabad (HQ)',
    address: '8-3-214/7/1A, 2nd Floor, Pillar No. 1036, Sanjeeva Reddy Nagar, Hyderabad, Telangana 500038',
    short: 'SR Nagar, Hyderabad',
    lat: 17.38405,
    lng: 78.45636,
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Sanjeeva+Reddy+Nagar+Hyderabad+500038',
  },
  leadership: [
    {
      name: 'Mrs. Thade Suvarna Devi',
      initials: 'TS',
      role: 'Managing Director & Co-founder',
      focus: ['Corporate strategy', 'Financial governance', 'Regional expansion'],
      // DIN differs between the live homepage and /about-us. Hidden until reconciled with MCA.
      din: { value: '', verified: false },
    },
    {
      name: 'Mr. Thade Soma Sekhar',
      initials: 'TS',
      role: 'Director — Engineering & Operations',
      focus: ['EPC execution', 'Net-metering approvals', 'Quality assurance'],
      din: { value: '', verified: false },
    },
  ],
} as const;

export type Branch = {
  id: string;
  name: string;
  te: string;
  town: string;
  state: 'Telangana' | 'Andhra Pradesh';
  discom: string;
  pin: string;
  lat: number;
  lng: number;
  /** Street address — pending for regional desks. */
  address: string | null;
  serves: string;
};

export const branches: Branch[] = [
  { id: 'hyd', name: 'Hyderabad (HQ)', te: 'హైదరాబాద్ (ప్రధాన కార్యాలయం)', town: 'Hyderabad', state: 'Telangana', discom: 'TGSPDCL', pin: '500038', lat: 17.38405, lng: 78.45636, address: company.hq.address, serves: 'Greater Hyderabad, Mahbubnagar, Nalgonda' },
  { id: 'tan', name: 'Tandur', te: 'తాండూర్', town: 'Tandur', state: 'Telangana', discom: 'TGSPDCL', pin: '501141', lat: 17.251, lng: 77.5843, address: null, serves: 'Vikarabad & western Telangana' },
  { id: 'adb', name: 'Adilabad', te: 'ఆదిలాబాద్', town: 'Adilabad', state: 'Telangana', discom: 'TGNPDCL', pin: '504001', lat: 19.672, lng: 78.5359, address: null, serves: 'Northern Telangana' },
  { id: 'vzg', name: 'Visakhapatnam', te: 'విశాఖపట్నం', town: 'Vizag', state: 'Andhra Pradesh', discom: 'APEPDCL', pin: '530001', lat: 17.6801, lng: 83.2016, address: null, serves: 'North coastal Andhra' },
  { id: 'vmp', name: 'Vempalli', te: 'వేంపల్లి', town: 'Vempalli', state: 'Andhra Pradesh', discom: 'APSPDCL', pin: '516329', lat: 14.3667, lng: 78.467, address: null, serves: 'Rayalaseema (Kadapa district)' },
];

export const waLink = (text: string) =>
  `https://wa.me/${company.phone.whatsapp}?text=${encodeURIComponent(text)}`;
