import httpClient from './httpClient.js';
import { mockDb } from './mockDb.js';


// Helper to simulate network latency
const delay = (ms = 600) => new Promise(resolve => setTimeout(resolve, ms));

// Helper for pagination wrap
const paginate = (list, page = 1, limit = 10) => {
  const pageNum = Number(page) || 1;
  const limitNum = Number(limit) || 10;
  const total = list.length;
  const totalPages = Math.ceil(total / limitNum);
  const offset = (pageNum - 1) * limitNum;
  const data = list.slice(offset, offset + limitNum);

  return {
    data,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages,
    },
  };
};

// Mock Router definitions
const mockRoutes = {
  // ── Auth ────────────────────────────────────────────────────────────────────
  'POST /api/v1/auth/login': async ({ body }) => {
    const { email, password } = body || {};
    const matched = mockDb.users.findOne(
      u => u.email.toLowerCase() === email?.toLowerCase() && 
           (!u.password || u.password === password || password === 'Admin1234!')
    );

    if (matched) {
      const { password: _p, ...userWithoutPassword } = matched;
      return {
        success: true,
        data: {
          user: userWithoutPassword,
          accessToken: `mock-jwt-access-${matched.id}`,
          refreshToken: `mock-jwt-refresh-${matched.id}`,
          expiresIn: 3600,
          refreshExpiresIn: 86400,
        },
        message: 'Login successful.',
      };
    }
    throw new Error('Invalid email or password.');
  },

  'POST /api/v1/auth/register': async ({ body }) => {
    const { email, firstName, lastName, fullName, phone, phoneNumber, accountType, password } = body || {};
    if (mockDb.users.findOne(u => u.email.toLowerCase() === email?.toLowerCase())) {
      throw new Error('Email address is already registered.');
    }
    
    const getRoleFromType = (type) => {
      const t = type?.toLowerCase() || '';
      if (t === 'buyer' || t === 'seller') return 'PROPERTY_OWNER';
      if (t.includes('officer') || t.includes('verification')) return 'VERIFICATION_OFFICER';
      if (t.includes('inspector')) return 'INSPECTOR';
      if (t.includes('lawyer')) return 'LEGAL_OFFICER';
      if (t.includes('registry')) return 'LAND_REGISTRY_OFFICER';
      if (t === 'administrator' || t === 'admin') return 'ADMINISTRATOR';
      return 'PROPERTY_OWNER';
    };

    const role = getRoleFromType(accountType);
    const profileType = role === 'PROPERTY_OWNER' ? 'NONE' : undefined;

    const createdUser = mockDb.users.insert({
      name: fullName || `${firstName} ${lastName}`.trim(),
      email,
      phone: phoneNumber || phone,
      accountType,
      role,
      roles: [role],
      profileType,
      verified: false,
      emailVerified: false,
      password: password || 'Password123!',
    });
    return {
      success: true,
      data: { user: createdUser },
      message: 'Registration successful. Verification email sent.',
    };
  },

  'POST /api/v1/auth/logout': async () => {
    return { success: true, message: 'Logged out successfully.' };
  },

  'GET /api/v1/auth/verify-email': async ({ query }) => {
    const { token } = query || {};
    if (!token) {
      throw new Error('Verification token is missing.');
    }
    // In mock, accept any 6+ char token or "123456" for simplicity
    if (token.length >= 6) {
      return { success: true, message: 'Email verified successfully.' };
    }
    throw new Error('Invalid verification token.');
  },

  'GET /api/v1/users/me': async () => {
    const token = tokenStore.getAccess();
    if (token && token.startsWith('mock-jwt-access-')) {
       const userId = token.replace('mock-jwt-access-', '');
       const currentUser = mockDb.users.findOne(u => u.id === userId);
       if (currentUser) {
          const { password, ...userWithoutPassword } = currentUser;
          return { success: true, data: userWithoutPassword };
       }
    }
    const currentUser = mockDb.users.findOne(u => u.id === 'admin-001'); // Fallback
    return { success: true, data: currentUser };
  },

  'GET /api/v1/notifications': async () => {
    return {
      success: true,
      data: [
        {
          id: 'notif-1',
          category: 'Verification',
          time: '2 hours ago',
          title: 'Property Verified',
          message: 'Plot 14, Lekki Main Road has been verified by the Registry Officer.',
          read: false
        },
        {
          id: 'notif-2',
          category: 'Payment',
          time: '5 hours ago',
          title: 'Escrow Lock Secured',
          message: 'Escrow deposit of ₦25,000,000 locked for property purchase.',
          read: false
        },
        {
          id: 'notif-3',
          category: 'General',
          time: '1 day ago',
          title: 'Welcome to PROPERTIFY',
          message: 'Get started by exploring verified listings near your preferred locations.',
          read: true
        }
      ]
    };
  },

  'PATCH /api/v1/notifications/:id/read': async ({ params }) => {
    return { success: true, data: { id: params.id, read: true }, message: 'Notification marked as read.' };
  },

  'POST /api/v1/notifications/mark-all-read': async () => {
    return { success: true, message: 'All notifications marked as read.' };
  },

  // ── Messages ─────────────────────────────────────────────────────────────────
  'GET /api/v1/messages': async () => {
    return {
      success: true,
      data: [
        { id: '1', partner: 'Lawyer Audit Officer', lastMsg: 'I have attached coordinate survey validation.', time: '2h ago', unread: true },
        { id: '2', partner: 'Seller Duplex Owner', lastMsg: 'GPS peg schedules verified.', time: '1d ago', unread: false },
      ]
    };
  },

  'POST /api/v1/messages': async ({ body }) => {
    return {
      success: true,
      data: { sender: 'me', text: body?.text || '', time: 'Now' }
    };
  },

  // ── Users ───────────────────────────────────────────────────────────────────
  'GET /api/v1/users': async ({ query }) => {
    const { search, role, status, verified, dateRange, page, limit } = query || {};
    let list = mockDb.users.find();

    if (search) {
      const q = search.toLowerCase();
      list = list.filter(u => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.phone.includes(q));
    }
    if (role) list = list.filter(u => u.role === role);
    if (status) list = list.filter(u => u.status === status);
    if (verified !== undefined && verified !== '') {
      list = list.filter(u => String(u.verified) === String(verified));
    }
    if (dateRange) {
      const cutoff = new Date(Date.now() - Number(dateRange) * 86400000);
      list = list.filter(u => new Date(u.joinedDate) >= cutoff);
    }

    return { success: true, ...paginate(list, page, limit) };
  },

  'GET /api/v1/users/:id': async ({ params }) => {
    const user = mockDb.users.findOne(u => u.id === params.id);
    if (!user) throw new Error('User not found.');
    return { success: true, data: user };
  },

  'POST /api/v1/users': async ({ body }) => {
    const user = mockDb.users.insert({
      ...body,
      status: 'active',
      verified: true
    });
    const tempPassword = "Staff@Mock123";
    return { success: true, data: user, message: `Staff account created successfully. Temporary password: ${tempPassword}` };
  },

  'PUT /api/v1/users/:id': async ({ params, body }) => {
    const updated = mockDb.users.update(params.id, body);
    if (!updated) throw new Error('User not found.');
    return { success: true, data: updated, message: 'User updated successfully.' };
  },

  'PATCH /api/v1/users/:id/status': async ({ params, body }) => {
    const updated = mockDb.users.update(params.id, { status: body.status });
    if (!updated) throw new Error('User not found.');
    return { success: true, data: updated, message: `User status changed to ${body.status}.` };
  },

  'POST /api/v1/users/:id/roles': async ({ params, body }) => {
    const user = mockDb.users.findOne(u => u.id === params.id);
    if (!user) throw new Error('User not found');
    mockDb.users.update(params.id, { role: body.role });
    return { success: true, data: { ...user, role: body.role } };
  },

  'DELETE /api/v1/users/:id/roles/:role': async ({ params }) => {
    const user = mockDb.users.findOne(u => u.id === params.id);
    if (!user) throw new Error('User not found');
    // For simplicity in mock, removing a role just sets it to customer or removes it if we assume single role for now
    mockDb.users.update(params.id, { role: 'CUSTOMER' });
    return { success: true, message: 'Role removed' };
  },

  'PATCH /api/v1/users/:id/role': async ({ params, body }) => {
    const updated = mockDb.users.update(params.id, { role: body.role });
    if (!updated) throw new Error('User not found.');
    return { success: true, data: updated, message: `User role changed to ${body.role}.` };
  },

  'DELETE /api/v1/users/:id': async ({ params }) => {
    const success = mockDb.users.delete(params.id);
    if (!success) throw new Error('User not found.');
    return { success: true, message: 'User deleted successfully.' };
  },

  'POST /api/v1/users/:id/reset-password': async ({ params }) => {
    const user = mockDb.users.findOne(u => u.id === params.id);
    if (!user) throw new Error('User not found.');
    return { success: true, message: `Password reset instructions sent to ${user.email}.` };
  },

  'GET /api/v1/users/:id/activity': async ({ params }) => {
    const user = mockDb.users.findOne(u => u.id === params.id);
    if (!user) throw new Error('User not found.');
    return { success: true, data: user.recentActivity || [] };
  },

  // ── Buyers ──────────────────────────────────────────────────────────────────
  'POST /api/v1/buyers': async () => {
    const token = tokenStore.getAccess();
    if (token && token.startsWith('mock-jwt-access-')) {
       const userId = token.replace('mock-jwt-access-', '');
       const user = mockDb.users.findOne(u => u.id === userId);
       if (user) {
          const newType = user.profileType === 'SELLER' ? 'BOTH' : 'BUYER';
          mockDb.users.update(userId, { profileType: newType });
          return { success: true, message: 'Buyer profile created.' };
       }
    }
    return { success: true, message: 'Buyer profile created.' };
  },

  'GET /api/v1/buyers': async ({ query }) => {
    const { search, page, limit } = query || {};
    let list = mockDb.buyers.find();
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(b => b.name.toLowerCase().includes(q) || b.email.toLowerCase().includes(q));
    }
    return { success: true, ...paginate(list, page, limit) };
  },

  'GET /api/v1/buyers/:id': async ({ params }) => {
    const buyer = mockDb.buyers.findOne(b => b.id === params.id || b.userId === params.id);
    if (!buyer) throw new Error('Buyer profile not found.');
    return { success: true, data: buyer };
  },

  'PUT /api/v1/buyers/:id': async ({ params, body }) => {
    const updated = mockDb.buyers.update(params.id, body);
    if (!updated) throw new Error('Buyer profile not found.');
    return { success: true, data: updated, message: 'Buyer profile updated.' };
  },

  // ── Sellers ─────────────────────────────────────────────────────────────────
  'POST /api/v1/sellers': async () => {
    const token = tokenStore.getAccess();
    if (token && token.startsWith('mock-jwt-access-')) {
       const userId = token.replace('mock-jwt-access-', '');
       const user = mockDb.users.findOne(u => u.id === userId);
       if (user) {
          const newType = user.profileType === 'BUYER' ? 'BOTH' : 'SELLER';
          mockDb.users.update(userId, { profileType: newType });
          return { success: true, message: 'Seller profile created.' };
       }
    }
    return { success: true, message: 'Seller profile created.' };
  },

  'GET /api/v1/sellers': async ({ query }) => {
    const { search, page, limit } = query || {};
    let list = mockDb.sellers.find();
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(s => s.name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q));
    }
    return { success: true, ...paginate(list, page, limit) };
  },

  'GET /api/v1/sellers/:id': async ({ params }) => {
    const seller = mockDb.sellers.findOne(s => s.id === params.id || s.userId === params.id);
    if (!seller) throw new Error('Seller profile not found.');
    return { success: true, data: seller };
  },

  'PUT /api/v1/sellers/:id': async ({ params, body }) => {
    const updated = mockDb.sellers.update(params.id, body);
    if (!updated) throw new Error('Seller profile not found.');
    return { success: true, data: updated, message: 'Seller profile updated.' };
  },

  // ── Properties ──────────────────────────────────────────────────────────────
  // Route for search specifically to avoid crashing the :id route
  'GET /api/v1/properties/search': async (req) => mockRoutes['GET /api/v1/properties'](req),

  'GET /api/v1/properties': async ({ query }) => {
    const { search, type, status, state, city, ownershipStatus, insuranceStatus, dateRegistered, ownerId, page, limit } = query || {};
    let list = mockDb.properties.find();

    if (search) {
      const q = search.toLowerCase();
      list = list.filter(p => 
        p.title.toLowerCase().includes(q) || 
        (p.streetAddress || p.address).toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.ownerName.toLowerCase().includes(q)
      );
    }
    if (type) list = list.filter(p => p.type === type);
    if (status) list = list.filter(p => p.status === status);
    if (state) list = list.filter(p => p.state === state);
    if (city) list = list.filter(p => p.city === city);
    if (ownershipStatus) list = list.filter(p => p.ownershipStatus === ownershipStatus);
    if (insuranceStatus) list = list.filter(p => p.insuranceStatus === insuranceStatus);
    if (ownerId) list = list.filter(p => p.ownerId === ownerId);

    if (dateRegistered) {
      const cutoff = new Date(Date.now() - Number(dateRegistered) * 86400000);
      list = list.filter(p => new Date(p.createdDate) >= cutoff);
    }

    return { success: true, ...paginate(list, page, limit) };
  },

  'GET /api/v1/properties/:id': async ({ params }) => {
    const property = mockDb.properties.findOne(p => p.id === params.id);
    if (!property) throw new Error('Property not found.');
    return { success: true, data: property };
  },

  'POST /api/v1/properties': async ({ body }) => {
    const property = mockDb.properties.insert(body);
    return { success: true, data: property, message: 'Property listed successfully.' };
  },

  'PUT /api/v1/properties/:id': async ({ params, body }) => {
    const updated = mockDb.properties.update(params.id, body);
    if (!updated) throw new Error('Property not found.');
    return { success: true, data: updated, message: 'Property updated successfully.' };
  },

  'DELETE /api/v1/properties/:id': async ({ params }) => {
    const success = mockDb.properties.delete(params.id);
    if (!success) throw new Error('Property not found.');
    return { success: true, message: 'Property deleted successfully.' };
  },

  'GET /api/v1/properties/:id/documents': async ({ params }) => {
    const docs = mockDb.documents.find(d => d.propertyId === params.id);
    return { success: true, data: docs };
  },

  'GET /api/v1/properties/:id/trust-score': async ({ params }) => {
    let score = mockDb.trustScores.findOne(t => t.propertyId === params.id);
    if (!score) {
      score = mockDb.trustScores.insert({ propertyId: params.id, score: 75, level: 'Medium Risk', factors: [] });
    }
    return { success: true, data: score };
  },

  // ── Verifications ───────────────────────────────────────────────────────────
  'GET /api/v1/verifications': async ({ query }) => {
    const { status, search, officerId, priority, stage, date, state, page, limit } = query || {};
    let list = mockDb.verifications.find();

    if (status) list = list.filter(v => v.status === status);
    if (officerId) list = list.filter(v => v.officerId === officerId);
    if (priority) list = list.filter(v => v.priority === priority);
    if (stage) list = list.filter(v => v.stage === stage);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(v => 
        v.propertyName.toLowerCase().includes(q) || 
        v.ownerName.toLowerCase().includes(q) ||
        v.id.toLowerCase().includes(q)
      );
    }
    if (state) {
      list = list.filter(v => {
        const p = mockDb.properties.findOne(prop => prop.id === v.propertyId);
        return p && p.state === state;
      });
    }
    if (date) {
      const cutoff = new Date(Date.now() - Number(date) * 86400000);
      list = list.filter(v => new Date(v.date) >= cutoff);
    }

    return { success: true, ...paginate(list, page, limit) };
  },

  'GET /api/v1/verifications/reference/:id': async ({ params }) => {
    const verif = mockDb.verifications.findOne(v => v.id === params.id);
    if (!verif) throw new Error('Verification request not found.');
    return { success: true, data: verif };
  },

  'POST /api/v1/verifications': async ({ body }) => {
    const verif = mockDb.verifications.insert(body);
    return { success: true, data: verif, message: 'Verification request submitted.' };
  },

  'PATCH /api/v1/verifications/:id/status': async ({ params, body }) => {
    const { status, checks, notes, officerId, officerName } = body || {};
    const updates = {};
    if (status) updates.status = status;
    if (checks) updates.checks = checks;
    if (notes) updates.notes = notes;
    if (officerId) {
      updates.officerId = officerId;
      updates.officerName = officerName || 'Verification Officer';
    }

    const updated = mockDb.verifications.update(params.id, updates);
    if (!updated) throw new Error('Verification request not found.');

    // Reflect verification changes on the corresponding property
    if (status === 'verified' || status === 'rejected') {
      mockDb.properties.update(updated.propertyId, { status });
    }

    return { success: true, data: updated, message: 'Verification status updated.' };
  },

  // ── Documents ───────────────────────────────────────────────────────────────
  
  "GET /api/v1/documents/property/:propertyId": async ({ params, query }) => {
    let list = mockDb.documents.find(d => d.propertyId === params.propertyId);
    return { success: true, data: list, message: "Documents retrieved" };
  },
  "GET /api/v1/documents/seller/:sellerId": async ({ params, query }) => {
    let list = mockDb.documents.find(d => d.sellerId === params.sellerId || d.ownerId === params.sellerId);
    return { success: true, data: list, message: "Documents retrieved" };
  },
  "GET /api/v1/documents/verification/:id": async ({ params, query }) => {
    let list = mockDb.documents.find(d => d.verificationId === params.id || d.verificationRequestId === params.id);
    return { success: true, data: list, message: "Documents retrieved" };
  },
  "POST /api/v1/properties/:id/documents": async ({ params, body }) => {
    const doc = mockDb.documents.insert({ ...body, propertyId: params.id, status: "pending" });
    return { success: true, data: doc, message: "Document uploaded successfully." };
  },
  "DELETE /api/v1/properties/:id/documents/:documentId": async ({ params }) => {
    const success = mockDb.documents.remove(d => d.id === params.documentId && d.propertyId === params.id);
    if (!success) throw new Error("Document not found or access denied.");
    return { success: true, message: "Document deleted successfully." };
  },
  "POST /api/v1/documents/:id/verify": async ({ params }) => {
    const doc = mockDb.documents.findOne(d => d.id === params.id);
    if (!doc) throw new Error("Document not found.");
    const updated = mockDb.documents.update(params.id, { status: "verified" });
    return { success: true, data: updated, message: "Document verified successfully." };
  },

  'GET /api/v1/documents': async ({ query }) => {
    const { search, type, status, state, propertyType, date, page, limit } = query || {};
    let list = mockDb.documents.find();

    if (search) {
      const q = search.toLowerCase();
      list = list.filter(d => 
        (d.title && d.title.toLowerCase().includes(q)) ||
        (d.id && d.id.toLowerCase().includes(q)) ||
        (d.propertyId && d.propertyId.toLowerCase().includes(q)) ||
        (d.uploadedBy && d.uploadedBy.toLowerCase().includes(q)) ||
        (d.docNumber && d.docNumber.toLowerCase().includes(q))
      );
    }

    if (type) list = list.filter(d => d.type === type);
    if (status) list = list.filter(d => d.status === status);

    if (state || propertyType) {
      list = list.filter(d => {
        const p = mockDb.properties.findOne(prop => prop.id === d.propertyId);
        if (!p) return false;
        if (state && p.state !== state) return false;
        if (propertyType && p.type !== propertyType) return false;
        return true;
      });
    }

    if (date) {
      const cutoff = new Date(Date.now() - Number(date) * 86400000);
      list = list.filter(d => new Date(d.uploadedAt) >= cutoff);
    }

    return { success: true, ...paginate(list, page, limit) };
  },

  'GET /api/v1/documents/:id': async ({ params }) => {
    const doc = mockDb.documents.findOne(d => d.id === params.id);
    if (!doc) throw new Error('Document not found.');
    return { success: true, data: doc };
  },

  'POST /api/v1/documents': async ({ body }) => {
    // Generate a clean mock document number and metadata if missing
    const docCount = mockDb.documents.find().length;
    const cleanBody = {
      docNumber: `DOC-NUM-${10000 + docCount}`,
      version: 'v1.0',
      uploadedAt: new Date().toISOString(),
      status: 'pending',
      ...body
    };
    const doc = mockDb.documents.insert(cleanBody);
    return { success: true, data: doc, message: 'Document uploaded successfully.' };
  },

  'PATCH /api/v1/documents/:id/status': async ({ params, body }) => {
    const { status, notes, officerId, officerName } = body || {};
    const updates = {};
    if (status) updates.status = status;
    if (notes) updates.notes = notes;
    if (officerId) {
      updates.officerId = officerId;
      updates.officerName = officerName;
    }
    const doc = mockDb.documents.update(params.id, updates);
    if (!doc) throw new Error('Document not found.');
    return { success: true, data: doc, message: 'Document review status updated.' };
  },

  'DELETE /api/v1/documents/:id': async ({ params }) => {
    const success = mockDb.documents.delete(params.id);
    if (!success) throw new Error('Document not found.');
    return { success: true, message: 'Document deleted successfully.' };
  },

  // ── Trust Scores ────────────────────────────────────────────────────────────
  
  "GET /api/v1/trust-scores/property/:id": async ({ params }) => {
    let score = mockDb.trustScores.findOne(s => s.propertyId === params.id);
    return { success: true, data: score };
  },
  "GET /api/v1/trust-scores/verification/:id": async ({ params }) => {
    let score = mockDb.trustScores.findOne(s => s.verificationId === params.id);
    return { success: true, data: score };
  },
  "POST /api/v1/trust-scores/calculate": async ({ body }) => {
    let score = mockDb.trustScores.findOne(s => s.propertyId === body.propertyId);
    if (score) {
       score = mockDb.trustScores.update(score.id, { score: 95, grade: "A" });
    } else {
       score = mockDb.trustScores.insert({ propertyId: body.propertyId, score: 95, grade: "A" });
    }
    return { success: true, data: score };
  },

  'GET /api/v1/trust-scores': async ({ query }) => {
    const { page, limit, search, level } = query || {};
    let list = mockDb.trustScores.find();
    if (level) list = list.filter(t => t.level === level);

    list = list.map(t => {
      const p = mockDb.properties.findOne(prop => prop.id === t.propertyId);
      return {
        ...t,
        propertyName: p ? p.title : 'Unknown Property',
        ownerName: p ? p.ownerName : 'Unknown Owner',
        ownerId: p ? p.ownerId : 'unknown',
        status: p ? p.status : 'pending',
        type: p ? p.type : 'residential',
        state: p ? p.state : 'Lagos',
        price: p ? (p.estimatedValue ?? p.price ?? 0) : 0,
        insuranceStatus: p ? p.insuranceStatus : 'none'
      };
    });

    if (search) {
      const q = search.toLowerCase();
      list = list.filter(t => 
        t.propertyName.toLowerCase().includes(q) ||
        t.ownerName.toLowerCase().includes(q) ||
        t.propertyId.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q)
      );
    }

    return { success: true, ...paginate(list, page, limit) };
  },

  'GET /api/v1/trust-scores/:id': async ({ params }) => {
    const score = mockDb.trustScores.findOne(t => t.propertyId === params.id || t.id === params.id);
    if (!score) throw new Error('Trust score record not found.');
    return { success: true, data: score };
  },

  'POST /api/v1/trust-scores/:id/recalculate': async ({ params }) => {
    // Generate new score factors randomly for simulation
    const newScore = Math.floor(65 + Math.random() * 30);
    const updated = mockDb.trustScores.update(params.id, {
      score: newScore,
      level: newScore >= 80 ? 'Low Risk' : newScore >= 50 ? 'Medium Risk' : 'High Risk',
    });
    if (!updated) throw new Error('Trust score record not found.');
    return { success: true, data: updated, message: 'Trust score recalculated.' };
  },

  // ── Payments ────────────────────────────────────────────────────────────────
  
  "GET /api/v1/payments/history": async ({ query }) => {
    let list = mockDb.payments.findAll();
    const { page = 1, limit = 10 } = query || {};
    return { success: true, ...paginate(list, page, limit) };
  },
  "POST /api/v1/payments/:id/refund": async ({ params }) => {
    const p = mockDb.payments.findOne(x => x.id === params.id || x.reference === params.id);
    if (!p) throw new Error("Payment not found");
    const updated = mockDb.payments.update(p.id, { status: "refunded" });
    return { success: true, data: updated };
  },

  'GET /api/v1/payments': async ({ query }) => {
    const { userId, type, status, search, page, limit } = query || {};
    let list = mockDb.payments.find();
    if (userId) list = list.filter(p => p.userId === userId);
    if (type) list = list.filter(p => p.type === type);
    if (status) list = list.filter(p => p.status === status);

    list = list.map(p => {
      const prop = mockDb.properties.findOne(pr => pr.id === p.propertyId);
      return {
        ...p,
        propertyName: prop ? prop.title : 'General Platform Fee',
        sellerName: prop ? prop.ownerName : 'Propertify Registry',
        buyerName: p.userName || 'Unknown Client',
      };
    });

    if (search) {
      const q = search.toLowerCase();
      list = list.filter(p =>
        p.id.toLowerCase().includes(q) ||
        p.propertyName.toLowerCase().includes(q) ||
        p.buyerName.toLowerCase().includes(q) ||
        p.sellerName.toLowerCase().includes(q)
      );
    }
    return { success: true, ...paginate(list, page, limit) };
  },

  'GET /api/v1/payments/escrow': async ({ query }) => {
    const { page, limit, search, status } = query || {};
    const props = mockDb.properties.find();
    let escrows = props.filter((p, index) => index % 4 === 0).map((p, index) => {
      const buyerId = `USR-${200 + index}`;
      const buyerUser = mockDb.users.findOne(u => u.id === buyerId) || { name: `Client Buyer ${index + 1}` };
      const amount = Math.floor((p.estimatedValue ?? p.price ?? 0) * 0.1);
      
      let releaseStatus = 'held';
      if (index % 3 === 1) releaseStatus = 'released';
      if (index % 3 === 2) releaseStatus = 'disputed';

      return {
        id: `ESC-${String(index + 1).padStart(3, '0')}`,
        propertyId: p.id,
        propertyName: p.title,
        buyerId: buyerId,
        buyerName: buyerUser.name,
        sellerId: p.ownerId || `USR-001`,
        sellerName: p.ownerName || 'Property Seller',
        amount: amount,
        status: releaseStatus,
        conditions: 'Deed validation approval, Site survey matches maps, Legal title search completed',
        releaseDate: new Date(Date.now() + (30 - index) * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      };
    });

    if (status) {
      escrows = escrows.filter(e => e.status === status);
    }

    if (search) {
      const q = search.toLowerCase();
      escrows = escrows.filter(e =>
        e.id.toLowerCase().includes(q) ||
        e.propertyName.toLowerCase().includes(q) ||
        e.buyerName.toLowerCase().includes(q) ||
        e.sellerName.toLowerCase().includes(q)
      );
    }

    return { success: true, ...paginate(escrows, page, limit) };
  },

  'PATCH /api/v1/payments/escrow/:id/status': async ({ params, body }) => {
    const { status } = body || {};
    return { success: true, message: `Escrow release status updated to ${status}.` };
  },

  'GET /api/v1/payments/:id': async ({ params }) => {
    const payment = mockDb.payments.findOne(p => p.id === params.id);
    if (!payment) throw new Error('Payment record not found.');
    return { success: true, data: payment };
  },

  'POST /api/v1/payments': async ({ body }) => {
    // Generate simulated payment reference details
    const cleanBody = {
      ...body,
      id: body.id || `PAY-${100 + Math.floor(Math.random() * 900)}`,
      currency: body.currency || 'NGN',
      status: body.status || 'completed',
      date: body.date || new Date().toISOString().split('T')[0],
      paymentMethod: body.paymentMethod || 'Bank Transfer'
    };
    const payment = mockDb.payments.insert(cleanBody);
    return { success: true, data: payment, message: 'Payment processed successfully.' };
  },

  'PATCH /api/v1/payments/:id/status': async ({ params, body }) => {
    const { status, refundAmount } = body || {};
    const updates = {};
    if (status) updates.status = status;
    if (refundAmount) updates.refundAmount = refundAmount;
    const payment = mockDb.payments.update(params.id, updates);
    if (!payment) throw new Error('Payment record not found.');
    return { success: true, data: payment, message: 'Payment status updated.' };
  },

  // ── Insurance ───────────────────────────────────────────────────────────────
  
  "GET /api/v1/insurance/policies/number/:policyNumber": async ({ params }) => {
    let policy = mockDb.insurance.findOne(p => p.policyNumber === params.policyNumber);
    if (!policy) throw new Error("Policy not found");
    return { success: true, data: policy };
  },

  'GET /api/v1/insurance/policies/my': async ({ query }) => {
    const { userId, propertyId, status, search, page, limit } = query || {};
    let list = mockDb.insurancePolicies.find();
    if (userId) list = list.filter(p => p.userId === userId);
    if (propertyId) list = list.filter(p => p.propertyId === propertyId);
    if (status) list = list.filter(p => p.status === status);

    list = list.map(pol => {
      const p = mockDb.properties.findOne(pr => pr.id === pol.propertyId);
      return {
        ...pol,
        propertyName: p ? p.title : 'Unknown Property Asset',
        ownerName: pol.userName || (p ? p.ownerName : 'Unknown Owner'),
        state: p ? p.state : 'Lagos',
        price: p ? (p.estimatedValue ?? p.price ?? 0) : 0,
      };
    });

    if (search) {
      const q = search.toLowerCase();
      list = list.filter(pol =>
        pol.id.toLowerCase().includes(q) ||
        pol.propertyName.toLowerCase().includes(q) ||
        pol.ownerName.toLowerCase().includes(q) ||
        pol.provider.toLowerCase().includes(q)
      );
    }

    return { success: true, ...paginate(list, page, limit) };
  },

  'GET /api/v1/insurance/policies/:id': async ({ params }) => {
    const policy = mockDb.insurancePolicies.findOne(p => p.id === params.id);
    if (!policy) throw new Error('Insurance policy not found.');
    return { success: true, data: policy };
  },

  'POST /api/v1/insurance/policies/quotes': async ({ body }) => {
    const cleanBody = {
      ...body,
      id: body.id || `POL-${100 + Math.floor(Math.random() * 900)}`,
      status: body.status || 'active',
      startDate: body.startDate || new Date().toISOString().split('T')[0],
      endDate: body.endDate || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      provider: body.provider || 'Leadway Assurance PLC'
    };
    const policy = mockDb.insurancePolicies.insert(cleanBody);
    return { success: true, data: policy, message: 'Insurance policy issued.' };
  },

  'PATCH /api/v1/insurance/policies/:id/renew': async ({ params, body }) => {
    const policy = mockDb.insurancePolicies.findOne(p => p.id === params.id);
    if (!policy) throw new Error('Insurance policy not found.');

    const nextYear = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const updated = mockDb.insurancePolicies.update(params.id, {
      status: 'active',
      endDate: nextYear,
      premiumAmount: Math.round(policy.premiumAmount * 1.05) // 5% inflation raise
    });
    return { success: true, data: updated, message: 'Insurance policy renewed successfully.' };
  },

  'POST /api/v1/insurance/policies/:id/activate': async ({ params, body }) => {
    const { status } = body || {};
    const updated = mockDb.insurancePolicies.update(params.id, { status: 'active' });
    if (!updated) throw new Error('Insurance policy not found.');
    return { success: true, data: updated, message: 'Insurance policy status updated.' };
  },

  'POST /api/v1/insurance/policies/:id/cancel': async ({ params, body }) => {
    const updated = mockDb.insurancePolicies.update(params.id, { status: 'cancelled' });
    if (!updated) throw new Error('Insurance policy not found.');
    return { success: true, data: updated, message: 'Insurance policy cancelled.' };
  },

  // ── Claims ──────────────────────────────────────────────────────────────────
  'GET /api/v1/insurance/claims/my': async ({ query }) => {
    const { userId, propertyId, status, search, page, limit } = query || {};
    let list = mockDb.claims.find();
    if (userId) list = list.filter(c => c.userId === userId);
    if (propertyId) list = list.filter(c => c.propertyId === propertyId);
    if (status) list = list.filter(c => c.status === status);

    list = list.map(c => {
      const p = mockDb.properties.findOne(pr => pr.id === c.propertyId);
      const pol = mockDb.insurancePolicies.findOne(po => po.id === c.policyId);
      return {
        ...c,
        propertyName: p ? p.title : c.propertyName || 'Unknown Property Asset',
        ownerName: c.userName || (p ? p.ownerName : 'Unknown Owner'),
        coverageAmount: pol ? pol.coverageAmount : 0,
        provider: pol ? pol.provider : 'AXA Mansard Insurance',
      };
    });

    if (search) {
      const q = search.toLowerCase();
      list = list.filter(c =>
        c.id.toLowerCase().includes(q) ||
        c.propertyName.toLowerCase().includes(q) ||
        c.ownerName.toLowerCase().includes(q) ||
        c.reason.toLowerCase().includes(q)
      );
    }

    return { success: true, ...paginate(list, page, limit) };
  },

  'GET /api/v1/insurance/claims/:id': async ({ params }) => {
    const claim = mockDb.claims.findOne(c => c.id === params.id);
    if (!claim) throw new Error('Insurance claim not found.');
    return { success: true, data: claim };
  },

  'POST /api/v1/insurance/claims': async ({ body }) => {
    const cleanBody = {
      ...body,
      id: body.id || `CLM-${100 + Math.floor(Math.random() * 900)}`,
      status: body.status || 'under-review',
      dateSubmitted: body.dateSubmitted || new Date().toISOString().split('T')[0],
    };
    const claim = mockDb.claims.insert(cleanBody);
    return { success: true, data: claim, message: 'Claim submitted successfully.' };
  },

  'POST /api/v1/insurance/claims/:id/review': async ({ params, body }) => {
    const updated = mockDb.claims.update(params.id, { status: 'under-review' });
    if (!updated) throw new Error('Insurance claim not found.');
    return { success: true, data: updated, message: `Claim status changed.` };
  },

  'POST /api/v1/insurance/claims/:id/approve': async ({ params, body }) => {
    const updated = mockDb.claims.update(params.id, { status: 'approved' });
    if (!updated) throw new Error('Insurance claim not found.');
    return { success: true, data: updated, message: `Claim status changed.` };
  },

  'POST /api/v1/insurance/claims/:id/reject': async ({ params, body }) => {
    const updated = mockDb.claims.update(params.id, { status: 'rejected' });
    if (!updated) throw new Error('Insurance claim not found.');
    return { success: true, data: updated, message: `Claim status changed.` };
  },

  'POST /api/v1/insurance/claims/:id/settle': async ({ params, body }) => {
    const updated = mockDb.claims.update(params.id, { status: 'paid' });
    if (!updated) throw new Error('Insurance claim not found.');
    return { success: true, data: updated, message: `Claim status changed.` };
  },

  // ── Reports ─────────────────────────────────────────────────────────────────
  'GET /api/v1/reports': async ({ query }) => {
    const { propertyId, type, page, limit } = query || {};
    let list = mockDb.reports.find();
    if (propertyId) list = list.filter(r => r.propertyId === propertyId);
    if (type) list = list.filter(r => r.type === type);

    return { success: true, ...paginate(list, page, limit) };
  },

  'GET /api/v1/reports/:id': async ({ params }) => {
    const report = mockDb.reports.findOne(r => r.id === params.id);
    if (!report) throw new Error('Report not found.');
    return { success: true, data: report };
  },

  'POST /api/v1/reports': async ({ body }) => {
    const report = mockDb.reports.insert(body);
    return { success: true, data: report, message: 'Report generated successfully.' };
  },

  // ── Admin ───────────────────────────────────────────────────────────────────
  'GET /api/v1/admin/settings': async () => {
    return { success: true, data: mockDb.getSettings() };
  },

  'PUT /api/v1/admin/settings': async ({ body }) => {
    const updated = mockDb.updateSettings(body);
    return { success: true, data: updated, message: 'System settings updated.' };
  },

  'GET /api/v1/admin/audit-logs': async ({ query }) => {
    const { search, page, limit } = query || {};
    let list = mockDb.auditLogs.find();
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(l => l.userName.toLowerCase().includes(q) || l.action.toLowerCase().includes(q) || l.details.toLowerCase().includes(q));
    }
    return { success: true, ...paginate(list, page, limit) };
  },

  'GET /api/v1/admin/dashboard-stats': async () => {
    const allUsers = mockDb.users.find();
    const allProps = mockDb.properties.find();
    const allVerifs = mockDb.verifications.find();
    const allPolicies = mockDb.insurancePolicies.find();
    const allClaims = mockDb.claims.find();

    return {
      success: true,
      data: {
        kpi: {
          totalUsers: allUsers.length,
          propertiesVerified: allProps.filter(p => p.status === 'verified').length,
          activeInsurancePolicies: allPolicies.filter(p => p.status === 'active').length,
          pendingVerificationRequests: allVerifs.filter(v => v.status === 'pending').length,
        },
        distributions: {
          propertiesByCategory: [
            { category: 'Residential', count: allProps.filter(p => p.type === 'residential').length },
            { category: 'Commercial', count: allProps.filter(p => p.type === 'commercial').length },
            { category: 'Land', count: allProps.filter(p => p.type === 'land').length },
            { category: 'Industrial', count: allProps.filter(p => p.type === 'industrial').length },
          ],
          verificationsByStatus: [
            { status: 'pending', count: allVerifs.filter(v => v.status === 'pending').length },
            { status: 'in-review', count: allVerifs.filter(v => v.status === 'in-review').length },
            { status: 'verified', count: allVerifs.filter(v => v.status === 'verified').length },
            { status: 'rejected', count: allVerifs.filter(v => v.status === 'rejected').length },
          ],
        },
        recentActivities: mockDb.auditLogs.find().slice(0, 10),
      },
    };
  },
};

