import { useState } from 'react';
import styles from './ContractBuilder.module.css';

const TEMPLATES = [
  { value: 'Sale Agreement', label: 'Sale Agreement' },
  { value: 'Lease Agreement', label: 'Lease Agreement' },
  { value: 'Mortgage Agreement', label: 'Mortgage Agreement' },
  { value: 'Transfer Agreement', label: 'Transfer Agreement' }
];

export default function ContractBuilder({ onSaveDraft, onGenerate }) {
  const [template, setTemplate] = useState('Sale Agreement');
  const [buyer, setBuyer] = useState('');
  const [seller, setSeller] = useState('');
  const [property, setProperty] = useState('');
  const [amount, setAmount] = useState('');
  const [conditions, setConditions] = useState('');
  const [previewText, setPreviewText] = useState('');

  const handlePreview = () => {
    setPreviewText(
      `DEED OF ${template.toUpperCase()}\n\n` +
      `This AGREEMENT is entered into by and between:\n` +
      `SELLER: ${seller || '[Seller Party]'}\n` +
      `BUYER: ${buyer || '[Buyer Party]'}\n\n` +
      `WHEREAS, the Seller is the lawful owner of the real property situated at:\n` +
      `PROPERTY DETAILS: ${property || '[Property Description]'}\n\n` +
      `NOW, THEREFORE, in consideration of the sum of NGN ${Number(amount).toLocaleString() || '[Valuation Amount]'} paid under secure escrow locks, the parties agree to the following terms:\n` +
      `SPECIAL CONDITIONS: ${conditions || 'No specific encumbrances checked.'}\n\n` +
      `IN WITNESS WHEREOF, the parties sign below.`
    );
  };

  return (
    <div className={styles.container}>
      <div className={styles.formPanel}>
        <div className={styles.field}>
          <label>Agreement Template</label>
          <select value={template} onChange={e => setTemplate(e.target.value)} className={styles.select}>
            {TEMPLATES.map(t => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>

        <div className={styles.grid}>
          <div className={styles.field}>
            <label>Seller / Owner</label>
            <input type="text" value={seller} onChange={e => setSeller(e.target.value)} placeholder="Seller Name" className={styles.input} />
          </div>
          <div className={styles.field}>
            <label>Buyer / Client</label>
            <input type="text" value={buyer} onChange={e => setBuyer(e.target.value)} placeholder="Buyer Name" className={styles.input} />
          </div>
        </div>

        <div className={styles.field}>
          <label>Property Description / Location</label>
          <input type="text" value={property} onChange={e => setProperty(e.target.value)} placeholder="e.g. Plot 14, Admiralty Way, Lekki" className={styles.input} />
        </div>

        <div className={styles.field}>
          <label>Transaction Amount (NGN)</label>
          <input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="e.g. 85000000" className={styles.input} />
        </div>

        <div className={styles.field}>
          <label>Special Conditions / Clauses</label>
          <textarea rows="3" value={conditions} onChange={e => setConditions(e.target.value)} placeholder="Enter special clauses or contract terms..." className={styles.textarea} />
        </div>

        <div className={styles.btnRow}>
          <button className={styles.previewBtn} onClick={handlePreview}>Update Preview</button>
          <button className={styles.draftBtn} onClick={() => onSaveDraft && onSaveDraft({ template, buyer, seller, property, amount, conditions })}>Save Draft</button>
          <button className={styles.genBtn} onClick={() => onGenerate && onGenerate({ template, buyer, seller, property, amount, conditions })}>Generate PDF</button>
        </div>
      </div>

      <div className={styles.previewPanel}>
        <span className={styles.previewTitle}>Contract Draft Preview</span>
        {previewText ? (
          <pre className={styles.preContent}>{previewText}</pre>
        ) : (
          <div className={styles.emptyPreview}>Fill fields and click Update Preview to check text outlines.</div>
        )}
      </div>
    </div>
  );
}
