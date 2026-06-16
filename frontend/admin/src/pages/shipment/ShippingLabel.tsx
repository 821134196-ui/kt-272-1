import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Table, Button, Space, Card, Form, Input, Select, message, Tag, Row, Col, Descriptions, Empty } from 'antd';
import { SearchOutlined, PrinterOutlined, DownloadOutlined, FileSearchOutlined, BarcodeOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { QueryDataTable } from '@/components/DataTable';
import { ShipmentStatusBadge } from '@/components/StatusBadge';
import { PrivacyName, PrivacyPhone, PrivacyAddress } from '@/components/PrivacyMask';
import { getShipmentsApi, generateShippingLabelApi, printShippingLabelApi, downloadContractApi, getOrderApi } from '@/api';
import { Shipment, ShipmentStatus } from '@/types';
import { ListParams } from '@/types/api';

const ShippingLabel: React.FC = () => {
  const queryClient = useQueryClient();
  const [searchForm] = Form.useForm();
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(null);
  const [labelData, setLabelData] = useState<{ url: string; labelNo: string } | null>(null);
  const [orderDetail, setOrderDetail] = useState<any>(null);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['shipmentsForLabel'],
    queryFn: () => getShipmentsApi({ page: 1, pageSize: 20 }),
  });

  const { data: orderData } = useQuery({
    queryKey: ['orderForLabel', selectedShipment?.orderId],
    queryFn: () => selectedShipment ? getOrderApi(selectedShipment.orderId) : null,
    enabled: !!selectedShipment,
  });

  React.useEffect(() => {
    if (orderData) {
      setOrderDetail(orderData);
    }
  }, [orderData]);

  const generateMutation = useMutation({
    mutationFn: (id: string) => generateShippingLabelApi(id),
    onSuccess: (data) => {
      message.success(`物流单生成成功：${data.labelNo}`);
      setLabelData(data);
      queryClient.invalidateQueries({ queryKey: ['shipmentsForLabel'] });
    },
    onError: () => {
      message.error('物流单生成失败');
    },
  });

  const handleGenerate = (shipment: Shipment) => {
    setSelectedShipment(shipment);
    generateMutation.mutate(shipment.id);
  };

  const handlePrint = async (id: string) => {
    try {
      await printShippingLabelApi(id);
      message.success('正在打印物流单...');
    } catch {
      message.error('打印失败');
    }
  };

  const handleSelectShipment = (shipment: Shipment) => {
    setSelectedShipment(shipment);
    if (shipment.shippingLabel) {
      setLabelData({ url: shipment.shippingLabel, labelNo: shipment.shipmentNo });
    } else {
      setLabelData(null);
    }
  };

  const columns = [
    {
      title: '发货单号',
      dataIndex: 'shipmentNo',
      key: 'shipmentNo',
      width: 140,
      render: (text: string, record: Shipment) => (
        <Button type="link" onClick={() => handleSelectShipment(record)}>
          {text}
        </Button>
      ),
    },
    {
      title: '关联订单',
      dataIndex: 'orderId',
      key: 'orderId',
      width: 140,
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
      width: 140,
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
      title: '物流单',
      dataIndex: 'shippingLabel',
      key: 'shippingLabel',
      width: 100,
      render: (val: string) => val ? <Tag color="green">已生成</Tag> : <Tag color="orange">未生成</Tag>,
    },
    {
      title: '操作',
      key: 'actions',
      width: 200,
      fixed: 'right' as const,
      render: (_: any, record: Shipment) => (
        <Space size="small">
          {!record.shippingLabel ? (
            <Button
              type="primary"
              size="small"
              icon={<BarcodeOutlined />}
              onClick={() => handleGenerate(record)}
              loading={generateMutation.isPending}
            >
              生成物流单
            </Button>
          ) : (
            <Button
              type="link"
              size="small"
              icon={<PrinterOutlined />}
              onClick={() => handlePrint(record.id)}
            >
              打印
            </Button>
          )}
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
        <Form.Item name="shipmentNo" label="发货单号">
          <Input placeholder="请输入" allowClear />
        </Form.Item>
        <Form.Item name="orderId" label="订单号">
          <Input placeholder="请输入" allowClear />
        </Form.Item>
        <Form.Item name="carrier" label="物流公司">
          <Select placeholder="全部" allowClear style={{ width: 120 }}>
            <Select.Option value="sf">顺丰速运</Select.Option>
            <Select.Option value="jd">京东物流</Select.Option>
            <Select.Option value="zt">中通快递</Select.Option>
            <Select.Option value="yt">圆通速递</Select.Option>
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

      <Row gutter={16}>
        <Col span={14}>
          <Card title="发货单列表" size="small">
            <QueryDataTable
              columns={columns}
              queryKey={['shipmentsForLabel']}
              queryFn={(params: ListParams) => getShipmentsApi(params)}
              rowKey="id"
              loading={isLoading}
              scroll={{ x: 900 }}
            />
          </Card>
        </Col>
        <Col span={10}>
          <Card title="物流单预览" size="small">
            {!selectedShipment ? (
              <Empty description="请选择发货单" image={<FileSearchOutlined style={{ fontSize: 48, color: '#d9d9d9' }} />} />
            ) : (
              <div>
                {labelData ? (
                  <div>
                    <Card size="small" style={{ marginBottom: 12, background: '#fafafa' }}>
                      <div style={{ textAlign: 'center', marginBottom: 12 }}>
                        <BarcodeOutlined style={{ fontSize: 32, color: '#1890ff' }} />
                        <div style={{ fontSize: 18, fontWeight: 'bold', marginTop: 8 }}>
                          {labelData.labelNo}
                        </div>
                      </div>
                      <Descriptions column={1} size="small" bordered>
                        <Descriptions.Item label="物流公司">{selectedShipment.carrier}</Descriptions.Item>
                        <Descriptions.Item label="物流单号">{selectedShipment.trackingNo || '-'}</Descriptions.Item>
                        <Descriptions.Item label="发货单号">{selectedShipment.shipmentNo}</Descriptions.Item>
                      </Descriptions>
                    </Card>

                    {orderDetail && (
                      <div style={{ marginBottom: 12 }}>
                        <h4 style={{ marginBottom: 8 }}>收货信息</h4>
                        <Descriptions column={1} size="small" bordered>
                          <Descriptions.Item label="收货人">
                            <PrivacyName value={orderDetail.address?.name || ''} />
                          </Descriptions.Item>
                          <Descriptions.Item label="联系电话">
                            <PrivacyPhone value={orderDetail.address?.phone || ''} />
                          </Descriptions.Item>
                          <Descriptions.Item label="收货地址">
                            <PrivacyAddress
                              province={orderDetail.address?.province}
                              city={orderDetail.address?.city}
                              district={orderDetail.address?.district}
                              address={orderDetail.address?.address}
                            />
                          </Descriptions.Item>
                        </Descriptions>
                      </div>
                    )}

                    <Space wrap>
                      <Button type="primary" icon={<PrinterOutlined />} onClick={() => handlePrint(selectedShipment.id)} block>
                        打印物流单
                      </Button>
                      <Button icon={<DownloadOutlined />} block>
                        下载PDF
                      </Button>
                    </Space>
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: '40px 0' }}>
                    <BarcodeOutlined style={{ fontSize: 48, color: '#d9d9d9', marginBottom: 16 }} />
                    <p style={{ color: '#999', marginBottom: 16 }}>该发货单尚未生成物流单</p>
                    <Button
                      type="primary"
                      icon={<BarcodeOutlined />}
                      onClick={() => handleGenerate(selectedShipment)}
                      loading={generateMutation.isPending}
                    >
                      生成物流单
                    </Button>
                  </div>
                )}
              </div>
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default ShippingLabel;
