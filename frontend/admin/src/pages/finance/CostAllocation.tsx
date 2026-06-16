import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button, Space, Form, DatePicker, message, Row, Col, Statistic, Card, Progress, Tooltip, Descriptions } from 'antd';
import { SearchOutlined, DownloadOutlined, FileSyncOutlined, PieChartOutlined, InfoCircleOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import ReactECharts from 'echarts-for-react';
import { getCostAllocationsApi, generateCostAllocationsApi, exportCostAllocationsApi } from '@/api';
import type { CostAllocation as CostAllocationType } from '@/types';

const CostAllocation: React.FC = () => {
  const queryClient = useQueryClient();
  const [searchForm] = Form.useForm();
  const [selectedYear, setSelectedYear] = useState(dayjs().year());
  const [selectedMonth, setSelectedMonth] = useState(dayjs().month() + 1);

  const { data, isLoading } = useQuery({
    queryKey: ['costAllocations', selectedYear, selectedMonth],
    queryFn: () => getCostAllocationsApi(selectedYear, selectedMonth),
  });

  const generateMutation = useMutation({
    mutationFn: () => generateCostAllocationsApi(selectedYear, selectedMonth),
    onSuccess: () => {
      message.success('生成分摊成功');
      queryClient.invalidateQueries({ queryKey: ['costAllocations'] });
    },
    onError: () => message.error('生成分摊失败'),
  });

  const totalCost = data?.reduce((sum, item) => sum + (item.totalAmount || 0), 0) || 0;

  const pieChartOption = {
    tooltip: { trigger: 'item', formatter: '{b}: ¥{c} ({d}%)' },
    legend: { orient: 'vertical', left: 'left' },
    series: [{
      type: 'pie',
      radius: ['40%', '70%'],
      avoidLabelOverlap: false,
      itemStyle: { borderRadius: 10, borderColor: '#fff', borderWidth: 2 },
      label: { show: false, position: 'center' },
      emphasis: { label: { show: true, fontSize: 20, fontWeight: 'bold' } },
      labelLine: { show: false },
      data: data?.map(item => ({
        value: item.totalAmount,
        name: item.departmentName
      })) || []
    }]
  };

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ margin: 0 }}>部门成本分摊</h2>
        <Space>
          <Form form={searchForm} layout="inline">
            <Form.Item name="yearMonth" label="年月">
              <DatePicker.MonthPicker
                value={dayjs(`${selectedYear}-${selectedMonth}`, 'YYYY-MM')}
                onChange={(date) => {
                  if (date) {
                    setSelectedYear(date.year());
                    setSelectedMonth(date.month() + 1);
                  }
                }}
                allowClear={false}
              />
            </Form.Item>
          </Form>
          <Button
            type="primary"
            icon={<FileSyncOutlined />}
            onClick={() => generateMutation.mutate()}
            loading={generateMutation.isPending}
          >
            生成分摊
          </Button>
          <Button
            icon={<DownloadOutlined />}
            onClick={() => exportCostAllocationsApi(selectedYear, selectedMonth)}
          >
            导出报表
          </Button>
        </Space>
      </div>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="总费用"
              value={totalCost}
              prefix="¥"
              precision={2}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="分摊部门数"
              value={data?.length || 0}
              suffix="个"
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="最高部门"
              value={data?.[0]?.departmentName || '-'}
              valueStyle={{ fontSize: 16 }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="分摊周期"
              value={`${selectedYear}年${selectedMonth}月`}
              valueStyle={{ fontSize: 16 }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={8}>
          <Card title="部门占比分布" loading={isLoading}>
            <ReactECharts option={pieChartOption} style={{ height: 350 }} />
          </Card>
        </Col>
        <Col xs={24} lg={16}>
          <Card title="分摊明细" loading={isLoading}>
            {data?.map((item: CostAllocationType) => {
              const percent = totalCost > 0 ? (item.totalAmount || 0) / totalCost * 100 : 0;
              return (
                <div key={item.departmentId} style={{ marginBottom: 16, padding: 16, background: '#fafafa', borderRadius: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <span style={{ fontWeight: 'bold', fontSize: 16 }}>{item.departmentName}</span>
                    <Tooltip title="查看详情">
                      <InfoCircleOutlined style={{ color: '#1890ff', cursor: 'pointer' }} />
                    </Tooltip>
                  </div>
                  <Progress percent={Math.round(percent)} />
                  <Descriptions column={2} size="small" style={{ marginTop: 12 }}>
                    <Descriptions.Item label="订单数量">{item.orderCount} 单</Descriptions.Item>
                    <Descriptions.Item label="礼盒数量">{item.giftboxCount} 份</Descriptions.Item>
                    <Descriptions.Item label="商品成本">¥{item.itemCost?.toFixed(2)}</Descriptions.Item>
                    <Descriptions.Item label="物流成本">¥{item.shippingCost?.toFixed(2)}</Descriptions.Item>
                    <Descriptions.Item label="分摊成本" span={2}>
                      <span style={{ color: '#f5222d', fontWeight: 'bold' }}>¥{item.totalAmount?.toFixed(2)}</span>
                      <span style={{ marginLeft: 8, color: '#999' }}>({percent.toFixed(1)}%)</span>
                    </Descriptions.Item>
                  </Descriptions>
                </div>
              );
            })}
            {(!data || data.length === 0) && !isLoading && (
              <div style={{ textAlign: 'center', padding: 50, color: '#999' }}>
                暂无分摊数据，请先生成分摊
              </div>
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default CostAllocation;
