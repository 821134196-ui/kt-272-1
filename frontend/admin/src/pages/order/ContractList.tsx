import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Table, Button, Space, Modal, Form, Input, InputNumber, DatePicker, message, Tag } from 'antd';
import { SearchOutlined, DownloadOutlined, FileTextOutlined, CheckCircleOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { QueryDataTable } from '@/components/DataTable';
import { getContractsApi, generateContractApi, signContractApi, downloadContractApi, updateContractApi } from '@/api';
import { Contract } from '@/types';
import { ListParams } from '@/types/api';

const ContractList: React.FC = () => {
  const queryClient = useQueryClient();
  const [searchForm] = Form.useForm();
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editingContract, setEditingContract] = useState<Contract | null>(null);
  const [editForm] = Form.useForm();

  const { isLoading, refetch } = useQuery({
    queryKey: ['contracts'],
    queryFn: () => getContractsApi({ page: 1, pageSize: 20 }),
  });

  const generateMutation = useMutation({
    mutationFn: (orderId: string) => generateContractApi(orderId),
    onSuccess: () => {
      message.success('合同生成成功');
      queryClient.invalidateQueries({ queryKey: ['contracts'] });
    },
    onError: () => {
      message.error('合同生成失败');
    },
  });

  const signMutation = useMutation({
    mutationFn: (id: string) => signContractApi(id),
    onSuccess: () => {
      message.success('合同签署成功');
      queryClient.invalidateQueries({ queryKey: ['contracts'] });
    },
    onError: () => {
      message.error('合同签署失败');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Contract> }) =>
      updateContractApi(id, data),
    onSuccess: () => {
      message.success('合同更新成功');
      setEditModalVisible(false);
      queryClient.invalidateQueries({ queryKey: ['contracts'] });
    },
    onError: () => {
      message.error('合同更新失败');
    },
  });

  const handleSearch = (values: any) => {
    refetch();
  };

  const handleEdit = (contract: Contract) => {
    setEditingContract(contract);
    editForm.setFieldsValue({
      ...contract,
      signedAt: contract.signedAt ? dayjs(contract.signedAt) : null,
    });
    setEditModalVisible(true);
  };

  const handleEditSubmit = (values: any) => {
    if (!editingContract) return;
    updateMutation.mutate({
      id: editingContract.id,
      data: {
        ...values,
        signedAt: values.signedAt ? values.signedAt.format('YYYY-MM-DD') : undefined,
      },
    });
  };

  const handleDownload = async (id: string) => {
    try {
      await downloadContractApi(id);
      message.success('下载成功');
    } catch {
      message.error('下载失败');
    }
  };

  const columns = [
    {
      title: '合同编号',
      dataIndex: 'contractNo',
      key: 'contractNo',
      width: 180,
      render: (text: string) => (
        <Space>
          <FileTextOutlined />
          {text}
        </Space>
      ),
    },
    {
      title: '关联订单',
      dataIndex: 'orderId',
      key: 'orderId',
      width: 180,
    },
    {
      title: '报价金额',
      dataIndex: 'quotationAmount',
      key: 'quotationAmount',
      width: 120,
      render: (val: number) => <span>¥{val.toFixed(2)}</span>,
    },
    {
      title: '实际金额',
      dataIndex: 'actualAmount',
      key: 'actualAmount',
      width: 120,
      render: (val: number) => <span style={{ color: '#52c41a', fontWeight: 'bold' }}>¥{val.toFixed(2)}</span>,
    },
    {
      title: '折扣率',
      dataIndex: 'discountRate',
      key: 'discountRate',
      width: 100,
      render: (val: number) => <Tag color="blue">{(val * 100).toFixed(0)}%</Tag>,
    },
    {
      title: '签署状态',
      dataIndex: 'signedAt',
      key: 'signedAt',
      width: 100,
      render: (val: string) => (
        val ? <Tag color="green">已签署</Tag> : <Tag color="orange">待签署</Tag>
      ),
    },
    {
      title: '签署日期',
      dataIndex: 'signedAt',
      key: 'signedAtDate',
      width: 120,
      render: (val: string) => val || '-',
    },
    {
      title: '操作',
      key: 'actions',
      width: 240,
      fixed: 'right' as const,
      render: (_: any, record: Contract) => (
        <Space size="small">
          <Button type="link" size="small" onClick={() => handleEdit(record)}>
            编辑
          </Button>
          {!record.signedAt && (
            <Button
              type="link"
              size="small"
              icon={<CheckCircleOutlined />}
              onClick={() => signMutation.mutate(record.id)}
              loading={signMutation.isPending}
            >
              签署
            </Button>
          )}
          <Button
            type="link"
            size="small"
            icon={<DownloadOutlined />}
            onClick={() => handleDownload(record.id)}
          >
            下载
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Form
        form={searchForm}
        layout="inline"
        onFinish={handleSearch}
        style={{ marginBottom: 16 }}
      >
        <Form.Item name="contractNo" label="合同编号">
          <Input placeholder="请输入" allowClear />
        </Form.Item>
        <Form.Item name="orderId" label="订单号">
          <Input placeholder="请输入" allowClear />
        </Form.Item>
        <Form.Item name="startDate" label="日期范围">
          <DatePicker.RangePicker />
        </Form.Item>
        <Form.Item>
          <Space>
            <Button type="primary" htmlType="submit" icon={<SearchOutlined />}>
              搜索
            </Button>
            <Button onClick={() => searchForm.resetFields()}>重置</Button>
          </Space>
        </Form.Item>
      </Form>

      <QueryDataTable
        columns={columns}
        queryKey={['contracts']}
        queryFn={(params: ListParams) => getContractsApi(params)}
        rowKey="id"
        loading={isLoading}
      />

      <Modal
        title="编辑合同"
        open={editModalVisible}
        onCancel={() => setEditModalVisible(false)}
        footer={null}
        width={600}
      >
        <Form
          form={editForm}
          layout="vertical"
          onFinish={handleEditSubmit}
        >
          <Form.Item name="contractNo" label="合同编号">
            <Input disabled />
          </Form.Item>
          <Form.Item
            name="quotationAmount"
            label="报价金额"
            rules={[{ required: true, message: '请输入报价金额' }]}
          >
            <InputNumber style={{ width: '100%' }} prefix="¥" min={0} />
          </Form.Item>
          <Form.Item
            name="actualAmount"
            label="实际金额"
            rules={[{ required: true, message: '请输入实际金额' }]}
          >
            <InputNumber style={{ width: '100%' }} prefix="¥" min={0} />
          </Form.Item>
          <Form.Item
            name="discountRate"
            label="折扣率"
            rules={[{ required: true, message: '请输入折扣率' }]}
          >
            <InputNumber<number> style={{ width: '100%' }} min={0} max={1} step={0.01} suffix="%" formatter={(value) => value ? `${value * 100}` : ''} parser={(value) => value ? parseFloat(value) / 100 : 0} />
          </Form.Item>
          <Form.Item name="terms" label="合同条款">
            <Input.TextArea rows={4} placeholder="请输入合同条款" />
          </Form.Item>
          <Form.Item name="signedAt" label="签署日期">
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={updateMutation.isPending}>
                保存
              </Button>
              <Button onClick={() => setEditModalVisible(false)}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ContractList;
