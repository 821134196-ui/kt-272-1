import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Table, Button, Space, Modal, Form, Input, Select, DatePicker, message, Tag, Drawer, Descriptions } from 'antd';
import { SearchOutlined, DownloadOutlined, EyeOutlined, PlusOutlined, PrinterOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { QueryDataTable } from '@/components/DataTable';
import { ShipmentStatusBadge } from '@/components/StatusBadge';
import { PrivacyName, PrivacyPhone, PrivacyAddress } from '@/components/PrivacyMask';
import { getShipmentsApi, createShipmentApi, updateShipmentApi, generateShippingLabelApi, printShippingLabelApi, exportShipmentsApi, getCarriersApi } from '@/api';
import { Shipment, ShipmentStatus } from '@/types';
import { ListParams, CreateShipmentRequest } from '@/types/api';

const ShipmentList: React.FC = () => {
  const queryClient = useQueryClient();
  const [searchForm] = Form.useForm();
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [createForm] = Form.useForm();
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(null);

  const { data: carriersData } = useQuery({
    queryKey: ['carriers'],
    queryFn: () => getCarriersApi(),
  });

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['shipments'],
    queryFn: () => getShipmentsApi({ page: 1, pageSize: 20 }),
  });

  const createMutation = useMutation({
    mutationFn: (data: CreateShipmentRequest) => createShipmentApi(data),
    onSuccess: () => {
      message.success('发货单创建成功');
      setCreateModalVisible(false);
      queryClient.invalidateQueries({ queryKey: ['shipments'] });
    },
    onError: () => {
      message.error('创建失败');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Shipment> }) =>
      updateShipmentApi(id, data),
    onSuccess: () => {
      message.success('更新成功');
      queryClient.invalidateQueries({ queryKey: ['shipments'] });
    },
    onError: () => {
      message.error('更新失败');
    },
  });

  const generateLabelMutation = useMutation({
    mutationFn: (id: string) => generateShippingLabelApi(id),
    onSuccess: (data) => {
      message.success(`物流单已生成：${data.labelNo}`);
      queryClient.invalidateQueries({ queryKey: ['shipments'] });
    },
    onError: () => {
      message.error('物流单生成失败');
    },
  });

  const handleCreate = () => {
    createForm.resetFields();
    setCreateModalVisible(true);
  };

  const handleCreateSubmit = (values: any) => {
    createMutation.mutate({
      ...values,
      estimatedDeliveryDate: values.estimatedDeliveryDate?.format('YYYY-MM-DD'),
    });
  };

  const handleViewDetail = (shipment: Shipment) => {
    setSelectedShipment(shipment);
    setDetailVisible(true);
  };

  const handlePrintLabel = async (id: string) => {
    try {
      await printShippingLabelApi(id);
      message.success('正在打印物流单...');
    } catch {
      message.error('打印失败');
    }
  };

  const handleExport = async () => {
    try {
      await exportShipmentsApi();
      message.success('导出成功');
    } catch {
      message.error('导出失败');
    }
  };

  const handleStatusChange = (id: string, status: ShipmentStatus) => {
    updateMutation.mutate({ id, data: { status } });
  };

  const columns = [
    {
      title: '发货单号',
      dataIndex: 'shipmentNo',
      key: 'shipmentNo',
      width: 160,
    },
    {
      title: '关联订单',
      dataIndex: 'orderId',
      key: 'orderId',
      width: 160,
    },
    {
      title: '物流公司',
      dataIndex: 'carrier',
      key: 'carrier',
      width: 100,
    },
    {
      title: '物流单号',
      dataIndex: 'trackingNo',
      key: 'trackingNo',
      width: 160,
      render: (text: string) => text || '-',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: ShipmentStatus) => <ShipmentStatusBadge status={status} />,
    },
    {
      title: '预计送达',
      dataIndex: 'estimatedDeliveryDate',
      key: 'estimatedDeliveryDate',
      width: 120,
      render: (date: string) => date || '-',
    },
    {
      title: '实际送达',
      dataIndex: 'actualDeliveryDate',
      key: 'actualDeliveryDate',
      width: 120,
      render: (date: string) => date || '-',
    },
    {
      title: '创建时间',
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
      render: (_: any, record: Shipment) => (
        <Space size="small" wrap>
          <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => handleViewDetail(record)}>
            详情
          </Button>
          {!record.shippingLabel && (
            <Button
              type="link"
              size="small"
              onClick={() => generateLabelMutation.mutate(record.id)}
              loading={generateLabelMutation.isPending}
            >
              生成物流单
            </Button>
          )}
          {record.shippingLabel && (
            <Button
              type="link"
              size="small"
              icon={<PrinterOutlined />}
              onClick={() => handlePrintLabel(record.id)}
            >
              打印
            </Button>
          )}
          {record.status === ShipmentStatus.PENDING && (
            <Button type="link" size="small" onClick={() => handleStatusChange(record.id, ShipmentStatus.SHIPPED)}>
              标记发货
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
          <Form.Item name="shipmentNo" label="发货单号">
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
              <Select.Option value="returned">已退回</Select.Option>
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

        <Space>
          <Button icon={<PlusOutlined />} type="primary" onClick={handleCreate}>
            新建发货单
          </Button>
          <Button icon={<DownloadOutlined />} onClick={handleExport}>
            导出
          </Button>
        </Space>
      </div>

      <QueryDataTable
        columns={columns}
        queryKey={['shipments']}
        queryFn={(params: ListParams) => getShipmentsApi(params)}
        rowKey="id"
        loading={isLoading}
      />

      <Modal
        title="新建发货单"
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
          <Form.Item name="orderId" label="关联订单ID" rules={[{ required: true }]}>
            <Input placeholder="请输入订单ID" />
          </Form.Item>
          <Form.Item name="batchId" label="批次ID" rules={[{ required: true }]}>
            <Input placeholder="请输入批次ID" />
          </Form.Item>
          <Form.Item name="carrier" label="物流公司" rules={[{ required: true }]}>
            <Select placeholder="请选择物流公司">
              {carriersData?.map((c) => (
                <Select.Option key={c.code} value={c.code}>{c.name}</Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="trackingNo" label="物流单号">
            <Input placeholder="请输入物流单号" />
          </Form.Item>
          <Form.Item name="estimatedDeliveryDate" label="预计送达日期">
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
        title="发货单详情"
        placement="right"
        width={720}
        open={detailVisible}
        onClose={() => setDetailVisible(false)}
      >
        {selectedShipment && (
          <div>
            <Descriptions title="基本信息" bordered column={2} size="small">
              <Descriptions.Item label="发货单号">{selectedShipment.shipmentNo}</Descriptions.Item>
              <Descriptions.Item label="关联订单">{selectedShipment.orderId}</Descriptions.Item>
              <Descriptions.Item label="物流公司">{selectedShipment.carrier}</Descriptions.Item>
              <Descriptions.Item label="物流单号">{selectedShipment.trackingNo || '-'}</Descriptions.Item>
              <Descriptions.Item label="状态">
                <ShipmentStatusBadge status={selectedShipment.status} />
              </Descriptions.Item>
              <Descriptions.Item label="预计送达">{selectedShipment.estimatedDeliveryDate || '-'}</Descriptions.Item>
              <Descriptions.Item label="实际送达">{selectedShipment.actualDeliveryDate || '-'}</Descriptions.Item>
              <Descriptions.Item label="创建时间">
                {dayjs(selectedShipment.createdAt).format('YYYY-MM-DD HH:mm:ss')}
              </Descriptions.Item>
            </Descriptions>

            <div style={{ marginTop: 16 }}>
              <h4>发货商品</h4>
              <Table
                dataSource={selectedShipment.items}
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

export default ShipmentList;
