import React, { useEffect } from 'react';
import { Modal, Form, Input, message } from 'antd';
import type { TeamMember } from '../../types';

interface TeamMemberFormProps {
  visible: boolean;
  onCancel: () => void;
  onSubmit: (member: TeamMember) => void;
  editingMember?: TeamMember | null;
}

const TeamMemberForm: React.FC<TeamMemberFormProps> = ({
  visible,
  onCancel,
  onSubmit,
  editingMember,
}) => {
  const [form] = Form.useForm();

  useEffect(() => {
    if (visible && editingMember) {
      form.setFieldsValue(editingMember);
    } else if (!visible) {
      form.resetFields();
    }
  }, [visible, editingMember, form]);

  const handleSubmit = () => {
    form
      .validateFields()
      .then((values) => {
        const member: TeamMember = {
          id: editingMember?.id || `member-${Date.now()}`,
          name: values.name,
          email: values.email,
          createdAt: editingMember?.createdAt || new Date().toISOString(),
        };
        onSubmit(member);
        form.resetFields();
        message.success(`Team member ${editingMember ? 'updated' : 'added'} successfully!`);
      })
      .catch((error) => {
        console.error('Validation failed:', error);
      });
  };

  return (
    <Modal
      title={editingMember ? 'Edit Team Member' : 'Add Team Member'}
      open={visible}
      onOk={handleSubmit}
      onCancel={onCancel}
      okText={editingMember ? 'Update' : 'Add'}
    >
      <Form form={form} layout="vertical">
        <Form.Item
          name="name"
          label="Name"
          rules={[{ required: true, message: 'Please enter the name' }]}
        >
          <Input placeholder="Enter team member name" />
        </Form.Item>
        <Form.Item
          name="email"
          label="Email"
          rules={[{ type: 'email', message: 'Please enter a valid email' }]}
        >
          <Input placeholder="Enter email (optional)" />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default TeamMemberForm;
