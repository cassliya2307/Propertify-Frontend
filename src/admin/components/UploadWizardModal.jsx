import { useState, useEffect } from 'react';
import { propertiesService } from '../../services/index.js';
import styles from './UploadWizardModal.module.css';

const DOC_TYPES = [
  { value: 'coo', label: 'Certificate of Occupancy' },
  { value: 'survey-plan', label: 'Survey Plan' },
  { value: 'title-deed', label: 'Title Deed' },
  { value: 'deed-of-assignment', label: 'Deed of Assignment' },
  { value: 'governors-consent', label: "Governor's Consent" },
  { value: 'tax-clearance', label: 'Tax Clearance' },
  { value: 'building-approval', label: 'Building Approval' },
  { value: 'identity-document', label: 'Identity Documents' },
  { value: 'utility-bill', label: 'Utility Bills' },
  { value: 'inspection-report', label: 'Inspection Reports' },
  { value: 'insurance-certificate', label: 'Insurance Certificates' },
  { value: 'valuation-report', label: 'Valuation Reports' },
  { value: 'legal-opinion', label: 'Legal Opinions' }
];

const STEPS = [
  { step: 1, name: 'Property' },
  { step: 2, name: 'Doc Type' },
  { step: 3, name: 'Upload File' },
  { step: 4, name: 'Metadata' },
  { step: 5, name: 'Review' },
  { step: 6, name: 'Submit' }
];

