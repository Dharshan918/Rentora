import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LoginModal } from '../components/auth/LoginModal';

export const LoginPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/profile';

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirect);
    }
  }, [isAuthenticated, navigate, redirect]);

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4 bg-rentora-cloud">
      <LoginModal 
        isOpen={true} 
        onClose={() => navigate('/')} 
        redirectUrl={redirect} 
      />
    </div>
  );
};
