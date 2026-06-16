import { Button, Space, Input, Select, message, Tag } from 'antd';
import { SearchOutlined, EditOutlined, DeleteOutlined, ReloadOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { getEmployeesApi, getEmployeeAddressesApi, deleteEmployeeAddressApi, getDepartmentsApi } from '@/api';
import DataTable from '@/components/DataTable';
import { PrivacyName, PrivacyPhone, PrivacyAddress } from '@/components/PrivacyMask';
import { Employee, EmployeeAddress } from '@/types';
import { ListParams } from '@/types/api';
import { maskFullAddress } from '@/utils/privacy';

export default function AddressList() {
  const queryClient = useQueryClient();
  const [selectedEmployee, setSelectedEmployee] = useState<string>('');

  const { data: employees } = useQuery({
    queryKey: ['employees-select'],
    queryFn: () => getEmployeesApi({ page: 1, pageSize: 1000, status: 'active' })
  });

  const { data: departments } = useQuery({
    queryKey: ['departments'],
    queryFn: getDepartmentsApi
  });

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['employee-addresses', selectedEmployee],
    queryFn: () => getEmployeeAddressesApi(selectedEmployee),
    enabled: !!selectedEmployee
  });

  const deleteMutation = useMutation({
    mutationFn: ({ employeeId, addressId }: { employeeId: string; addressId: string }) =>
      deleteEmployeeAddressApi(employeeId, addressId),
    onSuccess: () => {
      message.success('删除成功');
      queryClient.invalidateQueries({ queryKey: ['employee-addresses'] });
    },
    onError: () => message.error('删除失败')
  });

  const columns = [
    {
      title: '收货人',
      dataIndex: 'name',
      width: 120,
      render: (name: string) => <PrivacyName value={name} />
    },
    {
      title: '联系电话',
      dataIndex: 'phone',
      width: 150,
      render: (phone: string) => <PrivacyPhone value={phone} />
    },
    {
      title: '地址',
      dataIndex: 'address',
      render: (_: any, record: EmployeeAddress) => (
        <PrivacyAddress
          value={maskFullAddress(record.province, record.city, record.district, record.address)}
        />
      )
    },
    {
      title: '是否默认',
      dataIndex: 'isDefault',
      width: 100,
      render: (isDefault: boolean) =>
        isDefault ? <Tag color="green">默认地址</Tag> : <Tag>普通地址</Tag>
    },
    {
      title: '操作',
      key: 'actions',
      width: 120,
      fixed: 'right' as const,
      render: (_: any, record: EmployeeAddress) => (
        <Space>
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => message.info('编辑功能')}
          >
            编辑
          </Button>
          <Button
            type="link"
            size="small"
            danger
            icon={<DeleteOutlined />}
            onClick={() =>
              deleteMutation.mutate({
                employeeId: record.employeeId,
                addressId: record.id
              })
            }
            loading={deleteMutation.isPending}
          >
            删除
          </Button>
        </Space>
      )
    }
  ];

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Space>
          <Select
            placeholder="选择员工"
            allowClear
            showSearch
            optionFilterProp="children"
            value={selectedEmployee || undefined}
            onChange={setSelectedEmployee}
            style={{ width: 240 }}
          >
            {employees?.items?.map((emp: Employee) => (
              <Select.Option key={emp.id} value={emp.id}>
                {emp.employeeNo} - {emp.name} - {emp.department}
              </Select.Option>
            ))}
          </Select>
          <Select
            placeholder="筛选部门"
            allowClear
            style={{ width: 140 }}
          >
            {departments?.map((dept: string) => (
              <Select.Option key={dept} value={dept}>
                {dept}
              </Select.Option>
            ))}
          </Select>
          <Input.Search
            placeholder="搜索收货人/手机号"
            allowClear
            enterButton={<SearchOutlined />}
            style={{ width: 240 }}
          />
          <Button icon={<ReloadOutlined />} onClick={() => refetch()}>
            刷新
          </Button>
        </Space>
      </div>

      {!selectedEmployee ? (
        <div style={{ textAlign: 'center', padding: 50, color: '#999' }}>
          请先选择员工查看其收货地址
        </div>
      ) : (
        <DataTable
          data={data || []}
          loading={isLoading}
          columns={columns}
          pagination={false}
          rowKey="id"
        />
      )}
    </div>
  );
}
