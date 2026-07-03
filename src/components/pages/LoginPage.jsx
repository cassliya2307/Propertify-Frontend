import { useNavigate } from 'react-router-dom';
import SignInPage from '../auth/SignInPage.jsx';

function LoginPage() {
  const navigate = useNavigate();

  const handleSignUp = () => {
    navigate('/register');
  };

  return (
    <SignInPage
      onBack={() => navigate('/')}
      onSignUp={handleSignUp}
    />
  );
}

export default LoginPage;
