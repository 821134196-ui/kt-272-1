import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Table, Button, Space, Modal, Form, Input, Select, DatePicker, message, Tag, Drawer, Descriptions, Progress } from 'antd';
import { SearchOutlined, PlusOutlined, EyeOutlined, DeleteOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { QueryDataTable } from '@/components/DataTable';
import { ShipmentStatusBadge } from '@/components/StatusBadge';
import BatchProgressBar from '@/components/ProgressBar';
import { getBatchesApi, createOrderBatchApi, updateBatchShipmentStatusApi, deleteOrderBatchApi, getOrderApi } from '@/api';
import { OrderBatch, ShipmentStatus, Order } from '@/types';
import { ListParams } from '@/types/api';

const BatchList: React.FC = () => {
  const queryClient = useQueryClient();
  const [searchForm] = Form.useForm();
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [createForm] = Form.useForm();
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState<OrderBatch | null>(null);
  const [orderDetail, setOrderDetail] = useState<Order | null>(null);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['batches'],
    queryFn: () => getBatchesApi({ page: 1, pageSize: 20 }),
  });

  const { data: orderData } = useQuery({
    queryKey: ['order', selectedBatch?.orderId],
    queryFn: () => selectedBatch ? getOrderApi(selectedBatch.orderId) : null,
    enabled: !!selectedBatch,
  });

  React.useEffect(() => {
    if (orderData) {
      setOrderDetail(orderData);
    }
  }, [orderData]);

  const createMutation = useMutation({
    mutationFn: ({ orderId, data }: { orderId: string; data: any }) =>
      createOrderBatchApi(orderId, data),
    onSuccess: () => {
      message.success('批次创建成功');
      setCreateModalVisible(false);
      queryClient.invalidateQueries({ queryKey: ['batches'] });
    },
    onError: () => {
      message.error('创建失败');
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ batchId, status, remark }: { batchId: string; status: string; remark?: string }) =>
      updateBatchShipmentStatusApi(batchId, status, remark),
    onSuccess: () => {
      message.success('状态更新成功');
      queryClient.invalidateQueries({ queryKey: ['batches'] });
    },
    onError: () => {
      message.error('更新失败');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: ({ orderId, batchId }: { orderId: string; batchId: string }) =>
      deleteOrderBatchApi(orderId, batchId),
    onSuccess: () => {
      message.success('删除成功');
      queryClient.invalidateQueries({ queryKey: ['batches'] });
    },
    onError: () => {
      message.error('删除失败');
    },
  });

  const handleCreate = () => {
    createForm.resetFields();
    setCreateModalVisible(true);
  };

  const handleCreateSubmit = (values: any) => {
    createMutation.mutate({
      orderId: values.orderId,
      data: {
        itemIds: values.itemIds.split(',').map((id: string) => id.trim()),
        estimatedShipDate: values.estimatedShipDate.format('YYYY-MM-DD'),
      },
    });
  };

  const handleViewDetail = (batch: OrderBatch) => {
    setSelectedBatch(batch);
    setDetailVisible(true);
  };

  const handleStatusChange = (batch: OrderBatch, status: ShipmentStatus) => {
    updateStatusMutation.mutate({ batchId: batch.id, status });
  };

  const handleDelete = (batch: OrderBatch) => {
    Modal.confirm({
      title: '确认删除',
      content: `确定要删除批次 ${batch.batchNo} 吗？`,
      onOk: () => deleteMutation.mutate({ orderId: batch.orderId, batchId: batch.id }),
    });
  };

  const getProgressPercent = (batch: OrderBatch) => {
    if (batch.totalItems === 0) return 0;
    return Math.round((batch.shippedItems / batch.totalItems) * 100);
  };

  const columns = [
    {
      title: '批次号',
      dataIndex: 'batchNo',
      key: 'batchNo',
      width: 160,
    },
    {
      title: '关联订单',
      dataIndex: 'orderId',
      key: 'orderId',
      width: 160,
    },
    {
      title: '商品总数',
      dataIndex: 'totalItems',
      key: 'totalItems',
      width: 100,
    },
    {
      title: '已发货',
      dataIndex: 'shippedItems',
      key: 'shippedItems',
      width: 100,
    },
    {
      title: '发货进度',
      key: 'progress',
      width: 200,
      render: (_: any, record: OrderBatch) => (
        <BatchProgressBar batches={[record]} showTooltip={false} />
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: ShipmentStatus) => <ShipmentStatusBadge status={status} />,
    },
    {
      title: '预计发货',
      dataIndex: 'estimatedShipDate',
      key: 'estimatedShipDate',
      width: 120,
    },
    {
      title: '实际发货',
      dataIndex: 'actualShipDate',
      key: 'actualShipDate',
      width: 120,
      render: (date: string) => date || '-',
    },
    {
      title: '操作',
      key: 'actions',
      width: 280,
      fixed: 'right' as const,
      render: (_: any, record: OrderBatch) => (
        <Space size="small" wrap>
          <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => handleViewDetail(record)}>
            详情
          </Button>
          {record.status === ShipmentStatus.PENDING && (
            <Button type="link" size="small" onClick={() => handleStatusChange(record, ShipmentStatus.SHIPPED)}>
              标记发货
            </Button>
          )}
          {record.status === ShipmentStatus.SHIPPED && (
            <Button type="link" size="small" onClick={() => handleStatusChange(record, ShipmentStatus.IN_TRANSIT)}>
              标记运输
            </Button>
          )}
          {record.status === ShipmentStatus.IN_TRANSIT && (
            <Button type="link" size="small" onClick={() => handleStatusChange(record, ShipmentStatus.DELIVERED)}>
              标记送达
            </Button>
          )}
          {record.status === ShipmentStatus.PENDING && (
            <Button
              type="link"
              size="small"
              danger
              icon={<DeleteOutlined />}
              onClick={() => handleDelete(record)}
            >
              删除
            </Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <Form
          form={searchForm}
          layout="inline"
          onFinish={() => refetch()}
        >
          <Form.Item name="batchNo" label="批次号">
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item name="orderId" label="订单号">
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item name="status" label="状态">
            <Select placeholder="全部" allowClear style={{ width: 120 }}>
              <Select.Option value="pending">待发货</Select.Option>
              <Select.Option value="shipped">已发货</Select.Option>
              <Select.Option value="in_transit">运输中</Select.Option>
              <Select.Option value="delivered">已送达</Select.Option>
            </Select>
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

        <Button icon={<PlusOutlined />} type="primary" onClick={handleCreate}>
          新建批次
        </Button>
      </div>

      <QueryDataTable
        columns={columns}
        queryKey={['batches']}
        queryFn={(params: ListParams) => getBatchesApi(params)}
        rowKey="id"
        loading={isLoading}
      />

      <Modal
        title="新建分批发货"
        open={createModalVisible}
        onCancel={() => setCreateModalVisible(false)}
        footer={null}
        width={600}
      >
        <Form
          form={createForm}
          layout="vertical"
          onFinish={handleCreateSubmit}
        >
          <Form.Item name="orderId" label="订单ID" rules={[{ required: true }]}>
            <Input placeholder="请输入订单ID" />
          </Form.Item>
          <Form.Item name="itemIds" label="商品ID列表" rules={[{ required: true }]}>
            <Input.TextArea rows={3} placeholder="请输入商品ID，多个用逗号分隔" />
          </Form.Item>
          <Form.Item name="estimatedShipDate" label="预计发货日期" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={createMutation.isPending}>
                创建
              </Button>
              <Button onClick={() => setCreateModalVisible(false)}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      <Drawer
        title="批次详情"
        placement="right"
        width={720}
        open={detailVisible}
        onClose={() => setDetailVisible(false)}
      >
        {selectedBatch && (
          <div>
            <Descriptions title="批次信息" bordered column={2} size="small">
              <Descriptions.Item label="批次号">{selectedBatch.batchNo}</Descriptions.Item>
              <Descriptions.Item label="关联订单">{selectedBatch.orderId}</Descriptions.Item>
              <Descriptions.Item label="商品总数">{selectedBatch.totalItems}</Descriptions.Item>
              <Descriptions.Item label="已发货">{selectedBatch.shippedItems}</Descriptions.Item>
              <Descriptions.Item label="发货进度">
                <Progress percent={getProgressPercent(selectedBatch)} size="small" />
              </Descriptions.Item>
              <Descriptions.Item label="状态">
                <ShipmentStatusBadge status={selectedBatch.status} />
              </Descriptions.Item>
              <Descriptions.Item label="预计发货">{selectedBatch.estimatedShipDate}</Descriptions.Item>
              <Descriptions.Item label="实际发货">{selectedBatch.actualShipDate || '-'}</Descriptions.Item>
            </Descriptions>

            {orderDetail && (
              <div style={{ marginTop: 16 }}>
                <h4>订单概览</h4>
                <Descriptions bordered column={2} size="small">
                  <Descriptions.Item label="订单号">{orderDetail.orderNo}</Descriptions.Item>
                  <Descriptions.Item label="员工">{orderDetail.employeeName}</Descriptions.Item>
                  <Descriptions.Item label="模板">{orderDetail.templateName}</Descriptions.Item>
                  <Descriptions.Item label="金额">¥{orderDetail.totalAmount.toFixed(2)}</Descriptions.Item>
                </Descriptions>
              </div>
            )}

            <div style={{ marginTop: 16 }}>
              <h4>批次商品</h4>
              <Table
                dataSource={selectedBatch.items}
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
    </div>
  );
};

export default BatchList;
