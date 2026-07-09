import PortalLayout from '../shared/PortalLayout.jsx';
import { officerNavGroups } from './officerNav.jsx';

function OfficerLayout() {
  return (
    <PortalLayout
      portalLabel="Officer Portal"
      roleLabel="Verification Officer"
      basePath="/officer"
      navGroups={officerNavGroups}
    />
  );
}

export default OfficerLayout;
