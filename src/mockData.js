export const communityNeeds = [
  {
    id: 'n1',
    title: 'Fallen Tree Blocking Major Intersection',
    description: 'A large oak tree has fallen across Abbey Road, severing local traffic. Needs clearing before rush hour. Similar events happen regularly across London boroughs after storms.',
    urgency: 'low',
    skill: 'labor',
    icon: '🪓',
    location: 'London, UK',
    lat: 51.5074,
    lng: -0.1278,
    status: 'active',
    source: { label: 'BBC News: Storm Damage UK', url: 'https://www.bbc.com/news/uk' },
    contacts: [{name: 'City Public Works', number: '311'}, {name: 'Traffic Control', number: '020-7946-0001'}],
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    aiExplanation: "Traffic API detected zero flow on Abbey Road. AI recommends dispatching localized manual labor volunteers to clear debris and restore community movement."
  },
  {
    id: 'n2',
    title: 'Food Bank Delivery Blocked by Gridlock',
    description: 'Severe gridlock is delaying food bank delivery trucks leaving 2,000 families without aid. Mumbai gridlock regularly disrupts NGO operations per documented UN Human Development reports.',
    urgency: 'medium',
    skill: 'logistics',
    icon: '🚛',
    location: 'Mumbai, India',
    lat: 19.0760,
    lng: 72.8777,
    status: 'active',
    source: { label: 'UN Habitat: Urban Mobility India', url: 'https://unhabitat.org/urban-mobility' },
    contacts: [{name: 'Logistics Control', number: '1800-FOOD-MUM'}, {name: 'Highway Patrol', number: '103'}],
    timestamp: new Date(Date.now() - 7200000).toISOString(),
    aiExplanation: "Regional logistics models indicate cascading supply chain delays. System optimizing secondary route matrix and assigning logistics specialists to intercept transports."
  },
  {
    id: 'n3',
    title: 'Hospital Power Failure — Generator Down',
    description: 'Major grid collapse affecting Memorial Hospital ICU. Backup generators failing. Directly mirrors the 2021 Texas grid failure which left 246 people dead (ERCOT Report, 2021).',
    urgency: 'high',
    skill: 'medical',
    icon: '🩺',
    location: 'Houston, Texas, USA',
    lat: 29.7604,
    lng: -95.3698,
    status: 'active',
    source: { label: 'ERCOT: Texas Power Crisis Report 2021', url: 'https://www.ercot.com/gridinfo/resource' },
    contacts: [{name: 'Emergency Services', number: '911'}, {name: 'Houston Grid Desk', number: '713-207-2222'}],
    timestamp: new Date(Date.now() - 14400000).toISOString(),
    aiExplanation: "Grid telemetry confirms blackout in medical sector. AI allocation instantly prioritizing all available technical and medical assets to Houston to secure life-support systems."
  },
  {
    id: 'n4',
    title: 'Cold-Chain Vaccine Delivery Stalled',
    description: 'Refrigeration unit failure at regional hub. 5,000 biological doses require immediate thermal transfer. Mirrors documented WHO cold-chain failures across East Africa (WHO, 2022).',
    urgency: 'high',
    skill: 'logistics',
    icon: '💉',
    location: 'Nairobi, Kenya',
    lat: -1.286389,
    lng: 36.817223,
    status: 'active',
    source: { label: 'WHO: Vaccine Cold Chain Africa 2022', url: 'https://www.who.int/news/item/cold-chain-vaccine' },
    contacts: [{name: 'Med-Logistics Hub', number: '+254 20 271 2828'}, {name: 'Disaster Dept', number: '119'}],
    timestamp: new Date(Date.now() - 28800000).toISOString(),
    aiExplanation: "Thermal sensors reported dangerous temperature spikes. AI models predict total spoilage in 45 minutes. Priority dispatching cold-transport vehicles to coordinate intercept."
  },
  {
    id: 'n5',
    title: 'Post-Flood Mental Health Crisis',
    description: 'Displaced families at central shelter requesting trauma counseling. Mirrors the 2022 Queensland floods affecting 22,000+ homes (Australian Red Cross Post-Flood Report).',
    urgency: 'medium',
    skill: 'counseling',
    icon: '🧠',
    location: 'Sydney, Australia',
    lat: -33.8688,
    lng: 151.2093,
    status: 'active',
    source: { label: 'Red Cross: Queensland Floods 2022', url: 'https://www.redcross.org.au/stories/queensland-floods-2022' },
    contacts: [{name: 'Mental Health Triage', number: '1800 011 511'}, {name: 'Emergency Services', number: '000'}],
    timestamp: new Date(Date.now() - 48800000).toISOString(),
    aiExplanation: "Sentiment analysis indicates elevated distress following the regional flood event. Scheduling trained counseling volunteers ensures equitable mental health resource distribution."
  }
];

export const registeredVolunteers = [
  {
    id: 'v1', name: 'Dr. Sarah Jenkins', contact: 'sarah.jenkins@resq.org',
    skill: 'medical', icon: '🩺', location: 'Houston, TX, USA',
    lat: 29.7500, lng: -95.3500, availability: 'Available',
    bio: 'Emergency Medicine physician with 12 years ICU experience. Red Cross certified first responder.',
    org: 'Houston Medical Volunteers', orgUrl: 'https://www.redcross.org'
  },
  {
    id: 'v2', name: 'Mike Ross', contact: 'mike.ross@resq.org',
    skill: 'labor', icon: '🪓', location: 'London, UK',
    lat: 51.5100, lng: -0.1300, availability: 'Available',
    bio: 'Civil works contractor specializing in debris clearance and emergency road restoration.',
    org: 'London Community Works', orgUrl: 'https://www.london.gov.uk'
  },
  {
    id: 'v3', name: 'Elena Rodriguez', contact: 'elena.rodriguez@resq.org',
    skill: 'counseling', icon: '🧠', location: 'Sydney, Australia',
    lat: -33.8500, lng: 151.2000, availability: 'Available',
    bio: 'Clinical psychologist specializing in post-disaster trauma & refugee mental health support.',
    org: 'Australian Red Cross', orgUrl: 'https://www.redcross.org.au'
  },
  {
    id: 'v4', name: 'David Chen', contact: 'david.chen@resq.org',
    skill: 'logistics', icon: '🚛', location: 'Mumbai, India',
    lat: 19.0500, lng: 72.8500, availability: 'Available',
    bio: 'Supply chain specialist with focus on last-mile NGO food distribution across South Asia.',
    org: 'UN World Food Programme', orgUrl: 'https://www.wfp.org'
  },
  {
    id: 'v5', name: 'Dr. Aisha Patel', contact: 'aisha.patel@resq.org',
    skill: 'medical', icon: '💉', location: 'Nairobi, Kenya',
    lat: -1.2500, lng: 36.8000, availability: 'Busy',
    bio: 'Epidemiologist and cold-chain specialist. Currently deployed on active WHO immunization program.',
    org: 'WHO Kenya', orgUrl: 'https://www.who.int/countries/ken'
  },
  {
    id: 'v6', name: 'James Wilson', contact: 'james.wilson@resq.org',
    skill: 'logistics', icon: '🚛', location: 'Nairobi, Kenya',
    lat: -1.3000, lng: 36.8500, availability: 'Available',
    bio: 'Fleet operations manager coordinating refrigerated logistics across East Africa.',
    org: 'Médecins Sans Frontières (MSF)', orgUrl: 'https://www.msf.org'
  },
];
