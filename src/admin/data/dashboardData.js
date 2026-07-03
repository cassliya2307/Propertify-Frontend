// KPI Data
export const kpiData = [
  {
    id: 'users',
    title: 'Total Users',
    value: '2,458',
    change: '+12.5%',
    changeType: 'up',
    color: 'green',
  },
  {
    id: 'properties',
    title: 'Properties Verified',
    value: '12,458',
    change: '+8.2%',
    changeType: 'up',
    color: 'blue',
  },
  {
    id: 'insurance',
    title: 'Insurance Policies',
    value: '8,734',
    change: '+15.3%',
    changeType: 'up',
    color: 'purple',
  },
  {
    id: 'pending',
    title: 'Pending Requests',
    value: '42',
    change: '-5.1%',
    changeType: 'down',
    color: 'orange',
  },
];

// Recent Verifications
export const recentVerifications = [
  {
    id: 'VER-001',
    property: 'Lekki Phase 1, Lagos',
    owner: 'John Adebayo',
    status: 'verified',
    trustScore: 92,
    officer: 'Sarah Williams',
    date: '2026-07-03',
  },
  {
    id: 'VER-002',
    property: 'Victoria Island, Lagos',
    owner: 'Mary Okonkwo',
    status: 'pending',
    trustScore: null,
    officer: 'Michael Chen',
    date: '2026-07-02',
  },
  {
    id: 'VER-003',
    property: 'Ikoyi Heights, Lagos',
    owner: 'David Oluwaseun',
    status: 'in-review',
    trustScore: null,
    officer: 'Sarah Williams',
    date: '2026-07-01',
  },
  {
    id: 'VER-004',
    property: 'Banana Island, Lagos',
    owner: 'Grace Nwosu',
    status: 'verified',
    trustScore: 88,
    officer: 'John Smith',
    date: '2026-06-30',
  },
  {
    id: 'VER-005',
    property: 'Ajah Estate, Lagos',
    owner: 'Peter Okoro',
    status: 'rejected',
    trustScore: 45,
    officer: 'Michael Chen',
    date: '2026-06-29',
  },
];

// Recent Users
export const recentUsers = [
  {
    id: 1,
    name: 'John Adebayo',
    email: 'john.adebayo@email.com',
    role: 'Buyer',
    status: 'active',
    lastLogin: '2026-07-03 09:15',
  },
  {
    id: 2,
    name: 'Mary Okonkwo',
    email: 'mary.okonkwo@email.com',
    role: 'Seller',
    status: 'active',
    lastLogin: '2026-07-03 08:30',
  },
  {
    id: 3,
    name: 'David Oluwaseun',
    email: 'david.o@email.com',
    role: 'Developer',
    status: 'active',
    lastLogin: '2026-07-02 16:45',
  },
  {
    id: 4,
    name: 'Grace Nwosu',
    email: 'grace.nwosu@email.com',
    role: 'Lawyer',
    status: 'active',
    lastLogin: '2026-07-01 14:20',
  },
  {
    id: 5,
    name: 'Peter Okoro',
    email: 'peter.okoro@email.com',
    role: 'Buyer',
    status: 'inactive',
    lastLogin: '2026-06-28 11:00',
  },
];

// Recent Activities
export const recentActivities = [
  {
    id: 1,
    type: 'verification',
    text: 'Verification VER-001 approved by Sarah Williams',
    time: '5 minutes ago',
  },
  {
    id: 2,
    type: 'user',
    text: 'New user John Adebayo registered',
    time: '1 hour ago',
  },
  {
    id: 3,
    type: 'insurance',
    text: 'Insurance policy issued for Property #1234',
    time: '2 hours ago',
  },
  {
    id: 4,
    type: 'claim',
    text: 'Claim #567 submitted and under review',
    time: '3 hours ago',
  },
  {
    id: 5,
    type: 'verification',
    text: 'Property verification VER-002 assigned to Michael Chen',
    time: '4 hours ago',
  },
];

// Chart Data - Monthly Verification Trend
export const verificationTrendData = {
  labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
  values: [850, 920, 1050, 1180, 1320, 1450, 1580],
};

// Property Categories Distribution
export const propertyCategoriesData = [
  { category: 'Residential', count: 5240, percentage: 42 },
  { category: 'Commercial', count: 3720, percentage: 30 },
  { category: 'Industrial', count: 2108, percentage: 17 },
  { category: 'Land', count: 1390, percentage: 11 },
];

// Insurance Issuance Data
export const insuranceData = {
  labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
  values: [520, 580, 640, 720, 790, 850, 920],
};
