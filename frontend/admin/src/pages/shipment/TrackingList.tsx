import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Table, Button, Space, Form, Input, Select, message, Tag, Drawer, Descriptions, Timeline, Card, Row, Col, Statistic } from 'antd';
import { SearchOutlined, SyncOutlined, EnvironmentOutlined, TruckOutlined, CheckCircleOutlined, ClockCircleOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { QueryDataTable } from '@/components/DataTable';
import { ShipmentStatusBadge } from '@/components/StatusBadge';
import { PrivacyName } from '@/components/PrivacyMask';
import { getTrackingListApi, getTrackingInfoApi, refreshTrackingInfoApi, getShipmentStatisticsApi } from '@/api';
import { Shipment, ShipmentStatus, TrackingRecord } from '@/types';
import { ListParams } from '@/types/api';

const TrackingList: React.FC = () => {
  const [searchForm] = Form.useForm();
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(null);
  const [trackingRecords, setTrackingRecords] = useState<TrackingRecord[]>([]);

  const { data: statsData } = useQuery({
    queryKey: ['shipmentStats'],
    queryFn: () => getShipmentStatisticsApi(),
  });

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['trackingList'],
    queryFn: () => getTrackingListApi({ page: 1, pageSize: 20 }),
  });

  const { data: trackingData, refetch: refetchTracking, isFetching: isRefreshing } = useQuery({
    queryKey: ['trackingInfo', selectedShipment?.id],
    queryFn: () => selectedShipment ? getTrackingInfoApi(selectedShipment.id) : [],
    enabled: !!selectedShipment,
  });

  React.useEffect(() => {
    if (trackingData) {
      setTrackingRecords(trackingData);
    }
  }, [trackingData]);

  const handleViewTracking = async (shipment: Shipment) => {
    setSelectedShipment(shipment);
    setDetailVisible(true);
  };

  const handleRefreshTracking = async () => {
    if (!selectedShipment) return;
    try {
      const data = await refreshTrackingInfoApi(selectedShipment.id);
      setTrackingRecords(data);
      message.success('物流信息已更新');
    } catch {
      message.error('更新失败');
    }
  };

  const getTimelineIcon = (status: string) => {
    switch (status) {
      case 'delivered':
        return <CheckCircleOutlined style={{ color: '#52c41a' }} />;
      case 'in_transit':
        return <TruckOutlined style={{ color: '#1890ff' }} />;
      case 'shipped':
        return <EnvironmentOutlined style={{ color: '#faad14' }} />;
      default:
        return <ClockCircleOutlined style={{ color: '#d9d9d9' }} />;
    }
  };

  const getTimelineColor = (status: string) => {
    switch (status) {
      case 'delivered':
        return 'green';
      case 'in_transit':
        return 'blue';
      case 'shipped':
        return 'gold';
      default:
        return 'gray';
    }
  };

  const columns = [
    {
      title: '发货单号',
      dataIndex: 'shipmentNo',
      key: 'shipmentNo',
      width: 140,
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
      width: 160,
      copyable: true,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: ShipmentStatus) => <ShipmentStatusBadge status={status} />,
    },
    {
      title: '当前位置',
      dataIndex: 'id',
      key: 'currentLocation',
      width: 200,
      render: () => trackingRecords.length > 0 ? trackingRecords[0].location : '-',
    },
    {
      title: '预计送达',
      dataIndex: 'estimatedDeliveryDate',
      key: 'estimatedDeliveryDate',
      width: 120,
      render: (date: string) => date || '-',
    },
    {
      title: '操作',
      key: 'actions',
      width: 120,
      fixed: 'right' as const,
      render: (_: any, record: Shipment) => (
        <Button
          type="link"
          size="small"
          onClick={() => handleViewTracking(record)}
        >
          查看轨迹
        </Button>
      ),
    },
  ];

  return (
    <div>
      {statsData && (
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col span={4}>
            <Card size="small">
              <Statistic title="总发货单" value={statsData.total} />
            </Card>
          </Col>
          <Col span={4}>
            <Card size="small">
              <Statistic title="待发货" value={statsData.pending} valueStyle={{ color: '#faad14' }} />
            </Card>
          </Col>
          <Col span={4}>
            <Card size="small">
              <Statistic title="已发货" value={statsData.shipped} valueStyle={{ color: '#1890ff' }} />
            </Card>
          </Col>
          <Col span={4}>
            <Card size="small">
              <Statistic title="运输中" value={statsData.inTransit} valueStyle={{ color: '#722ed1' }} />
            </Card>
          </Col>
          <Col span={4}>
            <Card size="small">
              <Statistic title="已送达" value={statsData.delivered} valueStyle={{ color: '#52c41a' }} />
            </Card>
          </Col>
          <Col span={4}>
            <Card size="small">
              <Statistic title="已退回" value={statsData.returned} valueStyle={{ color: '#ff4d4f' }} />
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
        <Form.Item name="shipmentNo" label="发货单号">
          <Input placeholder="请输入" allowClear />
        </Form.Item>
        <Form.Item name="trackingNo" label="物流单号">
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

      <QueryDataTable
        columns={columns}
        queryKey={['trackingList']}
        queryFn={(params: ListParams) => getTrackingListApi(params)}
        rowKey="id"
        loading={isLoading}
        scroll={{ x: 1100 }}
      />

      <Drawer
        title="物流轨迹"
        placement="right"
        width={600}
        open={detailVisible}
        onClose={() => setDetailVisible(false)}
        extra={
          <Button
            type="primary"
            icon={<SyncOutlined spin={isRefreshing} />}
            onClick={handleRefreshTracking}
            size="small"
          >
            刷新物流
          </Button>
        }
      >
        {selectedShipment && (
          <div>
            <Descriptions title="物流信息" bordered column={2} size="small" style={{ marginBottom: 16 }}>
              <Descriptions.Item label="发货单号">{selectedShipment.shipmentNo}</Descriptions.Item>
              <Descriptions.Item label="物流公司">{selectedShipment.carrier}</Descriptions.Item>
              <Descriptions.Item label="物流单号" span={2}>
                <span style={{ fontFamily: 'monospace' }}>{selectedShipment.trackingNo}</span>
              </Descriptions.Item>
              <Descriptions.Item label="当前状态">
                <ShipmentStatusBadge status={selectedShipment.status} />
              </Descriptions.Item>
              <Descriptions.Item label="预计送达">
                {selectedShipment.estimatedDeliveryDate || '-'}
              </Descriptions.Item>
            </Descriptions>

            <Card title="物流轨迹" size="small">
              {trackingRecords.length > 0 ? (
                <Timeline
                  mode="left"
                  items={trackingRecords.map((record, index) => ({
                    color: index === 0 ? getTimelineColor(selectedShipment.status) : 'gray',
                    dot: index === 0 ? getTimelineIcon(selectedShipment.status) : undefined,
                    children: (
                      <div style={{ paddingBottom: 8 }}>
                        <div style={{ fontWeight: index === 0 ? 'bold' : 'normal' }}>
                          {record.description}
                        </div>
                        <div style={{ color: '#999', fontSize: 12 }}>
                          <EnvironmentOutlined style={{ marginRight: 4 }} />
                          {record.location}
                        </div>
                        <div style={{ color: '#999', fontSize: 12 }}>
                          {dayjs(record.timestamp).format('YYYY-MM-DD HH:mm:ss')}
                        </div>
                      </div>
                    ),
                  }))}
                />
              ) : (
                <div style={{ textAlign: 'center', padding: '40px 0', color: '#999' }}>
                  <TruckOutlined style={{ fontSize: 32, marginBottom: 8 }} />
                  <p>暂无物流轨迹信息</p>
                  <Button type="primary" size="small" onClick={handleRefreshTracking}>
                    刷新物流
                  </Button>
                </div>
              )}
            </Card>
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default TrackingList;
