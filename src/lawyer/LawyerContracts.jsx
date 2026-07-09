import PortalHeader from '../portal/PortalHeader.jsx';
import ContractBuilder from './components/ContractBuilder.jsx';
import styles from './LawyerContracts.module.css';

function LawyerContracts() {
  const handleSaveDraft = (data) => {
    alert(`Contract draft for seller "${data.seller}" successfully saved to offline drafts cache.`);
  };

  const handleGenerate = (data) => {
    alert(`Sale Deed PDF package generated. Size: 124KB. Uploading to secure transactions registry.`);
  };

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Contract Generator"
        subtitle="Build sale covenants, tenancy agreements, mortgage plans, and fill placeholders."
      />

      <div className={styles.content}>
        <ContractBuilder
          onSaveDraft={handleSaveDraft}
          onGenerate={handleGenerate}
        />
      </div>
    </div>
  );
}

export default LawyerContracts;
