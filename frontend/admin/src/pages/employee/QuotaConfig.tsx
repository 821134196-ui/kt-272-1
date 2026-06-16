import { Button, Space, Input, Select, Modal, Form, InputNumber, message, Row, Col, Card, Statistic } from 'antd';
import { SearchOutlined, EditOutlined, SettingOutlined, ReloadOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { getEmployeeQuotasApi, updateEmployeeQuotaApi, batchUpdateQuotaApi, getDepartmentsApi } from '@/api';
import DataTable from '@/components/DataTable';
import { PrivacyName } from '@/components/PrivacyMask';
import { SimpleProgress } from '@/components/ProgressBar';
import { EmployeeQuota } from '@/types';
import { ListParams } from '@/types/api';

export default function QuotaConfig() {
  const queryClient = useQueryClient();
  const [params, setParams] = useState<ListParams>({ page: 1, pageSize: 10 });
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [batchModalVisible, setBatchModalVisible] = useState(false);
  const [editingQuota, setEditingQuota] = useState<EmployeeQuota | null>(null);
  const [editForm] = Form.useForm();
  const [batchForm] = Form.useForm();

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['employee-quotas', params],
    queryFn: () => getEmployeeQuotasApi(params)
  });

  const { data: departments } = useQuery({
    queryKey: ['departments'],
    queryFn: getDepartmentsApi
  });

  const updateMutation = useMutation({
    mutationFn: updateEmployeeQuotaApi,
    onSuccess: () => {
      message.success('额度更新成功');
      queryClient.invalidateQueries({ queryKey: ['employee-quotas'] });
      setEditModalVisible(false);
      setEditingQuota(null);
      editForm.resetFields();
    },
    onError: () => message.error('更新失败')
  });

  const batchUpdateMutation = useMutation({
    mutationFn: batchUpdateQuotaApi,
    onSuccess: (result) => {
      message.success(`批量更新成功，共更新 ${result.updated} 名员工`);
      queryClient.invalidateQueries({ queryKey: ['employee-quotas'] });
      setBatchModalVisible(false);
      batchForm.resetFields();
    },
    onError: () => message.error('批量更新失败')
  });

  const handleEdit = (quota: EmployeeQuota) => {
    setEditingQuota(quota);
    editForm.setFieldsValue({
      quota: quota.totalQuota,
      reason: ''
    });
    setEditModalVisible(true);
  };

  const handleEditSubmit = (values: any) => {
    if (editingQuota) {
      updateMutation.mutate({
        employeeId: editingQuota.employeeId,
        quota: values.quota,
        reason: values.reason
      });
    }
  };

  const handleBatchSubmit = (values: any) => {
    batchUpdateMutation.mutate({
      department: values.department,
      quota: values.quota,
      reason: values.reason
    });
  };

  const columns = [
    {
      title: '工号',
      dataIndex: 'employeeId',
      width: 120
    },
    {
      title: '姓名',
      dataIndex: 'employeeName',
      width: 120,
      render: (name: string) => <PrivacyName value={name} />
    },
    {
      title: '部门',
      dataIndex: 'department',
      width: 120
    },
    {
      title: '周期',
      dataIndex: 'period',
      width: 100
    },
    {
      title: '总额度',
      dataIndex: 'totalQuota',
      width: 120,
      render: (v: number) => `¥${v.toLocaleString()}`
    },
    {
      title: '已使用',
      dataIndex: 'usedQuota',
      width: 120,
      render: (v: number) => `¥${v.toLocaleString()}`
    },
    {
      title: '剩余额度',
      dataIndex: 'remainingQuota',
      width: 120,
      render: (v: number, record: EmployeeQuota) => {
        const color = v > 0 ? '#52c41a' : '#f5222d';
        return <span style={{ color, fontWeight: 500 }}>¥{v.toLocaleString()}</span>;
      }
    },
    {
      title: '使用进度',
      dataIndex: 'usageRate',
      width: 200,
      render: (_: any, record: EmployeeQuota) => {
        const percent =
          record.totalQuota > 0
            ? Math.round((record.usedQuota / record.totalQuota) * 100)
            : 0;
        const status =
          percent >= 90 ? 'exception' : percent >= 70 ? 'active' : 'normal';
        return <SimpleProgress percent={percent} status={status as any} />;
      }
    },
    {
      title: '操作',
      key: 'actions',
      width: 100,
      fixed: 'right' as const,
      render: (_: any, record: EmployeeQuota) => (
        <Button
          type="link"
          size="small"
          icon={<EditOutlined />}
          onClick={() => handleEdit(record)}
        >
          调整
        </Button>
      )
    }
  ];

  const stats = data?.items?.reduce(
    (acc, item) => {
      acc.total += item.totalQuota;
      acc.used += item.usedQuota;
      acc.remaining += item.remainingQuota;
      if (item.totalQuota > 0 && item.usedQuota / item.totalQuota >= 0.9) {
        acc.over90 += 1;
      }
      return acc;
    },
    { total: 0, used: 0, remaining: 0, over90: 0 }
  );

  return (
    <div>
      {stats && (
        <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
          <Col xs={12} md={6}>
            <Card>
              <Statistic
                title="年度总预算"
                value={stats.total}
                precision={2}
                prefix="¥"
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col xs={12} md={6}>
            <Card>
              <Statistic
                title="已使用"
                value={stats.used}
                precision={2}
                prefix="¥"
                valueStyle={{ color: '#fa8c16' }}
              />
            </Card>
          </Col>
          <Col xs={12} md={6}>
            <Card>
              <Statistic
                title="剩余预算"
                value={stats.remaining}
                precision={2}
                prefix="¥"
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col xs={12} md={6}>
            <Card>
              <Statistic
                title="额度使用率≥90%"
                value={stats.over90}
                suffix="人"
                valueStyle={{ color: '#f5222d' }}
              />
            </Card>
          </Col>
        </Row>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Space>
          <Input.Search
            placeholder="搜索姓名/工号"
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
          <Button icon={<ReloadOutlined />} onClick={() => refetch()}>
            刷新
          </Button>
        </Space>
        <Button icon={<SettingOutlined />} onClick={() => setBatchModalVisible(true)}>
          批量调整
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
        title="调整员工额度"
        open={editModalVisible}
        onCancel={() => setEditModalVisible(false)}
        footer={null}
        width={400}
      >
        <Form form={editForm} layout="vertical" onFinish={handleEditSubmit}>
          <Form.Item
            name="quota"
            label="新的年度额度"
            rules={[{ required: true, message: '请输入额度' }]}
          >
            <InputNumber style={{ width: '100%' }} min={0} precision={2} prefix="¥" />
          </Form.Item>
          <Form.Item
            name="reason"
            label="调整原因"
            rules={[{ required: true, message: '请输入调整原因' }]}
          >
            <Input.TextArea rows={3} placeholder="请输入调整原因" />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={updateMutation.isPending}>
                确认调整
              </Button>
              <Button onClick={() => setEditModalVisible(false)}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="批量调整额度"
        open={batchModalVisible}
        onCancel={() => setBatchModalVisible(false)}
        footer={null}
        width={400}
      >
        <Form form={batchForm} layout="vertical" onFinish={handleBatchSubmit}>
          <Form.Item
            name="department"
            label="选择部门"
            rules={[{ required: true, message: '请选择部门' }]}
          >
            <Select placeholder="请选择要调整的部门">
              {departments?.map((dept: string) => (
                <Select.Option key={dept} value={dept}>
                  {dept}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            name="quota"
            label="新的年度额度"
            rules={[{ required: true, message: '请输入额度' }]}
          >
            <InputNumber style={{ width: '100%' }} min={0} precision={2} prefix="¥" />
          </Form.Item>
          <Form.Item
            name="reason"
            label="调整原因"
            rules={[{ required: true, message: '请输入调整原因' }]}
          >
            <Input.TextArea rows={3} placeholder="请输入调整原因" />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={batchUpdateMutation.isPending}>
                确认调整
              </Button>
              <Button onClick={() => setBatchModalVisible(false)}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
