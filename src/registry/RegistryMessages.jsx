import React, { useState, useEffect, useRef } from 'react';
import { messagesService } from '../services/index.js';
import styles from './RegistryMessages.module.css';

const CONTACTS = [
  {
    id: 1,
    name: 'Adewale Okafor',
    role: 'Lawyer',
    roleType: 'lawyer',
    avatar: 'AO',
    lastMessage: 'Please confirm the title deed is ready for signing.',
    timestamp: '09:14 AM',
    unread: 3,
    email: 'a.okafor@lawfirm.ng',
    phone: '+234 802 123 4567',
    sharedDocs: ['Deed of Assignment', 'C of O Copy', 'Survey Plan'],
    online: true,
  },
  {
    id: 2,
    name: 'Ngozi Abiodun',
    role: 'Lawyer',
    roleType: 'lawyer',
    avatar: 'NA',
    lastMessage: 'The power of attorney documents have been reviewed.',
    timestamp: 'Yesterday',
    unread: 0,
    email: 'n.abiodun@legaldept.ng',
    phone: '+234 803 456 7890',
    sharedDocs: ['Power of Attorney', 'Tax Clearance'],
    online: false,
  },
  {
    id: 3,
    name: 'Chidi Okeke',
    role: 'Lawyer',
    roleType: 'lawyer',
    avatar: 'CO',
    lastMessage: 'Awaiting your response on the Ikoyi estate case.',
    timestamp: 'Mon',
    unread: 1,
    email: 'c.okeke@chambers.ng',
    phone: '+234 806 789 0123',
    sharedDocs: ['Building Plan', 'LASG Approval'],
    online: false,
  },
  {
    id: 4,
    name: 'Mrs. Chioma Eze',
    role: 'Verification Officer',
    roleType: 'officer',
    avatar: 'CE',
    lastMessage: 'Trust score review for Maitama Plot 12 completed.',
    timestamp: '08:30 AM',
    unread: 0,
    email: 'c.eze@registry.gov.ng',
    phone: '+234 809 012 3456',
    sharedDocs: ['Verification Report', 'NIN Check'],
    online: true,
  },
  {
    id: 5,
    name: 'Mr. Emeka Nwosu',
    role: 'Verification Officer',
    roleType: 'officer',
    avatar: 'EN',
    lastMessage: 'I need the updated coordinates for Lekki Phase 3.',
    timestamp: 'Yesterday',
    unread: 2,
    email: 'e.nwosu@registry.gov.ng',
    phone: '+234 811 234 5678',
    sharedDocs: ['Survey Coordinates', 'Field Report'],
    online: false,
  },
  {
    id: 6,
    name: 'System Administrator',
    role: 'Admin',
    roleType: 'admin',
    avatar: 'SA',
    lastMessage: 'System maintenance scheduled for Saturday 02:00–04:00.',
    timestamp: 'Mon',
    unread: 0,
    email: 'admin@propertyify.gov.ng',
    phone: '+234 700 000 0000',
    sharedDocs: [],
    online: true,
  },
  {
    id: 7,
    name: 'Engr. Samuel Dike',
    role: 'Inspector',
    roleType: 'inspector',
    avatar: 'SD',
    lastMessage: 'Site inspection for Ikoyi Block D completed.',
    timestamp: 'Fri',
    unread: 0,
    email: 's.dike@inspection.gov.ng',
    phone: '+234 814 567 8901',
    sharedDocs: ['Inspection Report', 'Site Photos'],
    online: false,
  },
];

const THREAD_MESSAGES = [
  { id: 1, contactId: 1, text: 'Good morning. I have received the documents for Lekki Phase 1 Plot 45B.', sent: false, time: '08:45 AM' },
  { id: 2, contactId: 1, text: 'Thank you. Please can you confirm the title deed is ready for signing by the owner?', sent: false, time: '08:47 AM' },
  { id: 3, contactId: 1, text: 'Yes, the title deed has been verified and stamped. The owner can visit the registry on any working day.', sent: true, time: '08:52 AM' },
  { id: 4, contactId: 1, text: 'Excellent. Will the C of O also be issued on the same day or separately?', sent: false, time: '09:00 AM' },
  { id: 5, contactId: 1, text: 'The C of O will be issued within 5 working days after the deed signing. We will notify you once it is ready.', sent: true, time: '09:05 AM' },
  { id: 6, contactId: 1, text: 'Please confirm the title deed is ready for signing.', sent: false, time: '09:14 AM' },
];

