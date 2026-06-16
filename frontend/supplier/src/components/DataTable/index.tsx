import React from 'react'
import { Table, TableProps } from 'antd'
import type { ColumnsType } from 'antd/es/table'

export interface DataTableProps<T extends object = any> extends TableProps<T> {
  columns: ColumnsType<T>
  data: T[]
  loading?: boolean
  rowKey?: string | ((record: T) => string)
  pagination?: TableProps['pagination']
  rowSelection?: TableProps['rowSelection']
  scroll?: TableProps['scroll']
}

const DataTable = <T extends object = any>({
  columns,
  data,
  loading = false,
  rowKey = 'id',
  pagination,
  rowSelection,
  scroll,
  ...rest
}: DataTableProps<T>) => {
  return (
    <Table<T>
      columns={columns}
      dataSource={data}
      loading={loading}
      rowKey={rowKey}
      pagination={pagination || {
        showSizeChanger: true,
        showQuickJumper: true,
        showTotal: (total) => `共 ${total} 条记录`
      }}
      rowSelection={rowSelection}
      scroll={scroll || { x: 'max-content' }}
      size="middle"
      {...rest}
    />
  )
}

export default DataTable
