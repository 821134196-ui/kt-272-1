import { Button, Space, Input, Select, Popconfirm, message, Modal, Form, InputNumber, Upload } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined, UploadOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import {
  getGiftboxItemsApi,
  createGiftboxItemApi,
  updateGiftboxItemApi,
  deleteGiftboxItemApi,
  uploadItemImageApi,
  getCategoriesApi
} from '@/api';
import DataTable from '@/components/DataTable';
import { GiftboxItem } from '@/types';
import { ListParams } from '@/types/api';

export default function ItemList() {
  const queryClient = useQueryClient();
  const [params, setParams] = useState<ListParams>({ page: 1, pageSize: 10 });
  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<GiftboxItem | null>(null);
  const [form] = Form.useForm();
  const [imageUrl, setImageUrl] = useState('');

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['giftbox-items', params],
    queryFn: () => getGiftboxItemsApi(params)
  });

  const { data: categories } = useQuery({
    queryKey: ['giftbox-categories'],
    queryFn: getCategoriesApi
  });

  const createMutation = useMutation({
    mutationFn: createGiftboxItemApi,
    onSuccess: () => {
      message.success('创建成功');
      queryClient.invalidateQueries({ queryKey: ['giftbox-items'] });
      setModalVisible(false);
      form.resetFields();
      setImageUrl('');
    },
    onError: () => message.error('创建失败')
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<GiftboxItem> }) =>
      updateGiftboxItemApi(id, data),
    onSuccess: () => {
      message.success('更新成功');
      queryClient.invalidateQueries({ queryKey: ['giftbox-items'] });
      setModalVisible(false);
      setEditingItem(null);
      form.resetFields();
      setImageUrl('');
    },
    onError: () => message.error('更新失败')
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteGiftboxItemApi(id),
    onSuccess: () => {
      message.success('删除成功');
      queryClient.invalidateQueries({ queryKey: ['giftbox-items'] });
    },
    onError: () => message.error('删除失败')
  });

  const handleAdd = () => {
    setEditingItem(null);
    setImageUrl('');
    setModalVisible(true);
  };

  const handleEdit = (item: GiftboxItem) => {
    setEditingItem(item);
    setImageUrl(item.image);
    form.setFieldsValue({
      name: item.name,
      sku: item.sku,
      category: item.category,
      price: item.price,
      cost: item.cost,
      stock: item.stock,
      description: item.description,
      specification: item.specification
    });
    setModalVisible(true);
  };

  const handleSubmit = (values: any) => {
    const submitData = { ...values, image: imageUrl };
    if (editingItem) {
      updateMutation.mutate({ id: editingItem.id, data: submitData });
    } else {
      createMutation.mutate(submitData);
    }
  };

  const handleUpload = async (file: File) => {
    try {
      const result = await uploadItemImageApi(file);
      if (result.url) {
        setImageUrl(result.url);
        message.success('上传成功');
      } else {
        message.error('上传失败');
      }
    } catch {
      message.error('上传失败');
    }
    return false;
  };

  const columns = [
    {
      title: '图片',
      dataIndex: 'image',
      width: 70,
      render: (img: string) =>
        img ? (
          <img
            src={img}
            alt="item"
            style={{ width: 48, height: 48, borderRadius: 4, objectFit: 'cover' }}
          />
        ) : null
    },
    {
      title: '商品名称',
      dataIndex: 'name',
      width: 180
    },
    {
      title: 'SKU',
      dataIndex: 'sku',
      width: 140
    },
    {
      title: '类别',
      dataIndex: 'category',
      width: 100
    },
    {
      title: '规格',
      dataIndex: 'specification',
      width: 120
    },
    {
      title: '售价',
      dataIndex: 'price',
      width: 100,
      render: (v: number) => `¥${v.toLocaleString()}`
    },
    {
      title: '成本',
      dataIndex: 'cost',
      width: 100,
      render: (v: number) => `¥${v.toLocaleString()}`
    },
    {
      title: '库存',
      dataIndex: 'stock',
      width: 80
    },
    {
      title: '描述',
      dataIndex: 'description',
      ellipsis: true
    },
    {
      title: '操作',
      key: 'actions',
      width: 140,
      fixed: 'right' as const,
      render: (_: any, record: GiftboxItem) => (
        <Space>
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定删除该商品吗？"
            onConfirm={() => deleteMutation.mutate(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button
              type="link"
              size="small"
              danger
              icon={<DeleteOutlined />}
              loading={deleteMutation.isPending}
            >
              删除
            </Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Space>
          <Input.Search
            placeholder="搜索商品名称/SKU"
            allowClear
            enterButton={<SearchOutlined />}
            onSearch={(keyword) => setParams({ ...params, page: 1, keyword })}
            style={{ width: 240 }}
          />
          <Select
            placeholder="筛选类别"
            allowClear
            onChange={(status) => setParams({ ...params, page: 1, status })}
            style={{ width: 140 }}
          >
            {categories?.map((cat) => (
              <Select.Option key={cat} value={cat}>
                {cat}
              </Select.Option>
            ))}
          </Select>
          <Button onClick={() => refetch()}>刷新</Button>
        </Space>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
          新增商品
        </Button>
      </div>

      <DataTable
        data={data?.items || []}
        loading={isLoading}
        columns={columns}
        pagination={{
          current: data?.page || 1,
          pageSize: data?.pageSize || 10,
          total: data?.total || 0
        }}
        onPageChange={(page, pageSize) => setParams({ ...params, page, pageSize })}
        rowKey="id"
      />

      <Modal
        title={editingItem ? '编辑商品' : '新增商品'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={600}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            name="name"
            label="商品名称"
            rules={[{ required: true, message: '请输入商品名称' }]}
          >
            <Input placeholder="请输入商品名称" />
          </Form.Item>
          <Form.Item
            name="sku"
            label="SKU"
            rules={[{ required: true, message: '请输入SKU' }]}
          >
            <Input placeholder="请输入SKU" />
          </Form.Item>
          <div style={{ display: 'flex', gap: 16 }}>
            <Form.Item
              name="category"
              label="类别"
              rules={[{ required: true, message: '请选择类别' }]}
              style={{ flex: 1 }}
            >
              <Select placeholder="请选择类别">
                {categories?.map((cat) => (
                  <Select.Option key={cat} value={cat}>
                    {cat}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item
              name="specification"
              label="规格"
              style={{ flex: 1 }}
            >
              <Input placeholder="如：500g/盒" />
            </Form.Item>
          </div>
          <div style={{ display: 'flex', gap: 16 }}>
            <Form.Item
              name="price"
              label="售价"
              rules={[{ required: true, message: '请输入售价' }]}
              style={{ flex: 1 }}
            >
              <InputNumber style={{ width: '100%' }} min={0} precision={2} prefix="¥" />
            </Form.Item>
            <Form.Item
              name="cost"
              label="成本"
              rules={[{ required: true, message: '请输入成本' }]}
              style={{ flex: 1 }}
            >
              <InputNumber style={{ width: '100%' }} min={0} precision={2} prefix="¥" />
            </Form.Item>
            <Form.Item
              name="stock"
              label="库存"
              rules={[{ required: true, message: '请输入库存' }]}
              style={{ flex: 1 }}
            >
              <InputNumber style={{ width: '100%' }} min={0} />
            </Form.Item>
          </div>
          <Form.Item label="商品图片">
            <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
              {imageUrl ? (
                <div style={{ position: 'relative' }}>
                  <img
                    src={imageUrl}
                    alt="preview"
                    style={{ width: 100, height: 100, borderRadius: 8, objectFit: 'cover' }}
                  />
                  <Button
                    type="text"
                    danger
                    size="small"
                    style={{ position: 'absolute', top: 0, right: 0 }}
                    onClick={() => setImageUrl('')}
                  >
                    移除
                  </Button>
                </div>
              ) : (
                <Upload beforeUpload={handleUpload} showUploadList={false}>
                  <Button icon={<UploadOutlined />}>上传图片</Button>
                </Upload>
              )}
            </div>
          </Form.Item>
          <Form.Item name="description" label="商品描述">
            <Input.TextArea rows={3} placeholder="请输入商品描述" />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button
                type="primary"
                htmlType="submit"
                loading={createMutation.isPending || updateMutation.isPending}
              >
                {editingItem ? '保存修改' : '创建商品'}
              </Button>
              <Button onClick={() => setModalVisible(false)}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