export default function RegistryMessages() {
  const [contacts] = useState(CONTACTS);
  const [selectedContact, setSelectedContact] = useState(CONTACTS[0]);
  const [messages, setMessages] = useState(THREAD_MESSAGES);
  const [contactSearch, setContactSearch] = useState('');
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    setLoading(true);
    messagesService.list().catch(() => {}).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, selectedContact]);

  const threadMessages = messages.filter((m) => m.contactId === selectedContact.id);

  const handleSend = (e) => {
    e.preventDefault();
    const text = newMessage.trim();
    if (!text) return;
    const msg = {
      id: Date.now(),
      contactId: selectedContact.id,
      text,
      sent: true,
      time: new Date().toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages((prev) => [...prev, msg]);
    setNewMessage('');
    messagesService.send({ to: selectedContact.id, text }).catch(() => {});
  };

  const filteredContacts = contacts.filter((c) =>
    c.name.toLowerCase().includes(contactSearch.toLowerCase()) ||
    c.role.toLowerCase().includes(contactSearch.toLowerCase())
  );

  const roleColors = {
    lawyer: '#7c3aed',
    officer: '#2563eb',
    admin: '#0f172a',
    inspector: '#d97706',
  };

  return (
    <div className={styles.container}>
      <div className={styles.layout}>
        {/* ─── Contacts Panel ───────────────────────── */}
        <aside className={styles.contactsPanel}>
          <div className={styles.contactsPanelHeader}>
            <h2 className={styles.contactsPanelTitle}>Messages</h2>
          </div>
          <div className={styles.contactSearchWrapper}>
            <input
              className={styles.contactSearch}
              type="text"
              placeholder="🔍  Search contacts..."
              value={contactSearch}
              onChange={(e) => setContactSearch(e.target.value)}
            />
          </div>
          <ul className={styles.contactList}>
            {filteredContacts.map((c) => (
              <li
                key={c.id}
                className={`${styles.contactItem} ${selectedContact.id === c.id ? styles.activeContact : ''}`}
                onClick={() => setSelectedContact(c)}
              >
                <div className={styles.contactAvatarWrapper}>
                  <div
                    className={styles.contactAvatar}
                    style={{ background: roleColors[c.roleType] || '#64748b' }}
                  >
                    {c.avatar}
                  </div>
                  {c.online && <span className={styles.onlineDot}></span>}
                </div>
                <div className={styles.contactInfo}>
                  <div className={styles.contactTopRow}>
                    <span className={styles.contactName}>{c.name}</span>
                    <span className={styles.contactTime}>{c.timestamp}</span>
                  </div>
                  <div className={styles.contactBottomRow}>
                    <span className={styles.lastMsg}>{c.lastMessage}</span>
                    {c.unread > 0 && (
                      <span className={styles.unreadBadge}>{c.unread}</span>
                    )}
                  </div>
                  <span
                    className={styles.roleBadge}
                    style={{ background: `${roleColors[c.roleType]}15`, color: roleColors[c.roleType] }}
                  >
                    {c.role}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </aside>

        {/* ─── Chat Panel ───────────────────────────── */}
        <section className={styles.chatPanel}>
          {/* Chat Header */}
          <div className={styles.chatHeader}>
            <div className={styles.chatHeaderLeft}>
              <div
                className={styles.chatHeaderAvatar}
                style={{ background: roleColors[selectedContact.roleType] || '#64748b' }}
              >
                {selectedContact.avatar}
              </div>
              <div>
                <div className={styles.chatHeaderName}>{selectedContact.name}</div>
                <div className={styles.chatHeaderRole}>
                  {selectedContact.role} &bull;{' '}
                  <span className={selectedContact.online ? styles.statusOnline : styles.statusOffline}>
                    {selectedContact.online ? 'Online' : 'Offline'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Messages Thread */}
          <div className={styles.chatMessages}>
            {loading ? (
              <div className={styles.chatLoading}>Loading messages...</div>
            ) : threadMessages.length === 0 ? (
              <div className={styles.chatEmpty}>
                <span>💬</span>
                <p>No messages yet. Start a conversation.</p>
              </div>
            ) : (
              threadMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`${styles.messageBubble} ${msg.sent ? styles.sent : styles.received}`}
                >
                  <div className={styles.bubbleText}>{msg.text}</div>
                  <div className={styles.bubbleTime}>{msg.time}</div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Row */}
          <form className={styles.inputRow} onSubmit={handleSend}>
            <button type="button" className={styles.attachBtn} title="Attach file">
              📎
            </button>
            <input
              className={styles.messageInput}
              type="text"
              placeholder="Type a message..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
            />
            <button type="submit" className={styles.sendBtn} disabled={!newMessage.trim()}>
              ➤
            </button>
          </form>
        </section>

        {/* ─── Details Panel ────────────────────────── */}
        <aside className={styles.detailsPanel}>
          <div className={styles.detailsHeader}>
            <div
              className={styles.detailsAvatar}
              style={{ background: roleColors[selectedContact.roleType] || '#64748b' }}
            >
              {selectedContact.avatar}
            </div>
            <h3 className={styles.detailsName}>{selectedContact.name}</h3>
            <span
              className={styles.detailsRole}
              style={{ background: `${roleColors[selectedContact.roleType]}15`, color: roleColors[selectedContact.roleType] }}
            >
              {selectedContact.role}
            </span>
          </div>

          <div className={styles.detailsInfo}>
            <div className={styles.detailsInfoRow}>
              <span className={styles.detailsInfoLabel}>📧 Email</span>
              <span className={styles.detailsInfoValue}>{selectedContact.email}</span>
            </div>
            <div className={styles.detailsInfoRow}>
              <span className={styles.detailsInfoLabel}>📞 Phone</span>
              <span className={styles.detailsInfoValue}>{selectedContact.phone}</span>
            </div>
            <div className={styles.detailsInfoRow}>
              <span className={styles.detailsInfoLabel}>🟢 Status</span>
              <span className={`${styles.detailsInfoValue} ${selectedContact.online ? styles.onlineText : styles.offlineText}`}>
                {selectedContact.online ? 'Online' : 'Offline'}
              </span>
            </div>
          </div>

          <div className={styles.sharedDocs}>
            <h4 className={styles.sharedDocsTitle}>Shared Documents</h4>
            {selectedContact.sharedDocs.length === 0 ? (
              <p className={styles.noSharedDocs}>No shared documents</p>
            ) : (
              <ul className={styles.sharedDocsList}>
                {selectedContact.sharedDocs.map((doc, i) => (
                  <li key={i} className={styles.sharedDocItem}>
                    <span className={styles.docIcon}>📄</span>
                    <span className={styles.docName}>{doc}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
