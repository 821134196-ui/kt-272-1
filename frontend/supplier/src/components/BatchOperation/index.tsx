import React from 'react'
import { Button, Space, Popconfirm, Dropdown, MenuProps } from 'antd'
import {
  CheckOutlined,
  DeleteOutlined,
  ExportOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  SendOutlined,
  PrinterOutlined,
  MoreOutlined
} from '@ant-design/icons'

export interface BatchAction {
  key: string
  label: string
  icon?: React.ReactNode
  danger?: boolean
  confirm?: string
  disabled?: boolean
  onClick: (selectedIds: string[]) => Promise<void> | void
}

interface BatchOperationProps {
  selectedCount: number
  actions: BatchAction[]
  onClearSelection?: () => void
}

const BatchOperation: React.FC<BatchOperationProps> = ({
  selectedCount,
  actions,
  onClearSelection
}) => {
  const [loading, setLoading] = React.useState<string | null>(null)

  const handleAction = async (action: BatchAction) => {
    try {
      setLoading(action.key)
      await action.onClick([])
    } finally {
      setLoading(null)
    }
  }

  const actionButtons = actions.slice(0, 3).map(action => {
    const button = (
      <Button
        key={action.key}
        icon={action.icon}
        danger={action.danger}
        disabled={action.disabled || selectedCount === 0}
        loading={loading === action.key}
        onClick={() => {
          if (action.confirm) return
          handleAction(action)
        }}
      >
        {action.label}
        {selectedCount > 0 && ` (${selectedCount})`}
      </Button>
    )

    if (action.confirm) {
      return (
        <Popconfirm
          key={action.key}
          title={action.confirm}
          description={`确定要对选中的 ${selectedCount} 项执行此操作吗？`}
          onConfirm={() => handleAction(action)}
          disabled={action.disabled || selectedCount === 0}
        >
          {button}
        </Popconfirm>
      )
    }

    return button
  })

  const moreActions = actions.length > 3 ? actions.slice(3) : []

  const moreMenuItems: MenuProps['items'] = moreActions.map(action => ({
    key: action.key,
    label: action.label,
    icon: action.icon,
    danger: action.danger,
    disabled: action.disabled || selectedCount === 0
  }))

  const handleMenuClick: MenuProps['onClick'] = ({ key }) => {
    const action = moreActions.find(a => a.key === key)
    if (action) {
      if (action.confirm) {
        // 这里可以用 Modal.confirm
      } else {
        handleAction(action)
      }
    }
  }

  if (selectedCount === 0 && actions.every(a => a.disabled)) {
    return null
  }

  return (
    <div style={{
      marginBottom: 16,
      padding: '12px 16px',
      background: selectedCount > 0 ? '#e6f4ff' : '#fafafa',
      borderRadius: 8,
      border: `1px solid ${selectedCount > 0 ? '#91d5ff' : '#d9d9d9'}`,
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    }}>
      <Space size="middle">
        {selectedCount > 0 && (
          <span style={{ color: '#1677ff', fontWeight: 500 }}>
            已选择 {selectedCount} 项
          </span>
        )}
        <Space>
          {actionButtons}
          {moreActions.length > 0 && (
            <Dropdown menu={{ items: moreMenuItems, onClick: handleMenuClick }}>
              <Button icon={<MoreOutlined />}>更多操作</Button>
            </Dropdown>
          )}
        </Space>
      </Space>
      {selectedCount > 0 && onClearSelection && (
        <Button type="text" onClick={onClearSelection}>
          清除选择
        </Button>
      )}
    </div>
  )
}

export const ShipmentBatchActions: React.FC<{
  selectedCount: number
  onConfirmShipment: () => Promise<void>
  onGenerateLabels: () => Promise<void>
  onExportExcel: () => Promise<void>
  onExportPDF: () => Promise<void>
  onClearSelection: () => void
}> = ({
  selectedCount,
  onConfirmShipment,
  onGenerateLabels,
  onExportExcel,
  onExportPDF,
  onClearSelection
}) => {
  const actions: BatchAction[] = [
    {
      key: 'confirm',
      label: '确认发货',
      icon: <SendOutlined />,
      confirm: '确认发货',
      onClick: onConfirmShipment
    },
    {
      key: 'labels',
      label: '生成物流单',
      icon: <PrinterOutlined />,
      onClick: onGenerateLabels
    },
    {
      key: 'excel',
      label: '导出Excel',
      icon: <FileExcelOutlined />,
      onClick: onExportExcel
    },
    {
      key: 'pdf',
      label: '导出PDF',
      icon: <FilePdfOutlined />,
      onClick: onExportPDF
    }
  ]

  return (
    <BatchOperation
      selectedCount={selectedCount}
      actions={actions}
      onClearSelection={onClearSelection}
    />
  )
}

export const OrderBatchActions: React.FC<{
  selectedCount: number
  onAcceptOrders: () => Promise<void>
  onExportOrders: () => Promise<void>
  onClearSelection: () => void
}> = ({
  selectedCount,
  onAcceptOrders,
  onExportOrders,
  onClearSelection
}) => {
  const actions: BatchAction[] = [
    {
      key: 'accept',
      label: '批量接单',
      icon: <CheckOutlined />,
      confirm: '确认接单',
      onClick: onAcceptOrders
    },
    {
      key: 'export',
      label: '导出订单',
      icon: <ExportOutlined />,
      onClick: onExportOrders
    },
    {
      key: 'delete',
      label: '批量删除',
      icon: <DeleteOutlined />,
      danger: true,
      confirm: '确认删除',
      disabled: true,
      onClick: async () => {}
    }
  ]

  return (
    <BatchOperation
      selectedCount={selectedCount}
      actions={actions}
      onClearSelection={onClearSelection}
    />
  )
}

export default BatchOperation
