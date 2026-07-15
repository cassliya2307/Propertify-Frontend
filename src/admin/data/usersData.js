// ---------------------------------------------------------------------------
// Mock user data — 104 realistic Nigerian users for development
// ---------------------------------------------------------------------------

const FIRST_NAMES = [
  'Adaeze','Chukwuemeka','Fatima','Ibrahim','Ngozi','Oluwaseun','Amaka','Babatunde',
  'Chidinma','Emeka','Funmilayo','Gbenga','Halima','Ifeoma','Jide','Kelechi',
  'Lola','Musa','Nkechi','Obinna','Patience','Quadri','Rachael','Samuel',
  'Tunde','Uche','Vivian','Wale','Xena','Yetunde','Zainab','Adewale',
  'Blessing','Chidi','Damilola','Ekene','Folake','Grace','Hassan','Ify',
  'Joke','Kunle','Lami','Michael','Nnamdi','Ola','Precious','Qudus',
  'Rita','Sunday','Taiwo','Uju','Victor','Wura','Yemi','Zara',
  'Adaora','Biodun','Chiamaka','David','Esther','Frank','Gladys','Henry',
  'Isioma','James','Kanayo','Lilian','Moses','Nadia','Osas','Peter',
  'Queeneth','Rotimi','Stella','Timothy','Uchechi','Valentine','Winnie','Xavier',
  'Yewande','Zubair','Akin','Bisi','Chibuzor','Dayo','Efua','Felix',
  'Gbemi','Hauwa','Ikenna','Josephine','Kemi','Lanre','Mary','Ngozichukwuka',
];

const LAST_NAMES = [
  'Okafor','Adeyemi','Musa','Ibrahim','Eze','Okonkwo','Adeleke','Bakare',
  'Chukwu','Danjuma','Eze','Fashola','Garba','Hassan','Idowu','Johnson',
  'Kalu','Lawal','Mba','Nwosu','Obi','Peters','Quadri','Raji',
  'Smith','Tunde','Usman','Victor','Williams','Yakubu','Zaria','Adeola',
  'Bello','Chima','Dike','Ekwueme','Femi','Gana','Haruna','Ikem',
  'Jideofor','Kayode','Leke','Muazu','Nzeka','Okeke','Paul','Rasheed',
  'Sule','Thomas','Uche','Vandu','Waziri','Xara','Yisa','Zubairu',
];

const DOMAINS = ['gmail.com','yahoo.com','outlook.com','protonmail.com','icloud.com','hotmail.com'];

const ACCOUNT_TYPES = ['Buyer','Seller','Lawyer','Surveyor','Insurance Officer','Developer'];

const NIGERIAN_PHONES = () => {
  const prefixes = ['0801','0802','0803','0805','0806','0807','0808','0809',
                    '0810','0811','0812','0813','0814','0815','0816','0817',
                    '0818','0819','0901','0902','0903','0904','0905','0906'];
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  const rest = Math.floor(Math.random() * 9000000 + 1000000);
  return `${prefix} ${rest}`;
};

const LOCATIONS = [
  'Lagos, Nigeria','Abuja, Nigeria','Kano, Nigeria','Port Harcourt, Nigeria',
  'Ibadan, Nigeria','Enugu, Nigeria','Benin City, Nigeria','Kaduna, Nigeria',
  'Onitsha, Nigeria','Aba, Nigeria','Warri, Nigeria','Calabar, Nigeria',
];

const RECENT_ACTIVITIES = [
  'Updated profile information','Submitted property verification request',
  'Viewed insurance policy details','Downloaded trust score report',
  'Logged in from new device','Changed account password',
  'Uploaded property documents','Requested verification review',
  'Accepted terms of service','Completed KYC verification',
];

/** Deterministic pseudo-random using seed so data is stable across renders. */
function seededRandom(seed) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}

function pickRandom(arr, rand) {
  return arr[Math.floor(rand() * arr.length)];
}

