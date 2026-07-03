import { useNavigate } from 'react-router-dom';
import SignUpPage from '../auth/SignUpPage.jsx';

function RegisterPage() {
  const navigate = useNavigate();

  const handleSignIn = () => {
    navigate('/login');
  };

  return (
    <SignUpPage
      onBack={() => navigate('/')}
      onSignIn={handleSignIn}
    />
  );
}

export default RegisterPage;
