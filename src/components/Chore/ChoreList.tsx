import React, { useState, useMemo } from 'react';
import { Card, Button, Select, Space, Empty, Popconfirm, message } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import type { Chore, TeamMember } from '../../types';
import type { ChoreInstance } from '../../utils/recurrence';
import { getChoresInRange } from '../../utils/recurrence';
import ChoreCard from './ChoreCard';
import ChoreForm from './ChoreForm';

interface ChoreListProps {
  chores: Chore[];
  teamMembers: TeamMember[];
  onAdd: (chore: Chore) => void;
  onUpdate: (id: string, updates: Partial<Chore>) => void;
  onDelete: (id: string) => void;
}

const ChoreList: React.FC<ChoreListProps> = ({ chores, teamMembers, onAdd, onUpdate, onDelete }) => {
  const [formVisible, setFormVisible] = useState(false);
  const [editingChore, setEditingChore] = useState<Chore | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterMember, setFilterMember] = useState<string>('all');

  // Get all chore instances including recurring ones for the next 90 days
  const choreInstances = useMemo(() => {
    const today = dayjs().format('YYYY-MM-DD');
    const futureDate = dayjs().add(90, 'day').format('YYYY-MM-DD');
    return getChoresInRange(chores, today, futureDate);
  }, [chores]);

  // Filter and sort chores
  const filteredChores = useMemo(() => {
    let filtered = choreInstances;

    if (filterStatus !== 'all') {
      filtered = filtered.filter((chore) => chore.status === filterStatus);
    }

    if (filterMember !== 'all') {
      filtered = filtered.filter((chore) => chore.assignedTo.includes(filterMember));
    }

    // Sort by date and time
    return filtered.sort((a, b) => {
      const dateCompare = dayjs(a.date).diff(dayjs(b.date));
      if (dateCompare !== 0) return dateCompare;

      if (a.time && b.time) {
        return dayjs(a.time, 'HH:mm').diff(dayjs(b.time, 'HH:mm'));
      }
      return 0;
    });
  }, [choreInstances, filterStatus, filterMember]);

  const handleAdd = () => {
    setEditingChore(null);
    setFormVisible(true);
  };

  const handleEdit = (chore: ChoreInstance) => {
    // Find the original chore (not the instance)
    const originalChore = chores.find((c) => c.id === chore.id);
    if (originalChore) {
      setEditingChore(originalChore);
      setFormVisible(true);
    }
  };

  const handleDelete = (id: string) => {
    onDelete(id);
    message.success('Chore deleted successfully!');
  };

  const handleFormSubmit = (chore: Chore) => {
    if (editingChore) {
      onUpdate(chore.id, chore);
    } else {
      onAdd(chore);
    }
    setFormVisible(false);
    setEditingChore(null);
  };

  return (
    <>
      <Card
        title="All Chores"
        extra={
          <Space>
            <Select
              style={{ width: 150 }}
              value={filterStatus}
              onChange={setFilterStatus}
              options={[
                { label: 'All Status', value: 'all' },
                { label: 'Pending', value: 'pending' },
                { label: 'In Progress', value: 'in-progress' },
                { label: 'Completed', value: 'completed' },
              ]}
            />
            <Select
              style={{ width: 150 }}
              value={filterMember}
              onChange={setFilterMember}
              options={[
                { label: 'All Members', value: 'all' },
                ...teamMembers.map((member) => ({
                  label: member.name,
                  value: member.id,
                })),
              ]}
            />
            <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
              Add Chore
            </Button>
          </Space>
        }
      >
        {filteredChores.length === 0 ? (
          <Empty description="No chores found. Create your first chore!" />
        ) : (
          filteredChores.map((chore, index) => {
            const showDelete = !('isRecurring' in chore && chore.isRecurring);
            return (
              <div key={`${chore.id}-${index}`} style={{ marginBottom: 8 }}>
                <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                  <div style={{ flex: 1 }}>
                    <ChoreCard
                      chore={chore}
                      teamMembers={teamMembers}
                      onClick={() => handleEdit(chore)}
                    />
                  </div>
                  {showDelete && (
                    <Popconfirm
                      title="Delete chore"
                      description="Are you sure you want to delete this chore?"
                      onConfirm={() => handleDelete(chore.id)}
                      okText="Yes"
                      cancelText="No"
                    >
                      <Button danger size="small">
                        Delete
                      </Button>
                    </Popconfirm>
                  )}
                </Space>
              </div>
            );
          })
        )}
      </Card>

      <ChoreForm
        visible={formVisible}
        onCancel={() => {
          setFormVisible(false);
          setEditingChore(null);
        }}
        onSubmit={handleFormSubmit}
        editingChore={editingChore}
        teamMembers={teamMembers}
      />
    </>
  );
};

export default ChoreList;
