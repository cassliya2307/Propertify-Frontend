import { mockUsers } from '../admin/data/usersData.js';
import { ROLES } from '../constants/index.js';

// Helper for generating random IDs
const uuid = (prefix = 'ID') => `${prefix}-${Math.floor(100000 + Math.random() * 900000)}`;

// Initialize Users
const users = [...mockUsers];

// Mock Buyers and Sellers profiles (associated with customer users)
const buyers = [];
const sellers = [];
const properties = [];
const verifications = [];
const documents = [];
const trustScores = [];
const insurancePolicies = [];
const claims = [];
const payments = [];

users
  .filter(u => u.role === ROLES.PROPERTY_OWNER && (u.profileType === 'BUYER' || u.profileType === 'BOTH') || u.accountType === 'Buyer')
  .forEach(u => {
    buyers.push({
      id: u.id.replace('user-', 'buyer-'),
      userId: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      location: u.location || 'Lagos, Nigeria',
      joinedDate: u.joinedDate,
      preferences: {
        budgetMin: 50000000,
        budgetMax: 250000000,
        locations: ['Lekki', 'Ikoyi', 'Victoria Island'],
        propertyTypes: ['residential', 'land'],
      },
      verificationStatus: u.verified ? 'verified' : 'pending',
      kycSubmitted: true,
    });
  });

users
  .filter(u => u.role === ROLES.PROPERTY_OWNER && (u.profileType === 'SELLER' || u.profileType === 'BOTH') || u.accountType === 'Seller')
  .forEach(u => {
    sellers.push({
      id: u.id.replace('user-', 'seller-'),
      userId: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      location: u.location || 'Lagos, Nigeria',
      joinedDate: u.joinedDate,
      propertiesListed: Math.floor(Math.random() * 5) + 1,
      verificationStatus: u.verified ? 'verified' : 'pending',
      kycSubmitted: true,
    });
  });

const STATES_CITIES = [
  { state: 'Lagos', cities: ['Lekki', 'Ikoyi', 'Victoria Island', 'Ikeja', 'Epe'] },
  { state: 'FCT Abuja', cities: ['Maitama', 'Asokoro', 'Wuse', 'Gwarinpa'] },
  { state: 'Rivers', cities: ['Port Harcourt', 'Obio-Akpor'] },
  { state: 'Oyo', cities: ['Ibadan', 'Ogbomosho'] },
  { state: 'Kano', cities: ['Kano City'] }
];

const PROP_TYPES = ['residential', 'commercial', 'industrial', 'agricultural', 'mixed-use'];
const VERIF_STATUSES = ['pending', 'assigned', 'in-progress', 'approved', 'rejected'];
const OWNERSHIP_STATUSES = ['verified', 'pending-registry', 'disputed', 'transferred'];
const INSURANCE_STATUSES = ['active', 'expired', 'none'];

const PROPERTY_IMAGES = {
  residential: [
    'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?auto=format&fit=crop&w=800&q=80'
  ],
  commercial: [
    'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1542362567-b07eac790acd?auto=format&fit=crop&w=800&q=80'
  ],
  industrial: [
    'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1569003339405-ea396a5a8a90?auto=format&fit=crop&w=800&q=80'
  ],
  agricultural: [
    'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1500937386664-56d1590d333c?auto=format&fit=crop&w=800&q=80'
  ],
  'mixed-use': [
    'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=800&q=80'
  ]
};