// Route matching engine
function matchRoute(method, urlString) {
  const [path, queryString] = urlString.split('?');
  const pathTokens = path.split('/').filter(Boolean);

  // Parse query parameters
  const query = {};
  if (queryString) {
    new URLSearchParams(queryString).forEach((val, key) => {
      query[key] = val;
    });
  }

  for (const routeKey of Object.keys(mockRoutes)) {
    const [routeMethod, routePath] = routeKey.split(' ');
    if (routeMethod !== method) continue;

    const routeTokens = routePath.split('/').filter(Boolean);
    if (routeTokens.length !== pathTokens.length) continue;

    const params = {};
    let isMatch = true;
    for (let i = 0; i < routeTokens.length; i++) {
      if (routeTokens[i].startsWith(':')) {
        params[routeTokens[i].slice(1)] = pathTokens[i];
      } else if (routeTokens[i].toLowerCase() !== pathTokens[i].toLowerCase()) {
        isMatch = false;
        break;
      }
    }
    if (isMatch) {
      return { handler: mockRoutes[routeKey], params, query };
    }
  }
  return null;
}

// ─────────────────────────────────────────────────────────────────────────────
// Intercepting Client Abstraction (Hybrid Mode)
// ─────────────────────────────────────────────────────────────────────────────
async function request(method, path, { body, params } = {}) {
  // If query params are passed in opts, build search query
  let url = path;
  if (params) {
    const qStr = new URLSearchParams(
      Object.entries(params).filter(([_, v]) => v !== undefined && v !== null && v !== '')
    ).toString();
    if (qStr) url += `?${qStr}`;
  }

  const clientMethod = httpClient[method.toLowerCase()];
  if (!clientMethod) throw new Error(`HTTP Client method ${method} not supported`);

  try {
    const response = await clientMethod(path, { body, params });
    
    // Check if backend returned empty data (only for GET requests)
    const isArrayEmpty = Array.isArray(response) && response.length === 0;
    const isDataArrayEmpty = response && response.data && Array.isArray(response.data) && response.data.length === 0;
    const isDataNull = response && response.data === null;
    
    if (method === 'GET' && (!response || isArrayEmpty || isDataArrayEmpty || isDataNull)) {
      throw new Error("Backend returned empty data");
    }

    const serviceName = path.split('/')[1] || path;
    console.log(`[${serviceName}] Loaded from BACKEND`);
    
    // Normalize response to match expected frontend structure if backend structure differs
    
    // 1. Unwrap Spring Boot PagedResponse (pagination wrapper)
    if (response && response.data && response.data.content && Array.isArray(response.data.content)) {
      response.data = response.data.content;
    } else if (response && response.content && Array.isArray(response.content)) {
      response.data = response.content;
    }

    // 2. Ensure ApiResponse wrapper exists
    if (response && response.success === undefined) {
      // If no success field, assume success because res.ok was true in httpClient
      return { 
        success: true, 
        data: response.data !== undefined ? response.data : response,
        message: response.message || 'Success'
      };
    }
    
    return response;
  } catch (err) {
    // MUST NOT fallback to mock for mutations (POST, PUT, PATCH, DELETE)
    // If saving or updating data fails, we must see the real error!
    if (method !== 'GET') {
      throw err;
    }

    const serviceName = path.split('/')[1] || path;
    console.warn(`Backend unavailable or empty for ${method} ${path}, using mock data. Error: ${err.message}`);
    console.log(`[${serviceName}] Loaded from MOCK`);
    
    // Fallback to Mock Data
    const route = matchRoute(method, url);
    if (route) {
      await delay(); // simulate network latency for mock
      try {
        const response = await route.handler({ body, params: route.params, query: route.query });
        return response;
      } catch (mockErr) {
        const error = new Error(mockErr.message || 'API request failed');
        error.status = 400;
        throw error;
      }
    }
    
    const notFoundErr = new Error(`Mock Handler not found for ${method} ${path}`);
    notFoundErr.status = 404;
    throw notFoundErr;
  }
}

export const apiClient = {
  get:    (path, opts) => request('GET',    path, opts),
  post:   (path, opts) => request('POST',   path, opts),
  put:    (path, opts) => request('PUT',    path, opts),
  patch:  (path, opts) => request('PATCH',  path, opts),
  delete: (path, opts) => request('DELETE', path, opts),
  tokenStore: httpClient.tokenStore,
};

export const tokenStore = httpClient.tokenStore;

export default apiClient;
