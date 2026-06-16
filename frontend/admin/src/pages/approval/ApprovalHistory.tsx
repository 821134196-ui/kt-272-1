import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button, Space, Form, Input, DatePicker, Descriptions, Drawer } from 'antd';
import { SearchOutlined, EyeOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { QueryDataTable } from '@/components/DataTable';
import { ApprovalStatusBadge } from '@/components/StatusBadge';
import { PrivacyName } from '@/components/PrivacyMask';
import { getApprovalHistoryApi, getOrderApi } from '@/api';
import { ApprovalRecord, ApprovalStatus } from '@/types';
import { ListParams } from '@/types/api';

const ApprovalHistory: React.FC = () => {
  const [searchForm] = Form.useForm();
  const [detailVisible, setDetailVisible] = React.useState(false);
  const [selectedRecord, setSelectedRecord] = React.useState<ApprovalRecord | null>(null);
  const [orderDetail, setOrderDetail] = React.useState<any>(null);

  const { isLoading, refetch } = useQuery({
    queryKey: ['approvalHistory'],
    queryFn: () => getApprovalHistoryApi({ page: 1, pageSize: 20 }),
  });

  const { data: orderData } = useQuery({
    queryKey: ['order', selectedRecord?.orderId],
    queryFn: () => selectedRecord ? getOrderApi(selectedRecord.orderId) : null,
    enabled: !!selectedRecord,
  });

  React.useEffect(() => {
    if (orderData) {
      setOrderDetail(orderData);
    }
  }, [orderData]);

  const handleViewDetail = (record: ApprovalRecord) => {
    setSelectedRecord(record);
    setDetailVisible(true);
  };

  const columns = [
    {
      title: '订单号',
      dataIndex: 'orderId',
      key: 'orderId',
      width: 180,
    },
    {
      title: '审批人',
      dataIndex: 'approverName',
      key: 'approverName',
      width: 120,
      render: (name: string) => <PrivacyName value={name} />,
    },
    {
      title: '审批状态',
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
      title: '审批时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
      render: (date: string) => dayjs(date).format('YYYY-MM-DD HH:mm:ss'),
    },
    {
      title: '操作',
      key: 'actions',
      width: 100,
      fixed: 'right' as const,
      render: (_: any, record: ApprovalRecord) => (
        <Button
          type="link"
          size="small"
          icon={<EyeOutlined />}
          onClick={() => handleViewDetail(record)}
        >
          查看
        </Button>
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
        <Form.Item name="approverName" label="审批人">
          <Input placeholder="请输入" allowClear />
        </Form.Item>
        <Form.Item name="status" label="状态">
          <Input placeholder="请输入" allowClear />
        </Form.Item>
        <Form.Item name="dateRange" label="日期范围">
          <DatePicker.RangePicker />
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
        queryKey={['approvalHistory']}
        queryFn={(params: ListParams) => getApprovalHistoryApi(params)}
        rowKey="id"
        loading={isLoading}
      />

      <Drawer
        title="审批详情"
        placement="right"
        width={600}
        open={detailVisible}
        onClose={() => setDetailVisible(false)}
      >
        {selectedRecord && (
          <div>
            <Descriptions title="审批信息" bordered column={1} size="small">
              <Descriptions.Item label="订单号">{selectedRecord.orderId}</Descriptions.Item>
              <Descriptions.Item label="审批人">
                <PrivacyName value={selectedRecord.approverName} />
              </Descriptions.Item>
              <Descriptions.Item label="审批状态">
                <ApprovalStatusBadge status={selectedRecord.status} />
              </Descriptions.Item>
              <Descriptions.Item label="审批意见">
                {selectedRecord.comment || '-'}
              </Descriptions.Item>
              <Descriptions.Item label="审批时间">
                {dayjs(selectedRecord.createdAt).format('YYYY-MM-DD HH:mm:ss')}
              </Descriptions.Item>
            </Descriptions>

            {orderDetail && (
              <div style={{ marginTop: 16 }}>
                <h4>订单信息</h4>
                <Descriptions bordered column={2} size="small">
                  <Descriptions.Item label="订单号">{orderDetail.orderNo}</Descriptions.Item>
                  <Descriptions.Item label="金额">¥{orderDetail.totalAmount?.toFixed(2)}</Descriptions.Item>
                  <Descriptions.Item label="员工" span={2}>{orderDetail.employeeName}</Descriptions.Item>
                  <Descriptions.Item label="模板" span={2}>{orderDetail.templateName}</Descriptions.Item>
                </Descriptions>
              </div>
            )}
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default ApprovalHistory;