function createSeededRandom(seed) {
  let s = seed;
  return function() {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function initDatabase() {
  const rand = createSeededRandom(42);
  const customers = users.filter(u => u.role === ROLES.PROPERTY_OWNER);

  for (let i = 1; i <= 155; i++) {
    const propId = `PROP-${String(i).padStart(3, '0')}`;
    const type = PROP_TYPES[Math.floor(rand() * PROP_TYPES.length)];
    const stateObj = STATES_CITIES[Math.floor(rand() * STATES_CITIES.length)];
    const city = stateObj.cities[Math.floor(rand() * stateObj.cities.length)];
    const state = stateObj.state;

    let owner = null;
    if (customers.length > 0) {
      owner = customers[i % customers.length];
    } else {
      owner = { id: `user-00${(i % 5) + 1}`, name: 'Sample User' };
    }

    const status = VERIF_STATUSES[Math.floor(rand() * VERIF_STATUSES.length)];
    let scoreVal = 50;
    if (status === 'approved' || status === 'verified') {
      scoreVal = Math.floor(rand() * 20) + 80;
    } else if (status === 'rejected') {
      scoreVal = Math.floor(rand() * 30) + 20;
    } else {
      scoreVal = Math.floor(rand() * 30) + 50;
    }

    const ownershipStatus = OWNERSHIP_STATUSES[Math.floor(rand() * OWNERSHIP_STATUSES.length)];
    const insStatus = INSURANCE_STATUSES[Math.floor(rand() * INSURANCE_STATUSES.length)];
    const imgList = PROPERTY_IMAGES[type];
    const image = imgList[i % imgList.length];
    const landSize = `${Math.floor(rand() * 1000) + 200} sqm`;
    const price = (Math.floor(rand() * 40) + 5) * 10000000;

    const title = `${type.charAt(0).toUpperCase() + type.slice(1)} Property in ${city}`;
    const address = `Plot ${Math.floor(rand() * 100) + 1}, ${city} Main Road, ${city}, ${state}`;

    properties.push({
      id: propId,
      title,
      address,
      state,
      city,
      price,
      currency: 'NGN',
      status: status === 'approved' ? 'verified' : status, // Preserve verified state
      ownershipStatus,
      insuranceStatus: insStatus,
      type,
      ownerId: owner.id,
      ownerName: owner.name,
      trustScore: scoreVal,
      size: landSize,
      bedrooms: type === 'residential' ? Math.floor(rand() * 5) + 1 : 0,
      bathrooms: type === 'residential' ? Math.floor(rand() * 5) + 1 : 0,
      gps: `${(6.4 + rand() * 0.2).toFixed(4)}° N, ${(3.4 + rand() * 0.2).toFixed(4)}° E`,
      description: `Premium ${type} property located at ${city}, ${state}. A highly valued asset with robust structural features and strategic accessibility.`,
      images: [image],
      createdDate: new Date(Date.now() - (i * 2) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    });

    const hasVerification = ['assigned', 'in-progress', 'approved', 'rejected', 'verified'].includes(status);
    if (hasVerification) {
      const priorities = ['low', 'medium', 'high', 'critical'];
      const priority = priorities[i % priorities.length];

      const stages = ['survey', 'registry', 'legal', 'trust', 'insurance'];
      let verifStatus = status;
      let stage = 'submitted';

      if (status === 'verified' || status === 'approved') {
        verifStatus = 'completed';
        stage = 'completed';
      } else if (status === 'rejected') {
        verifStatus = 'rejected';
        stage = 'approval';
      } else if (status === 'in-progress') {
        stage = stages[i % stages.length];
      } else if (status === 'assigned') {
        stage = 'assigned';
      }

      const dateVal = new Date(Date.now() - (i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      const dueDateVal = new Date(new Date(dateVal).getTime() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

      verifications.push({
        id: `VER-${String(i).padStart(3, '0')}`,
        propertyId: propId,
        propertyName: title,
        ownerId: owner.id,
        ownerName: owner.name,
        officerId: 'officer-001',
        officerName: 'Sarah Williams',
        status: verifStatus,
        stage,
        priority,
        date: dateVal,
        dueDate: dueDateVal,
        checks: {
          survey: ['completed', 'approved', 'verified'].includes(status) ? 'verified' : (status === 'rejected' ? 'rejected' : 'pending'),
          registry: ['completed', 'approved', 'verified'].includes(status) ? 'verified' : 'pending',
          legal: ['completed', 'approved', 'verified'].includes(status) ? 'verified' : 'pending',
          trust: ['completed', 'approved', 'verified'].includes(status) ? 'verified' : 'pending',
          insurance: ['completed', 'approved', 'verified'].includes(status) ? 'verified' : 'pending',
        },
        notes: `Property verification workflow initialized. Stage: ${stage}. Notes generated automatically.`,
      });
    }

    const tsLevel = scoreVal >= 80 ? 'Low Risk' : scoreVal >= 50 ? 'Medium Risk' : 'High Risk';
    trustScores.push({
      id: `TS-${String(i).padStart(3, '0')}`,
      propertyId: propId,
      score: scoreVal,
      level: tsLevel,
      factors: [
        { name: 'Ownership History', score: Math.min(100, scoreVal + 2), status: scoreVal >= 80 ? 'success' : 'warning', description: 'Chain of title checked.' },
        { name: 'Physical Survey Match', score: Math.min(100, scoreVal - 5), status: scoreVal >= 60 ? 'success' : 'warning', description: 'Boundary match report generated.' },
        { name: 'Legal Clearance', score: scoreVal, status: scoreVal >= 80 ? 'success' : 'warning', description: 'Encumbrance verification completed.' }
      ],
      updatedAt: new Date(Date.now() - (i) * 24 * 60 * 60 * 1000).toISOString(),
    });

    const docTypes = [
      { name: 'Title Deed', type: 'title-deed' },
      { name: 'Survey Plan', type: 'survey-plan' },
      { name: 'Certificate of Occupancy', type: 'coo' },
      { name: 'Tax Clearance', type: 'tax-clearance' },
      { name: 'Building Approval', type: 'building-approval' }
    ];
    docTypes.forEach((doc, di) => {
      documents.push({
        id: `DOC-${String(i).padStart(3, '0')}-${di + 1}`,
        title: `${doc.name} - ${title}`,
        type: doc.type,
        url: `/mock/docs/${doc.type}-${propId}.pdf`,
        propertyId: propId,
        uploadedBy: owner.id,
        uploadedAt: new Date(Date.now() - (i * 2 + di) * 24 * 60 * 60 * 1000).toISOString(),
        sizeBytes: Math.floor(rand() * 5000000) + 1000000,
        status: status === 'approved' || status === 'verified' ? 'verified' : 'pending',
      });
    });

    if (insStatus === 'active') {
      const polId = `POL-${String(i).padStart(3, '0')}`;
      insurancePolicies.push({
        id: polId,
        policyNumber: `PROP-INS-${Math.floor(rand() * 90000) + 10000}`,
        propertyId: propId,
        propertyName: title,
        userId: owner.id,
        userName: owner.name,
        premiumAmount: Math.floor(price * 0.001),
        coverageAmount: price,
        status: 'active',
        startDate: new Date(Date.now() - 100 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        endDate: new Date(Date.now() + 265 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        provider: 'AXA Mansard Insurance',
      });

      payments.push({
        id: `PAY-${String(i).padStart(3, '0')}`,
        amount: Math.floor(price * 0.001),
        currency: 'NGN',
        propertyId: propId,
        userId: owner.id,
        userName: owner.name,
        status: 'completed',
        type: 'insurance-premium',
        date: new Date(Date.now() - 100 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        paymentMethod: 'Bank Transfer',
      });

      if (i % 7 === 0) {
        claims.push({
          id: `CLM-${String(i).padStart(3, '0')}`,
          policyId: polId,
          propertyId: propId,
          propertyName: title,
          userId: owner.id,
          userName: owner.name,
          amount: Math.floor(price * 0.05),
          reason: 'Structural remediation requested for water intrusion.',
          status: 'under-review',
          dateSubmitted: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        });
      }
    }
  }
}

initDatabase();

// Mock Reports
const reports = [
  {
    id: 'REP-001',
    title: 'Verification Report - Lekki Duplex',
    type: 'verification',
    propertyId: 'PROP-001',
    generatedBy: 'Platform Admin',
    generatedAt: '2026-07-03T12:00:00Z',
    url: '/mock/reports/rep-lekki-ver.pdf',
  },
];

// Mock Admin Settings
let adminSettings = {
  general: {
    agencyName: 'Multi-Purpose Verification Agency (MPVA)',
    supportEmail: 'support@propertify.ng',
    autoVerifyLowRisk: false,
    auditRetentionDays: 365,
  },
  security: {
    passwordMinLength: 8,
    requireTwoFactor: false,
    sessionTimeoutMinutes: 60,
  },
  fees: {
    baseVerificationFee: 150000,
    insuranceTaxPercentage: 1.5,
  },
};

// Mock Audit Logs
const auditLogs = [
  { id: 'LOG-001', userId: 'admin-001', userName: 'Platform Admin', action: 'USER_ROLE_UPDATE', target: 'officer-001', details: 'Changed role to officer', timestamp: '2026-07-03T14:15:00Z' },
  { id: 'LOG-002', userId: 'admin-001', userName: 'Platform Admin', action: 'SETTINGS_UPDATE', target: 'system', details: 'Updated base verification fee to ₦150k', timestamp: '2026-07-03T13:30:00Z' },
  { id: 'LOG-003', userId: 'officer-001', userName: 'Verification Officer', action: 'PROPERTY_VERIFICATION', target: 'PROP-001', details: 'Marked verification status as verified', timestamp: '2026-07-03T11:45:00Z' },
];

// ─────────────────────────────────────────────────────────────────────────────
// Expose mock database collections with standard search/modifier functions
// ─────────────────────────────────────────────────────────────────────────────
export const mockDb = {
  users: {
    find: (filterFn) => filterFn ? users.filter(filterFn) : users,
    findOne: (filterFn) => users.find(filterFn),
    insert: (user) => {
      const newUser = { id: uuid('user'), joinedDate: new Date().toISOString().split('T')[0], status: 'active', verified: false, ...user };
      users.push(newUser);
      return newUser;
    },
    update: (id, updates) => {
      const idx = users.findIndex(u => u.id === id);
      if (idx === -1) return null;
      users[idx] = { ...users[idx], ...updates };
      return users[idx];
    },
    delete: (id) => {
      const idx = users.findIndex(u => u.id === id);
      if (idx === -1) return false;
      users.splice(idx, 1);
      return true;
    },
  },
  buyers: {
    find: (filterFn) => filterFn ? buyers.filter(filterFn) : buyers,
    findOne: (filterFn) => buyers.find(filterFn),
    update: (id, updates) => {
      const idx = buyers.findIndex(b => b.id === id || b.userId === id);
      if (idx === -1) return null;
      buyers[idx] = { ...buyers[idx], ...updates };
      return buyers[idx];
    },
  },
  sellers: {
    find: (filterFn) => filterFn ? sellers.filter(filterFn) : sellers,
    findOne: (filterFn) => sellers.find(filterFn),
    update: (id, updates) => {
      const idx = sellers.findIndex(s => s.id === id || s.userId === id);
      if (idx === -1) return null;
      sellers[idx] = { ...sellers[idx], ...updates };
      return sellers[idx];
    },
  },
  properties: {
    find: (filterFn) => filterFn ? properties.filter(filterFn) : properties,
    findOne: (filterFn) => properties.find(filterFn),
    insert: (property) => {
      const newProp = { id: uuid('PROP'), status: 'pending', trustScore: 50, createdDate: new Date().toISOString().split('T')[0], ...property };
      properties.push(newProp);
      return newProp;
    },
    update: (id, updates) => {
      const idx = properties.findIndex(p => p.id === id);
      if (idx === -1) return null;
      properties[idx] = { ...properties[idx], ...updates };
      return properties[idx];
    },
    delete: (id) => {
      const idx = properties.findIndex(p => p.id === id);
      if (idx === -1) return false;
      properties.splice(idx, 1);
      return true;
    },
  },
  verifications: {
    find: (filterFn) => filterFn ? verifications.filter(filterFn) : verifications,
    findOne: (filterFn) => verifications.find(filterFn),
    insert: (verif) => {
      const newVer = { id: uuid('VER'), status: 'pending', date: new Date().toISOString().split('T')[0], checks: { ownership: 'pending', survey: 'pending', registry: 'pending', legal: 'pending', encumbrance: 'pending' }, ...verif };
      verifications.push(newVer);
      return newVer;
    },
    update: (id, updates) => {
      const idx = verifications.findIndex(v => v.id === id);
      if (idx === -1) return null;
      verifications[idx] = { ...verifications[idx], ...updates };
      return verifications[idx];
    },
  },
  documents: {
    find: (filterFn) => filterFn ? documents.filter(filterFn) : documents,
    findOne: (filterFn) => documents.find(filterFn),
    insert: (doc) => {
      const newDoc = { id: uuid('DOC'), uploadedAt: new Date().toISOString(), status: 'pending', ...doc };
      documents.push(newDoc);
      return newDoc;
    },
    update: (id, updates) => {
      const idx = documents.findIndex(d => d.id === id);
      if (idx === -1) return null;
      documents[idx] = { ...documents[idx], ...updates };
      return documents[idx];
    },
    delete: (id) => {
      const idx = documents.findIndex(d => d.id === id);
      if (idx === -1) return false;
      documents.splice(idx, 1);
      return true;
    },
  },
  trustScores: {
    findOne: (filterFn) => trustScores.find(filterFn),
    insert: (ts) => {
      const newTs = { id: uuid('TS'), updatedAt: new Date().toISOString(), ...ts };
      trustScores.push(newTs);
      return newTs;
    },
    update: (id, updates) => {
      const idx = trustScores.findIndex(t => t.id === id || t.propertyId === id);
      if (idx === -1) return null;
      trustScores[idx] = { ...trustScores[idx], ...updates, updatedAt: new Date().toISOString() };
      return trustScores[idx];
    },
  },
  payments: {
    find: (filterFn) => filterFn ? payments.filter(filterFn) : payments,
    findOne: (filterFn) => payments.find(filterFn),
    insert: (pay) => {
      const newPay = { id: uuid('PAY'), status: 'completed', date: new Date().toISOString().split('T')[0], ...pay };
      payments.push(newPay);
      return newPay;
    },
  },
  insurancePolicies: {
    find: (filterFn) => filterFn ? insurancePolicies.filter(filterFn) : insurancePolicies,
    findOne: (filterFn) => insurancePolicies.find(filterFn),
    insert: (policy) => {
      const newPol = { id: uuid('POL'), policyNumber: `PROP-INS-${Math.floor(10000 + Math.random() * 90000)}`, status: 'active', startDate: new Date().toISOString().split('T')[0], ...policy };
      insurancePolicies.push(newPol);
      return newPol;
    },
    update: (id, updates) => {
      const idx = insurancePolicies.findIndex(p => p.id === id);
      if (idx === -1) return null;
      insurancePolicies[idx] = { ...insurancePolicies[idx], ...updates };
      return insurancePolicies[idx];
    },
  },
  claims: {
    find: (filterFn) => filterFn ? claims.filter(filterFn) : claims,
    findOne: (filterFn) => claims.find(filterFn),
    insert: (claim) => {
      const newClm = { id: uuid('CLM'), status: 'submitted', dateSubmitted: new Date().toISOString().split('T')[0], ...claim };
      claims.push(newClm);
      return newClm;
    },
    update: (id, updates) => {
      const idx = claims.findIndex(c => c.id === id);
      if (idx === -1) return null;
      claims[idx] = { ...claims[idx], ...updates };
      return claims[idx];
    },
  },
  reports: {
    find: (filterFn) => filterFn ? reports.filter(filterFn) : reports,
    findOne: (filterFn) => reports.find(filterFn),
    insert: (rep) => {
      const newRep = { id: uuid('REP'), generatedAt: new Date().toISOString(), ...rep };
      reports.push(newRep);
      return newRep;
    },
  },
  getSettings: () => adminSettings,
  updateSettings: (updates) => {
    adminSettings = { ...adminSettings, ...updates };
    return adminSettings;
  },
  auditLogs: {
    find: (filterFn) => filterFn ? auditLogs.filter(filterFn) : auditLogs,
    insert: (log) => {
      const newLog = { id: uuid('LOG'), timestamp: new Date().toISOString(), ...log };
      auditLogs.unshift(newLog); // Prepend logs
      return newLog;
    },
  },
};
