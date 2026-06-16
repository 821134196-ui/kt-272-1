import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Table, Button, Space, Modal, Form, Input, InputNumber, Select, DatePicker, message, Tag, Drawer, Descriptions, Radio, Row, Col, Statistic, Card } from 'antd';
import { SearchOutlined, DownloadOutlined, PlusOutlined, EyeOutlined, CheckCircleOutlined, FileTextOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { QueryDataTable } from '@/components/DataTable';
import { InvoiceStatusBadge } from '@/components/StatusBadge';
import { getInvoicesApi, createInvoiceApi, updateInvoiceApi, markInvoicePaidApi, downloadInvoiceApi, getFinanceDashboardApi } from '@/api';
import { Invoice, InvoiceStatus } from '@/types';
import { ListParams, CreateInvoiceRequest } from '@/types/api';

const InvoiceList: React.FC = () => {
  const queryClient = useQueryClient();
  const [searchForm] = Form.useForm();
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [createForm] = Form.useForm();
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  const currentDate = dayjs();

  const { data: dashboardData } = useQuery({
    queryKey: ['financeDashboard'],
    queryFn: () => getFinanceDashboardApi(currentDate.year(), currentDate.month() + 1),
  });

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['invoices'],
    queryFn: () => getInvoicesApi({ page: 1, pageSize: 20 }),
  });

  const createMutation = useMutation({
    mutationFn: (data: CreateInvoiceRequest) => createInvoiceApi(data),
    onSuccess: () => {
      message.success('发票创建成功');
      setCreateModalVisible(false);
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
    },
    onError: () => {
      message.error('创建失败');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Invoice> }) =>
      updateInvoiceApi(id, data),
    onSuccess: () => {
      message.success('更新成功');
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
    },
    onError: () => {
      message.error('更新失败');
    },
  });

  const markPaidMutation = useMutation({
    mutationFn: ({ id, paidAt }: { id: string; paidAt: string }) =>
      markInvoicePaidApi(id, paidAt),
    onSuccess: () => {
      message.success('已标记为已付款');
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
    },
    onError: () => {
      message.error('操作失败');
    },
  });

  const handleCreate = () => {
    createForm.resetFields();
    setCreateModalVisible(true);
  };

  const handleCreateSubmit = (values: any) => {
    createMutation.mutate({
      ...values,
      amount: Number(values.amount),
      taxRate: Number(values.taxRate),
      issuedAt: values.issuedAt?.format('YYYY-MM-DD'),
    });
  };

  const handleViewDetail = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setDetailVisible(true);
  };

  const handleMarkPaid = (invoice: Invoice) => {
    Modal.confirm({
      title: '确认付款',
      content: `确定要将发票 ${invoice.invoiceNo} 标记为已付款吗？`,
      onOk: () => markPaidMutation.mutate({ id: invoice.id, paidAt: dayjs().format('YYYY-MM-DD') }),
    });
  };

  const handleDownload = async (id: string) => {
    try {
      await downloadInvoiceApi(id);
      message.success('下载成功');
    } catch {
      message.error('下载失败');
    }
  };

  const columns = [
    {
      title: '发票编号',
      dataIndex: 'invoiceNo',
      key: 'invoiceNo',
      width: 160,
      render: (text: string) => (
        <Space>
          <FileTextOutlined />
          {text}
        </Space>
      ),
    },
    {
      title: '关联订单',
      dataIndex: 'orderId',
      key: 'orderId',
      width: 160,
    },
    {
      title: '发票类型',
      dataIndex: 'type',
      key: 'type',
      width: 100,
      render: (type: string) => (
        <Tag color={type === 'vat' ? 'blue' : 'green'}>
          {type === 'vat' ? '增值税发票' : '普通发票'}
        </Tag>
      ),
    },
    {
      title: '发票抬头',
      dataIndex: 'title',
      key: 'title',
      ellipsis: true,
    },
    {
      title: '开票金额',
      dataIndex: 'amount',
      key: 'amount',
      width: 120,
      render: (val: number) => <span>¥{val.toFixed(2)}</span>,
    },
    {
      title: '税额',
      dataIndex: 'taxAmount',
      key: 'taxAmount',
      width: 100,
      render: (val: number) => <span>¥{val.toFixed(2)}</span>,
    },
    {
      title: '价税合计',
      dataIndex: 'totalAmount',
      key: 'totalAmount',
      width: 120,
      render: (val: number) => <span style={{ fontWeight: 'bold' }}>¥{val.toFixed(2)}</span>,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: InvoiceStatus) => <InvoiceStatusBadge status={status} />,
    },
    {
      title: '开票日期',
      dataIndex: 'issuedAt',
      key: 'issuedAt',
      width: 120,
      render: (date: string) => date || '-',
    },
    {
      title: '操作',
      key: 'actions',
      width: 240,
      fixed: 'right' as const,
      render: (_: any, record: Invoice) => (
        <Space size="small" wrap>
          <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => handleViewDetail(record)}>
            详情
          </Button>
          {record.status === InvoiceStatus.ISSUED && (
            <Button
              type="link"
              size="small"
              icon={<CheckCircleOutlined />}
              style={{ color: '#52c41a' }}
              onClick={() => handleMarkPaid(record)}
            >
              标记付款
            </Button>
          )}
          <Button
            type="link"
            size="small"
            icon={<DownloadOutlined />}
            onClick={() => handleDownload(record.id)}
          >
            下载
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      {dashboardData && (
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col span={6}>
            <Card size="small">
              <Statistic title="本月营收" value={dashboardData.totalRevenue} precision={2} prefix="¥" />
            </Card>
          </Col>
          <Col span={6}>
            <Card size="small">
              <Statistic title="本月成本" value={dashboardData.totalCost} precision={2} prefix="¥" valueStyle={{ color: '#fa8c16' }} />
            </Card>
          </Col>
          <Col span={6}>
            <Card size="small">
              <Statistic title="本月利润" value={dashboardData.totalProfit} precision={2} prefix="¥" valueStyle={{ color: '#52c41a' }} />
            </Card>
          </Col>
          <Col span={6}>
            <Card size="small">
              <Statistic title="已开票/已付款" value={`${dashboardData.invoiceIssued}/${dashboardData.invoicePaid}`} />
            </Card>
          </Col>
        </Row>
      )}

      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <Form
          form={searchForm}
          layout="inline"
          onFinish={() => refetch()}
        >
          <Form.Item name="invoiceNo" label="发票编号">
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item name="orderId" label="订单号">
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item name="status" label="状态">
            <Select placeholder="全部" allowClear style={{ width: 120 }}>
              <Select.Option value="pending">待开票</Select.Option>
              <Select.Option value="issued">已开票</Select.Option>
              <Select.Option value="paid">已付款</Select.Option>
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

        <Button icon={<PlusOutlined />} type="primary" onClick={handleCreate}>
          新建发票
        </Button>
      </div>

      <QueryDataTable
        columns={columns}
        queryKey={['invoices']}
        queryFn={(params: ListParams) => getInvoicesApi(params)}
        rowKey="id"
        loading={isLoading}
        scroll={{ x: 1300 }}
      />

      <Modal
        title="新建发票"
        open={createModalVisible}
        onCancel={() => setCreateModalVisible(false)}
        footer={null}
        width={700}
      >
        <Form
          form={createForm}
          layout="vertical"
          onFinish={handleCreateSubmit}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="orderId" label="关联订单ID" rules={[{ required: true }]}>
                <Input placeholder="请输入订单ID" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="type" label="发票类型" rules={[{ required: true }]} initialValue="vat">
                <Radio.Group>
                  <Radio value="vat">增值税发票</Radio>
                  <Radio value="normal">普通发票</Radio>
                </Radio.Group>
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="title" label="发票抬头" rules={[{ required: true }]}>
                <Input placeholder="请输入发票抬头" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="taxpayerId" label="纳税人识别号" rules={[{ required: true }]}>
                <Input placeholder="请输入纳税人识别号" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="amount" label="开票金额" rules={[{ required: true }]}>
                <InputNumber style={{ width: '100%' }} prefix="¥" min={0} step={0.01} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="taxRate" label="税率" rules={[{ required: true }]} initialValue={0.13}>
                <InputNumber<number> style={{ width: '100%' }} min={0} max={1} step={0.01} suffix="%" formatter={(value) => value ? `${value * 100}` : ''} parser={(value) => value ? parseFloat(value) / 100 : 0} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="issuedAt" label="开票日期">
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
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
        title="发票详情"
        placement="right"
        width={600}
        open={detailVisible}
        onClose={() => setDetailVisible(false)}
      >
        {selectedInvoice && (
          <div>
            <Descriptions title="发票信息" bordered column={2} size="small">
              <Descriptions.Item label="发票编号">{selectedInvoice.invoiceNo}</Descriptions.Item>
              <Descriptions.Item label="关联订单">{selectedInvoice.orderId}</Descriptions.Item>
              <Descriptions.Item label="发票类型">
                <Tag color={selectedInvoice.type === 'vat' ? 'blue' : 'green'}>
                  {selectedInvoice.type === 'vat' ? '增值税发票' : '普通发票'}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="状态">
                <InvoiceStatusBadge status={selectedInvoice.status} />
              </Descriptions.Item>
              <Descriptions.Item label="发票抬头" span={2}>{selectedInvoice.title}</Descriptions.Item>
              <Descriptions.Item label="纳税人识别号" span={2}>{selectedInvoice.taxpayerId}</Descriptions.Item>
              <Descriptions.Item label="开票金额">¥{selectedInvoice.amount.toFixed(2)}</Descriptions.Item>
              <Descriptions.Item label="税率">{(selectedInvoice.taxRate * 100).toFixed(0)}%</Descriptions.Item>
              <Descriptions.Item label="税额">¥{selectedInvoice.taxAmount.toFixed(2)}</Descriptions.Item>
              <Descriptions.Item label="价税合计" style={{ color: '#f5222d', fontWeight: 'bold' }}>
                ¥{selectedInvoice.totalAmount.toFixed(2)}
              </Descriptions.Item>
              <Descriptions.Item label="开票日期">{selectedInvoice.issuedAt || '-'}</Descriptions.Item>
              <Descriptions.Item label="付款日期">{selectedInvoice.paidAt || '-'}</Descriptions.Item>
            </Descriptions>

            <Space style={{ marginTop: 16 }} wrap>
              {selectedInvoice.status === InvoiceStatus.ISSUED && (
                <Button type="primary" icon={<CheckCircleOutlined />} onClick={() => handleMarkPaid(selectedInvoice)}>
                  标记已付款
                </Button>
              )}
              <Button icon={<DownloadOutlined />} onClick={() => handleDownload(selectedInvoice.id)}>
                下载发票
              </Button>
            </Space>
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default InvoiceList;
