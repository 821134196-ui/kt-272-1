import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button, Space, Form, Input, DatePicker, Drawer, Descriptions, Image, Card } from 'antd';
import { SearchOutlined, EyeOutlined, FileTextOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { QueryDataTable } from '@/components/DataTable';
import { PrivacyName } from '@/components/PrivacyMask';
import { getSignOffListApi, getSignOffApi } from '@/api';
import { SignOffRecord } from '@/types';
import { ListParams } from '@/types/api';

const SignOffList: React.FC = () => {
  const [searchForm] = Form.useForm();
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedSignOff, setSelectedSignOff] = useState<SignOffRecord | null>(null);
  const [signOffDetail, setSignOffDetail] = useState<SignOffRecord | null>(null);

  const { isLoading, refetch } = useQuery({
    queryKey: ['signOffList'],
    queryFn: () => getSignOffListApi({ page: 1, pageSize: 20 }),
  });

  const { data: detailData } = useQuery({
    queryKey: ['signOff', selectedSignOff?.id],
    queryFn: () => selectedSignOff ? getSignOffApi(selectedSignOff.id) : null,
    enabled: !!selectedSignOff,
  });

  React.useEffect(() => {
    if (detailData) {
      setSignOffDetail(detailData);
    }
  }, [detailData]);

  const handleViewDetail = async (signOff: SignOffRecord) => {
    setSelectedSignOff(signOff);
    setDetailVisible(true);
  };

  const columns = [
    {
      title: '签收记录ID',
      dataIndex: 'id',
      key: 'id',
      width: 180,
      render: (text: string) => (
        <Space>
          <FileTextOutlined />
          {text}
        </Space>
      ),
    },
    {
      title: '关联售后',
      dataIndex: 'afterSalesId',
      key: 'afterSalesId',
      width: 180,
    },
    {
      title: '关联订单',
      dataIndex: 'orderId',
      key: 'orderId',
      width: 180,
    },
    {
      title: '签收人',
      dataIndex: 'employeeName',
      key: 'employeeName',
      width: 120,
      render: (name: string) => <PrivacyName value={name} />,
    },
    {
      title: '签收时间',
      dataIndex: 'signedAt',
      key: 'signedAt',
      width: 180,
      render: (date: string) => dayjs(date).format('YYYY-MM-DD HH:mm:ss'),
      sorter: (a: SignOffRecord, b: SignOffRecord) =>
        dayjs(a.signedAt).valueOf() - dayjs(b.signedAt).valueOf(),
    },
    {
      title: '备注',
      dataIndex: 'remark',
      key: 'remark',
      ellipsis: true,
      render: (text: string) => text || '-',
    },
    {
      title: '操作',
      key: 'actions',
      width: 100,
      fixed: 'right' as const,
      render: (_: any, record: SignOffRecord) => (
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
        <Form.Item name="afterSalesId" label="售后单号">
          <Input placeholder="请输入" allowClear />
        </Form.Item>
        <Form.Item name="orderId" label="订单号">
          <Input placeholder="请输入" allowClear />
        </Form.Item>
        <Form.Item name="employeeName" label="签收人">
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
        queryKey={['signOffList']}
        queryFn={(params: ListParams) => getSignOffListApi(params)}
        rowKey="id"
        loading={isLoading}
        scroll={{ x: 1000 }}
      />

      <Drawer
        title="签收记录详情"
        placement="right"
        width={600}
        open={detailVisible}
        onClose={() => setDetailVisible(false)}
      >
        {signOffDetail && (
          <div>
            <Descriptions title="基本信息" bordered column={2} size="small">
              <Descriptions.Item label="记录ID">{signOffDetail.id}</Descriptions.Item>
              <Descriptions.Item label="关联售后">{signOffDetail.afterSalesId}</Descriptions.Item>
              <Descriptions.Item label="关联订单">{signOffDetail.orderId}</Descriptions.Item>
              <Descriptions.Item label="员工ID">{signOffDetail.employeeId}</Descriptions.Item>
              <Descriptions.Item label="签收人" span={2}>
                <PrivacyName value={signOffDetail.employeeName} />
              </Descriptions.Item>
              <Descriptions.Item label="签收时间" span={2}>
                <span style={{ color: '#52c41a', fontWeight: 'bold' }}>
                  {dayjs(signOffDetail.signedAt).format('YYYY-MM-DD HH:mm:ss')}
                </span>
              </Descriptions.Item>
              <Descriptions.Item label="备注" span={2}>
                {signOffDetail.remark || '-'}
              </Descriptions.Item>
            </Descriptions>

            <Card title="电子签名" size="small" style={{ marginTop: 16 }}>
              {signOffDetail.signature ? (
                <div style={{ textAlign: 'center', padding: 20 }}>
                  <Image
                    width={300}
                    src={signOffDetail.signature}
                    alt="电子签名"
                    fallback="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='150' viewBox='0 0 300 150'%3E%3Crect fill='%23f5f5f5' width='300' height='150'/%3E%3Ctext fill='%23999' font-size='14' x='50%25' y='50%25' text-anchor='middle' dy='.3em'%3E签名图片%3C/text%3E%3C/svg%3E"
                  />
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: 40, color: '#999' }}>
                  <FileTextOutlined style={{ fontSize: 32, marginBottom: 8 }} />
                  <p>暂无签名图片</p>
                </div>
              )}
            </Card>
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default SignOffList;
