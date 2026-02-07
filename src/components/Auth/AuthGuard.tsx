import React, { ReactNode } from 'react';
import { Spin } from 'antd';
import { useAuth } from '../../contexts/AuthContext';
import LoginForm from './LoginForm';

interface AuthGuardProps {
  children: ReactNode;
}

const AuthGuard: React.FC<AuthGuardProps> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
          background: '#141414',
        }}
      >
        <Spin size="large" />
      </div>
    );
  }

  if (!user) {
    return <LoginForm />;
  }

  return <>{children}</>;
};

export default AuthGuard;
