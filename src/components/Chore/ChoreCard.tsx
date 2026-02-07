import React from 'react';
import { Card, Tag, Space, Typography, Avatar, Tooltip } from 'antd';
import {
  ClockCircleOutlined,
  UserOutlined,
  CalendarOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import type { Chore, TeamMember } from '../../types';
import type { ChoreInstance } from '../../utils/recurrence';

const { Text } = Typography;

interface ChoreCardProps {
  chore: Chore | ChoreInstance;
  teamMembers: TeamMember[];
  onClick?: () => void;
}

const ChoreCard: React.FC<ChoreCardProps> = ({ chore, teamMembers, onClick }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'default';
      case 'in-progress':
        return 'processing';
      case 'completed':
        return 'success';
      default:
        return 'default';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return 'Pending';
      case 'in-progress':
        return 'In Progress';
      case 'completed':
        return 'Completed';
      default:
        return status;
    }
  };

  const assignedMembers = teamMembers.filter((member) => chore.assignedTo.includes(member.id));

  const isRecurringInstance = 'isRecurring' in chore && chore.isRecurring;

  return (
    <Card
      size="small"
      hoverable
      onClick={onClick}
      style={{ marginBottom: 8, cursor: 'pointer' }}
    >
      <Space direction="vertical" style={{ width: '100%' }} size="small">
        <Space style={{ justifyContent: 'space-between', width: '100%' }}>
          <Text strong>{chore.title}</Text>
          {isRecurringInstance && (
            <Tooltip title="Recurring chore">
              <ReloadOutlined style={{ color: '#1890ff' }} />
            </Tooltip>
          )}
        </Space>

        {chore.description && (
          <Text type="secondary" style={{ fontSize: '12px' }}>
            {chore.description}
          </Text>
        )}

        <Space wrap size="small">
          <Tag color={getStatusColor(chore.status)}>{getStatusText(chore.status)}</Tag>

          {chore.time && (
            <Space size={4}>
              <ClockCircleOutlined style={{ fontSize: '12px' }} />
              <Text style={{ fontSize: '12px' }}>
                {dayjs(chore.time, 'HH:mm').format('h:mm A')}
              </Text>
            </Space>
          )}

          {'instanceDate' in chore && chore.instanceDate && (
            <Space size={4}>
              <CalendarOutlined style={{ fontSize: '12px' }} />
              <Text style={{ fontSize: '12px' }}>{dayjs(chore.instanceDate).format('MMM D')}</Text>
            </Space>
          )}
        </Space>

        {assignedMembers.length > 0 && (
          <Space size={4}>
            <UserOutlined style={{ fontSize: '12px' }} />
            <Avatar.Group maxCount={3} size="small">
              {assignedMembers.map((member) => (
                <Tooltip key={member.id} title={member.name}>
                  <Avatar size="small">{member.name.charAt(0).toUpperCase()}</Avatar>
                </Tooltip>
              ))}
            </Avatar.Group>
          </Space>
        )}
      </Space>
    </Card>
  );
};

export default ChoreCard;
