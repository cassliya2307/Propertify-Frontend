import { useState, useMemo } from 'react';
import PortalHeader from '../portal/PortalHeader.jsx';
import styles from './LawyerMessages.module.css';

const INITIAL_THREADS = [
  { id: '1', partner: 'Verification Officer One', lastMsg: 'Please check the C of O signature match.', time: '10m ago', unread: true, propertyContext: 'Lekki Gardens Plot 14' },
  { id: '2', partner: 'Land Registry Admin', lastMsg: 'Syncing title deed registration progress.', time: '2h ago', propertyContext: 'Citadel Mansion' },
  { id: '3', partner: 'Field Inspector David', lastMsg: 'Boundary pegs confirmed on-site.', time: '1d ago', propertyContext: 'Chevron View estate' }
];

function LawyerMessages() {
  const [threads, setThreads] = useState(INITIAL_THREADS);
  const [activeThread, setActiveThread] = useState(INITIAL_THREADS[0]);
  const [search, setSearch] = useState('');
  const [chatLog, setChatLog] = useState([
    { sender: 'partner', text: 'Hi Counsel, did you verify the buyer escrow payment?', time: '10:05 AM' },
    { sender: 'me', text: 'Yes, Lagos Land registry has received the stamp duty filings.', time: '10:12 AM' },
    { sender: 'partner', text: 'Please check the C of O signature match.', time: '10:15 AM' },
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
    alert(`Attached legal document "${file.name}" to conversation.`);
    setChatLog(prev => [...prev, { sender: 'me', text: `📎 Stamped file: ${file.name}`, time: 'Now' }]);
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
        subtitle="Secure encrypted legal channels with registry officers, escrow clients, and inspectors."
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
              <span className={styles.headerSub}>Encrypted Legal Channel</span>
            </div>
            <span className={styles.headerContext}>Context: {activeThread.propertyContext}</span>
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
              id="lawyer-chat-attachment"
              style={{ display: 'none' }}
              onChange={handleAttachment}
            />
            <button
              type="button"
              className={styles.attachmentBtn}
              onClick={() => document.getElementById('lawyer-chat-attachment').click()}
            >
              📎
            </button>
            
            <input
              type="text"
              placeholder="Type message..."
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
            <div className={styles.contextImagePlaceholder}>⚖️ Legal Case</div>
            <strong>{activeThread.propertyContext}</strong>
            <span className={styles.contextAddr}>Chevron estate, Lekki</span>
            <hr className={styles.divider} />
            <div className={styles.contextStat}>
              <label>Registry Status</label>
              <strong>Deed Syncing</strong>
            </div>
            <div className={styles.contextStat}>
              <label>Encumbrance risk</label>
              <strong className={styles.lowRiskText}>None Checked</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LawyerMessages;
