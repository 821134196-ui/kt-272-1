import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Table, Button, Space, Modal, Form, Select, DatePicker, message, Tag, Drawer, Descriptions, Row, Col, Statistic, Card, Progress } from 'antd';
import { SearchOutlined, DownloadOutlined, CheckCircleOutlined, FileSyncOutlined, BarChartOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { QueryDataTable } from '@/components/DataTable';
import { getReconciliationsApi, generateReconciliationApi, confirmReconciliationApi, exportReconciliationApi } from '@/api';
import type { Reconciliation } from '@/types';
import { ListParams } from '@/types/api';

const Reconciliation: React.FC = () => {
  const queryClient = useQueryClient();
  const [searchForm] = Form.useForm();
  const [generateModalVisible, setGenerateModalVisible] = useState(false);
  const [generateForm] = Form.useForm();
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedReconciliation, setSelectedReconciliation] = useState<Reconciliation | null>(null);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['reconciliations'],
    queryFn: () => getReconciliationsApi({ page: 1, pageSize: 20 }),
  });

  const generateMutation = useMutation({
    mutationFn: ({ year, month }: { year: number; month: number }) =>
      generateReconciliationApi(year, month),
    onSuccess: () => {
      message.success('对账生成成功');
      setGenerateModalVisible(false);
      queryClient.invalidateQueries({ queryKey: ['reconciliations'] });
    },
    onError: () => {
      message.error('生成失败');
    },
  });

  const confirmMutation = useMutation({
    mutationFn: (id: string) => confirmReconciliationApi(id),
    onSuccess: () => {
      message.success('对账确认成功');
      queryClient.invalidateQueries({ queryKey: ['reconciliations'] });
    },
    onError: () => {
      message.error('确认失败');
    },
  });

  const handleGenerate = () => {
    generateForm.resetFields();
    setGenerateModalVisible(true);
  };

  const handleGenerateSubmit = (values: any) => {
    const date = values.month;
    generateMutation.mutate({
      year: date.year(),
      month: date.month() + 1,
    });
  };

  const handleViewDetail = (reconciliation: Reconciliation) => {
    setSelectedReconciliation(reconciliation);
    setDetailVisible(true);
  };

  const handleConfirm = (reconciliation: Reconciliation) => {
    Modal.confirm({
      title: '确认对账',
      content: `确定要确认 ${reconciliation.period} 的对账吗？确认后将无法修改。`,
      onOk: () => confirmMutation.mutate(reconciliation.id),
    });
  };

  const handleExport = async (id: string) => {
    try {
      await exportReconciliationApi(id);
      message.success('导出成功');
    } catch {
      message.error('导出失败');
    }
  };

  const getCompletionRate = (record: Reconciliation) => {
    if (record.invoicesIssued === 0) return 0;
    return Math.round((record.invoicesPaid / record.invoicesIssued) * 100);
  };

  const columns = [
    {
      title: '账期',
      dataIndex: 'period',
      key: 'period',
      width: 140,
      render: (text: string) => (
        <Space>
          <BarChartOutlined />
          <strong>{text}</strong>
        </Space>
      ),
    },
    {
      title: '订单数',
      dataIndex: 'totalOrders',
      key: 'totalOrders',
      width: 100,
      render: (val: number) => <Tag color="blue">{val} 笔</Tag>,
    },
    {
      title: '总金额',
      dataIndex: 'totalAmount',
      key: 'totalAmount',
      width: 120,
      render: (val: number) => <span>¥{val.toFixed(2)}</span>,
    },
    {
      title: '总成本',
      dataIndex: 'totalCost',
      key: 'totalCost',
      width: 120,
      render: (val: number) => <span style={{ color: '#fa8c16' }}>¥{val.toFixed(2)}</span>,
    },
    {
      title: '总利润',
      dataIndex: 'totalProfit',
      key: 'totalProfit',
      width: 120,
      render: (val: number) => (
        <span style={{ color: val >= 0 ? '#52c41a' : '#ff4d4f', fontWeight: 'bold' }}>
          ¥{val.toFixed(2)}
        </span>
      ),
    },
    {
      title: '已开票',
      dataIndex: 'invoicesIssued',
      key: 'invoicesIssued',
      width: 100,
      render: (val: number) => <Tag color="geekblue">{val} 张</Tag>,
    },
    {
      title: '已付款',
      dataIndex: 'invoicesPaid',
      key: 'invoicesPaid',
      width: 100,
      render: (val: number) => <Tag color="green">{val} 张</Tag>,
    },
    {
      title: '完成率',
      key: 'completionRate',
      width: 180,
      render: (_: any, record: Reconciliation) => (
        <Progress percent={getCompletionRate(record)} size="small" />
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => (
        status === 'completed' ? <Tag color="green">已确认</Tag> : <Tag color="orange">待确认</Tag>
      ),
    },
    {
      title: '操作',
      key: 'actions',
      width: 220,
      fixed: 'right' as const,
      render: (_: any, record: Reconciliation) => (
        <Space size="small" wrap>
          <Button type="link" size="small" onClick={() => handleViewDetail(record)}>
            详情
          </Button>
          {record.status === 'pending' && (
            <Button
              type="link"
              size="small"
              icon={<CheckCircleOutlined />}
              style={{ color: '#52c41a' }}
              onClick={() => handleConfirm(record)}
            >
              确认对账
            </Button>
          )}
          <Button
            type="link"
            size="small"
            icon={<DownloadOutlined />}
            onClick={() => handleExport(record.id)}
          >
            导出
          </Button>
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
          <Form.Item name="year" label="年份">
            <Select placeholder="全部" allowClear style={{ width: 100 }}>
              {[2023, 2024, 2025, 2026].map((year) => (
                <Select.Option key={year} value={year}>{year}年</Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="month" label="月份">
            <Select placeholder="全部" allowClear style={{ width: 100 }}>
              {Array.from({ length: 12 }, (_, i) => i + 1).map((month) => (
                <Select.Option key={month} value={month}>{month}月</Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="status" label="状态">
            <Select placeholder="全部" allowClear style={{ width: 120 }}>
              <Select.Option value="pending">待确认</Select.Option>
              <Select.Option value="completed">已确认</Select.Option>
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

        <Button icon={<FileSyncOutlined />} type="primary" onClick={handleGenerate}>
          生成对账
        </Button>
      </div>

      <QueryDataTable
        columns={columns}
        queryKey={['reconciliations']}
        queryFn={(params: ListParams) => getReconciliationsApi(params)}
        rowKey="id"
        loading={isLoading}
        scroll={{ x: 1200 }}
      />

      <Modal
        title="生成对账"
        open={generateModalVisible}
        onCancel={() => setGenerateModalVisible(false)}
        footer={null}
        width={400}
      >
        <Form
          form={generateForm}
          layout="vertical"
          onFinish={handleGenerateSubmit}
        >
          <Form.Item name="month" label="选择账期" rules={[{ required: true, message: '请选择账期' }]}>
            <DatePicker.MonthPicker style={{ width: '100%' }} placeholder="请选择月份" />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={generateMutation.isPending}>
                生成
              </Button>
              <Button onClick={() => setGenerateModalVisible(false)}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      <Drawer
        title="对账详情"
        placement="right"
        width={600}
        open={detailVisible}
        onClose={() => setDetailVisible(false)}
      >
        {selectedReconciliation && (
          <div>
            <Descriptions title="基本信息" bordered column={2} size="small">
              <Descriptions.Item label="账期">{selectedReconciliation.period}</Descriptions.Item>
              <Descriptions.Item label="状态">
                {selectedReconciliation.status === 'completed' ? (
                  <Tag color="green">已确认</Tag>
                ) : (
                  <Tag color="orange">待确认</Tag>
                )}
              </Descriptions.Item>
              <Descriptions.Item label="订单数">{selectedReconciliation.totalOrders} 笔</Descriptions.Item>
              <Descriptions.Item label="完成率">
                <Progress percent={getCompletionRate(selectedReconciliation)} size="small" />
              </Descriptions.Item>
            </Descriptions>

            <Card title="财务汇总" size="small" style={{ marginTop: 16 }}>
              <Row gutter={16}>
                <Col span={8}>
                  <Statistic title="总金额" value={selectedReconciliation.totalAmount} precision={2} prefix="¥" />
                </Col>
                <Col span={8}>
                  <Statistic title="总成本" value={selectedReconciliation.totalCost} precision={2} prefix="¥" valueStyle={{ color: '#fa8c16' }} />
                </Col>
                <Col span={8}>
                  <Statistic title="总利润" value={selectedReconciliation.totalProfit} precision={2} prefix="¥" valueStyle={{ color: '#52c41a' }} />
                </Col>
              </Row>
            </Card>

            <Card title="发票进度" size="small" style={{ marginTop: 16 }}>
              <Row gutter={16}>
                <Col span={12}>
                  <Statistic title="已开票" value={selectedReconciliation.invoicesIssued} suffix="张" />
                </Col>
                <Col span={12}>
                  <Statistic title="已付款" value={selectedReconciliation.invoicesPaid} suffix="张" valueStyle={{ color: '#52c41a' }} />
                </Col>
              </Row>
            </Card>

            <Space style={{ marginTop: 16 }} wrap>
              {selectedReconciliation.status === 'pending' && (
                <Button type="primary" icon={<CheckCircleOutlined />} onClick={() => handleConfirm(selectedReconciliation)}>
                  确认对账
                </Button>
              )}
              <Button icon={<DownloadOutlined />} onClick={() => handleExport(selectedReconciliation.id)}>
                导出对账单
              </Button>
            </Space>
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default Reconciliation;
