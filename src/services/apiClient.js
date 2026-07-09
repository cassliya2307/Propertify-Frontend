import httpClient from './httpClient.js';
import { mockDb } from './mockDb.js';

// Toggle this to false to connect to the real backend via httpClient.js
const USE_MOCK = true;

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
  'POST /auth/login': async ({ body }) => {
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
        },
        message: 'Login successful.',
      };
    }
    throw new Error('Invalid email or password.');
  },

  'POST /auth/register': async ({ body }) => {
    const { email, fullName, phone, accountType, password } = body || {};
    if (mockDb.users.findOne(u => u.email.toLowerCase() === email?.toLowerCase())) {
      throw new Error('Email address is already registered.');
    }
    
    const getRoleFromType = (type) => {
      const t = type?.toLowerCase() || '';
      if (t === 'buyer') return 'buyer';
      if (t === 'seller') return 'seller';
      if (t.includes('officer') || t.includes('verification')) return 'officer';
      if (t.includes('inspector')) return 'inspector';
      if (t.includes('lawyer')) return 'lawyer';
      if (t.includes('registry')) return 'registry';
      return 'buyer';
    };

    const createdUser = mockDb.users.insert({
      name: fullName,
      email,
      phone,
      accountType,
      role: getRoleFromType(accountType),
      verified: false,
      password: password || 'Password123!',
    });
    return {
      success: true,
      data: { user: createdUser },
      message: 'Registration successful. Verification email sent.',
    };
  },

  'POST /auth/logout': async () => {
    return { success: true, message: 'Logged out successfully.' };
  },

  'POST /auth/verify-email': async ({ body }) => {
    const { code } = body || {};
    if (code?.length === 6) {
      return { success: true, message: 'Email verified successfully.' };
    }
    throw new Error('Invalid verification code.');
  },

  'GET /auth/me': async () => {
    const currentUser = mockDb.users.findOne(u => u.id === 'admin-001'); // Mock session
    return { success: true, data: currentUser };
  },

  'GET /notifications': async () => {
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

  // ── Users ───────────────────────────────────────────────────────────────────
  'GET /users': async ({ query }) => {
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

  'GET /users/:id': async ({ params }) => {
    const user = mockDb.users.findOne(u => u.id === params.id);
    if (!user) throw new Error('User not found.');
    return { success: true, data: user };
  },

  'POST /users': async ({ body }) => {
    const user = mockDb.users.insert(body);
    return { success: true, data: user, message: 'User created successfully.' };
  },

  'PUT /users/:id': async ({ params, body }) => {
    const updated = mockDb.users.update(params.id, body);
    if (!updated) throw new Error('User not found.');
    return { success: true, data: updated, message: 'User updated successfully.' };
  },

  'PATCH /users/:id/status': async ({ params, body }) => {
    const updated = mockDb.users.update(params.id, { status: body.status });
    if (!updated) throw new Error('User not found.');
    return { success: true, data: updated, message: `User status changed to ${body.status}.` };
  },

  'PATCH /users/:id/role': async ({ params, body }) => {
    const updated = mockDb.users.update(params.id, { role: body.role });
    if (!updated) throw new Error('User not found.');
    return { success: true, data: updated, message: `User role changed to ${body.role}.` };
  },

  'DELETE /users/:id': async ({ params }) => {
    const success = mockDb.users.delete(params.id);
    if (!success) throw new Error('User not found.');
    return { success: true, message: 'User deleted successfully.' };
  },

  'POST /users/:id/reset-password': async ({ params }) => {
    const user = mockDb.users.findOne(u => u.id === params.id);
    if (!user) throw new Error('User not found.');
    return { success: true, message: `Password reset instructions sent to ${user.email}.` };
  },

  'GET /users/:id/activity': async ({ params }) => {
    const user = mockDb.users.findOne(u => u.id === params.id);
    if (!user) throw new Error('User not found.');
    return { success: true, data: user.recentActivity || [] };
  },

  // ── Buyers ──────────────────────────────────────────────────────────────────
  'GET /buyers': async ({ query }) => {
    const { search, page, limit } = query || {};
    let list = mockDb.buyers.find();
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(b => b.name.toLowerCase().includes(q) || b.email.toLowerCase().includes(q));
    }
    return { success: true, ...paginate(list, page, limit) };
  },

  'GET /buyers/:id': async ({ params }) => {
    const buyer = mockDb.buyers.findOne(b => b.id === params.id || b.userId === params.id);
    if (!buyer) throw new Error('Buyer profile not found.');
    return { success: true, data: buyer };
  },

  'PUT /buyers/:id': async ({ params, body }) => {
    const updated = mockDb.buyers.update(params.id, body);
    if (!updated) throw new Error('Buyer profile not found.');
    return { success: true, data: updated, message: 'Buyer profile updated.' };
  },

  // ── Sellers ─────────────────────────────────────────────────────────────────
  'GET /sellers': async ({ query }) => {
    const { search, page, limit } = query || {};
    let list = mockDb.sellers.find();
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(s => s.name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q));
    }
    return { success: true, ...paginate(list, page, limit) };
  },

  'GET /sellers/:id': async ({ params }) => {
    const seller = mockDb.sellers.findOne(s => s.id === params.id || s.userId === params.id);
    if (!seller) throw new Error('Seller profile not found.');
    return { success: true, data: seller };
  },

  'PUT /sellers/:id': async ({ params, body }) => {
    const updated = mockDb.sellers.update(params.id, body);
    if (!updated) throw new Error('Seller profile not found.');
    return { success: true, data: updated, message: 'Seller profile updated.' };
  },

  // ── Properties ──────────────────────────────────────────────────────────────
  'GET /properties': async ({ query }) => {
    const { search, type, status, state, city, ownershipStatus, insuranceStatus, dateRegistered, ownerId, page, limit } = query || {};
    let list = mockDb.properties.find();

    if (search) {
      const q = search.toLowerCase();
      list = list.filter(p => 
        p.title.toLowerCase().includes(q) || 
        p.address.toLowerCase().includes(q) ||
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

  'GET /properties/:id': async ({ params }) => {
    const property = mockDb.properties.findOne(p => p.id === params.id);
    if (!property) throw new Error('Property not found.');
    return { success: true, data: property };
  },

  'POST /properties': async ({ body }) => {
    const property = mockDb.properties.insert(body);
    return { success: true, data: property, message: 'Property listed successfully.' };
  },

  'PUT /properties/:id': async ({ params, body }) => {
    const updated = mockDb.properties.update(params.id, body);
    if (!updated) throw new Error('Property not found.');
    return { success: true, data: updated, message: 'Property updated successfully.' };
  },

  'DELETE /properties/:id': async ({ params }) => {
    const success = mockDb.properties.delete(params.id);
    if (!success) throw new Error('Property not found.');
    return { success: true, message: 'Property deleted successfully.' };
  },

  'GET /properties/:id/documents': async ({ params }) => {
    const docs = mockDb.documents.find(d => d.propertyId === params.id);
    return { success: true, data: docs };
  },

  'GET /properties/:id/trust-score': async ({ params }) => {
    let score = mockDb.trustScores.findOne(t => t.propertyId === params.id);
    if (!score) {
      score = mockDb.trustScores.insert({ propertyId: params.id, score: 75, level: 'Medium Risk', factors: [] });
    }
    return { success: true, data: score };
  },

  // ── Verifications ───────────────────────────────────────────────────────────
  'GET /verifications': async ({ query }) => {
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

  'GET /verifications/:id': async ({ params }) => {
    const verif = mockDb.verifications.findOne(v => v.id === params.id);
    if (!verif) throw new Error('Verification request not found.');
    return { success: true, data: verif };
  },

  'POST /verifications': async ({ body }) => {
    const verif = mockDb.verifications.insert(body);
    return { success: true, data: verif, message: 'Verification request submitted.' };
  },

  'PATCH /verifications/:id/status': async ({ params, body }) => {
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
  'GET /documents': async ({ query }) => {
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

  'GET /documents/:id': async ({ params }) => {
    const doc = mockDb.documents.findOne(d => d.id === params.id);
    if (!doc) throw new Error('Document not found.');
    return { success: true, data: doc };
  },

  'POST /documents': async ({ body }) => {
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

  'PATCH /documents/:id/status': async ({ params, body }) => {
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

  'DELETE /documents/:id': async ({ params }) => {
    const success = mockDb.documents.delete(params.id);
    if (!success) throw new Error('Document not found.');
    return { success: true, message: 'Document deleted successfully.' };
  },

  // ── Trust Scores ────────────────────────────────────────────────────────────
  'GET /trust-scores': async ({ query }) => {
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
        price: p ? p.price : 0,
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

  'GET /trust-scores/:id': async ({ params }) => {
    const score = mockDb.trustScores.findOne(t => t.propertyId === params.id || t.id === params.id);
    if (!score) throw new Error('Trust score record not found.');
    return { success: true, data: score };
  },

  'POST /trust-scores/:id/recalculate': async ({ params }) => {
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
  'GET /payments': async ({ query }) => {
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

  'GET /payments/escrow': async ({ query }) => {
    const { page, limit, search, status } = query || {};
    const props = mockDb.properties.find();
    let escrows = props.filter((p, index) => index % 4 === 0).map((p, index) => {
      const buyerId = `USR-${200 + index}`;
      const buyerUser = mockDb.users.findOne(u => u.id === buyerId) || { name: `Client Buyer ${index + 1}` };
      const amount = Math.floor(p.price * 0.1);
      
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

  'PATCH /payments/escrow/:id/status': async ({ params, body }) => {
    const { status } = body || {};
    return { success: true, message: `Escrow release status updated to ${status}.` };
  },

  'GET /payments/:id': async ({ params }) => {
    const payment = mockDb.payments.findOne(p => p.id === params.id);
    if (!payment) throw new Error('Payment record not found.');
    return { success: true, data: payment };
  },

  'POST /payments': async ({ body }) => {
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

  'PATCH /payments/:id/status': async ({ params, body }) => {
    const { status, refundAmount } = body || {};
    const updates = {};
    if (status) updates.status = status;
    if (refundAmount) updates.refundAmount = refundAmount;
    const payment = mockDb.payments.update(params.id, updates);
    if (!payment) throw new Error('Payment record not found.');
    return { success: true, data: payment, message: 'Payment status updated.' };
  },

  // ── Insurance ───────────────────────────────────────────────────────────────
  'GET /insurance': async ({ query }) => {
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
        price: p ? p.price : 0,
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

  'GET /insurance/:id': async ({ params }) => {
    const policy = mockDb.insurancePolicies.findOne(p => p.id === params.id);
    if (!policy) throw new Error('Insurance policy not found.');
    return { success: true, data: policy };
  },

  'POST /insurance': async ({ body }) => {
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

  'PATCH /insurance/:id/renew': async ({ params, body }) => {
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

  'PATCH /insurance/:id/status': async ({ params, body }) => {
    const { status } = body || {};
    const updated = mockDb.insurancePolicies.update(params.id, { status });
    if (!updated) throw new Error('Insurance policy not found.');
    return { success: true, data: updated, message: 'Insurance policy status updated.' };
  },

  // ── Claims ──────────────────────────────────────────────────────────────────
  'GET /claims': async ({ query }) => {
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

  'GET /claims/:id': async ({ params }) => {
    const claim = mockDb.claims.findOne(c => c.id === params.id);
    if (!claim) throw new Error('Insurance claim not found.');
    return { success: true, data: claim };
  },

  'POST /claims': async ({ body }) => {
    const cleanBody = {
      ...body,
      id: body.id || `CLM-${100 + Math.floor(Math.random() * 900)}`,
      status: body.status || 'under-review',
      dateSubmitted: body.dateSubmitted || new Date().toISOString().split('T')[0],
    };
    const claim = mockDb.claims.insert(cleanBody);
    return { success: true, data: claim, message: 'Claim submitted successfully.' };
  },

  'PATCH /claims/:id/status': async ({ params, body }) => {
    const { status, notes, officerId, officerName } = body || {};
    const updates = {};
    if (status) updates.status = status;
    if (notes) updates.notes = notes;
    if (officerId) {
      updates.officerId = officerId;
      updates.officerName = officerName;
    }
    const updated = mockDb.claims.update(params.id, updates);
    if (!updated) throw new Error('Insurance claim not found.');
    return { success: true, data: updated, message: `Claim status changed.` };
  },

  // ── Reports ─────────────────────────────────────────────────────────────────
  'GET /reports': async ({ query }) => {
    const { propertyId, type, page, limit } = query || {};
    let list = mockDb.reports.find();
    if (propertyId) list = list.filter(r => r.propertyId === propertyId);
    if (type) list = list.filter(r => r.type === type);

    return { success: true, ...paginate(list, page, limit) };
  },

  'GET /reports/:id': async ({ params }) => {
    const report = mockDb.reports.findOne(r => r.id === params.id);
    if (!report) throw new Error('Report not found.');
    return { success: true, data: report };
  },

  'POST /reports': async ({ body }) => {
    const report = mockDb.reports.insert(body);
    return { success: true, data: report, message: 'Report generated successfully.' };
  },

  // ── Admin ───────────────────────────────────────────────────────────────────
  'GET /admin/settings': async () => {
    return { success: true, data: mockDb.getSettings() };
  },

  'PUT /admin/settings': async ({ body }) => {
    const updated = mockDb.updateSettings(body);
    return { success: true, data: updated, message: 'System settings updated.' };
  },

  'GET /admin/audit-logs': async ({ query }) => {
    const { search, page, limit } = query || {};
    let list = mockDb.auditLogs.find();
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(l => l.userName.toLowerCase().includes(q) || l.action.toLowerCase().includes(q) || l.details.toLowerCase().includes(q));
    }
    return { success: true, ...paginate(list, page, limit) };
  },

  'GET /admin/dashboard-stats': async () => {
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
// Intercepting Client Abstraction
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

  if (USE_MOCK) {
    await delay();
    const route = matchRoute(method, url);
    if (route) {
      try {
        const response = await route.handler({ body, params: route.params, query: route.query });
        return response;
      } catch (err) {
        const error = new Error(err.message || 'API request failed');
        error.status = 400;
        throw error;
      }
    }
    const err = new Error(`Mock Handler not found for ${method} ${path}`);
    err.status = 404;
    throw err;
  }

  // Real connection fallback
  const clientMethod = httpClient[method.toLowerCase()];
  if (!clientMethod) throw new Error(`HTTP Client method ${method} not supported`);
  return clientMethod(path, { body, params });
}

export const apiClient = {
  get:    (path, opts) => request('GET',    path, opts),
  post:   (path, opts) => request('POST',   path, opts),
  put:    (path, opts) => request('PUT',    path, opts),
  patch:  (path, opts) => request('PATCH',  path, opts),
  delete: (path, opts) => request('DELETE', path, opts),
};

export default apiClient;