function UploadWizardModal({ onClose, onSave }) {
  const [properties, setProperties] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentStep, setCurrentStep] = useState(1);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Wizard state
  const [selectedPropertyId, setSelectedPropertyId] = useState('');
  const [selectedDocType, setSelectedDocType] = useState('title-deed');
  const [fileName, setFileName] = useState('');
  const [fileSize, setFileSize] = useState(0);
  const [metadata, setMetadata] = useState({
    title: '',
    description: '',
    refNumber: ''
  });

  useEffect(() => {
    async function loadProperties() {
      try {
        const res = await propertiesService.list({ limit: 100 });
        if (res.success) {
          const list = res.data || [];
          setProperties(list);
          if (list.length > 0) setSelectedPropertyId(list[0].id);
        }
      } catch (err) {
        setError('Failed to load properties.');
      } finally {
        setIsLoading(false);
      }
    }
    loadProperties();
  }, []);

  const handleNext = () => {
    setError('');
    if (currentStep === 1 && !selectedPropertyId) {
      setError('Please select a target property.');
      return;
    }
    if (currentStep === 2 && !selectedDocType) {
      setError('Please select a document type.');
      return;
    }
    if (currentStep === 3 && !fileName) {
      setError('Please mock-select a file to upload.');
      return;
    }
    if (currentStep === 4 && !metadata.title.trim()) {
      setError('Document title is required.');
      return;
    }
    setCurrentStep(prev => prev + 1);
  };

  const handleBack = () => {
    setError('');
    setCurrentStep(prev => prev - 1);
  };

  const handleMockFileUpload = () => {
    const randomSize = Math.floor(1500000 + Math.random() * 3000000);
    const selectedTypeObj = DOC_TYPES.find(d => d.value === selectedDocType);
    const cleanLabel = selectedTypeObj ? selectedTypeObj.label : 'Document';
    setFileName(`${cleanLabel.replace(/\s+/g, '_').toLowerCase()}_upload.pdf`);
    setFileSize(randomSize);
    setMetadata(prev => ({
      ...prev,
      title: `${cleanLabel} - Registry Upload`
    }));
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError('');
    const prop = properties.find(p => p.id === selectedPropertyId);
    try {
      await onSave({
        propertyId: selectedPropertyId,
        title: metadata.title,
        type: selectedDocType,
        url: `/mock/docs/${selectedDocType}-${selectedPropertyId}.pdf`,
        uploadedBy: prop?.ownerId || 'admin-system',
        sizeBytes: fileSize,
        notes: metadata.description || 'Registry document submitted.',
        docNumber: metadata.refNumber || `DOC-REF-${10000 + Math.floor(Math.random() * 90000)}`,
        status: 'pending'
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to submit document.');
      setCurrentStep(5); // Go back to review
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedProperty = properties.find(p => p.id === selectedPropertyId);
  const docTypeLabel = DOC_TYPES.find(d => d.value === selectedDocType)?.label || selectedDocType;

  return (
    <div className={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal} role="dialog" aria-modal="true" aria-label="Upload Document Wizard">
        
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <div className={styles.headerIcon}>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
              </svg>
            </div>
            <div>
              <h2 className={styles.title}>Document Upload Wizard</h2>
              <p className={styles.subtitle}>Upload registry records to Propertify vaults.</p>
            </div>
          </div>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close modal">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12"/>
            </svg>
          </button>
        </div>

        {/* Wizard Steps indicator bar */}
        <div className={styles.stepsBar}>
          {STEPS.map(s => (
            <div key={s.step} className={`${styles.stepIndicator} ${currentStep >= s.step ? styles.stepActive : ''}`}>
              <div className={styles.stepCircle}>{s.step}</div>
              <span className={styles.stepLabel}>{s.name}</span>
            </div>
          ))}
        </div>

        {/* Body content */}
        <div className={styles.body}>
          {error && <div className={styles.errorBanner}>{error}</div>}

          {isLoading ? (
            <div className={styles.loaderContainer}>
              <div className={styles.spinner} />
              <p>Loading database data...</p>
            </div>
          ) : (
            <div className={styles.stepContent}>
              {/* STEP 1: Choose Property */}
              {currentStep === 1 && (
                <div className={styles.stepPane}>
                  <h3>Select Associated Property Asset</h3>
                  <p>Choose the registered property this document corresponds to.</p>
                  <select
                    className={styles.select}
                    value={selectedPropertyId}
                    onChange={e => setSelectedPropertyId(e.target.value)}
                  >
                    {properties.map(p => (
                      <option key={p.id} value={p.id}>{p.title} ({p.id})</option>
                    ))}
                  </select>
                </div>
              )}

              {/* STEP 2: Choose Doc Type */}
              {currentStep === 2 && (
                <div className={styles.stepPane}>
                  <h3>Select Document Type Category</h3>
                  <p>Choose the category classification for the document filing.</p>
                  <select
                    className={styles.select}
                    value={selectedDocType}
                    onChange={e => setSelectedDocType(e.target.value)}
                  >
                    {DOC_TYPES.map(d => (
                      <option key={d.value} value={d.value}>{d.label}</option>
                    ))}
                  </select>
                </div>
              )}

              {/* STEP 3: Upload File */}
              {currentStep === 3 && (
                <div className={styles.stepPane}>
                  <h3>Upload Property File Evidence</h3>
                  <p>Drop PDF files or click below to simulate document selection.</p>
                  <div className={styles.dropzone} onClick={handleMockFileUpload}>
                    <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="#2D6A4F" strokeWidth="1.5">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                      <polyline points="17 8 12 3 7 8"/>
                      <line x1="12" y1="3" x2="12" y2="15"/>
                    </svg>
                    {fileName ? (
                      <div className={styles.fileSelected}>
                        <strong>{fileName}</strong>
                        <span>{(fileSize / 1024 / 1024).toFixed(2)} MB • PDF file selected</span>
                      </div>
                    ) : (
                      <span>Drag PDF files here or click to select</span>
                    )}
                  </div>
                </div>
              )}

              {/* STEP 4: Metadata */}
              {currentStep === 4 && (
                <div className={styles.stepPane}>
                  <h3>Enter Document Metadata</h3>
                  <p>Provide registry numbers and description details.</p>
                  <div className={styles.formFields}>
                    <div className={styles.field}>
                      <label>Document Title</label>
                      <input
                        type="text"
                        className={styles.input}
                        value={metadata.title}
                        onChange={e => setMetadata(prev => ({ ...prev, title: e.target.value }))}
                        placeholder="e.g. Title Deed Certificate"
                      />
                    </div>
                    <div className={styles.field}>
                      <label>Registry Document Reference Number</label>
                      <input
                        type="text"
                        className={styles.input}
                        value={metadata.refNumber}
                        onChange={e => setMetadata(prev => ({ ...prev, refNumber: e.target.value }))}
                        placeholder="e.g. DOC-REF-92834 (Optional)"
                      />
                    </div>
                    <div className={styles.field}>
                      <label>Filing Notes / Guidelines</label>
                      <textarea
                        className={styles.textarea}
                        value={metadata.description}
                        onChange={e => setMetadata(prev => ({ ...prev, description: e.target.value }))}
                        placeholder="Explain deed transfer, survey peg points audits etc..."
                        rows="3"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 5: Review */}
              {currentStep === 5 && (
                <div className={styles.stepPane}>
                  <h3>Review Document Filing Details</h3>
                  <p>Confirm the parameters before committing to the registry vault.</p>
                  <div className={styles.summaryCard}>
                    <div>
                      <label>Associated Property</label>
                      <span>{selectedProperty?.title} ({selectedProperty?.id})</span>
                    </div>
                    <div>
                      <label>Filing Category</label>
                      <span>{docTypeLabel}</span>
                    </div>
                    <div>
                      <label>Selected File</label>
                      <span>{fileName} ({(fileSize / 1024 / 1024).toFixed(2)} MB)</span>
                    </div>
                    <div>
                      <label>Document Title</label>
                      <span>{metadata.title}</span>
                    </div>
                    <div>
                      <label>Reference Number</label>
                      <span>{metadata.refNumber || 'Auto-generated'}</span>
                    </div>
                    {metadata.description && (
                      <div>
                        <label>Notes</label>
                        <p>{metadata.description}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* STEP 6: Submit */}
              {currentStep === 6 && (
                <div className={styles.stepPane} style={{ alignItems: 'center', textAlign: 'center', padding: '30px 10px' }}>
                  <svg viewBox="0 0 24 24" width="64" height="64" fill="none" stroke="#2D6A4F" strokeWidth="1.2" className={styles.successAnimation}>
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                  <h3>Submit Filing to Registry</h3>
                  <p>Ready to upload file. Click below to finalize submission to Propertify.</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer controls */}
        <div className={styles.footer}>
          {currentStep > 1 && currentStep < 6 && (
            <button className={styles.backBtn} onClick={handleBack} disabled={isSubmitting}>
              Back
            </button>
          )}
          <button className={styles.cancelBtn} onClick={onClose} disabled={isSubmitting}>
            Cancel
          </button>
          {currentStep < 6 ? (
            <button className={styles.nextBtn} onClick={handleNext} disabled={isLoading}>
              Next
            </button>
          ) : (
            <button className={styles.submitBtn} onClick={handleSubmit} disabled={isSubmitting}>
              {isSubmitting ? 'Uploading...' : 'Submit Document'}
            </button>
          )}
        </div>

      </div>
    </div>
  );
}

export default UploadWizardModal;
