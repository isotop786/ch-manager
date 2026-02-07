import { useState } from 'react';
import { Layout, Tabs, FloatButton, ConfigProvider, theme } from 'antd';
import { CalendarOutlined, UnorderedListOutlined, TeamOutlined, PlusOutlined } from '@ant-design/icons';
import { AuthProvider } from './contexts/AuthContext';
import AuthGuard from './components/Auth/AuthGuard';
import { useChores, useTeamMembers } from './utils/hooks';
import ChoreCalendar from './components/Calendar/ChoreCalendar';
import ChoreList from './components/Chore/ChoreList';
import TeamMemberList from './components/Team/TeamMemberList';
import ChoreForm from './components/Chore/ChoreForm';
import './App.css';

const { Header, Content } = Layout;

function App() {
  const { chores, addChore, updateChore, deleteChore } = useChores();
  const { teamMembers, addTeamMember, updateTeamMember, deleteTeamMember, canDeleteMember } =
    useTeamMembers(chores);

  const [activeTab, setActiveTab] = useState('calendar');
  const [quickAddVisible, setQuickAddVisible] = useState(false);

  const tabItems = [
    {
      key: 'calendar',
      label: (
        <span>
          <CalendarOutlined style={{ marginRight: '8px' }} />
          Calendar View
        </span>
      ),
      children: (
        <ChoreCalendar
          chores={chores}
          teamMembers={teamMembers}
          onAdd={addChore}
          onUpdate={updateChore}
        />
      ),
    },
    {
      key: 'list',
      label: (
        <span>
          <UnorderedListOutlined style={{ marginRight: '8px' }} />
          Chore List
        </span>
      ),
      children: (
        <ChoreList
          chores={chores}
          teamMembers={teamMembers}
          onAdd={addChore}
          onUpdate={updateChore}
          onDelete={deleteChore}
        />
      ),
    },
    {
      key: 'team',
      label: (
        <span>
          <TeamOutlined style={{ marginRight: '8px' }} />
          Team Members
        </span>
      ),
      children: (
        <TeamMemberList
          teamMembers={teamMembers}
          onAdd={addTeamMember}
          onUpdate={updateTeamMember}
          onDelete={deleteTeamMember}
          canDelete={canDeleteMember}
        />
      ),
    },
  ];

  return (
    <AuthProvider>
      <ConfigProvider
        theme={{
          algorithm: theme.darkAlgorithm,
          token: {
            colorPrimary: '#1890ff',
            colorBgContainer: '#1f1f1f',
            colorBgElevated: '#262626',
            colorBorder: '#434343',
          },
        }}
      >
        <AuthGuard>
          <Layout style={{ minHeight: '100vh', background: '#141414' }}>
            <Header
          style={{
            background: '#1f1f1f',
            padding: '0 24px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
            display: 'flex',
            alignItems: 'center',
            borderBottom: '1px solid #434343',
          }}
        >
              <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 'bold', color: '#1890ff' }}>
                Chore Manager
              </h1>
            </Header>

            <Content style={{ padding: '24px', background: '#141414' }}>
              <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
                <Tabs activeKey={activeTab} onChange={setActiveTab} items={tabItems} size="large" />
              </div>
            </Content>

            <FloatButton
              icon={<PlusOutlined />}
              type="primary"
              tooltip="Quick Add Chore"
              onClick={() => setQuickAddVisible(true)}
            />

            <ChoreForm
              visible={quickAddVisible}
              onCancel={() => setQuickAddVisible(false)}
              onSubmit={(chore) => {
                addChore(chore);
                setQuickAddVisible(false);
              }}
              teamMembers={teamMembers}
            />
          </Layout>
        </AuthGuard>
      </ConfigProvider>
    </AuthProvider>
  );
}

export default App;
