import { Button, Space, Input, Select, DatePicker, message, Popconfirm } from 'antd';
import { SearchOutlined, EyeOutlined, PlusOutlined, ReloadOutlined, DownloadOutlined, StopOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getOrdersApi, cancelOrderApi, exportOrdersApi } from '@/api';
import DataTable from '@/components/DataTable';
import { OrderStatusBadge } from '@/components/StatusBadge';
import { PrivacyName, PrivacyPhone } from '@/components/PrivacyMask';
import BatchProgressBar from '@/components/ProgressBar';
import { ROUTES } from '@/router/routes';
import { Order, OrderStatus } from '@/types';
import { ListParams } from '@/types/api';
import dayjs from 'dayjs';

const { RangePicker } = DatePicker;

export default function OrderList() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [params, setParams] = useState<ListParams>({ page: 1, pageSize: 10 });

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['orders', params],
    queryFn: () => getOrdersApi(params)
  });

  const cancelMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => cancelOrderApi(id, reason),
    onSuccess: () => {
      message.success('订单已取消');
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
    onError: () => message.error('取消失败')
  });

  const handleSearch = (keyword: string) => {
    setParams({ ...params, page: 1, keyword });
  };

  const handleStatusChange = (status: string) => {
    setParams({ ...params, page: 1, status });
  };

  const handleDateChange = (dates: any) => {
    if (dates && dates.length === 2) {
      setParams({
        ...params,
        page: 1,
        startDate: dates[0].format('YYYY-MM-DD'),
        endDate: dates[1].format('YYYY-MM-DD')
      });
    } else {
      const { startDate, endDate, ...rest } = params;
      setParams({ ...rest, page: 1 });
    }
  };

  const columns = [
    {
      title: '订单号',
      dataIndex: 'orderNo',
      width: 160,
      render: (no: string, record: Order) => (
        <a onClick={() => navigate(ROUTES.ORDER_DETAIL.replace(':id', record.id))}>
          {no}
        </a>
      )
    },
    {
      title: '员工姓名',
      dataIndex: 'employeeName',
      width: 120,
      render: (name: string) => <PrivacyName value={name} />
    },
    {
      title: '联系电话',
      dataIndex: 'address',
      width: 150,
      render: (addr: any) => addr?.phone && <PrivacyPhone value={addr.phone} />
    },
    {
      title: '部门',
      dataIndex: 'department',
      width: 120
    },
    {
      title: '礼盒模板',
      dataIndex: 'templateName',
      width: 160
    },
    {
      title: '订单金额',
      dataIndex: 'totalAmount',
      width: 120,
      render: (v: number) => `¥${v.toLocaleString()}`
    },
    {
      title: '成本金额',
      dataIndex: 'costAmount',
      width: 120,
      render: (v: number) => `¥${v.toLocaleString()}`
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 120,
      render: (status: OrderStatus) => <OrderStatusBadge status={status} size="small" />
    },
    {
      title: '发货进度',
      dataIndex: 'batches',
      width: 200,
      render: (batches: any[]) => batches && <BatchProgressBar batches={batches} showDetail={false} size="small" />
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      width: 180
    },
    {
      title: '操作',
      key: 'actions',
      width: 180,
      fixed: 'right' as const,
      render: (_: any, record: Order) => (
        <Space>
          <Button
            type="link"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => navigate(ROUTES.ORDER_DETAIL.replace(':id', record.id))}
          >
            详情
          </Button>
          {record.status === OrderStatus.PENDING_APPROVAL && (
            <Popconfirm
              title="确定取消该订单吗？"
              onConfirm={() => cancelMutation.mutate({ id: record.id, reason: '管理员取消' })}
              okText="确定"
              cancelText="取消"
            >
              <Button
                type="link"
                size="small"
                danger
                icon={<StopOutlined />}
                loading={cancelMutation.isPending}
              >
                取消
              </Button>
            </Popconfirm>
          )}
        </Space>
      )
    }
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Space wrap>
          <Input.Search
            placeholder="搜索订单号/员工姓名"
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
            <Select.Option value="pending_approval">待审批</Select.Option>
            <Select.Option value="approved">已通过</Select.Option>
            <Select.Option value="processing">处理中</Select.Option>
            <Select.Option value="partially_shipped">部分发货</Select.Option>
            <Select.Option value="shipped">已发货</Select.Option>
            <Select.Option value="delivered">已送达</Select.Option>
            <Select.Option value="completed">已完成</Select.Option>
            <Select.Option value="cancelled">已取消</Select.Option>
          </Select>
          <RangePicker onChange={handleDateChange} />
          <Button icon={<ReloadOutlined />} onClick={() => refetch()}>
            刷新
          </Button>
          <Button icon={<DownloadOutlined />} onClick={() => exportOrdersApi(params)}>
            导出
          </Button>
        </Space>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate(ROUTES.ORDER_CREATE)}>
          创建订单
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
