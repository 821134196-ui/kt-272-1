import React, { useState } from 'react'
import { Row, Col, Card, Tabs, Spin, Empty, Pagination, Input } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { giftboxApi, GiftboxListParams } from '../../api/giftbox'
import GiftboxCard from '../../components/GiftboxCard'

const { Search } = Input

const GiftboxList: React.FC = () => {
  const [params, setParams] = useState<GiftboxListParams>({
    page: 1,
    pageSize: 12,
    status: 'active'
  })
  const [keyword, setKeyword] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['giftbox-list', params],
    queryFn: () => giftboxApi.getList(params)
  })

  const handleTabChange = (key: string) => {
    setParams((prev) => ({
      ...prev,
      page: 1,
      status: key === 'all' ? undefined : key
    }))
  }

  const handlePageChange = (page: number, pageSize: number) => {
    setParams((prev) => ({ ...prev, page, pageSize }))
  }

  const handleSearch = (value: string) => {
    setKeyword(value)
    setParams((prev) => ({ ...prev, page: 1 }))
  }

  const filteredList = data?.list.filter((item) =>
    keyword
      ? item.name.toLowerCase().includes(keyword.toLowerCase()) ||
        item.description.toLowerCase().includes(keyword.toLowerCase())
      : true
  )

  const tabItems = [
    { key: 'active', label: '进行中' },
    { key: 'inactive', label: '已结束' },
    { key: 'all', label: '全部' }
  ]

  return (
    <div>
      <Card
        style={{ marginBottom: 24 }}
        bodyStyle={{ padding: '16px 24px' }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 16
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 16,
              alignItems: 'center',
              justifyContent: 'space-between'
            }}
          >
            <h2 style={{ margin: 0 }}>礼盒中心</h2>
            <Search
              placeholder="搜索礼盒名称"
              allowClear
              enterButton={<SearchOutlined />}
              size="large"
              style={{ width: 300, maxWidth: '100%' }}
              onSearch={handleSearch}
            />
          </div>

          <Tabs
            activeKey={params.status || 'all'}
            items={tabItems}
            onChange={handleTabChange}
          />
        </div>
      </Card>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 60 }}>
          <Spin tip="加载中..." size="large" />
        </div>
      ) : filteredList && filteredList.length > 0 ? (
        <div>
          <Row gutter={[16, 16]}>
            {filteredList.map((template) => (
              <Col xs={24} sm={12} lg={8} xl={6} key={template.id}>
                <GiftboxCard template={template} />
              </Col>
            ))}
          </Row>

          {data && (
            <div
              style={{
                textAlign: 'center',
                marginTop: 24,
                padding: '24px 0'
              }}
            >
              <Pagination
                current={params.page}
                pageSize={params.pageSize}
                total={data.total}
                onChange={handlePageChange}
                showSizeChanger
                showQuickJumper
                showTotal={(total) => `共 ${total} 条记录`}
              />
            </div>
          )}
        </div>
      ) : (
        <Empty description="暂无礼盒数据" style={{ padding: 60 }} />
      )}
    </div>
  )
}

export default GiftboxList
