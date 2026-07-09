import PortalLayout from '../shared/PortalLayout.jsx';
import { lawyerNavGroups } from './lawyerNav.jsx';

function LawyerLayout() {
  return (
    <PortalLayout
      portalLabel="Legal Portal"
      roleLabel="Legal Counsel"
      basePath="/lawyer"
      navGroups={lawyerNavGroups}
    />
  );
}

export default LawyerLayout;
