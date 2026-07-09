import { useState, useMemo } from 'react';
import PortalHeader from '../portal/PortalHeader.jsx';
import styles from './SellerMessages.module.css';

const INITIAL_THREADS = [
  { id: '1', partner: 'Client Buyer 1', lastMsg: 'Is the price final for Lekki block?', time: '2h ago', unread: true },
  { id: '2', partner: 'Lawyer Audit Officer', lastMsg: 'Deed audit passed validation checks.', time: '1d ago', unread: false },
];

function SellerMessages() {
  const [threads, setThreads] = useState(INITIAL_THREADS);
  const [activeThread, setActiveThread] = useState(INITIAL_THREADS[0]);
  const [search, setSearch] = useState('');
  const [chatLog, setChatLog] = useState([
    { sender: 'partner', text: 'Hi, I saw your duplex listing. Is the pricing index negotiable?', time: '10:05 AM' },
    { sender: 'me', text: 'Yes, we can offer a 5% margin discount for rapid escrow deposits.', time: '10:12 AM' },
    { sender: 'partner', text: 'Perfect. Is the price final for Lekki block?', time: '10:15 AM' },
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
    alert(`Attached file "${file.name}" to conversation session.`);
    setChatLog(prev => [...prev, { sender: 'me', text: `📎 Attached Document: ${file.name}`, time: 'Now' }]);
  };

  const filteredThreads = useMemo(() => {
    return threads.filter(t =>
      t.partner.toLowerCase().includes(search.toLowerCase())
    );
  }, [threads, search]);

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Buyer Messages"
        subtitle="Communicate directly and securely with verified buyers, registry lawyers, or verification officers."
      />

      <div className={styles.chatSplit}>
        {/* Contacts Panel */}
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

        {/* Chat window */}
        <div className={styles.chatCard}>
          <div className={styles.chatHeader}>
            <strong>{activeThread.partner}</strong>
            <span className={styles.headerSub}>Encrypted Connection Session</span>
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
            {/* Hidden Attachment input */}
            <input
              type="file"
              id="chat-file-attachment"
              style={{ display: 'none' }}
              onChange={handleAttachment}
            />
            <button
              type="button"
              className={styles.attachmentBtn}
              onClick={() => document.getElementById('chat-file-attachment').click()}
              title="Attach File"
            >
              📎
            </button>
            
            <input
              type="text"
              placeholder="Send secure message..."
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

export default SellerMessages;
