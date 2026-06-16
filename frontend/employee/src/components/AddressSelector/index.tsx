import React, { useState, useEffect } from 'react'
import { Radio, Button, Empty, Modal, Spin, message } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { selfApi } from '../../api/self'
import { useSelfStore } from '../../store/useSelfStore'
import { Address } from '../../types'
import AddressForm from '../../pages/Address/AddressForm'

interface AddressSelectorProps {
  value?: string
  onChange?: (address: Address) => void
}

const AddressSelector: React.FC<AddressSelectorProps> = ({ value, onChange }) => {
  const [formModalOpen, setFormModalOpen] = useState(false)
  const [editingAddress, setEditingAddress] = useState<Address | null>(null)
  const { addresses, setAddresses, selectedAddress, setSelectedAddress, removeAddress } =
    useSelfStore()

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['addresses'],
    queryFn: () => selfApi.getAddresses()
  })

  useEffect(() => {
    if (data) {
      setAddresses(data)
      const defaultAddr = data.find((a) => a.isDefault) || data[0]
      if (!selectedAddress && defaultAddr) {
        setSelectedAddress(defaultAddr)
        onChange?.(defaultAddr)
      }
    }
  }, [data])

  useEffect(() => {
    if (value && addresses.length > 0) {
      const addr = addresses.find((a) => a.id === value)
      if (addr) {
        setSelectedAddress(addr)
      }
    }
  }, [value, addresses])

  const handleSelectChange = (e: any) => {
    const address = addresses.find((a) => a.id === e.target.value)
    if (address) {
      setSelectedAddress(address)
      onChange?.(address)
    }
  }

  const handleAdd = () => {
    setEditingAddress(null)
    setFormModalOpen(true)
  }

  const handleEdit = (address: Address, e: React.MouseEvent) => {
    e.stopPropagation()
    setEditingAddress(address)
    setFormModalOpen(true)
  }

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除这个地址吗？',
      onOk: async () => {
        await selfApi.deleteAddress(id)
        removeAddress(id)
        message.success('删除成功')
        refetch()
      }
    })
  }

  const handleFormSuccess = () => {
    setFormModalOpen(false)
    setEditingAddress(null)
    refetch()
  }

  if (isLoading) {
    return <Spin tip="加载中..." />
  }

  return (
    <div>
      {addresses.length === 0 ? (
        <Empty
          description="暂无收货地址"
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        >
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            添加地址
          </Button>
        </Empty>
      ) : (
        <div>
          <Radio.Group
            value={selectedAddress?.id}
            onChange={handleSelectChange}
            style={{ width: '100%' }}
          >
            {addresses.map((address) => (
              <Radio.Button
                key={address.id}
                value={address.id}
                style={{
                  display: 'block',
                  width: '100%',
                  height: 'auto',
                  padding: '16px',
                  marginBottom: '12px',
                  textAlign: 'left',
                  border:
                    selectedAddress?.id === address.id
                      ? '1px solid #1677ff'
                      : '1px solid #d9d9d9'
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start'
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{ marginBottom: 8 }}>
                      <span style={{ fontWeight: 600, marginRight: 12 }}>
                        {address.recipientName}
                      </span>
                      <span style={{ color: '#666' }}>{address.phone}</span>
                      {address.isDefault && (
                        <span
                          style={{
                            marginLeft: 8,
                            padding: '2px 8px',
                            background: '#e6f7ff',
                            color: '#1890ff',
                            borderRadius: 4,
                            fontSize: 12
                          }}
                        >
                          默认
                        </span>
                      )}
                    </div>
                    <div style={{ color: '#666' }}>
                      {address.province} {address.city} {address.district}{' '}
                      {address.detail}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <Button
                      type="text"
                      icon={<EditOutlined />}
                      size="small"
                      onClick={(e) => handleEdit(address, e)}
                    />
                    <Button
                      type="text"
                      danger
                      icon={<DeleteOutlined />}
                      size="small"
                      onClick={(e) => handleDelete(address.id, e)}
                    />
                  </div>
                </div>
              </Radio.Button>
            ))}
          </Radio.Group>
          <Button
            type="dashed"
            icon={<PlusOutlined />}
            style={{ width: '100%', marginTop: 12 }}
            onClick={handleAdd}
          >
            添加新地址
          </Button>
        </div>
      )}

      <Modal
        title={editingAddress ? '编辑地址' : '新增地址'}
        open={formModalOpen}
        onCancel={() => setFormModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <AddressForm
          initialValues={editingAddress || undefined}
          onSuccess={handleFormSuccess}
          onCancel={() => setFormModalOpen(false)}
        />
      </Modal>
    </div>
  )
}

export default AddressSelector
