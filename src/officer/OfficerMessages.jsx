import { useState, useMemo } from 'react';
import PortalHeader from '../portal/PortalHeader.jsx';
import styles from './OfficerMessages.module.css';

const INITIAL_THREADS = [
  { id: '1', partner: 'Lawyer Audit Officer', lastMsg: 'I have attached coordinate survey validation.', time: '2h ago', unread: true, propertyContext: 'Lekki Gardens Plot 14' },
  { id: '2', partner: 'Seller Duplex Owner', lastMsg: 'GPS peg schedules verified.', time: '1d ago', propertyContext: 'Abuja Citadel Mansion' },
];

const OFFICERS_TEAM = ['@surveyor_sam', '@lawyer_lisa', '@inspector_ian'];

function OfficerMessages() {
  const [threads, setThreads] = useState(INITIAL_THREADS);
  const [activeThread, setActiveThread] = useState(INITIAL_THREADS[0]);
  const [search, setSearch] = useState('');
  const [chatLog, setChatLog] = useState([
    { sender: 'partner', text: 'Hi Officer, did you verify boundary coordinate plots?', time: '10:05 AM' },
    { sender: 'me', text: 'Checking peg survey maps now. Coordinates match registry markers.', time: '10:12 AM' },
    { sender: 'partner', text: 'Excellent, I have attached coordinate survey validation.', time: '10:15 AM' },
  ]);
  const [newMsg, setNewMsg] = useState('');

  const handleSend = (e) => {
    e.preventDefault();
    if (!newMsg.trim()) return;
    setChatLog(prev => [...prev, { sender: 'me', text: newMsg, time: 'Now' }]);
    setNewMsg('');
  };

  const handleSelectThread = (t) => {
    setActiveThread(t);
    setThreads(prev => prev.map(item => item.id === t.id ? { ...item, unread: false } : item));
  };

  const handleAttachment = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    alert(`Attached coordinate peg file "${file.name}" to audit thread.`);
    setChatLog(prev => [...prev, { sender: 'me', text: `📎 Attached coordinates checklist: ${file.name}`, time: 'Now' }]);
  };

  const insertMention = (mention) => {
    setNewMsg(prev => prev + (prev.endsWith(' ') || prev === '' ? '' : ' ') + mention + ' ');
  };

  const filteredThreads = useMemo(() => {
    return threads.filter(t =>
      t.partner.toLowerCase().includes(search.toLowerCase())
    );
  }, [threads, search]);

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Internal Messages"
        subtitle="Communicate securely with coordinate registry lawyers, property owners, and audit teams."
      />

      <div className={styles.chatSplit}>
        {/* Contacts */}
        <div className={styles.contactsCard}>
          <h3 className={styles.cardTitle}>Inbox</h3>
          
          <div className={styles.searchBox}>
            <input
              type="search"
              placeholder="Search contacts..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className={styles.searchInput}
            />
          </div>

          <div className={styles.list}>
            {filteredThreads.map(t => (
              <button
                key={t.id}
                className={`${styles.listItem} ${activeThread.id === t.id ? styles.itemActive : ''}`}
                onClick={() => handleSelectThread(t)}
              >
                <div className={styles.itemHeader}>
                  <strong>
                    {t.partner}
                    {t.unread && <span className={styles.unreadDot} />}
                  </strong>
                  <span className={styles.time}>{t.time}</span>
                </div>
                <span className={styles.contextTag}>Context: {t.propertyContext}</span>
                <p className={styles.lastMsg}>{t.lastMsg}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Chat window */}
        <div className={styles.chatCard}>
          <div className={styles.chatHeader}>
            <div>
              <strong>{activeThread.partner}</strong>
              <span className={styles.headerSub}>Encrypted Audit Channel</span>
            </div>
            <span className={styles.headerContext}>Property Context: {activeThread.propertyContext}</span>
          </div>

          <div className={styles.chatBody}>
            {chatLog.map((c, i) => (
              <div key={i} className={`${styles.chatRow} ${c.sender === 'me' ? styles.chatMe : styles.chatPartner}`}>
                <div className={styles.chatBubble}>
                  <p>{c.text}</p>
                  <small className={styles.chatTime}>{c.time}</small>
                </div>
              </div>
            ))}
          </div>

          {/* Mentions tray */}
          <div className={styles.mentionsTray}>
            <span className={styles.mentionLabel}>Mention Team:</span>
            {OFFICERS_TEAM.map(m => (
              <button key={m} type="button" className={styles.mentionBtn} onClick={() => insertMention(m)}>
                {m}
              </button>
            ))}
          </div>

          <form onSubmit={handleSend} className={styles.chatInputRow}>
            {/* Hidden Attachment input */}
            <input
              type="file"
              id="officer-chat-attachment"
              style={{ display: 'none' }}
              onChange={handleAttachment}
            />
            <button
              type="button"
              className={styles.attachmentBtn}
              onClick={() => document.getElementById('officer-chat-attachment').click()}
            >
              📎
            </button>
            
            <input
              type="text"
              placeholder="Send message..."
              value={newMsg}
              onChange={e => setNewMsg(e.target.value)}
              className={styles.chatInput}
            />
            
            <button type="submit" className={styles.sendBtn}>
              Send
            </button>
          </form>
        </div>

        {/* Property Context Sidebar */}
        <div className={styles.contextPanel}>
          <h4 className={styles.contextTitle}>Property Context</h4>
          <div className={styles.contextDetails}>
            <div className={styles.contextImagePlaceholder}>🖼️ Sat Plot</div>
            <strong>{activeThread.propertyContext}</strong>
            <span className={styles.contextAddr}>14 Admiralty Way, Lekki</span>
            <hr className={styles.divider} />
            <div className={styles.contextStat}>
              <label>Boundary Accuracy</label>
              <strong>99.4% Match</strong>
            </div>
            <div className={styles.contextStat}>
              <label>Deed Status</label>
              <strong>Verified</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default OfficerMessages;
