import React, { useEffect, useState } from 'react';
import {
  Modal,
  Form,
  Input,
  DatePicker,
  TimePicker,
  Select,
  Checkbox,
  InputNumber,
  Space,
  Divider,
  message,
} from 'antd';
import dayjs from 'dayjs';
import type { Chore, TeamMember, RecurrencePattern } from '../../types';

interface ChoreFormProps {
  visible: boolean;
  onCancel: () => void;
  onSubmit: (chore: Chore) => void;
  editingChore?: Chore | null;
  teamMembers: TeamMember[];
  initialDate?: string;
}

const daysOfWeekOptions = [
  { label: 'Sun', value: 0 },
  { label: 'Mon', value: 1 },
  { label: 'Tue', value: 2 },
  { label: 'Wed', value: 3 },
  { label: 'Thu', value: 4 },
  { label: 'Fri', value: 5 },
  { label: 'Sat', value: 6 },
];

const ChoreForm: React.FC<ChoreFormProps> = ({
  visible,
  onCancel,
  onSubmit,
  editingChore,
  teamMembers,
  initialDate,
}) => {
  const [form] = Form.useForm();
  const [hasRecurrence, setHasRecurrence] = useState(false);
  const [recurrenceFrequency, setRecurrenceFrequency] = useState<'daily' | 'weekly' | 'monthly'>(
    'weekly'
  );

  useEffect(() => {
    if (visible) {
      if (editingChore) {
        form.setFieldsValue({
          title: editingChore.title,
          description: editingChore.description,
          date: dayjs(editingChore.date),
          time: editingChore.time ? dayjs(editingChore.time, 'HH:mm') : null,
          assignedTo: editingChore.assignedTo,
          status: editingChore.status,
          hasRecurrence: !!editingChore.recurrence,
          recurrenceFrequency: editingChore.recurrence?.frequency || 'weekly',
          recurrenceInterval: editingChore.recurrence?.interval || 1,
          daysOfWeek: editingChore.recurrence?.daysOfWeek || [],
          recurrenceEndDate: editingChore.recurrence?.endDate
            ? dayjs(editingChore.recurrence.endDate)
            : null,
        });
        setHasRecurrence(!!editingChore.recurrence);
        setRecurrenceFrequency(editingChore.recurrence?.frequency || 'weekly');
      } else {
        form.setFieldsValue({
          date: initialDate ? dayjs(initialDate) : dayjs(),
          status: 'pending',
          hasRecurrence: false,
          recurrenceInterval: 1,
        });
        setHasRecurrence(false);
      }
    } else {
      form.resetFields();
    }
  }, [visible, editingChore, initialDate, form]);

  const handleSubmit = () => {
    form
      .validateFields()
      .then((values) => {
        let recurrence: RecurrencePattern | undefined;

        if (values.hasRecurrence) {
          recurrence = {
            frequency: values.recurrenceFrequency,
            interval: values.recurrenceInterval,
            daysOfWeek: values.recurrenceFrequency === 'weekly' ? values.daysOfWeek : undefined,
            endDate: values.recurrenceEndDate
              ? values.recurrenceEndDate.format('YYYY-MM-DD')
              : undefined,
          };
        }

        const chore: Chore = {
          id: editingChore?.id || `chore-${Date.now()}`,
          title: values.title,
          description: values.description,
          date: values.date.format('YYYY-MM-DD'),
          time: values.time ? values.time.format('HH:mm') : undefined,
          assignedTo: values.assignedTo || [],
          status: values.status,
          recurrence,
          createdAt: editingChore?.createdAt || new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        onSubmit(chore);
        form.resetFields();
        message.success(`Chore ${editingChore ? 'updated' : 'created'} successfully!`);
      })
      .catch((error) => {
        console.error('Validation failed:', error);
      });
  };

  return (
    <Modal
      title={editingChore ? 'Edit Chore' : 'Add Chore'}
      open={visible}
      onOk={handleSubmit}
      onCancel={onCancel}
      okText={editingChore ? 'Update' : 'Add'}
      width={600}
    >
      <Form form={form} layout="vertical">
        <Form.Item
          name="title"
          label="Title"
          rules={[{ required: true, message: 'Please enter the chore title' }]}
        >
          <Input placeholder="Enter chore title" />
        </Form.Item>

        <Form.Item name="description" label="Description">
          <Input.TextArea rows={3} placeholder="Enter chore description (optional)" />
        </Form.Item>

        <Space style={{ width: '100%' }} size="large">
          <Form.Item
            name="date"
            label="Date"
            rules={[{ required: true, message: 'Please select a date' }]}
          >
            <DatePicker
              style={{ width: '100%' }}
              disabledDate={(current) => current && current < dayjs().startOf('day')}
            />
          </Form.Item>

          <Form.Item name="time" label="Time">
            <TimePicker format="HH:mm" style={{ width: '100%' }} />
          </Form.Item>
        </Space>

        <Form.Item name="assignedTo" label="Assign To">
          <Select
            mode="multiple"
            placeholder="Select team members"
            options={teamMembers.map((member) => ({
              label: member.name,
              value: member.id,
            }))}
          />
        </Form.Item>

        <Form.Item name="status" label="Status">
          <Select
            options={[
              { label: 'Pending', value: 'pending' },
              { label: 'In Progress', value: 'in-progress' },
              { label: 'Completed', value: 'completed' },
            ]}
          />
        </Form.Item>

        <Divider />

        <Form.Item name="hasRecurrence" valuePropName="checked">
          <Checkbox onChange={(e) => setHasRecurrence(e.target.checked)}>
            Make this a recurring chore
          </Checkbox>
        </Form.Item>

        {hasRecurrence && (
          <>
            <Form.Item name="recurrenceFrequency" label="Repeat">
              <Select
                onChange={(value) => setRecurrenceFrequency(value)}
                options={[
                  { label: 'Daily', value: 'daily' },
                  { label: 'Weekly', value: 'weekly' },
                  { label: 'Monthly', value: 'monthly' },
                ]}
              />
            </Form.Item>

            <Form.Item name="recurrenceInterval" label="Every">
              <InputNumber
                min={1}
                style={{ width: '100%' }}
                addonAfter={
                  recurrenceFrequency === 'daily'
                    ? 'day(s)'
                    : recurrenceFrequency === 'weekly'
                    ? 'week(s)'
                    : 'month(s)'
                }
              />
            </Form.Item>

            {recurrenceFrequency === 'weekly' && (
              <Form.Item
                name="daysOfWeek"
                label="On days"
                rules={[
                  {
                    required: true,
                    message: 'Please select at least one day',
                  },
                ]}
              >
                <Checkbox.Group options={daysOfWeekOptions} />
              </Form.Item>
            )}

            <Form.Item name="recurrenceEndDate" label="End Date (Optional)">
              <DatePicker
                style={{ width: '100%' }}
                disabledDate={(current) => current && current < dayjs().startOf('day')}
              />
            </Form.Item>
          </>
        )}
      </Form>
    </Modal>
  );
};

export default ChoreForm;
