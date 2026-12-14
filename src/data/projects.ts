/**
 * Project references named on varnasolar.com. Photos are only Varna's own site photos
 * (cropped from their published collages). Capacity figures stay hidden until the client
 * confirms them against commissioning records (the live site has conflicting numbers).
 */
export type Kind = 'rooftop' | 'pump' | 'commercial' | 'public';
export type Photo = { src: string; w: number; h: number; alt: string; altTe: string };
export type Project = {
  id: string; place: string; placeTe: string; district: string; state: string; discom: string; kind: Kind;
  scope: string; scopeTe: string; lat: number | null; lng: number | null; photos?: Photo[];
  story: string; storyTe: string;
  figure?: { text: string; verified: boolean };
};

export const kinds: Record<Kind, { en: string; te: string }> = {
  rooftop: { en: 'Homes & institutions', te: 'ఇళ్ళు & సంస్థలు' },
  pump: { en: 'Farm pumps', te: 'వ్యవసాయ పంపులు' },
  commercial: { en: 'Commercial & industrial', te: 'వాణిజ్య & పారిశ్రామిక' },
  public: { en: 'Public lighting & utility', te: 'వీధి దీపాలు & ప్రజా సేవలు' },
};

const P = '/images/projects/';
export const projects: Project[] = [
  {
    id: 'sathupalli', place: 'Sathupalli', placeTe: 'సత్తుపల్లి', district: 'Khammam', state: 'Telangana', discom: 'TGNPDCL', kind: 'pump',
    scope: 'Solar water pumps for multi-crop irrigation', scopeTe: 'బహుళ పంటల సాగుకు సోలార్ నీటి పంపులు', lat: 17.2055, lng: 80.8378,
    story: 'Solar pumps for farming communities, giving reliable daytime water without diesel. The handover was done with the women farmers’ group.',
    storyTe: 'రైతు కుటుంబాలకు సోలార్ పంపులు — డీజిల్ లేకుండా పగటిపూట నమ్మకమైన నీరు. మహిళా రైతు సంఘంతో కలిసి అప్పగింత జరిగింది.',
    photos: [
      { src: P + 'sathupalli-pumps-orchard.webp', w: 406, h: 382, alt: 'Solar pump array on a single-pole mount in a mango orchard, Sathupalli', altTe: 'సత్తుపల్లిలో మామిడి తోటలో సోలార్ పంపు ప్యానెళ్లు' },
      { src: P + 'sathupalli-pumps-field.webp', w: 332, h: 390, alt: 'Two solar pump arrays beside a field, Sathupalli', altTe: 'సత్తుపల్లిలో పొలం పక్కన రెండు సోలార్ పంపు ప్యానెళ్లు' },
      { src: P + 'sathupalli-handover.webp', w: 779, h: 327, alt: 'Handover of solar pumps to a women farmers’ group in front of the panels', altTe: 'మహిళా రైతు సంఘానికి సోలార్ పంపుల అప్పగింత' },
    ],
    figure: { text: '300 pumps', verified: false },
  },
  {
    id: 'mahbubnagar', place: 'Mahbubnagar', placeTe: 'మహబూబ్‌నగర్', district: 'Mahbubnagar', state: 'Telangana', discom: 'TGSPDCL', kind: 'commercial',
    scope: 'Commercial rooftop plant for continuous load', scopeTe: 'నిరంతర లోడ్ కోసం వాణిజ్య రూఫ్‌టాప్ ప్లాంట్', lat: 16.7375, lng: 78.0081,
    story: 'Elevated rooftop structure on an RCC building, cutting daytime grid consumption.',
    storyTe: 'RCC భవనంపై ఎత్తైన స్ట్రక్చర్‌తో రూఫ్‌టాప్ ప్లాంట్ — పగటి గ్రిడ్ వినియోగం తగ్గింది.',
    photos: [
      { src: P + 'mahbubnagar-rooftop-1.webp', w: 734, h: 395, alt: 'Elevated solar array on an RCC rooftop overlooking green hills, Mahbubnagar', altTe: 'మహబూబ్‌నగర్‌లో RCC పైకప్పుపై ఎత్తైన సోలార్ ప్యానెళ్లు' },
      { src: P + 'mahbubnagar-rooftop-2.webp', w: 734, h: 327, alt: 'Second view of the Mahbubnagar rooftop array under a cloudy sky', altTe: 'మహబూబ్‌నగర్ రూఫ్‌టాప్ ప్లాంట్ — మరో దృశ్యం' },
    ],
    figure: { text: '100 kW', verified: false },
  },
  { id: 'hyderabad', place: 'Hyderabad', placeTe: 'హైదరాబాద్', district: 'Hyderabad', state: 'Telangana', discom: 'TGSPDCL', kind: 'rooftop', scope: 'Residential rooftops with net metering', scopeTe: 'నెట్ మీటరింగ్‌తో ఇళ్ల పైకప్పులు', lat: 17.385, lng: 78.4564, story: 'Home rooftops across the city, from RCC terraces with water tanks to elevated structures.', storyTe: 'నగరమంతా ఇళ్ల పైకప్పులు — వాటర్ ట్యాంకులున్న RCC టెర్రస్‌ల నుంచి ఎత్తైన స్ట్రక్చర్ల వరకు.' },
  { id: 'sangareddy', place: 'Sangareddy', placeTe: 'సంగారెడ్డి', district: 'Sangareddy', state: 'Telangana', discom: 'TGSPDCL', kind: 'rooftop', scope: 'Residential rooftop plant', scopeTe: 'ఇంటి రూఫ్‌టాప్ ప్లాంట్', lat: 17.6247, lng: 78.0866, story: 'Residential rooftop system under PM Surya Ghar.', storyTe: 'PM సూర్య ఘర్ కింద ఇంటి రూఫ్‌టాప్ సిస్టమ్.' },
  { id: 'choutuppal', place: 'Choutuppal', placeTe: 'చౌటుప్పల్', district: 'Yadadri Bhuvanagiri', state: 'Telangana', discom: 'TGSPDCL', kind: 'commercial', scope: 'Factory rooftop EPC', scopeTe: 'ఫ్యాక్టరీ రూఫ్‌టాప్ EPC', lat: 17.2516, lng: 78.8987, story: 'Rooftop EPC on an industrial shed along the Vijayawada highway corridor.', storyTe: 'విజయవాడ హైవే వెంట పారిశ్రామిక షెడ్‌పై రూఫ్‌టాప్ EPC.' },
  { id: 'warangal', place: 'Warangal', placeTe: 'వరంగల్', district: 'Warangal', state: 'Telangana', discom: 'TGNPDCL', kind: 'rooftop', scope: 'Residential rooftop, PM Surya Ghar', scopeTe: 'ఇంటి రూఫ్‌టాప్, PM సూర్య ఘర్', lat: 17.9689, lng: 79.5941, story: 'Home rooftop with subsidy filing and net metering through TGNPDCL.', storyTe: 'సబ్సిడీ దరఖాస్తు, TGNPDCL ద్వారా నెట్ మీటరింగ్‌తో ఇంటి రూఫ్‌టాప్.' },
  { id: 'karimnagar', place: 'Karimnagar', placeTe: 'కరీంనగర్', district: 'Karimnagar', state: 'Telangana', discom: 'TGNPDCL', kind: 'rooftop', scope: 'Institutional rooftop plant', scopeTe: 'సంస్థాగత రూఫ్‌టాప్ ప్లాంట్', lat: 18.4392, lng: 79.1286, story: 'Rooftop system for an institutional building.', storyTe: 'ఒక సంస్థ భవనానికి రూఫ్‌టాప్ సిస్టమ్.' },
  { id: 'vikarabad', place: 'Vikarabad', placeTe: 'వికారాబాద్', district: 'Vikarabad', state: 'Telangana', discom: 'TGSPDCL', kind: 'pump', scope: 'Agricultural solar pump', scopeTe: 'వ్యవసాయ సోలార్ పంపు', lat: 17.3381, lng: 77.9044, story: 'Borewell pump on solar near our Tandur branch.', storyTe: 'మా తాండూర్ బ్రాంచ్ దగ్గర సోలార్‌తో నడిచే బోరు పంపు.' },
  { id: 'lankupalli', place: 'Lankupalli', placeTe: 'లంకుపల్లి', district: 'Telangana', state: 'Telangana', discom: 'TGSPDCL', kind: 'public', scope: 'Public street lighting', scopeTe: 'వీధి దీపాలు', lat: null, lng: null, story: 'Off-grid solar street lights for village roads.', storyTe: 'గ్రామ రోడ్లకు ఆఫ్-గ్రిడ్ సోలార్ వీధి దీపాలు.' },
  { id: 'kakinada', place: 'Kakinada', placeTe: 'కాకినాడ', district: 'Kakinada', state: 'Andhra Pradesh', discom: 'APEPDCL', kind: 'commercial', scope: 'Industrial solar plant', scopeTe: 'పారిశ్రామిక సోలార్ ప్లాంట్', lat: 16.9891, lng: 82.2475, story: 'Industrial rooftop EPC on the coast, with mounting rated for coastal wind.', storyTe: 'తీర ప్రాంత గాలులకు తగిన మౌంటింగ్‌తో పారిశ్రామిక రూఫ్‌టాప్ EPC.' },
  { id: 'assam', place: 'Assam', placeTe: 'అస్సాం', district: 'Assam', state: 'Assam', discom: 'APDCL', kind: 'public', scope: 'Ground-mounted plant and street lighting', scopeTe: 'గ్రౌండ్-మౌంటెడ్ ప్లాంట్, వీధి దీపాలు', lat: null, lng: null, story: 'Ground-mounted solar and off-grid street lights with lithium battery storage.', storyTe: 'లిథియం బ్యాటరీతో గ్రౌండ్-మౌంటెడ్ సోలార్, ఆఫ్-గ్రిడ్ వీధి దీపాలు.', figure: { text: '300 street lights (with Telangana)', verified: false } },
];

/** Varna's own street-light installation photos (location not stated: see CLIENT-CHECKLIST). */
export const streetLightPhotos: Photo[] = [
  { src: P + 'streetlight-hills-1.webp', w: 327, h: 507, alt: 'Off-grid solar street light being installed by a hillside path, with local residents', altTe: 'కొండ దారి పక్కన ఆఫ్-గ్రిడ్ సోలార్ వీధి దీపం ఏర్పాటు' },
  { src: P + 'streetlight-hills-2.webp', w: 258, h: 395, alt: 'Completed off-grid solar street light against a valley', altTe: 'లోయ నేపథ్యంలో పూర్తయిన సోలార్ వీధి దీపం' },
];
