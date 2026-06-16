import React, { useEffect } from 'react'
import { Row, Col, Card, Statistic, Typography, Space, Tag } from 'antd'
import {
  ShoppingCartOutlined,
  SendOutlined,
  StockOutlined,
  WarningOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined
} from '@ant-design/icons'
import ReactECharts from 'echarts-for-react'
import { useQuery } from '@tanstack/react-query'
import { getDashboardStats } from '@/api/stock'
import { useSupplierStore } from '@/store/useSupplierStore'
import dayjs from 'dayjs'

const { Title, Text } = Typography

const DashboardPage: React.FC = () => {
  const { fetchDashboardStats } = useSupplierStore()

  const { data: stats, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: getDashboardStats,
    refetchInterval: 30000
  })

  useEffect(() => {
    fetchDashboardStats()
  }, [fetchDashboardStats])

  const trendChartOption = {
    title: { text: '月度趋势', left: 'center', textStyle: { fontSize: 14 } },
    tooltip: { trigger: 'axis' },
    legend: { data: ['接单量', '发货量'], bottom: 0 },
    xAxis: {
      type: 'category',
      data: stats?.monthlyData?.map(d => d.month) || []
    },
    yAxis: { type: 'value' },
    series: [
      {
        name: '接单量',
        type: 'line',
        smooth: true,
        data: stats?.monthlyData?.map(d => d.orders) || [],
        itemStyle: { color: '#1890ff' },
        areaStyle: { color: 'rgba(24, 144, 255, 0.1)' }
      },
      {
        name: '发货量',
        type: 'line',
        smooth: true,
        data: stats?.monthlyData?.map(d => d.shipments) || [],
        itemStyle: { color: '#52c41a' },
        areaStyle: { color: 'rgba(82, 196, 26, 0.1)' }
      }
    ],
    grid: { top: 40, bottom: 40, left: 40, right: 20 }
  }

  const pieChartOption = {
    title: { text: '订单状态分布', left: 'center', textStyle: { fontSize: 14 } },
    tooltip: { trigger: 'item' },
    legend: { orient: 'vertical', left: 'left' },
    series: [{
      type: 'pie',
      radius: ['40%', '70%'],
      avoidLabelOverlap: false,
      label: { show: false },
      emphasis: {
        label: { show: true, fontSize: 16, fontWeight: 'bold' }
      },
      data: stats?.orderStatusDistribution?.map(item => ({
        value: item.count,
        name: item.status
      })) || []
    }]
  }

  const statCards = [
    {
      title: '总订单数',
      value: stats?.totalOrders || 0,
      icon: <ShoppingCartOutlined style={{ color: '#1890ff', fontSize: 24 }} />,
      color: '#e6f7ff',
      borderColor: '#91d5ff'
    },
    {
      title: '待接单',
      value: stats?.pendingAccept || 0,
      icon: <ClockCircleOutlined style={{ color: '#fa8c16', fontSize: 24 }} />,
      color: '#fff7e6',
      borderColor: '#ffd591'
    },
    {
      title: '备货中',
      value: stats?.stocking || 0,
      icon: <StockOutlined style={{ color: '#13c2c2', fontSize: 24 }} />,
      color: '#e6fffb',
      borderColor: '#87e8de'
    },
    {
      title: '可发货',
      value: stats?.readyToShip || 0,
      icon: <SendOutlined style={{ color: '#722ed1', fontSize: 24 }} />,
      color: '#f9f0ff',
      borderColor: '#d3adf7'
    },
    {
      title: '已发货',
      value: stats?.shipped || 0,
      icon: <CheckCircleOutlined style={{ color: '#52c41a', fontSize: 24 }} />,
      color: '#f6ffed',
      borderColor: '#b7eb8f'
    },
    {
      title: '库存预警',
      value: stats?.stockWarnings || 0,
      icon: <WarningOutlined style={{ color: '#ff4d4f', fontSize: 24 }} />,
      color: '#fff1f0',
      borderColor: '#ffa39e'
    }
  ]

  return (
    <div>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <div>
          <Title level={3} style={{ margin: 0 }}>仪表盘</Title>
          <Text type="secondary">
            欢迎回来！今天是 {dayjs().format('YYYY年MM月DD日')}
          </Text>
        </div>

        <Row gutter={[16, 16]}>
          {statCards.map((card, index) => (
            <Col xs={24} sm={12} md={8} lg={4} key={index}>
              <Card
                style={{
                  background: card.color,
                  border: `1px solid ${card.borderColor}`,
                  borderRadius: 8
                }}
                bodyStyle={{ padding: 20 }}
              >
                <Space align="center" size="middle">
                  <div>{card.icon}</div>
                  <div>
                    <Text type="secondary" style={{ fontSize: 13 }}>
                      {card.title}
                    </Text>
                    <Statistic
                      value={card.value}
                      valueStyle={{ fontSize: 24, fontWeight: 'bold' }}
                    />
                  </div>
                </Space>
              </Card>
            </Col>
          ))}
        </Row>

        <Row gutter={[16, 16]}>
          <Col xs={24} lg={14}>
            <Card loading={isLoading} style={{ borderRadius: 8 }}>
              <ReactECharts
                option={trendChartOption}
                style={{ height: 350 }}
                notMerge
              />
            </Card>
          </Col>
          <Col xs={24} lg={10}>
            <Card loading={isLoading} style={{ borderRadius: 8 }}>
              <ReactECharts
                option={pieChartOption}
                style={{ height: 350 }}
                notMerge
              />
            </Card>
          </Col>
        </Row>

        <Card title="快速操作" style={{ borderRadius: 8 }}>
          <Space wrap size="middle">
            <Tag color="blue" style={{ padding: '8px 16px', fontSize: 14, cursor: 'pointer', borderRadius: 4 }}>
              <ShoppingCartOutlined /> 查看待接单
            </Tag>
            <Tag color="cyan" style={{ padding: '8px 16px', fontSize: 14, cursor: 'pointer', borderRadius: 4 }}>
              <StockOutlined /> 管理库存
            </Tag>
            <Tag color="purple" style={{ padding: '8px 16px', fontSize: 14, cursor: 'pointer', borderRadius: 4 }}>
              <SendOutlined /> 处理发货
            </Tag>
            <Tag color="red" style={{ padding: '8px 16px', fontSize: 14, cursor: 'pointer', borderRadius: 4 }}>
              <WarningOutlined /> 查看库存预警
            </Tag>
          </Space>
        </Card>
      </Space>
    </div>
  )
}

export default DashboardPage
