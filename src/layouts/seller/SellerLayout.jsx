import PortalLayout from '../shared/PortalLayout.jsx';
import { sellerNavGroups } from './sellerNav.jsx';

function SellerLayout() {
  return (
    <PortalLayout
      portalLabel="Seller Portal"
      roleLabel="Seller"
      basePath="/seller"
      navGroups={sellerNavGroups}
    />
  );
}

export default SellerLayout;
