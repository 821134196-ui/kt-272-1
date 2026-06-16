import { Button, Space, Input, Select, Popconfirm, message, Tag } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { getGiftboxTemplatesApi, deleteGiftboxTemplateApi, publishGiftboxTemplateApi, unpublishGiftboxTemplateApi } from '@/api';
import DataTable from '@/components/DataTable';
import { GiftboxStatusBadge } from '@/components/StatusBadge';
import { ROUTES } from '@/router/routes';
import { GiftboxTemplate, GiftboxStatus } from '@/types';
import { ListParams } from '@/types/api';

export default function TemplateList() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [params, setParams] = useState<ListParams>({ page: 1, pageSize: 10 });

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['giftbox-templates', params],
    queryFn: () => getGiftboxTemplatesApi(params)
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteGiftboxTemplateApi(id),
    onSuccess: () => {
      message.success('删除成功');
      queryClient.invalidateQueries({ queryKey: ['giftbox-templates'] });
    },
    onError: () => message.error('删除失败')
  });

  const publishMutation = useMutation({
    mutationFn: (id: string) => publishGiftboxTemplateApi(id),
    onSuccess: () => {
      message.success('发布成功');
      queryClient.invalidateQueries({ queryKey: ['giftbox-templates'] });
    },
    onError: () => message.error('发布失败')
  });

  const unpublishMutation = useMutation({
    mutationFn: (id: string) => unpublishGiftboxTemplateApi(id),
    onSuccess: () => {
      message.success('已下架');
      queryClient.invalidateQueries({ queryKey: ['giftbox-templates'] });
    },
    onError: () => message.error('操作失败')
  });

  const handleSearch = (keyword: string) => {
    setParams({ ...params, page: 1, keyword });
  };

  const handleStatusChange = (status: string) => {
    setParams({ ...params, page: 1, status });
  };

  const columns = [
    {
      title: '封面',
      dataIndex: 'coverImage',
      width: 80,
      render: (img: string) => (
        <img
          src={img}
          alt="cover"
          style={{ width: 48, height: 48, borderRadius: 4, objectFit: 'cover' }}
        />
      )
    },
    {
      title: '模板名称',
      dataIndex: 'name',
      width: 150
    },
    {
      title: '描述',
      dataIndex: 'description',
      ellipsis: true
    },
    {
      title: '价格',
      dataIndex: 'price',
      width: 100,
      render: (price: number) => `¥${price.toLocaleString()}`
    },
    {
      title: '成本',
      dataIndex: 'cost',
      width: 100,
      render: (cost: number) => `¥${cost.toLocaleString()}`
    },
    {
      title: '内容物数量',
      dataIndex: 'items',
      width: 120,
      render: (items: any[]) => items?.length || 0
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: (status: GiftboxStatus) => <GiftboxStatusBadge status={status} />
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      width: 180
    },
    {
      title: '操作',
      key: 'actions',
      width: 240,
      fixed: 'right' as const,
      render: (_: any, record: GiftboxTemplate) => (
        <Space>
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => navigate(ROUTES.GIFTBOX_TEMPLATE_EDIT.replace(':id', record.id))}
          >
            编辑
          </Button>
          {record.status === GiftboxStatus.DRAFT && (
            <Button
              type="link"
              size="small"
              onClick={() => publishMutation.mutate(record.id)}
              loading={publishMutation.isPending}
            >
              发布
            </Button>
          )}
          {record.status === GiftboxStatus.ACTIVE && (
            <Button
              type="link"
              size="small"
              danger
              onClick={() => unpublishMutation.mutate(record.id)}
              loading={unpublishMutation.isPending}
            >
              下架
            </Button>
          )}
          <Popconfirm
            title="确定删除该模板吗？"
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
            placeholder="搜索模板名称"
            allowClear
            enterButton={<SearchOutlined />}
            onSearch={handleSearch}
            style={{ width: 240 }}
          />
          <Select
            placeholder="筛选状态"
            allowClear
            onChange={handleStatusChange}
            style={{ width: 140 }}
          >
            <Select.Option value="draft">草稿</Select.Option>
            <Select.Option value="active">启用中</Select.Option>
            <Select.Option value="inactive">已停用</Select.Option>
          </Select>
          <Button onClick={() => refetch()}>刷新</Button>
        </Space>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => navigate(ROUTES.GIFTBOX_TEMPLATE_CREATE)}
        >
          新建模板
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
    </div>
  );
}