function randomDate(rand, daysBack = 730) {
  const now = Date.now();
  const ms = Math.floor(rand() * daysBack * 86400000);
  return new Date(now - ms).toISOString().split('T')[0];
}

function randomLoginDate(rand) {
  const hoursBack = Math.floor(rand() * 168); // within last week
  return new Date(Date.now() - hoursBack * 3600000).toISOString().replace('T', ' ').slice(0, 16);
}

function generateUsers() {
  const users = [];

  // Fixed admin and officer accounts first
  users.push({
    id: 'admin-001',
    name: 'Platform Admin',
    email: 'admin@propertify.ng',
    phone: '0801 234 5678',
    role: 'ADMINISTRATOR',
    status: 'active',
    verified: true,
    accountType: 'Administrator',
    location: 'Lagos, Nigeria',
    joinedDate: '2024-01-15',
    lastLogin: '2026-07-03 09:15',
    propertiesOwned: 0,
    insurancePolicies: 0,
    trustScore: null,
    password: 'Admin1234!',
    recentActivity: [
      { text: 'Reviewed 5 verification requests', time: '2 hours ago' },
      { text: 'Updated system settings', time: '1 day ago' },
      { text: 'Generated monthly report', time: '2 days ago' },
    ],
  });

  users.push({
    id: 'officer-001',
    name: 'Verification Officer',
    email: 'officer@propertify.ng',
    phone: '0802 345 6789',
    role: 'VERIFICATION_OFFICER',
    status: 'active',
    verified: true,
    accountType: 'Verification Officer',
    location: 'Abuja, Nigeria',
    joinedDate: '2024-02-20',
    lastLogin: '2026-07-03 08:30',
    propertiesOwned: 0,
    insurancePolicies: 0,
    trustScore: null,
    password: 'Officer123!',
    recentActivity: [
      { text: 'Verified property in Lekki', time: '1 hour ago' },
      { text: 'Submitted verification report', time: '3 hours ago' },
      { text: 'Assigned to new property case', time: '1 day ago' },
    ],
  });

  users.push({
    id: 'buyer-001',
    name: 'Mock Buyer',
    email: 'buyer@propertify.ng',
    phone: '0803 456 7890',
    role: 'PROPERTY_OWNER',
    profileType: 'BUYER',
    status: 'active',
    verified: true,
    accountType: 'Buyer',
    location: 'Lagos, Nigeria',
    joinedDate: '2024-03-10',
    lastLogin: '2026-07-03 09:00',
    propertiesOwned: 2,
    insurancePolicies: 1,
    trustScore: 92,
    password: 'Buyer123!',
    recentActivity: [],
  });

  users.push({
    id: 'seller-001',
    name: 'Mock Seller',
    email: 'seller@propertify.ng',
    phone: '0804 567 8901',
    role: 'PROPERTY_OWNER',
    profileType: 'SELLER',
    status: 'active',
    verified: true,
    accountType: 'Seller',
    location: 'Lagos, Nigeria',
    joinedDate: '2024-03-12',
    lastLogin: '2026-07-03 10:00',
    propertiesOwned: 4,
    insurancePolicies: 2,
    trustScore: 88,
    password: 'Seller123!',
    recentActivity: [],
  });

  users.push({
    id: 'lawyer-001',
    name: 'Mock Lawyer',
    email: 'lawyer@propertify.ng',
    phone: '0805 678 9012',
    role: 'LEGAL_OFFICER',
    status: 'active',
    verified: true,
    accountType: 'Lawyer',
    location: 'Ikeja, Lagos',
    joinedDate: '2024-04-01',
    lastLogin: '2026-07-03 11:00',
    propertiesOwned: 0,
    insurancePolicies: 0,
    trustScore: null,
    password: 'Lawyer123!',
    recentActivity: [],
  });

  users.push({
    id: 'registry-001',
    name: 'Mock Registry Officer',
    email: 'registry@propertify.ng',
    phone: '0806 789 0123',
    role: 'LAND_REGISTRY_OFFICER',
    status: 'active',
    verified: true,
    accountType: 'Registry Officer',
    location: 'Lagos, Nigeria',
    joinedDate: '2024-04-05',
    lastLogin: '2026-07-03 12:00',
    propertiesOwned: 0,
    insurancePolicies: 0,
    trustScore: null,
    password: 'Registry123!',
    recentActivity: [],
  });

  users.push({
    id: 'inspector-001',
    name: 'Mock Inspector',
    email: 'inspector@propertify.ng',
    phone: '0807 890 1234',
    role: 'INSPECTOR',
    status: 'active',
    verified: true,
    accountType: 'Inspector',
    location: 'Lekki, Lagos',
    joinedDate: '2024-04-10',
    lastLogin: '2026-07-03 13:00',
    propertiesOwned: 0,
    insurancePolicies: 0,
    trustScore: null,
    password: 'Inspector123!',
    recentActivity: [],
  });

  // Generate 102 more users
  for (let i = 0; i < 102; i++) {
    const rand = seededRandom(i * 7919 + 31337);
    const firstName = pickRandom(FIRST_NAMES, rand);
    const lastName = pickRandom(LAST_NAMES, rand);
    const domain = pickRandom(DOMAINS, rand);
    const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i > 50 ? i : ''}@${domain}`;

    const roleRand = rand();
    const role = roleRand < 0.04 ? 'admin' : roleRand < 0.12 ? 'officer' : 'customer';

    const statusRand = rand();
    const status = statusRand < 0.72 ? 'active' : statusRand < 0.88 ? 'inactive' : 'suspended';

    const verifiedRand = rand();
    const verified = verifiedRand < 0.65;

    const trustScore = role === 'customer' ? Math.floor(rand() * 40 + 60) : null;

    const activityCount = Math.floor(rand() * 3) + 1;
    const recentActivity = Array.from({ length: activityCount }, (_, ai) => ({
      text: pickRandom(RECENT_ACTIVITIES, seededRandom(i * 13 + ai * 7)),
      time: `${Math.floor(rand() * 48 + 1)} hours ago`,
    }));

    users.push({
      id: `user-${String(i + 2).padStart(3, '0')}`,
      name: `${firstName} ${lastName}`,
      email,
      phone: NIGERIAN_PHONES(),
      role: role === 'admin' ? 'ADMINISTRATOR' : role === 'officer' ? 'VERIFICATION_OFFICER' : 'PROPERTY_OWNER',
      profileType: role === 'customer' ? (rand() > 0.5 ? 'BUYER' : 'SELLER') : undefined,
      status,
      verified,
      accountType: role === 'customer' ? pickRandom(ACCOUNT_TYPES, rand) : role === 'officer' ? 'Verification Officer' : 'Administrator',
      location: pickRandom(LOCATIONS, rand),
      joinedDate: randomDate(rand),
      lastLogin: status !== 'inactive' ? randomLoginDate(rand) : randomDate(seededRandom(i * 3), 90),
      propertiesOwned: role === 'customer' ? Math.floor(rand() * 5) : 0,
      insurancePolicies: role === 'customer' ? Math.floor(rand() * 3) : 0,
      trustScore,
      recentActivity,
    });
  }

  return users;
}

export const mockUsers = generateUsers();

// Pre-computed stats
export const userStats = {
  total: mockUsers.length,
  admins: mockUsers.filter(u => u.role === 'ADMINISTRATOR').length,
  officers: mockUsers.filter(u => u.role === 'VERIFICATION_OFFICER').length,
  customers: mockUsers.filter(u => u.role === 'PROPERTY_OWNER').length,
  active: mockUsers.filter(u => u.status === 'active').length,
  inactive: mockUsers.filter(u => u.status === 'inactive').length,
  suspended: mockUsers.filter(u => u.status === 'suspended').length,
  verified: mockUsers.filter(u => u.verified).length,
  pending: mockUsers.filter(u => !u.verified).length,
};
