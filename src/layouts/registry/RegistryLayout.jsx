import PortalLayout from '../shared/PortalLayout.jsx';
import { registryNavGroups } from './registryNav.jsx';

function RegistryLayout() {
  return (
    <PortalLayout
      portalLabel="Registry Portal"
      roleLabel="Registry Officer"
      basePath="/registry"
      navGroups={registryNavGroups}
    />
  );
}

export default RegistryLayout;
