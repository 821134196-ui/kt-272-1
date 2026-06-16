import { Row, Col, Card, Statistic, DatePicker } from 'antd';
import {
  ShoppingOutlined,
  CheckCircleOutlined,
  TruckOutlined,
  CustomerServiceOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined
} from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import dayjs from 'dayjs';
import {
  getDashboardStatsApi,
  getOrderTrendApi,
  getShipmentTrendApi,
  getDepartmentStatsApi,
  getCategoryStatsApi
} from '@/api';
import { BudgetProgress } from '@/components/ProgressBar';

export default function Dashboard() {
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs]>([
    dayjs().subtract(30, 'day'),
    dayjs()
  ]);

  const { data: stats } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: getDashboardStatsApi
  });

  const { data: orderTrend } = useQuery({
    queryKey: ['order-trend', dateRange],
    queryFn: () => getOrderTrendApi(30)
  });

  const { data: shipmentTrend } = useQuery({
    queryKey: ['shipment-trend', dateRange],
    queryFn: () => getShipmentTrendApi(30)
  });

  const { data: departmentStats } = useQuery({
    queryKey: ['department-stats'],
    queryFn: getDepartmentStatsApi
  });

  const { data: categoryStats } = useQuery({
    queryKey: ['category-stats'],
    queryFn: getCategoryStatsApi
  });

  const lineChartOption = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['订单数', '发货数']
    },
    xAxis: {
      type: 'category',
      data: orderTrend?.xAxis || []
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '订单数',
        type: 'line',
        smooth: true,
        data: orderTrend?.series?.[0]?.data || [],
        itemStyle: { color: '#1890ff' },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(24, 144, 255, 0.3)' },
              { offset: 1, color: 'rgba(24, 144, 255, 0.05)' }
            ]
          }
        }
      },
      {
        name: '发货数',
        type: 'line',
        smooth: true,
        data: shipmentTrend?.series?.[0]?.data || [],
        itemStyle: { color: '#52c41a' },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(82, 196, 26, 0.3)' },
              { offset: 1, color: 'rgba(82, 196, 26, 0.05)' }
            ]
          }
        }
      }
    ]
  };

  const pieChartOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '部门订单分布',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 20,
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: (departmentStats?.series?.[0]?.data || []).map((value, index) => ({
          value,
          name: departmentStats?.xAxis?.[index] || ''
        }))
      }
    ]
  };

  const barChartOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    xAxis: {
      type: 'category',
      data: categoryStats?.xAxis || []
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '商品类别分布',
        type: 'bar',
        data: categoryStats?.series?.[0]?.data || [],
        itemStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: '#1890ff' },
              { offset: 1, color: '#722ed1' }
            ]
          }
        }
      }
    ]
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
        <h2 style={{ margin: 0 }}>数据概览</h2>
        <DatePicker.RangePicker
          value={dateRange}
          onChange={setDateRange as any}
        />
      </div>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="订单总数"
              value={stats?.totalOrders || 0}
              prefix={<ShoppingOutlined />}
              suffix={
                <span style={{ fontSize: 14, color: (stats?.totalOrdersGrowth ?? 0) >= 0 ? '#52c41a' : '#f5222d' }}>
                  {(stats?.totalOrdersGrowth ?? 0) >= 0 ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
                  {Math.abs(stats?.totalOrdersGrowth || 0)}%
                </span>
              }
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="待审批"
              value={stats?.pendingApprovals || 0}
              prefix={<CheckCircleOutlined />}
              suffix={
                <span style={{ fontSize: 14, color: (stats?.pendingApprovalsGrowth ?? 0) >= 0 ? '#f5222d' : '#52c41a' }}>
                  {(stats?.pendingApprovalsGrowth ?? 0) >= 0 ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
                  {Math.abs(stats?.pendingApprovalsGrowth || 0)}%
                </span>
              }
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="发货总数"
              value={stats?.totalShipments || 0}
              prefix={<TruckOutlined />}
              suffix={
                <span style={{ fontSize: 14, color: (stats?.totalShipmentsGrowth ?? 0) >= 0 ? '#52c41a' : '#f5222d' }}>
                  {(stats?.totalShipmentsGrowth ?? 0) >= 0 ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
                  {Math.abs(stats?.totalShipmentsGrowth || 0)}%
                </span>
              }
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="售后申请"
              value={stats?.totalAfterSales || 0}
              prefix={<CustomerServiceOutlined />}
              suffix={
                <span style={{ fontSize: 14, color: (stats?.totalAfterSalesGrowth ?? 0) >= 0 ? '#f5222d' : '#52c41a' }}>
                  {(stats?.totalAfterSalesGrowth ?? 0) >= 0 ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
                  {Math.abs(stats?.totalAfterSalesGrowth || 0)}%
                </span>
              }
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <Card title="订单与发货趋势">
            <ReactECharts option={lineChartOption} style={{ height: 350 }} />
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card title="预算使用情况" style={{ marginBottom: 16 }}>
            <BudgetProgress used={stats?.budgetUsed || 0} total={stats?.budgetTotal || 0} />
          </Card>
          <Card title="部门订单分布">
            <ReactECharts option={pieChartOption} style={{ height: 280 }} />
          </Card>
        </Col>
        <Col xs={24}>
          <Card title="商品类别分布">
            <ReactECharts option={barChartOption} style={{ height: 300 }} />
          </Card>
        </Col>
      </Row>
    </div>
  );
}
