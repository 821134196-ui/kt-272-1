import React, { useState, useEffect } from 'react'
import {
  Card,
  Button,
  List,
  Tag,
  Spin,
  Empty,
  Modal,
  message,
  Popconfirm,
  Descriptions
} from 'antd'
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  StarOutlined,
  EnvironmentOutlined
} from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { selfApi } from '../../api/self'
import { useSelfStore } from '../../store/useSelfStore'
import { Address } from '../../types'
import AddressForm from './AddressForm'

const AddressList: React.FC = () => {
  const [formModalOpen, setFormModalOpen] = useState(false)
  const [editingAddress, setEditingAddress] = useState<Address | null>(null)
  const { addresses, setAddresses, addAddress, updateAddress, removeAddress } =
    useSelfStore()

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['addresses'],
    queryFn: () => selfApi.getAddresses()
  })

  useEffect(() => {
    if (data) {
      setAddresses(data)
    }
  }, [data])

  const handleAdd = () => {
    setEditingAddress(null)
    setFormModalOpen(true)
  }

  const handleEdit = (address: Address) => {
    setEditingAddress(address)
    setFormModalOpen(true)
  }

  const handleDelete = async (id: string) => {
    try {
      await selfApi.deleteAddress(id)
      removeAddress(id)
      message.success('删除成功')
    } catch (error) {
      console.error('Delete error:', error)
    }
  }

  const handleSetDefault = async (id: string) => {
    try {
      const updatedAddress = await selfApi.setDefaultAddress(id)
      updateAddress(updatedAddress)
      message.success('已设为默认地址')
    } catch (error) {
      console.error('Set default error:', error)
    }
  }

  const handleFormSuccess = () => {
    setFormModalOpen(false)
    setEditingAddress(null)
    refetch()
  }

  if (isLoading) {
    return (
      <div style={{ textAlign: 'center', padding: 60 }}>
        <Spin tip="加载中..." size="large" />
      </div>
    )
  }

  return (
    <div>
      <Card
        style={{ marginBottom: 24 }}
        bodyStyle={{ padding: '16px 24px' }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 16
          }}
        >
          <h2 style={{ margin: 0 }}>收货地址管理</h2>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAdd}
            size="large"
          >
            新增地址
          </Button>
        </div>
      </Card>

      {addresses.length === 0 ? (
        <Empty
          description="暂无收货地址"
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          style={{ padding: 60 }}
        >
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            添加地址
          </Button>
        </Empty>
      ) : (
        <Card>
          <List
            dataSource={[...addresses].sort((a, b) =>
              a.isDefault === b.isDefault ? 0 : a.isDefault ? -1 : 1
            )}
            renderItem={(address) => (
              <List.Item
                key={address.id}
                style={{
                  padding: '20px 0',
                  borderBottom: '1px solid #f0f0f0'
                }}
                actions={[
                  !address.isDefault && (
                    <Button
                      type="text"
                      icon={<StarOutlined />}
                      onClick={() => handleSetDefault(address.id)}
                      key="default"
                    >
                      设为默认
                    </Button>
                  ),
                  <Button
                    type="text"
                    icon={<EditOutlined />}
                    onClick={() => handleEdit(address)}
                    key="edit"
                  >
                    编辑
                  </Button>,
                  <Popconfirm
                    title="确认删除"
                    description="确定要删除这个地址吗？"
                    onConfirm={() => handleDelete(address.id)}
                    okText="确认"
                    cancelText="取消"
                  >
                    <Button type="text" danger icon={<DeleteOutlined />} key="delete">
                      删除
                    </Button>
                  </Popconfirm>
                ].filter(Boolean)}
              >
                <List.Item.Meta
                  avatar={
                    <div
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: '50%',
                        background: address.isDefault ? '#1677ff' : '#d9d9d9',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#fff',
                        fontSize: 20
                      }}
                    >
                      <EnvironmentOutlined />
                    </div>
                  }
                  title={
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        marginBottom: 8
                      }}
                    >
                      <span style={{ fontSize: 16, fontWeight: 600 }}>
                        {address.recipientName}
                      </span>
                      <span style={{ color: '#666' }}>{address.phone}</span>
                      {address.isDefault && (
                        <Tag color="blue">默认地址</Tag>
                      )}
                    </div>
                  }
                  description={
                    <div>
                      <Descriptions column={1} size="small" bordered>
                        <Descriptions.Item label="完整地址">
                          <div style={{ color: '#333' }}>
                            {address.province} {address.city} {address.district}
                          </div>
                          <div style={{ color: '#333', marginTop: 4 }}>
                            {address.detail}
                          </div>
                        </Descriptions.Item>
                      </Descriptions>
                    </div>
                  }
                />
              </List.Item>
            )}
          />
        </Card>
      )}

      <Modal
        title={editingAddress ? '编辑地址' : '新增地址'}
        open={formModalOpen}
        onCancel={() => setFormModalOpen(false)}
        footer={null}
        width={680}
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

export default AddressList
