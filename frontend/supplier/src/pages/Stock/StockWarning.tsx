import React, { useState } from 'react'
import { Button, Space, Input, Typography, Tag, Card, Row, Col, Statistic, Progress, message, Modal, List } from 'antd'
import { SearchOutlined, WarningOutlined, ShoppingOutlined, ArrowRightOutlined, ReloadOutlined } from '@ant-design/icons'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import dayjs from 'dayjs'
import DataTable from '@/components/DataTable'
import StatusBadge from '@/components/StatusBadge'
import { getStockWarnings, getReplacementProducts } from '@/api/stock'
import { StockWarning, ReplacementProduct } from '@/types'
import ReactECharts from 'echarts-for-react'

const { Title, Text } = Typography

const StockWarningPage: React.FC = () => {
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [keyword, setKeyword] = useState('')
  const [warningLevel, setWarningLevel] = useState<string>('')
  const [replacementModal, setReplacementModal] = useState(false)
  const [selectedWarning, setSelectedWarning] = useState<StockWarning | null>(null)
  const queryClient = useQueryClient()

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['stock-warnings', page, pageSize, keyword, warningLevel],
    queryFn: () => getStockWarnings({ page, pageSize })
  })

  const { data: replacements, isLoading: replacementsLoading } = useQuery({
    queryKey: ['replacement-products', selectedWarning?.productId],
    queryFn: () => getReplacementProducts(selectedWarning?.productId!),
    enabled: !!selectedWarning?.productId
  })

  const handlePageChange = (newPage: number, newPageSize: number) => {
    setPage(newPage)
    setPageSize(newPageSize)
  }

  const warningStats = React.useMemo(() => {
    if (!data) return { high: 0, medium: 0, low: 0, total: 0 }
    const high = data.list.filter(item => item.warningLevel === 'high').length
    const medium = data.list.filter(item => item.warningLevel === 'medium').length
    const low = data.list.filter(item => item.warningLevel === 'low').length
    return { high, medium, low, total: data.total }
  }, [data])

  const warningChartOption = {
    tooltip: { trigger: 'item' },
    legend: { orient: 'vertical', left: 'left' },
    series: [{
      type: 'pie',
      radius: ['40%', '70%'],
      data: [
        { value: warningStats.high, name: '高优先级', itemStyle: { color: '#ff4d4f' } },
        { value: warningStats.medium, name: '中优先级', itemStyle: { color: '#fa8c16' } },
        { value: warningStats.low, name: '低优先级', itemStyle: { color: '#faad14' } }
      ],
      label: { show: true, formatter: '{b}: {c} ({d}%)' }
    }]
  }

  const columns = [
    {
      title: '预警级别',
      dataIndex: 'warningLevel',
      key: 'warningLevel',
      width: 100,
      render: (val: string) => <StatusBadge status={val} type="stock" />
    },
    {
      title: '商品编码',
      dataIndex: 'productCode',
      key: 'productCode',
      width: 140,
      render: (text: string) => <span style={{ fontFamily: 'monospace' }}>{text}</span>
    },
    {
      title: '商品名称',
      dataIndex: 'productName',
      key: 'productName',
      width: 200
    },
    {
      title: '当前库存',
      dataIndex: 'currentQuantity',
      key: 'currentQuantity',
      width: 100,
      render: (val: number) => (
        <span style={{ color: '#ff4d4f', fontWeight: 'bold' }}>{val}</span>
      )
    },
    {
      title: '安全库存',
      dataIndex: 'safetyStock',
      key: 'safetyStock',
      width: 100
    },
    {
      title: '缺口',
      dataIndex: 'deficit',
      key: 'deficit',
      width: 100,
      render: (val: number) => (
        <span style={{ color: '#ff4d4f', fontWeight: 'bold' }}>-{val}</span>
      )
    },
    {
      title: '库存覆盖率',
      key: 'coverage',
      width: 180,
      render: (_: any, record: StockWarning) => {
        const percent = record.safetyStock > 0
          ? Math.round((record.currentQuantity / record.safetyStock) * 100)
          : 0
        return (
          <Progress
            percent={percent}
            status="exception"
            size="small"
            strokeColor="#ff4d4f"
          />
        )
      }
    },
    {
      title: '影响订单数',
      key: 'affectedOrders',
      width: 120,
      render: (_: any, record: StockWarning) => (
        <Tag color="red">{record.affectedOrders?.length || 0} 个订单</Tag>
      )
    },
    {
      title: '操作',
      key: 'action',
      width: 180,
      fixed: 'right' as const,
      render: (_: any, record: StockWarning) => (
        <Space size="small">
          <Button
            type="link"
            size="small"
            icon={<ShoppingOutlined />}
            onClick={() => {
              setSelectedWarning(record)
              setReplacementModal(true)
            }}
          >
            查找替代
          </Button>
          <Button
            type="link"
            size="small"
            icon={<ReloadOutlined />}
            onClick={() => refetch()}
          >
            刷新
          </Button>
        </Space>
      )
    }
  ]

  return (
    <div>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Title level={4} style={{ margin: 0 }}>
            <WarningOutlined style={{ color: '#ff4d4f' }} /> 库存预警
          </Title>
          <Space>
            <Input
              placeholder="搜索商品编码/名称"
              prefix={<SearchOutlined />}
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              style={{ width: 280 }}
              onPressEnter={() => refetch()}
            />
            <Button type="primary" onClick={() => refetch()}>刷新</Button>
          </Space>
        </div>

        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={6}>
            <Card style={{ background: '#fff1f0', border: '1px solid #ffa39e', borderRadius: 8 }}>
              <Statistic
                title={<span style={{ color: '#cf1322' }}>高优先级预警</span>}
                value={warningStats.high}
                valueStyle={{ color: '#cf1322' }}
                prefix={<WarningOutlined />}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card style={{ background: '#fff7e6', border: '1px solid #ffd591', borderRadius: 8 }}>
              <Statistic
                title={<span style={{ color: '#d46b08' }}>中优先级预警</span>}
                value={warningStats.medium}
                valueStyle={{ color: '#d46b08' }}
                prefix={<WarningOutlined />}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card style={{ background: '#fffbe6', border: '1px solid #ffe58f', borderRadius: 8 }}>
              <Statistic
                title={<span style={{ color: '#d48806' }}>低优先级预警</span>}
                value={warningStats.low}
                valueStyle={{ color: '#d48806' }}
                prefix={<WarningOutlined />}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card style={{ background: '#f6ffed', border: '1px solid #b7eb8f', borderRadius: 8 }}>
              <Statistic
                title={<span style={{ color: '#389e0d' }}>预警总数</span>}
                value={warningStats.total}
                valueStyle={{ color: '#389e0d' }}
                prefix={<WarningOutlined />}
              />
            </Card>
          </Col>
        </Row>

        <Row gutter={[16, 16]}>
          <Col xs={24} lg={8}>
            <Card title="预警级别分布" loading={isLoading}>
              <ReactECharts
                option={warningChartOption}
                style={{ height: 300 }}
                notMerge
              />
            </Card>
          </Col>
          <Col xs={24} lg={16}>
            <Card title="预警列表">
              <DataTable<StockWarning>
                data={data}
                loading={isLoading}
                columns={columns}
                onPageChange={handlePageChange}
                rowKey="id"
                size="small"
              />
            </Card>
          </Col>
        </Row>
      </Space>

      <Modal
        title="推荐替代商品"
        open={replacementModal}
        onCancel={() => {
          setReplacementModal(false)
          setSelectedWarning(null)
        }}
        width={800}
        footer={[
          <Button key="close" onClick={() => {
            setReplacementModal(false)
            setSelectedWarning(null)
          }}>
            关闭
          </Button>
        ]}
      >
        {selectedWarning && (
          <div>
            <Card style={{ marginBottom: 16, background: '#fff1f0' }}>
              <Space direction="vertical" size="small" style={{ width: '100%' }}>
                <div>
                  <Text type="secondary">缺货商品:</Text>
                  <Text strong style={{ marginLeft: 8 }}>{selectedWarning.productName}</Text>
                  <Tag style={{ marginLeft: 8 }}>{selectedWarning.productCode}</Tag>
                </div>
                <div>
                  <Text type="secondary">当前库存:</Text>
                  <Text type="danger" strong style={{ marginLeft: 8 }}>{selectedWarning.currentQuantity}</Text>
                  <Text type="secondary" style={{ marginLeft: 8 }}>/ 安全库存: {selectedWarning.safetyStock}</Text>
                </div>
                <div>
                  <Text type="secondary">影响订单:</Text>
                  <Tag color="red" style={{ marginLeft: 8 }}>{selectedWarning.affectedOrders?.length || 0} 个订单</Tag>
                </div>
              </Space>
            </Card>

            <Title level={5} style={{ marginBottom: 16 }}>
              推荐替代商品 <ArrowRightOutlined />
            </Title>

            {replacementsLoading ? (
              <Card loading />
            ) : replacements && replacements.length > 0 ? (
              <List
                dataSource={replacements}
                renderItem={(item: ReplacementProduct) => (
                  <List.Item
                    key={item.id}
                    actions={[
                      <Button
                        type="primary"
                        size="small"
                        onClick={() => {
                          message.info(`已选择替代商品: ${item.productName}`)
                          setReplacementModal(false)
                          setSelectedWarning(null)
                        }}
                      >
                        选择替代
                      </Button>
                    ]}
                  >
                    <List.Item.Meta
                      title={
                        <Space>
                          <span style={{ fontWeight: 500 }}>{item.productName}</span>
                          <StatusBadge status={item.compatibility} type="replacement" />
                        </Space>
                      }
                      description={
                        <Space direction="vertical" size="small" style={{ width: '100%' }}>
                          <Space>
                            <Tag>编码: {item.productCode}</Tag>
                            <Tag>规格: {item.specification}</Tag>
                            <Tag>库存: {item.stockQuantity}</Tag>
                          </Space>
                          <div>
                            <Text type="secondary">差价:</Text>
                            <Text style={{
                              color: item.priceDifference > 0 ? '#ff4d4f' : item.priceDifference < 0 ? '#52c41a' : undefined,
                              marginLeft: 8,
                              fontWeight: 500
                            }}>
                              {item.priceDifference > 0 ? '+' : ''}¥{item.priceDifference.toFixed(2)}
                            </Text>
                          </div>
                        </Space>
                      }
                    />
                  </List.Item>
                )}
              />
            ) : (
              <div style={{ textAlign: 'center', padding: 40, color: '#999' }}>
                暂无推荐的替代商品
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}

export default StockWarningPage
