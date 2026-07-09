import PortalHeader from '../portal/PortalHeader.jsx';
import PhotoUploader from './components/PhotoUploader.jsx';
import styles from './InspectorPhotos.module.css';

function InspectorPhotos() {
  const handleUpload = (doc) => {
    console.log('Image synced:', doc);
  };

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Photo Evidence Uploads"
        subtitle="Capture and upload front, street, boundary shape, and utility views for validation dossiers."
      />

      <div className={styles.content}>
        <PhotoUploader onUploadComplete={handleUpload} />
      </div>
    </div>
  );
}

export default InspectorPhotos;
