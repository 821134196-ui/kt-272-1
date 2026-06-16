import React, { useState } from 'react'
import { Button, Space, Input, Typography, message, Tag, Modal, Form, Select } from 'antd'
import { SearchOutlined, EyeOutlined, SendOutlined, FileTextOutlined } from '@ant-design/icons'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import dayjs from 'dayjs'
import DataTable from '@/components/DataTable'
import StatusBadge from '@/components/StatusBadge'
import { ShipmentBatchActions } from '@/components/BatchOperation'
import { getPendingShipments, confirmShipment, batchConfirmShipment, generateShippingLabels, exportShippingLabelsExcel, exportShippingLabelsPDF } from '@/api/shipment'
import { useSupplierStore } from '@/store/useSupplierStore'
import { ShipmentBatch } from '@/types'

const { Title, Text } = Typography
const { Option } = Select

const PendingShipmentPage: React.FC = () => {
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [keyword, setKeyword] = useState('')
  const [detailModal, setDetailModal] = useState(false)
  const [selectedBatch, setSelectedBatch] = useState<ShipmentBatch | null>(null)
  const [shipModal, setShipModal] = useState(false)
  const [form] = Form.useForm()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { selectedBatches, setSelectedBatches, clearSelectedBatches } = useSupplierStore()

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['pending-shipments', page, pageSize, keyword],
    queryFn: () => getPendingShipments({ page, pageSize })
  })

  const confirmMutation = useMutation({
    mutationFn: ({ batchId, trackingNo, logisticsCompany }: {
      batchId: string
      trackingNo: string
      logisticsCompany: string
    }) => confirmShipment(batchId, { trackingNo, logisticsCompany }),
    onSuccess: () => {
      message.success('发货确认成功')
      setShipModal(false)
      setSelectedBatch(null)
      form.resetFields()
      queryClient.invalidateQueries({ queryKey: ['pending-shipments'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] })
    }
  })

  const batchConfirmMutation = useMutation({
    mutationFn: (logisticsCompany: string) => batchConfirmShipment(selectedBatches, { logisticsCompany }),
    onSuccess: () => {
      message.success('批量发货成功')
      queryClient.invalidateQueries({ queryKey: ['pending-shipments'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] })
      clearSelectedBatches()
    }
  })

  const labelsMutation = useMutation({
    mutationFn: () => generateShippingLabels(selectedBatches),
    onSuccess: (data) => {
      message.success(`成功生成 ${data.length} 张物流单`)
    }
  })

  const handlePageChange = (newPage: number, newPageSize: number) => {
    setPage(newPage)
    setPageSize(newPageSize)
  }

  const handleSelectChange = (keys: React.Key[]) => {
    setSelectedBatches(keys as string[])
  }

  const handleShipSubmit = (values: { trackingNo: string; logisticsCompany: string }) => {
    if (!selectedBatch) return
    confirmMutation.mutate({
      batchId: selectedBatch.id,
      trackingNo: values.trackingNo,
      logisticsCompany: values.logisticsCompany
    })
  }

  const handleBatchConfirm = async () => {
    try {
      const values = await form.validateFields()
      await batchConfirmMutation.mutateAsync(values.logisticsCompany)
    } catch (error) {
      console.error('Batch confirm error:', error)
    }
  }

  const handleExportExcel = async () => {
    try {
      const blob = await exportShippingLabelsExcel(selectedBatches)
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `物流单_${dayjs().format('YYYYMMDDHHmmss')}.xlsx`
      a.click()
      window.URL.revokeObjectURL(url)
      message.success('Excel导出成功')
    } catch (error) {
      message.error('导出失败')
    }
  }

  const handleExportPDF = async () => {
    try {
      const blob = await exportShippingLabelsPDF(selectedBatches)
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `物流单_${dayjs().format('YYYYMMDDHHmmss')}.pdf`
      a.click()
      window.URL.revokeObjectURL(url)
      message.success('PDF导出成功')
    } catch (error) {
      message.error('导出失败')
    }
  }

  const columns = [
    {
      title: '批次编号',
      dataIndex: 'batchNo',
      key: 'batchNo',
      width: 160,
      render: (text: string) => <span style={{ color: '#1890ff', fontFamily: 'monospace' }}>{text}</span>
    },
    {
      title: '关联订单',
      dataIndex: 'orderNo',
      key: 'orderNo',
      width: 160,
      render: (text: string) => <span style={{ fontFamily: 'monospace' }}>{text}</span>
    },
    {
      title: '商品数量',
      key: 'items',
      width: 120,
      render: (_: any, record: ShipmentBatch) => `${record.items?.length || 0}种 / ${record.totalQuantity}件`
    },
    {
      title: '已发货/总数',
      key: 'quantity',
      width: 120,
      render: (_: any, record: ShipmentBatch) => `${record.shippedQuantity}/${record.totalQuantity}`
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (val: string) => <StatusBadge status={val} type="batch" />
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 160,
      render: (val: string) => dayjs(val).format('YYYY-MM-DD HH:mm')
    },
    {
      title: '操作',
      key: 'action',
      width: 240,
      fixed: 'right' as const,
      render: (_: any, record: ShipmentBatch) => (
        <Space size="small">
          <Button
            type="link"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => {
              setSelectedBatch(record)
              setDetailModal(true)
            }}
          >
            详情
          </Button>
          <Button
            type="link"
            size="small"
            icon={<FileTextOutlined />}
            onClick={() => navigate(`/shipment/labels?batchId=${record.id}`)}
          >
            物流单
          </Button>
          <Button
            type="primary"
            size="small"
            icon={<SendOutlined />}
            onClick={() => {
              setSelectedBatch(record)
              form.setFieldsValue({
                trackingNo: `SF${Date.now()}`,
                logisticsCompany: '顺丰速运'
              })
              setShipModal(true)
            }}
          >
            确认发货
          </Button>
        </Space>
      )
    }
  ]

  const logisticsCompanies = [
    { value: '顺丰速运', label: '顺丰速运' },
    { value: '京东物流', label: '京东物流' },
    { value: '中通快递', label: '中通快递' },
    { value: '圆通速递', label: '圆通速递' },
    { value: '申通快递', label: '申通快递' },
    { value: '韵达速递', label: '韵达速递' },
    { value: '极兔速递', label: '极兔速递' },
    { value: '邮政EMS', label: '邮政EMS' }
  ]

  return (
    <div>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Title level={4} style={{ margin: 0 }}>待发货列表</Title>
          <Space>
            <Input
              placeholder="搜索批次号/订单号"
              prefix={<SearchOutlined />}
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              style={{ width: 280 }}
              onPressEnter={() => refetch()}
            />
            <Button type="primary" onClick={() => refetch()}>刷新</Button>
            <Button type="primary" onClick={() => navigate('/shipment/batch')}>创建批次</Button>
          </Space>
        </div>

        <ShipmentBatchActions
          selectedCount={selectedBatches.length}
          onConfirmShipment={handleBatchConfirm}
          onGenerateLabels={() => labelsMutation.mutateAsync()}
          onExportExcel={handleExportExcel}
          onExportPDF={handleExportPDF}
          onClearSelection={clearSelectedBatches}
        />

        <DataTable<ShipmentBatch>
          data={data}
          loading={isLoading || confirmMutation.isPending || batchConfirmMutation.isPending || labelsMutation.isPending}
          columns={columns}
          onPageChange={handlePageChange}
          selectable
          selectedRowKeys={selectedBatches}
          onSelectChange={handleSelectChange}
          rowKey="id"
        />
      </Space>

      <Modal
        title="批次详情"
        open={detailModal}
        onCancel={() => setDetailModal(false)}
        footer={null}
        width={600}
      >
        {selectedBatch && (
          <div>
            <Space direction="vertical" size="large" style={{ width: '100%' }}>
              <div>
                <Text strong>批次信息</Text>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 8 }}>
                  <Tag>批次号: {selectedBatch.batchNo}</Tag>
                  <Tag>订单号: {selectedBatch.orderNo}</Tag>
                  <Tag>状态: <StatusBadge status={selectedBatch.status} type="batch" /></Tag>
                  <Tag>创建时间: {dayjs(selectedBatch.createdAt).format('YYYY-MM-DD HH:mm')}</Tag>
                </div>
              </div>
              <div>
                <Text strong>商品列表</Text>
                <div style={{ marginTop: 8, border: '1px solid #f0f0f0', borderRadius: 8, padding: 12 }}>
                  {selectedBatch.items?.map((item) => (
                    <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f0f0f0' }}>
                      <div>
                        <div style={{ fontWeight: 500 }}>{item.productName}</div>
                        <div style={{ fontSize: 12, color: '#666' }}>{item.productCode} | {item.specification}</div>
                      </div>
                      <div style={{ fontWeight: 500 }}>{item.quantity} {item.unit}</div>
                    </div>
                  ))}
                </div>
              </div>
            </Space>
          </div>
        )}
      </Modal>

      <Modal
        title="确认发货"
        open={shipModal}
        onCancel={() => {
          setShipModal(false)
          setSelectedBatch(null)
        }}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={handleShipSubmit}>
          <Form.Item
            name="trackingNo"
            label="物流单号"
            rules={[{ required: true, message: '请输入物流单号' }]}
          >
            <Input placeholder="请输入物流单号" />
          </Form.Item>
          <Form.Item
            name="logisticsCompany"
            label="物流公司"
            rules={[{ required: true, message: '请选择物流公司' }]}
          >
            <Select placeholder="请选择物流公司">
              {logisticsCompanies.map(company => (
                <Option key={company.value} value={company.value}>{company.label}</Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={confirmMutation.isPending}>
                确认发货
              </Button>
              <Button onClick={() => {
                setShipModal(false)
                setSelectedBatch(null)
              }}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default PendingShipmentPage
