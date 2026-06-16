import React from 'react';
import { Table, Empty, Spin } from 'antd';
import type { TableProps } from 'antd';
import { PaginationResponse } from '@/types/api';
import { useQuery } from '@tanstack/react-query';

interface DataTableProps<T extends object> extends TableProps<T> {
  loading?: boolean;
  data?: T[];
  pagination?: {
    current: number;
    pageSize: number;
    total: number;
    showSizeChanger?: boolean;
    pageSizeOptions?: string[];
  } | false;
  onChange?: (pagination: any) => void;
  onPageChange?: (page: number, pageSize: number) => void;
  scroll?: { x?: number | string | true; y?: number | string };
}

export default function DataTable<T extends object>({
  loading,
  data,
  columns,
  pagination,
  onChange,
  onPageChange,
  rowKey = 'id',
  scroll,
  ...restProps
}: DataTableProps<T>) {
  const isEmpty = !loading && (!data || data.length === 0);

  const handleTableChange = (page: any) => {
    onChange?.(page);
    onPageChange?.(page.current, page.pageSize);
  };

  return (
    <div>
      {loading && (
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <Spin size="large" />
        </div>
      )}
      {!loading && isEmpty && (
        <Empty description="暂无数据" style={{ padding: '60px 0' }} />
      )}
      {!loading && !isEmpty && (
        <Table<T>
          rowKey={rowKey}
          columns={columns}
          dataSource={data}
          pagination={pagination || false}
          onChange={handleTableChange}
          scroll={scroll}
          {...restProps}
        />
      )}
    </div>
  );
}

interface QueryDataTableProps<T extends object> {
  queryKey: readonly unknown[];
  queryFn: (params: any) => Promise<PaginationResponse<T>>;
  columns: TableProps<T>['columns'];
  rowKey?: string;
  scroll?: { x?: number | string | true; y?: number | string };
  loading?: boolean;
  showPagination?: boolean;
  onRowClick?: (record: T) => void;
  defaultPageSize?: number;
}

export function QueryDataTable<T extends object>({
  queryKey,
  queryFn,
  columns,
  rowKey = 'id',
  scroll,
  loading: externalLoading,
  showPagination = true,
  onRowClick,
  defaultPageSize = 20
}: QueryDataTableProps<T>) {
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(defaultPageSize);

  const { data, isLoading } = useQuery({
    queryKey: [...queryKey, page, pageSize],
    queryFn: () => queryFn({ page, pageSize })
  });

  const handleTableChange = (pagination: any) => {
    setPage(pagination.current);
    setPageSize(pagination.pageSize);
  };

  return (
    <DataTable<T>
      loading={externalLoading || isLoading}
      data={data?.items || []}
      columns={columns}
      rowKey={rowKey}
      scroll={scroll}
      pagination={
        showPagination
          ? {
              current: page,
              pageSize,
              total: data?.total || 0,
              showSizeChanger: true,
              pageSizeOptions: ['10', '20', '50', '100']
            }
          : false
      }
      onChange={handleTableChange}
      onRow={onRowClick ? (record) => ({ onClick: () => onRowClick(record) }) : undefined}
    />
  );
}
