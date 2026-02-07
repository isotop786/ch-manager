import React, { useState } from 'react';
import { Form, Input, Button, Tabs, Card, Alert, Space } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useAuth } from '../../contexts/AuthContext';

const LoginForm: React.FC = () => {
  const { login, register, error, loading, clearError } = useAuth();
  const [activeTab, setActiveTab] = useState('login');

  const handleLogin = async (values: { username: string; password: string }) => {
    await login(values.username, values.password);
  };

  const handleRegister = async (values: { username: string; password: string }) => {
    await register(values.username, values.password);
  };

  const handleTabChange = (key: string) => {
    setActiveTab(key);
    clearError();
  };

  const loginTab = (
    <Form onFinish={handleLogin} size="large">
      {error && (
        <Form.Item>
          <Alert message={error} type="error" showIcon closable onClose={clearError} />
        </Form.Item>
      )}

      <Form.Item
        name="username"
        rules={[{ required: true, message: 'Please enter your username' }]}
      >
        <Input
          prefix={<UserOutlined />}
          placeholder="Username"
          autoComplete="username"
        />
      </Form.Item>

      <Form.Item
        name="password"
        rules={[{ required: true, message: 'Please enter your password' }]}
      >
        <Input.Password
          prefix={<LockOutlined />}
          placeholder="Password"
          autoComplete="current-password"
        />
      </Form.Item>

      <Form.Item>
        <Button type="primary" htmlType="submit" loading={loading} block>
          Login
        </Button>
      </Form.Item>
    </Form>
  );

  const registerTab = (
    <Form onFinish={handleRegister} size="large">
      {error && (
        <Form.Item>
          <Alert message={error} type="error" showIcon closable onClose={clearError} />
        </Form.Item>
      )}

      <Form.Item
        name="username"
        rules={[
          { required: true, message: 'Please enter a username' },
          { min: 3, message: 'Username must be at least 3 characters' },
        ]}
      >
        <Input
          prefix={<UserOutlined />}
          placeholder="Username"
          autoComplete="username"
        />
      </Form.Item>

      <Form.Item
        name="password"
        rules={[
          { required: true, message: 'Please enter a password' },
          { min: 6, message: 'Password must be at least 6 characters' },
        ]}
      >
        <Input.Password
          prefix={<LockOutlined />}
          placeholder="Password"
          autoComplete="new-password"
        />
      </Form.Item>

      <Form.Item
        name="confirmPassword"
        dependencies={['password']}
        rules={[
          { required: true, message: 'Please confirm your password' },
          ({ getFieldValue }) => ({
            validator(_, value) {
              if (!value || getFieldValue('password') === value) {
                return Promise.resolve();
              }
              return Promise.reject(new Error('Passwords do not match'));
            },
          }),
        ]}
      >
        <Input.Password
          prefix={<LockOutlined />}
          placeholder="Confirm Password"
          autoComplete="new-password"
        />
      </Form.Item>

      <Form.Item>
        <Button type="primary" htmlType="submit" loading={loading} block>
          Register
        </Button>
      </Form.Item>
    </Form>
  );

  const tabItems = [
    {
      key: 'login',
      label: 'Login',
      children: loginTab,
    },
    {
      key: 'register',
      label: 'Register',
      children: registerTab,
    },
  ];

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
      <Card
        style={{ width: 400 }}
        title={
          <Space direction="vertical" size="small" style={{ width: '100%', textAlign: 'center' }}>
            <h2 style={{ margin: 0, color: '#1890ff' }}>Chore Manager</h2>
            <p style={{ margin: 0, color: '#8c8c8c', fontSize: '14px' }}>
              Collaborate in real-time
            </p>
          </Space>
        }
      >
        <Tabs activeKey={activeTab} onChange={handleTabChange} items={tabItems} centered />
      </Card>
    </div>
  );
};

export default LoginForm;
