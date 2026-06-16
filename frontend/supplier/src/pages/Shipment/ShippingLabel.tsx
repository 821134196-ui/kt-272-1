import React, { useState, useMemo } from 'react'
import {
  Button,
  Space,
  Card,
  Typography,
  Table,
  Input,
  Select,
  Checkbox,
  message,
  Modal,
  List,
  Tag
} from 'antd'
import {
  SearchOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  PrinterOutlined,
  EyeOutlined,
  CheckCircleOutlined
} from '@ant-design/icons'
import { useQuery, useMutation } from '@tanstack/react-query'
import { useSearchParams } from 'react-router-dom'
import DataTable from '@/components/DataTable'
import StatusBadge from '@/components/StatusBadge'
import { getShipmentBatches, generateShippingLabels, exportShippingLabelsExcel, exportShippingLabelsPDF } from '@/api/shipment'
import { ShipmentBatch, ShippingLabel as ShippingLabelType } from '@/types'
import dayjs from 'dayjs'
import * as XLSX from 'xlsx'
import jsPDF from 'jspdf'

const { Title, Text } = Typography
const { Option } = Select

const ShippingLabelPage: React.FC = () => {
  const [searchParams] = useSearchParams()
  const batchIdFromUrl = searchParams.get('batchId')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [keyword, setKeyword] = useState('')
  const [status, setStatus] = useState<string>('')
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
  const [previewModal, setPreviewModal] = useState(false)
  const [previewLabels, setPreviewLabels] = useState<ShippingLabelType[]>([])
  const [selectedLabel, setSelectedLabel] = useState<ShippingLabelType | null>(null)

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['shipment-batches-labels', page, pageSize, keyword, status],
    queryFn: () => getShipmentBatches({ page, pageSize })
  })

  const generateMutation = useMutation({
    mutationFn: (batchIds: string[]) => generateShippingLabels(batchIds),
    onSuccess: (data) => {
      setPreviewLabels(data)
      setPreviewModal(true)
      message.success(`成功生成 ${data.length} 张物流单`)
    }
  })

  const handlePageChange = (newPage: number, newPageSize: number) => {
    setPage(newPage)
    setPageSize(newPageSize)
  }

  const handleSelectChange = (keys: React.Key[]) => {
    setSelectedRowKeys(keys)
  }

  const handleGenerate = () => {
    if (selectedRowKeys.length === 0) {
      message.error('请至少选择一个批次')
      return
    }
    generateMutation.mutate(selectedRowKeys as string[])
  }

  const handleExportExcel = async () => {
    if (selectedRowKeys.length === 0) {
      message.error('请至少选择一个批次')
      return
    }
    try {
      const blob = await exportShippingLabelsExcel(selectedRowKeys as string[])
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `物流单_${dayjs().format('YYYYMMDDHHmmss')}.xlsx`
      a.click()
      window.URL.revokeObjectURL(url)
      message.success('Excel导出成功')
    } catch (error) {
      const labels = await generateShippingLabels(selectedRowKeys as string[])
      const exportData = labels.map(label => ({
        '批次号': label.batchId,
        '订单号': label.orderNo,
        '物流单号': label.trackingNo,
        '物流公司': label.logisticsCompany,
        '发件人': label.sender.name,
        '发件人电话': label.sender.phone,
        '发件人地址': label.sender.address,
        '收件人': label.receiver.name,
        '收件人电话': label.receiver.phone,
        '收件人地址': label.receiver.address,
        '商品名称': label.items.map(i => i.productName).join('; '),
        '总重量(kg)': label.totalWeight,
        '包裹数': label.totalPackages,
        '生成时间': dayjs(label.createdAt).format('YYYY-MM-DD HH:mm:ss')
      }))
      const ws = XLSX.utils.json_to_sheet(exportData)
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, ws, '物流单')
      XLSX.writeFile(wb, `物流单_${dayjs().format('YYYYMMDDHHmmss')}.xlsx`)
      message.success('Excel导出成功')
    }
  }

  const handleExportPDF = async () => {
    if (selectedRowKeys.length === 0) {
      message.error('请至少选择一个批次')
      return
    }
    try {
      const blob = await exportShippingLabelsPDF(selectedRowKeys as string[])
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `物流单_${dayjs().format('YYYYMMDDHHmmss')}.pdf`
      a.click()
      window.URL.revokeObjectURL(url)
      message.success('PDF导出成功')
    } catch (error) {
      const labels = await generateShippingLabels(selectedRowKeys as string[])
      const doc = new jsPDF()
      labels.forEach((label, index) => {
        if (index > 0) doc.addPage()
        doc.setFontSize(16)
        doc.text('物流标签', 105, 20, { align: 'center' })
        doc.setFontSize(12)
        doc.text(`物流单号: ${label.trackingNo}`, 20, 35)
        doc.text(`物流公司: ${label.logisticsCompany}`, 20, 45)
        doc.text(`订单号: ${label.orderNo}`, 20, 55)
        doc.setFontSize(10)
        doc.text('--- 收件人 ---', 20, 70)
        doc.text(`姓名: ${label.receiver.name}`, 20, 80)
        doc.text(`电话: ${label.receiver.phone}`, 20, 90)
        doc.text(`地址: ${label.receiver.address}`, 20, 100)
        doc.text('--- 发件人 ---', 20, 120)
        doc.text(`姓名: ${label.sender.name}`, 20, 130)
        doc.text(`电话: ${label.sender.phone}`, 20, 140)
        doc.text(`地址: ${label.sender.address}`, 20, 150)
        doc.text('--- 商品信息 ---', 20, 170)
        label.items.forEach((item, i) => {
          doc.text(`${i + 1}. ${item.productName} x${item.quantity}${item.unit}`, 20, 180 + i * 10)
        })
      })
      doc.save(`物流单_${dayjs().format('YYYYMMDDHHmmss')}.pdf`)
      message.success('PDF导出成功')
    }
  }

  const handlePrint = () => {
    window.print()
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
      width: 160
    },
    {
      title: '物流单号',
      dataIndex: 'trackingNo',
      key: 'trackingNo',
      width: 160,
      render: (text: string) => text || <Text type="secondary">未生成</Text>
    },
    {
      title: '物流公司',
      dataIndex: 'logisticsCompany',
      key: 'logisticsCompany',
      width: 120
    },
    {
      title: '商品数量',
      key: 'items',
      width: 120,
      render: (_: any, record: ShipmentBatch) => `${record.items?.length || 0}种 / ${record.totalQuantity}件`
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
      width: 120,
      render: (_: any, record: ShipmentBatch) => (
        <Button
          type="link"
          size="small"
          icon={<EyeOutlined />}
          onClick={async () => {
            const labels = await generateShippingLabels([record.id])
            setPreviewLabels(labels)
            setPreviewModal(true)
          }}
        >
          预览
        </Button>
      )
    }
  ]

  const filteredData = useMemo(() => {
    if (!data) return data
    let list = data.list
    if (keyword) {
      list = list.filter(item =>
        item.batchNo.includes(keyword) ||
        item.orderNo.includes(keyword) ||
        (item.trackingNo && item.trackingNo.includes(keyword))
      )
    }
    if (status) {
      list = list.filter(item => item.status === status)
    }
    return { ...data, list, total: list.length }
  }, [data, keyword, status])

  useEffect(() => {
    if (batchIdFromUrl && data) {
      setSelectedRowKeys([batchIdFromUrl])
    }
  }, [batchIdFromUrl, data])

  return (
    <div>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Title level={4} style={{ margin: 0 }}>批量物流单生成</Title>
          <Space>
            <Input
              placeholder="搜索批次号/订单号/物流单号"
              prefix={<SearchOutlined />}
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              style={{ width: 280 }}
              allowClear
            />
            <Select
              placeholder="筛选状态"
              value={status}
              onChange={setStatus}
              style={{ width: 150 }}
              allowClear
            >
              <Option value="draft">草稿</Option>
              <Option value="pending">待发货</Option>
              <Option value="shipping">发货中</Option>
              <Option value="shipped">已发货</Option>
            </Select>
            <Button type="primary" onClick={() => refetch()}>刷新</Button>
          </Space>
        </div>

        <Card style={{ background: '#f5f5f5' }}>
          <Space wrap size="middle">
            <Checkbox
              indeterminate={selectedRowKeys.length > 0 && selectedRowKeys.length < (data?.list.length || 0)}
              checked={selectedRowKeys.length > 0 && selectedRowKeys.length === (data?.list.length || 0)}
              onChange={(e) => {
                if (e.target.checked) {
                  setSelectedRowKeys(data?.list.map(item => item.id) || [])
                } else {
                  setSelectedRowKeys([])
                }
              }}
            >
              全选 ({selectedRowKeys.length}/{data?.list.length || 0})
            </Checkbox>
            <Button
              type="primary"
              icon={<PrinterOutlined />}
              onClick={handleGenerate}
              loading={generateMutation.isPending}
              disabled={selectedRowKeys.length === 0}
            >
              生成物流单 ({selectedRowKeys.length})
            </Button>
            <Button
              icon={<FileExcelOutlined />}
              onClick={handleExportExcel}
              disabled={selectedRowKeys.length === 0}
            >
              导出Excel
            </Button>
            <Button
              icon={<FilePdfOutlined />}
              onClick={handleExportPDF}
              disabled={selectedRowKeys.length === 0}
            >
              导出PDF
            </Button>
          </Space>
        </Card>

        <DataTable<ShipmentBatch>
          data={filteredData}
          loading={isLoading || generateMutation.isPending}
          columns={columns}
          onPageChange={handlePageChange}
          selectable
          selectedRowKeys={selectedRowKeys}
          onSelectChange={handleSelectChange}
          rowKey="id"
        />
      </Space>

      <Modal
        title="物流单预览"
        open={previewModal}
        onCancel={() => setPreviewModal(false)}
        width={900}
        footer={[
          <Button key="print" icon={<PrinterOutlined />} onClick={handlePrint}>
            打印
          </Button>,
          <Button key="excel" icon={<FileExcelOutlined />} onClick={handleExportExcel}>
            导出Excel
          </Button>,
          <Button key="pdf" icon={<FilePdfOutlined />} onClick={handleExportPDF}>
            导出PDF
          </Button>,
          <Button key="close" onClick={() => setPreviewModal(false)}>
            关闭
          </Button>
        ]}
      >
        <List
          grid={{ gutter: 16, xs: 1, sm: 1, md: 2, lg: 2, xl: 2 }}
          dataSource={previewLabels}
          renderItem={(label) => (
            <List.Item>
              <Card
                hoverable
                onClick={() => setSelectedLabel(label)}
                style={{
                  border: '2px solid #1890ff',
                  borderRadius: 8,
                  cursor: 'pointer'
                }}
                bodyStyle={{ padding: 16 }}
              >
                <div style={{ textAlign: 'center', marginBottom: 12 }}>
                  <div style={{ fontSize: 18, fontWeight: 'bold', color: '#1890ff' }}>
                    {label.logisticsCompany}
                  </div>
                  <div style={{ fontSize: 24, fontWeight: 'bold', fontFamily: 'monospace', margin: '8px 0' }}>
                    {label.trackingNo}
                  </div>
                  <Tag color="blue">{label.orderNo}</Tag>
                </div>
                <Divider style={{ margin: '12px 0' }} />
                <div style={{ fontSize: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ color: '#666' }}>收件人:</span>
                    <span style={{ fontWeight: 500 }}>{label.receiver.name}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ color: '#666' }}>电话:</span>
                    <span>{label.receiver.phone}</span>
                  </div>
                  <div style={{ marginBottom: 8 }}>
                    <span style={{ color: '#666' }}>地址:</span>
                    <span>{label.receiver.address}</span>
                  </div>
                  <Divider style={{ margin: '8px 0' }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ color: '#666' }}>发件人:</span>
                    <span style={{ fontWeight: 500 }}>{label.sender.name}</span>
                  </div>
                  <div style={{ marginBottom: 8 }}>
                    <span style={{ color: '#666' }}>地址:</span>
                    <span>{label.sender.address}</span>
                  </div>
                  <Divider style={{ margin: '8px 0' }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>共 {label.items.length} 件商品</span>
                    <span>重 {label.totalWeight}kg</span>
                    <span>{label.totalPackages} 包</span>
                  </div>
                </div>
              </Card>
            </List.Item>
          )}
        />
      </Modal>

      <Modal
        title="物流单详情"
        open={!!selectedLabel}
        onCancel={() => setSelectedLabel(null)}
        footer={[
          <Button key="print" icon={<PrinterOutlined />} onClick={handlePrint}>
            打印
          </Button>,
          <Button key="close" onClick={() => setSelectedLabel(null)}>
            关闭
          </Button>
        ]}
        width={500}
      >
        {selectedLabel && (
          <div>
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <div style={{ fontSize: 20, fontWeight: 'bold', color: '#1890ff' }}>
                {selectedLabel.logisticsCompany}
              </div>
              <div style={{ fontSize: 32, fontWeight: 'bold', fontFamily: 'monospace', margin: '16px 0', color: '#000' }}>
                {selectedLabel.trackingNo}
              </div>
              <Tag color="blue" style={{ fontSize: 14 }}>{selectedLabel.orderNo}</Tag>
            </div>
            <Divider />
            <div style={{ background: '#e6f7ff', padding: 16, borderRadius: 8, marginBottom: 16 }}>
              <div style={{ fontSize: 12, color: '#1890ff', marginBottom: 8 }}>
                <CheckCircleOutlined /> 收件人信息
              </div>
              <div style={{ fontWeight: 500, fontSize: 16, marginBottom: 4 }}>
                {selectedLabel.receiver.name}  {selectedLabel.receiver.phone}
              </div>
              <div style={{ fontSize: 14 }}>{selectedLabel.receiver.address}</div>
            </div>
            <div style={{ background: '#f6ffed', padding: 16, borderRadius: 8, marginBottom: 16 }}>
              <div style={{ fontSize: 12, color: '#52c41a', marginBottom: 8 }}>
                <CheckCircleOutlined /> 发件人信息
              </div>
              <div style={{ fontWeight: 500, fontSize: 16, marginBottom: 4 }}>
                {selectedLabel.sender.name}  {selectedLabel.sender.phone}
              </div>
              <div style={{ fontSize: 14 }}>{selectedLabel.sender.address}</div>
            </div>
            <Divider />
            <div>
              <div style={{ fontWeight: 500, marginBottom: 8 }}>商品清单:</div>
              {selectedLabel.items.map((item, index) => (
                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
                  <span>{index + 1}. {item.productName} ({item.specification})</span>
                  <span>x{item.quantity} {item.unit}</span>
                </div>
              ))}
            </div>
            <Divider />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
              <span>总重量: {selectedLabel.totalWeight} kg</span>
              <span>包裹数: {selectedLabel.totalPackages} 包</span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default ShippingLabelPage
