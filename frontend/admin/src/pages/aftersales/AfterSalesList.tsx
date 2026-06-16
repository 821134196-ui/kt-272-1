import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Table, Button, Space, Modal, Form, Input, Select, DatePicker, message, Tag, Drawer, Descriptions, Row, Col, Statistic, Card, InputNumber } from 'antd';
import { SearchOutlined, EyeOutlined, CheckOutlined, CloseOutlined, RedoOutlined, StopOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { QueryDataTable } from '@/components/DataTable';
import { AfterSalesStatusBadge } from '@/components/StatusBadge';
import { PrivacyName } from '@/components/PrivacyMask';
import { getAfterSalesListApi, approveAfterSalesApi, rejectAfterSalesApi, processRefundApi, closeAfterSalesApi, getAfterSalesStatisticsApi } from '@/api';
import { AfterSales, AfterSalesStatus, AfterSalesItem } from '@/types';
import { ListParams } from '@/types/api';

const AfterSalesList: React.FC = () => {
  const queryClient = useQueryClient();
  const [searchForm] = Form.useForm();
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedAfterSales, setSelectedAfterSales] = useState<AfterSales | null>(null);
  const [processModalVisible, setProcessModalVisible] = useState(false);
  const [processType, setProcessType] = useState<string>('');
  const [processForm] = Form.useForm();

  const { data: statsData } = useQuery({
    queryKey: ['afterSalesStats'],
    queryFn: () => getAfterSalesStatisticsApi(),
  });

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['afterSalesList'],
    queryFn: () => getAfterSalesListApi({ page: 1, pageSize: 20 }),
  });

  const approveMutation = useMutation({
    mutationFn: ({ id, comment }: { id: string; comment: string }) =>
      approveAfterSalesApi(id, comment),
    onSuccess: () => {
      message.success('审批通过');
      setProcessModalVisible(false);
      queryClient.invalidateQueries({ queryKey: ['afterSalesList'] });
    },
    onError: () => {
      message.error('操作失败');
    },
  });

  const rejectMutation = useMutation({
    mutationFn: ({ id, comment }: { id: string; comment: string }) =>
      rejectAfterSalesApi(id, comment),
    onSuccess: () => {
      message.success('已拒绝');
      setProcessModalVisible(false);
      queryClient.invalidateQueries({ queryKey: ['afterSalesList'] });
    },
    onError: () => {
      message.error('操作失败');
    },
  });

  const refundMutation = useMutation({
    mutationFn: ({ id, refundAmount, comment }: { id: string; refundAmount: number; comment: string }) =>
      processRefundApi(id, refundAmount, comment),
    onSuccess: () => {
      message.success('退款处理成功');
      setProcessModalVisible(false);
      queryClient.invalidateQueries({ queryKey: ['afterSalesList'] });
    },
    onError: () => {
      message.error('退款处理失败');
    },
  });

  const closeMutation = useMutation({
    mutationFn: ({ id, comment }: { id: string; comment: string }) =>
      closeAfterSalesApi(id, comment),
    onSuccess: () => {
      message.success('售后已关闭');
      setProcessModalVisible(false);
      queryClient.invalidateQueries({ queryKey: ['afterSalesList'] });
    },
    onError: () => {
      message.error('操作失败');
    },
  });

  const handleViewDetail = (afterSales: AfterSales) => {
    setSelectedAfterSales(afterSales);
    setDetailVisible(true);
  };

  const handleProcess = (afterSales: AfterSales, type: string) => {
    setSelectedAfterSales(afterSales);
    setProcessType(type);
    processForm.resetFields();
    setProcessModalVisible(true);
  };

  const handleProcessSubmit = (values: any) => {
    if (!selectedAfterSales) return;
    const data = {
      id: selectedAfterSales.id,
      comment: values.comment,
    };
    switch (processType) {
      case 'approve':
        approveMutation.mutate(data);
        break;
      case 'reject':
        rejectMutation.mutate(data);
        break;
      case 'refund':
        refundMutation.mutate({ ...data, refundAmount: values.refundAmount });
        break;
      case 'close':
        closeMutation.mutate(data);
        break;
    }
  };

  const getTypeTag = (type: string) => {
    const typeMap: Record<string, { color: string; text: string }> = {
      refund: { color: 'red', text: '退款' },
      reissue: { color: 'blue', text: '补发' },
      return: { color: 'orange', text: '退货' },
      exchange: { color: 'purple', text: '换货' },
    };
    const info = typeMap[type] || { color: 'default', text: type };
    return <Tag color={info.color}>{info.text}</Tag>;
  };

  const getTotalAmount = (items: AfterSalesItem[]) => {
    return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  };

  const columns = [
    {
      title: '售后单号',
      dataIndex: 'afterSalesNo',
      key: 'afterSalesNo',
      width: 160,
    },
    {
      title: '关联订单',
      dataIndex: 'orderNo',
      key: 'orderNo',
      width: 160,
    },
    {
      title: '申请人',
      dataIndex: 'employeeName',
      key: 'employeeName',
      width: 120,
      render: (name: string) => <PrivacyName value={name} />,
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      width: 80,
      render: (type: string) => getTypeTag(type),
    },
    {
      title: '问题描述',
      dataIndex: 'reason',
      key: 'reason',
      ellipsis: true,
    },
    {
      title: '涉及金额',
      key: 'amount',
      width: 120,
      render: (_: any, record: AfterSales) => (
        <span style={{ color: '#f5222d', fontWeight: 'bold' }}>
          ¥{getTotalAmount(record.items).toFixed(2)}
        </span>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: AfterSalesStatus) => <AfterSalesStatusBadge status={status} />,
    },
    {
      title: '申请时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 160,
      render: (date: string) => dayjs(date).format('YYYY-MM-DD HH:mm'),
    },
    {
      title: '操作',
      key: 'actions',
      width: 260,
      fixed: 'right' as const,
      render: (_: any, record: AfterSales) => (
        <Space size="small" wrap>
          <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => handleViewDetail(record)}>
            详情
          </Button>
          {record.status === AfterSalesStatus.PENDING && (
            <>
              <Button
                type="link"
                size="small"
                icon={<CheckOutlined />}
                style={{ color: '#52c41a' }}
                onClick={() => handleProcess(record, 'approve')}
              >
                通过
              </Button>
              <Button
                type="link"
                size="small"
                icon={<CloseOutlined />}
                style={{ color: '#ff4d4f' }}
                onClick={() => handleProcess(record, 'reject')}
              >
                拒绝
              </Button>
            </>
          )}
          {record.status === AfterSalesStatus.PROCESSING && record.type === 'refund' && (
            <Button
              type="link"
              size="small"
              icon={<RedoOutlined />}
              onClick={() => handleProcess(record, 'refund')}
            >
              退款
            </Button>
          )}
          {record.status !== AfterSalesStatus.CLOSED && (
            <Button
              type="link"
              size="small"
              icon={<StopOutlined />}
              onClick={() => handleProcess(record, 'close')}
            >
              关闭
            </Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      {statsData && (
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col span={4}>
            <Card size="small">
              <Statistic title="总售后" value={statsData.total} />
            </Card>
          </Col>
          <Col span={4}>
            <Card size="small">
              <Statistic title="待处理" value={statsData.pending} valueStyle={{ color: '#faad14' }} />
            </Card>
          </Col>
          <Col span={4}>
            <Card size="small">
              <Statistic title="处理中" value={statsData.processing} valueStyle={{ color: '#1890ff' }} />
            </Card>
          </Col>
          <Col span={4}>
            <Card size="small">
              <Statistic title="已退款" value={statsData.refunded} valueStyle={{ color: '#52c41a' }} />
            </Card>
          </Col>
          <Col span={4}>
            <Card size="small">
              <Statistic title="已补发" value={statsData.reissued} valueStyle={{ color: '#722ed1' }} />
            </Card>
          </Col>
          <Col span={4}>
            <Card size="small">
              <Statistic title="已关闭" value={statsData.closed} valueStyle={{ color: '#8c8c8c' }} />
            </Card>
          </Col>
        </Row>
      )}

      <Form
        form={searchForm}
        layout="inline"
        onFinish={() => refetch()}
        style={{ marginBottom: 16 }}
      >
        <Form.Item name="afterSalesNo" label="售后单号">
          <Input placeholder="请输入" allowClear />
        </Form.Item>
        <Form.Item name="orderNo" label="订单号">
          <Input placeholder="请输入" allowClear />
        </Form.Item>
        <Form.Item name="type" label="类型">
          <Select placeholder="全部" allowClear style={{ width: 100 }}>
            <Select.Option value="refund">退款</Select.Option>
            <Select.Option value="reissue">补发</Select.Option>
            <Select.Option value="return">退货</Select.Option>
            <Select.Option value="exchange">换货</Select.Option>
          </Select>
        </Form.Item>
        <Form.Item name="status" label="状态">
          <Select placeholder="全部" allowClear style={{ width: 120 }}>
            <Select.Option value="pending">待处理</Select.Option>
            <Select.Option value="processing">处理中</Select.Option>
            <Select.Option value="refunded">已退款</Select.Option>
            <Select.Option value="reissued">已补发</Select.Option>
            <Select.Option value="closed">已关闭</Select.Option>
            <Select.Option value="rejected">已拒绝</Select.Option>
          </Select>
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
        queryKey={['afterSalesList']}
        queryFn={(params: ListParams) => getAfterSalesListApi(params)}
        rowKey="id"
        loading={isLoading}
        scroll={{ x: 1300 }}
      />

      <Drawer
        title="售后详情"
        placement="right"
        width={720}
        open={detailVisible}
        onClose={() => setDetailVisible(false)}
      >
        {selectedAfterSales && (
          <div>
            <Descriptions title="基本信息" bordered column={2} size="small">
              <Descriptions.Item label="售后单号">{selectedAfterSales.afterSalesNo}</Descriptions.Item>
              <Descriptions.Item label="关联订单">{selectedAfterSales.orderNo}</Descriptions.Item>
              <Descriptions.Item label="申请人">
                <PrivacyName value={selectedAfterSales.employeeName} />
              </Descriptions.Item>
              <Descriptions.Item label="类型">{getTypeTag(selectedAfterSales.type)}</Descriptions.Item>
              <Descriptions.Item label="状态">
                <AfterSalesStatusBadge status={selectedAfterSales.status} />
              </Descriptions.Item>
              <Descriptions.Item label="申请时间">
                {dayjs(selectedAfterSales.createdAt).format('YYYY-MM-DD HH:mm:ss')}
              </Descriptions.Item>
              <Descriptions.Item label="问题原因" span={2}>{selectedAfterSales.reason}</Descriptions.Item>
              <Descriptions.Item label="详细描述" span={2}>{selectedAfterSales.description}</Descriptions.Item>
              {selectedAfterSales.refundAmount !== undefined && (
                <Descriptions.Item label="退款金额" span={2}>
                  <span style={{ color: '#f5222d', fontWeight: 'bold', fontSize: 16 }}>
                    ¥{selectedAfterSales.refundAmount.toFixed(2)}
                  </span>
                </Descriptions.Item>
              )}
            </Descriptions>

            <div style={{ marginTop: 16 }}>
              <h4>涉及商品</h4>
              <Table
                dataSource={selectedAfterSales.items}
                rowKey="id"
                size="small"
                pagination={false}
                columns={[
                  { title: '商品名称', dataIndex: 'itemName', key: 'itemName' },
                  { title: 'SKU', dataIndex: 'sku', key: 'sku', width: 140 },
                  { title: '数量', dataIndex: 'quantity', key: 'quantity', width: 80 },
                  { title: '单价', dataIndex: 'price', key: 'price', width: 100, render: (v) => `¥${v}` },
                  {
                    title: '小计',
                    key: 'subtotal',
                    width: 120,
                    render: (_: any, record: AfterSalesItem) => `¥${(record.price * record.quantity).toFixed(2)}`,
                  },
                ]}
              />
              <div style={{ textAlign: 'right', marginTop: 8, fontWeight: 'bold' }}>
                合计：¥{getTotalAmount(selectedAfterSales.items).toFixed(2)}
              </div>
            </div>
          </div>
        )}
      </Drawer>

      <Modal
        title={
          {
            approve: '审批通过',
            reject: '拒绝申请',
            refund: '处理退款',
            close: '关闭售后',
          }[processType] || '处理售后'
        }
        open={processModalVisible}
        onCancel={() => setProcessModalVisible(false)}
        footer={null}
        width={500}
      >
        <Form
          form={processForm}
          layout="vertical"
          onFinish={handleProcessSubmit}
        >
          {processType === 'refund' && (
            <Form.Item
              name="refundAmount"
              label="退款金额"
              rules={[{ required: true, message: '请输入退款金额' }]}
              initialValue={selectedAfterSales ? getTotalAmount(selectedAfterSales.items) : 0}
            >
              <InputNumber style={{ width: '100%' }} prefix="¥" min={0} step={0.01} />
            </Form.Item>
          )}
          <Form.Item
            name="comment"
            label="处理意见"
            rules={[{ required: ['reject', 'close'].includes(processType), message: '请输入处理意见' }]}
          >
            <Input.TextArea
              rows={4}
              placeholder={
                {
                  approve: '请输入审批意见（选填）',
                  reject: '请输入拒绝原因',
                  refund: '请输入退款备注（选填）',
                  close: '请输入关闭原因',
                }[processType] || '请输入处理意见'
              }
            />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button
                type="primary"
                htmlType="submit"
                danger={['reject', 'close'].includes(processType)}
                loading={
                  approveMutation.isPending ||
                  rejectMutation.isPending ||
                  refundMutation.isPending ||
                  closeMutation.isPending
                }
              >
                确认
              </Button>
              <Button onClick={() => setProcessModalVisible(false)}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AfterSalesList;
