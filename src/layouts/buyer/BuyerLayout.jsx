import PortalLayout from '../shared/PortalLayout.jsx';
import { buyerNavGroups } from './buyerNav.jsx';

function BuyerLayout() {
  return (
    <PortalLayout
      portalLabel="Buyer Portal"
      roleLabel="Buyer"
      basePath="/buyer"
      navGroups={buyerNavGroups}
    />
  );
}

export default BuyerLayout;
