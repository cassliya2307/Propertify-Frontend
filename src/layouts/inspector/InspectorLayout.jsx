import PortalLayout from '../shared/PortalLayout.jsx';
import { inspectorNavGroups } from './inspectorNav.jsx';

function InspectorLayout() {
  return (
    <PortalLayout
      portalLabel="Inspector Portal"
      roleLabel="Site Inspector"
      basePath="/inspector"
      navGroups={inspectorNavGroups}
    />
  );
}

export default InspectorLayout;
