import React, { useState } from 'react';
import { Calendar, Badge, Card, Popover, Button, Space, Typography, Avatar, Tooltip, message } from 'antd';
import { PlusOutlined, ClockCircleOutlined, UserOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';
import type { Chore, TeamMember } from '../../types';
import type { ChoreInstance } from '../../utils/recurrence';
import { getChoresForDate } from '../../utils/recurrence';
import ChoreForm from '../Chore/ChoreForm';

const { Text } = Typography;

interface ChoreCalendarProps {
  chores: Chore[];
  teamMembers: TeamMember[];
  onAdd: (chore: Chore) => void;
  onUpdate: (id: string, updates: Partial<Chore>) => void;
}

const ChoreCalendar: React.FC<ChoreCalendarProps> = ({ chores, teamMembers, onAdd, onUpdate }) => {
  const [selectedDate, setSelectedDate] = useState<Dayjs>(dayjs());
  const [formVisible, setFormVisible] = useState(false);
  const [editingChore, setEditingChore] = useState<Chore | null>(null);
  const [initialDate, setInitialDate] = useState<string | undefined>();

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

  const dateCellRender = (date: Dayjs) => {
    const dateStr = date.format('YYYY-MM-DD');
    const dayChores = getChoresForDate(chores, dateStr);

    // Sort by time
    const sortedChores = dayChores.sort((a, b) => {
      if (a.time && b.time) {
        return dayjs(a.time, 'HH:mm').diff(dayjs(b.time, 'HH:mm'));
      }
      return 0;
    });

    return (
      <div style={{ minHeight: '80px' }}>
        {sortedChores.slice(0, 3).map((chore, index) => {
          const assignedMembers = teamMembers.filter((member) =>
            chore.assignedTo.includes(member.id)
          );

          const choreContent = (
            <Space direction="vertical" size="small" style={{ padding: 8 }}>
              <Text strong>{chore.title}</Text>
              {chore.description && <Text type="secondary">{chore.description}</Text>}
              {chore.time && (
                <Space size={4}>
                  <ClockCircleOutlined />
                  <Text>{dayjs(chore.time, 'HH:mm').format('h:mm A')}</Text>
                </Space>
              )}
              {assignedMembers.length > 0 && (
                <Space size={4}>
                  <UserOutlined />
                  <Text>{assignedMembers.map((m) => m.name).join(', ')}</Text>
                </Space>
              )}
              <Button
                type="link"
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  handleEditChore(chore);
                }}
              >
                Edit
              </Button>
            </Space>
          );

          return (
            <Popover key={`${chore.id}-${index}`} content={choreContent} trigger="hover">
              <Badge
                status={getStatusColor(chore.status) as any}
                text={
                  <Space size={4} style={{ fontSize: '12px' }}>
                    {chore.time && (
                      <Text style={{ fontSize: '12px' }}>
                        {dayjs(chore.time, 'HH:mm').format('h:mm A')}
                      </Text>
                    )}
                    <Text ellipsis style={{ maxWidth: '120px', fontSize: '12px' }}>
                      {chore.title}
                    </Text>
                    {assignedMembers.length > 0 && (
                      <Avatar.Group maxCount={2} size="small">
                        {assignedMembers.map((member) => (
                          <Tooltip key={member.id} title={member.name}>
                            <Avatar size={16} style={{ fontSize: '10px' }}>
                              {member.name.charAt(0).toUpperCase()}
                            </Avatar>
                          </Tooltip>
                        ))}
                      </Avatar.Group>
                    )}
                  </Space>
                }
                style={{ display: 'block', marginBottom: 4, whiteSpace: 'nowrap' }}
              />
            </Popover>
          );
        })}
        {sortedChores.length > 3 && (
          <Text type="secondary" style={{ fontSize: '11px' }}>
            +{sortedChores.length - 3} more
          </Text>
        )}
      </div>
    );
  };

  const handleDateSelect = (date: Dayjs) => {
    setSelectedDate(date);
  };

  const handleAddChore = (date?: Dayjs) => {
    // Check if the selected date is in the past
    if (date && date.isBefore(dayjs().startOf('day'))) {
      message.warning('Cannot add chores to past dates!');
      return;
    }
    setEditingChore(null);
    setInitialDate(date ? date.format('YYYY-MM-DD') : undefined);
    setFormVisible(true);
  };

  const handleEditChore = (chore: ChoreInstance) => {
    // Find the original chore
    const originalChore = chores.find((c) => c.id === chore.id);
    if (originalChore) {
      setEditingChore(originalChore);
      setInitialDate(undefined);
      setFormVisible(true);
    }
  };

  const handleFormSubmit = (chore: Chore) => {
    if (editingChore) {
      onUpdate(chore.id, chore);
    } else {
      onAdd(chore);
    }
    setFormVisible(false);
    setEditingChore(null);
    setInitialDate(undefined);
  };

  return (
    <>
      <Card
        title="Chore Calendar"
        extra={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => handleAddChore(selectedDate)}
          >
            Add Chore
          </Button>
        }
      >
        <Calendar
          dateCellRender={dateCellRender}
          onSelect={handleDateSelect}
          value={selectedDate}
        />
      </Card>

      <ChoreForm
        visible={formVisible}
        onCancel={() => {
          setFormVisible(false);
          setEditingChore(null);
          setInitialDate(undefined);
        }}
        onSubmit={handleFormSubmit}
        editingChore={editingChore}
        teamMembers={teamMembers}
        initialDate={initialDate}
      />
    </>
  );
};

export default ChoreCalendar;
