import { useState } from 'react';
import PortalHeader from '../portal/PortalHeader.jsx';
import styles from './BuyerMessages.module.css';

const INITIAL_THREADS = [
  { id: '1', partner: 'Lawyer Officer Audits', lastMsg: 'I have attached the registry land file copy.', time: '2h ago', unread: true },
  { id: '2', partner: 'Leadway Underwriter', lastMsg: 'Premium payment verified for Lekki Gardens.', time: '1d ago', unread: false },
];

function BuyerMessages() {
  const [threads, setThreads] = useState(INITIAL_THREADS);
  const [activeThread, setActiveThread] = useState(INITIAL_THREADS[0]);
  const [search, setSearch] = useState('');
  const [chatLog, setChatLog] = useState([
    { sender: 'partner', text: 'Hi, did you review the survey plan draft?', time: '09:15 AM' },
    { sender: 'me', text: 'Yes, it matches our structural plans perfectly.', time: '09:20 AM' },
    { sender: 'partner', text: 'Great. I have attached the registry land file copy.', time: '09:22 AM' },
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

  const filteredThreads = threads.filter(t =>
    t.partner.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Secure Portal Messages"
        subtitle="Secure encrypted messaging with sellers, lawyers, and verification inspectors."
      />

      <div className={styles.chatSplit}>
        {/* Contacts */}
        <div className={styles.contactsCard}>
          <h3 className={styles.cardTitle}>Inbox</h3>
          <div className={styles.searchBox}>
            <input
              type="search"
              placeholder="Search conversations..."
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
                <p className={styles.lastMsg}>{t.lastMsg}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Chat Logs */}
        <div className={styles.chatCard}>
          <div className={styles.chatHeader}>
            <strong>{activeThread.partner}</strong>
            <span className={styles.headerSub}>Encrypted Session</span>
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

          <form onSubmit={handleSend} className={styles.chatInputRow}>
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
      </div>
    </div>
  );
}

export default BuyerMessages;
