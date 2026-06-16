import { Button, Space, Input, Select, Popconfirm, message, Modal, Form } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined, DownloadOutlined, ReloadOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { getEmployeesApi, createEmployeeApi, updateEmployeeApi, deleteEmployeeApi, exportEmployeesApi, getDepartmentsApi } from '@/api';
import DataTable from '@/components/DataTable';
import { PrivacyName, PrivacyPhone, PrivacyEmail } from '@/components/PrivacyMask';
import StatusBadge from '@/components/StatusBadge';
import { Employee } from '@/types';
import { ListParams } from '@/types/api';

export default function EmployeeList() {
  const queryClient = useQueryClient();
  const [params, setParams] = useState<ListParams>({ page: 1, pageSize: 10 });
  const [modalVisible, setModalVisible] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [form] = Form.useForm();

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['employees', params],
    queryFn: () => getEmployeesApi(params)
  });

  const { data: departments } = useQuery({
    queryKey: ['departments'],
    queryFn: getDepartmentsApi
  });

  const createMutation = useMutation({
    mutationFn: createEmployeeApi,
    onSuccess: () => {
      message.success('创建成功');
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      setModalVisible(false);
      form.resetFields();
    },
    onError: () => message.error('创建失败')
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Employee> }) =>
      updateEmployeeApi(id, data),
    onSuccess: () => {
      message.success('更新成功');
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      setModalVisible(false);
      setEditingEmployee(null);
      form.resetFields();
    },
    onError: () => message.error('更新失败')
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteEmployeeApi(id),
    onSuccess: () => {
      message.success('删除成功');
      queryClient.invalidateQueries({ queryKey: ['employees'] });
    },
    onError: () => message.error('删除失败')
  });

  const handleAdd = () => {
    setEditingEmployee(null);
    setModalVisible(true);
  };

  const handleEdit = (employee: Employee) => {
    setEditingEmployee(employee);
    form.setFieldsValue({
      employeeNo: employee.employeeNo,
      name: employee.name,
      phone: employee.phone,
      email: employee.email,
      department: employee.department,
      position: employee.position,
      quota: employee.quota,
      status: employee.status
    });
    setModalVisible(true);
  };

  const handleSubmit = (values: any) => {
    if (editingEmployee) {
      updateMutation.mutate({ id: editingEmployee.id, data: values });
    } else {
      createMutation.mutate(values);
    }
  };

  const handleExport = () => {
    exportEmployeesApi(params);
    message.success('导出成功');
  };

  const columns = [
    {
      title: '工号',
      dataIndex: 'employeeNo',
      width: 120
    },
    {
      title: '姓名',
      dataIndex: 'name',
      width: 120,
      render: (name: string) => <PrivacyName value={name} />
    },
    {
      title: '手机号',
      dataIndex: 'phone',
      width: 150,
      render: (phone: string) => <PrivacyPhone value={phone} />
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      width: 200,
      render: (email: string) => <PrivacyEmail value={email} />
    },
    {
      title: '部门',
      dataIndex: 'department',
      width: 120
    },
    {
      title: '职位',
      dataIndex: 'position',
      width: 120
    },
    {
      title: '额度',
      dataIndex: 'quota',
      width: 100,
      render: (v: number) => `¥${v.toLocaleString()}`
    },
    {
      title: '已使用',
      dataIndex: 'usedQuota',
      width: 100,
      render: (v: number) => `¥${v.toLocaleString()}`
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: (status: string) => (
        <StatusBadge
          status={status === 'active' ? 'approved' : 'rejected'}
          type="approval"
          size="small"
        />
      )
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      width: 180
    },
    {
      title: '操作',
      key: 'actions',
      width: 140,
      fixed: 'right' as const,
      render: (_: any, record: Employee) => (
        <Space>
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定删除该员工吗？"
            onConfirm={() => deleteMutation.mutate(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button
              type="link"
              size="small"
              danger
              icon={<DeleteOutlined />}
              loading={deleteMutation.isPending}
            >
              删除
            </Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Space>
          <Input.Search
            placeholder="搜索姓名/工号/手机号"
            allowClear
            enterButton={<SearchOutlined />}
            onSearch={(keyword) => setParams({ ...params, page: 1, keyword })}
            style={{ width: 240 }}
          />
          <Select
            placeholder="筛选部门"
            allowClear
            onChange={(department) => setParams({ ...params, page: 1, department })}
            style={{ width: 140 }}
          >
            {departments?.map((dept: string) => (
              <Select.Option key={dept} value={dept}>
                {dept}
              </Select.Option>
            ))}
          </Select>
          <Select
            placeholder="筛选状态"
            allowClear
            onChange={(status) => setParams({ ...params, page: 1, status })}
            style={{ width: 120 }}
          >
            <Select.Option value="active">在职</Select.Option>
            <Select.Option value="inactive">离职</Select.Option>
          </Select>
          <Button icon={<ReloadOutlined />} onClick={() => refetch()}>
            刷新
          </Button>
          <Button icon={<DownloadOutlined />} onClick={handleExport}>
            导出
          </Button>
        </Space>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
          新增员工
        </Button>
      </div>

      <DataTable
        data={data?.items || []}
        loading={isLoading}
        columns={columns}
        pagination={{
          current: data?.page || 1,
          pageSize: data?.pageSize || 10,
          total: data?.total || 0
        }}
        onPageChange={(page, pageSize) => setParams({ ...params, page, pageSize })}
        rowKey="id"
      />

      <Modal
        title={editingEmployee ? '编辑员工' : '新增员工'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={500}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <div style={{ display: 'flex', gap: 16 }}>
            <Form.Item
              name="employeeNo"
              label="工号"
              rules={[{ required: true, message: '请输入工号' }]}
              style={{ flex: 1 }}
            >
              <Input placeholder="请输入工号" />
            </Form.Item>
            <Form.Item
              name="name"
              label="姓名"
              rules={[{ required: true, message: '请输入姓名' }]}
              style={{ flex: 1 }}
            >
              <Input placeholder="请输入姓名" />
            </Form.Item>
          </div>
          <div style={{ display: 'flex', gap: 16 }}>
            <Form.Item
              name="phone"
              label="手机号"
              rules={[
                { required: true, message: '请输入手机号' },
                { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号' }
              ]}
              style={{ flex: 1 }}
            >
              <Input placeholder="请输入手机号" />
            </Form.Item>
            <Form.Item
              name="email"
              label="邮箱"
              rules={[
                { type: 'email', message: '请输入正确的邮箱' }
              ]}
              style={{ flex: 1 }}
            >
              <Input placeholder="请输入邮箱" />
            </Form.Item>
          </div>
          <div style={{ display: 'flex', gap: 16 }}>
            <Form.Item
              name="department"
              label="部门"
              rules={[{ required: true, message: '请选择部门' }]}
              style={{ flex: 1 }}
            >
              <Select placeholder="请选择部门">
                {departments?.map((dept: string) => (
                  <Select.Option key={dept} value={dept}>
                    {dept}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item
              name="position"
              label="职位"
              style={{ flex: 1 }}
            >
              <Input placeholder="请输入职位" />
            </Form.Item>
          </div>
          <div style={{ display: 'flex', gap: 16 }}>
            <Form.Item
              name="quota"
              label="年度额度"
              rules={[{ required: true, message: '请输入年度额度' }]}
              style={{ flex: 1 }}
            >
              <Input type="number" placeholder="请输入年度额度" prefix="¥" />
            </Form.Item>
            <Form.Item
              name="status"
              label="状态"
              rules={[{ required: true, message: '请选择状态' }]}
              style={{ flex: 1 }}
            >
              <Select placeholder="请选择状态">
                <Select.Option value="active">在职</Select.Option>
                <Select.Option value="inactive">离职</Select.Option>
              </Select>
            </Form.Item>
          </div>
          <Form.Item>
            <Space>
              <Button
                type="primary"
                htmlType="submit"
                loading={createMutation.isPending || updateMutation.isPending}
              >
                {editingEmployee ? '保存修改' : '创建员工'}
              </Button>
              <Button onClick={() => setModalVisible(false)}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
