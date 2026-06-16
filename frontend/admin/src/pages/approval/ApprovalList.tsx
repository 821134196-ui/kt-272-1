import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Table, Button, Space, Modal, Form, Input, message, Tag, Drawer, Descriptions } from 'antd';
import { SearchOutlined, CheckOutlined, CloseOutlined, EyeOutlined } from '@ant-design/icons';
import { QueryDataTable } from '@/components/DataTable';
import { ApprovalStatusBadge } from '@/components/StatusBadge';
import { PrivacyName } from '@/components/PrivacyMask';
import { getPendingApprovalsApi, approveApi, rejectApi, getOrderApi } from '@/api';
import { ApprovalRecord, Order, ApprovalStatus } from '@/types';
import { ListParams } from '@/types/api';
import dayjs from 'dayjs';

const ApprovalList: React.FC = () => {
  const queryClient = useQueryClient();
  const [searchForm] = Form.useForm();
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedApproval, setSelectedApproval] = useState<ApprovalRecord | null>(null);
  const [orderDetail, setOrderDetail] = useState<Order | null>(null);
  const [actionModalVisible, setActionModalVisible] = useState(false);
  const [actionType, setActionType] = useState<'approve' | 'reject'>('approve');
  const [actionForm] = Form.useForm();

  const { isLoading, refetch } = useQuery({
    queryKey: ['pendingApprovals'],
    queryFn: () => getPendingApprovalsApi({ page: 1, pageSize: 20 }),
  });

  const { data: orderData } = useQuery({
    queryKey: ['order', selectedApproval?.orderId],
    queryFn: () => selectedApproval ? getOrderApi(selectedApproval.orderId) : null,
    enabled: !!selectedApproval,
  });

  React.useEffect(() => {
    if (orderData) {
      setOrderDetail(orderData);
    }
  }, [orderData]);

  const approveMutation = useMutation({
    mutationFn: (data: { orderId: string; comment: string }) => approveApi(data),
    onSuccess: () => {
      message.success('审批通过');
      setActionModalVisible(false);
      queryClient.invalidateQueries({ queryKey: ['pendingApprovals'] });
    },
    onError: () => {
      message.error('审批失败');
    },
  });

  const rejectMutation = useMutation({
    mutationFn: (data: { orderId: string; comment: string }) => rejectApi(data),
    onSuccess: () => {
      message.success('已拒绝');
      setActionModalVisible(false);
      queryClient.invalidateQueries({ queryKey: ['pendingApprovals'] });
    },
    onError: () => {
      message.error('操作失败');
    },
  });

  const handleViewDetail = async (approval: ApprovalRecord) => {
    setSelectedApproval(approval);
    setDetailVisible(true);
  };

  const handleAction = (approval: ApprovalRecord, type: 'approve' | 'reject') => {
    setSelectedApproval(approval);
    setActionType(type);
    actionForm.resetFields();
    setActionModalVisible(true);
  };

  const handleActionSubmit = (values: any) => {
    if (!selectedApproval) return;
    const data = {
      orderId: selectedApproval.orderId,
      comment: values.comment,
    };
    if (actionType === 'approve') {
      approveMutation.mutate(data);
    } else {
      rejectMutation.mutate(data);
    }
  };

  const columns = [
    {
      title: '订单号',
      dataIndex: 'orderId',
      key: 'orderId',
      width: 180,
    },
    {
      title: '申请人',
      dataIndex: 'approverName',
      key: 'approverName',
      width: 120,
      render: (name: string) => <PrivacyName value={name} />,
    },
    {
      title: '申请时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
      render: (date: string) => dayjs(date).format('YYYY-MM-DD HH:mm:ss'),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: ApprovalStatus) => <ApprovalStatusBadge status={status} />,
    },
    {
      title: '审批意见',
      dataIndex: 'comment',
      key: 'comment',
      ellipsis: true,
      render: (text: string) => text || '-',
    },
    {
      title: '操作',
      key: 'actions',
      width: 220,
      fixed: 'right' as const,
      render: (_: any, record: ApprovalRecord) => (
        <Space size="small">
          <Button
            type="link"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => handleViewDetail(record)}
          >
            查看
          </Button>
          <Button
            type="link"
            size="small"
            icon={<CheckOutlined />}
            style={{ color: '#52c41a' }}
            onClick={() => handleAction(record, 'approve')}
          >
            通过
          </Button>
          <Button
            type="link"
            size="small"
            icon={<CloseOutlined />}
            style={{ color: '#ff4d4f' }}
            onClick={() => handleAction(record, 'reject')}
          >
            拒绝
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Form
        form={searchForm}
        layout="inline"
        onFinish={() => refetch()}
        style={{ marginBottom: 16 }}
      >
        <Form.Item name="orderId" label="订单号">
          <Input placeholder="请输入" allowClear />
        </Form.Item>
        <Form.Item name="approverName" label="申请人">
          <Input placeholder="请输入" allowClear />
        </Form.Item>
        <Form.Item>
          <Space>
            <Button type="primary" htmlType="submit" icon={<SearchOutlined />}>
              搜索
            </Button>
            <Button onClick={() => searchForm.resetFields()}>重置</Button>
          </Space>
        </Form.Item>
      </Form>

      <QueryDataTable
        columns={columns}
        queryKey={['pendingApprovals']}
        queryFn={(params: ListParams) => getPendingApprovalsApi(params)}
        rowKey="id"
        loading={isLoading}
      />

      <Drawer
        title="订单详情"
        placement="right"
        width={720}
        open={detailVisible}
        onClose={() => setDetailVisible(false)}
      >
        {orderDetail && (
          <div>
            <Descriptions title="订单信息" bordered column={2} size="small">
              <Descriptions.Item label="订单号">{orderDetail.orderNo}</Descriptions.Item>
              <Descriptions.Item label="状态">
                <Tag color="blue">{orderDetail.status}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="员工">{orderDetail.employeeName}</Descriptions.Item>
              <Descriptions.Item label="部门">{orderDetail.department}</Descriptions.Item>
              <Descriptions.Item label="模板">{orderDetail.templateName}</Descriptions.Item>
              <Descriptions.Item label="金额">¥{orderDetail.totalAmount.toFixed(2)}</Descriptions.Item>
              <Descriptions.Item label="创建时间" span={2}>
                {dayjs(orderDetail.createdAt).format('YYYY-MM-DD HH:mm:ss')}
              </Descriptions.Item>
            </Descriptions>

            <div style={{ marginTop: 16 }}>
              <h4>商品列表</h4>
              <Table
                dataSource={orderDetail.items}
                rowKey="id"
                size="small"
                pagination={false}
                columns={[
                  { title: '商品名称', dataIndex: 'itemName', key: 'itemName' },
                  { title: 'SKU', dataIndex: 'sku', key: 'sku', width: 140 },
                  { title: '数量', dataIndex: 'quantity', key: 'quantity', width: 80 },
                  { title: '单价', dataIndex: 'price', key: 'price', width: 100, render: (v) => `¥${v}` },
                ]}
              />
            </div>
          </div>
        )}
      </Drawer>

      <Modal
        title={actionType === 'approve' ? '审批通过' : '拒绝审批'}
        open={actionModalVisible}
        onCancel={() => setActionModalVisible(false)}
        footer={null}
      >
        <Form
          form={actionForm}
          layout="vertical"
          onFinish={handleActionSubmit}
        >
          <Form.Item
            name="comment"
            label="审批意见"
            rules={[{ required: actionType === 'reject', message: '请输入审批意见' }]}
          >
            <Input.TextArea
              rows={4}
              placeholder={actionType === 'approve' ? '请输入审批意见（选填）' : '请输入拒绝原因'}
            />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button
                type="primary"
                htmlType="submit"
                danger={actionType === 'reject'}
                loading={approveMutation.isPending || rejectMutation.isPending}
              >
                {actionType === 'approve' ? '确认通过' : '确认拒绝'}
              </Button>
              <Button onClick={() => setActionModalVisible(false)}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ApprovalList;
