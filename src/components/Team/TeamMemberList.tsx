import React, { useState } from 'react';
import { List, Card, Button, Space, Typography, Popconfirm, message, Avatar } from 'antd';
import { UserOutlined, EditOutlined, DeleteOutlined, MailOutlined } from '@ant-design/icons';
import type { TeamMember } from '../../types';
import TeamMemberForm from './TeamMemberForm';

const { Text } = Typography;

interface TeamMemberListProps {
  teamMembers: TeamMember[];
  onAdd: (member: TeamMember) => void;
  onUpdate: (id: string, updates: Partial<TeamMember>) => void;
  onDelete: (id: string) => void;
  canDelete: (id: string) => boolean;
}

const TeamMemberList: React.FC<TeamMemberListProps> = ({
  teamMembers,
  onAdd,
  onUpdate,
  onDelete,
  canDelete,
}) => {
  const [formVisible, setFormVisible] = useState(false);
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);

  const handleAdd = () => {
    setEditingMember(null);
    setFormVisible(true);
  };

  const handleEdit = (member: TeamMember) => {
    setEditingMember(member);
    setFormVisible(true);
  };

  const handleDelete = (id: string) => {
    if (!canDelete(id)) {
      message.warning('Cannot delete team member with assigned chores!');
      return;
    }
    onDelete(id);
    message.success('Team member deleted successfully!');
  };

  const handleFormSubmit = (member: TeamMember) => {
    if (editingMember) {
      onUpdate(member.id, member);
    } else {
      onAdd(member);
    }
    setFormVisible(false);
    setEditingMember(null);
  };

  return (
    <>
      <Card
        title="Team Members"
        extra={
          <Button type="primary" onClick={handleAdd}>
            Add Member
          </Button>
        }
      >
        <List
          dataSource={teamMembers}
          locale={{ emptyText: 'No team members yet. Add your first member!' }}
          renderItem={(member) => (
            <List.Item
              actions={[
                <Button
                  icon={<EditOutlined />}
                  onClick={() => handleEdit(member)}
                  type="text"
                >
                  Edit
                </Button>,
                <Popconfirm
                  title="Delete team member"
                  description={
                    canDelete(member.id)
                      ? 'Are you sure you want to delete this team member?'
                      : 'This member has assigned chores. Cannot delete.'
                  }
                  onConfirm={() => handleDelete(member.id)}
                  okText="Yes"
                  cancelText="No"
                  disabled={!canDelete(member.id)}
                >
                  <Button
                    icon={<DeleteOutlined />}
                    danger
                    type="text"
                    disabled={!canDelete(member.id)}
                  >
                    Delete
                  </Button>
                </Popconfirm>,
              ]}
            >
              <List.Item.Meta
                avatar={<Avatar icon={<UserOutlined />} />}
                title={member.name}
                description={
                  member.email && (
                    <Space>
                      <MailOutlined />
                      <Text type="secondary">{member.email}</Text>
                    </Space>
                  )
                }
              />
            </List.Item>
          )}
        />
      </Card>

      <TeamMemberForm
        visible={formVisible}
        onCancel={() => {
          setFormVisible(false);
          setEditingMember(null);
        }}
        onSubmit={handleFormSubmit}
        editingMember={editingMember}
      />
    </>
  );
};

export default TeamMemberList;
