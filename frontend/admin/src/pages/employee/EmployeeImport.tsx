import { Card, Table, Button, Space, Alert, Statistic, Row, Col, message, Checkbox } from 'antd';
import { DownloadOutlined, UploadOutlined, CheckOutlined, CloseOutlined } from '@ant-design/icons';
import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { getImportTemplateApi, importEmployeesApi, previewImportApi } from '@/api';
import FileUpload from '@/components/FileUpload';
import { PrivacyName, PrivacyPhone } from '@/components/PrivacyMask';
import { ImportEmployeeResult, Employee } from '@/types';

export default function EmployeeImport() {
  const [importResult, setImportResult] = useState<ImportEmployeeResult | null>(null);
  const [importedData, setImportedData] = useState<Partial<Employee>[]>([]);
  const [overwrite, setOverwrite] = useState(false);

  const importMutation = useMutation({
    mutationFn: (file: File) => importEmployeesApi(file, overwrite),
    onSuccess: (result) => {
      setImportResult(result);
      message.success(`导入完成：成功 ${result.success} 条，失败 ${result.failed} 条`);
    },
    onError: () => message.error('导入失败')
  });

  const previewMutation = useMutation({
    mutationFn: (file: File) => previewImportApi(file),
    onSuccess: (result) => {
      setImportedData(result.data);
      setImportResult(result);
      message.success(`预览完成：共 ${result.data.length} 条数据`);
    },
    onError: () => message.error('预览失败')
  });

  const handleDownloadTemplate = () => {
    getImportTemplateApi();
  };

  const handlePreview = async (file: File) => {
    previewMutation.mutate(file);
  };

  const handleImport = async (file: File) => {
    importMutation.mutate(file);
  };

  const columns = [
    {
      title: '行号',
      dataIndex: 'index',
      width: 60,
      render: (_: any, __: any, index: number) => index + 1
    },
    {
      title: '工号',
      dataIndex: 'employeeNo',
      width: 120
    },
    {
      title: '姓名',
      dataIndex: 'name',
      width: 120,
      render: (name: string) => (name ? <PrivacyName value={name} /> : '-')
    },
    {
      title: '手机号',
      dataIndex: 'phone',
      width: 150,
      render: (phone: string) => (phone ? <PrivacyPhone value={phone} /> : '-')
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      width: 200
    },
    {
      title: '部门',
      dataIndex: 'department',
      width: 120
    },
    {
      title: '职位',
      dataIndex: 'position',
      width: 120
    },
    {
      title: '年度额度',
      dataIndex: 'quota',
      width: 120,
      render: (v: number) => (v ? `¥${v.toLocaleString()}` : '-')
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: (status: string) =>
        status === 'active' ? (
          <span style={{ color: '#52c41a' }}>
            <CheckOutlined /> 在职
          </span>
        ) : (
          <span style={{ color: '#f5222d' }}>
            <CloseOutlined /> 离职
          </span>
        )
    }
  ];

  const errorColumns = [
    {
      title: '行号',
      dataIndex: 'row',
      width: 80
    },
    {
      title: '错误信息',
      dataIndex: 'message',
      render: (message: string) => <span style={{ color: '#f5222d' }}>{message}</span>
    }
  ];

  return (
    <div>
      <Card title="批量导入员工" style={{ marginBottom: 16 }}>
        <Alert
          type="info"
          showIcon
          message="导入说明"
          description={
            <div>
              <p>1. 请先下载模板，按照模板格式填写员工信息</p>
              <p>2. 支持 Excel (.xlsx, .xls) 和 CSV 格式文件</p>
              <p>3. 必填字段：工号、姓名、手机号、部门</p>
              <p>4. 手机号格式必须为 11 位有效手机号</p>
            </div>
          }
          style={{ marginBottom: 16 }}
        />

        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
          <Button icon={<DownloadOutlined />} onClick={handleDownloadTemplate}>
            下载导入模板
          </Button>
          <Checkbox checked={overwrite} onChange={(e) => setOverwrite(e.target.checked)}>
            覆盖已存在的员工信息
          </Checkbox>
        </div>

        <div style={{ marginBottom: 16 }}>
          <h4 style={{ marginBottom: 8 }}>步骤 1：预览数据</h4>
          <FileUpload
            accept=".xlsx,.xls,.csv"
            uploadText="预览数据"
            onUpload={handlePreview}
            onSuccess={(data) => {
              console.log('Preview complete', data);
            }}
          />
        </div>

        {importedData.length > 0 && (
          <div>
            <h4 style={{ marginBottom: 8 }}>步骤 2：确认导入</h4>
            <FileUpload
              accept=".xlsx,.xls,.csv"
              uploadText="确认导入"
              onUpload={handleImport}
              tip="请确认预览数据无误后，选择同一文件进行导入"
            />
          </div>
        )}
      </Card>

      {importResult && (
        <>
          <Card title="导入结果统计" style={{ marginBottom: 16 }}>
            <Row gutter={16}>
              <Col xs={12} md={6}>
                <Statistic
                  title="总记录数"
                  value={importResult.success + importResult.failed}
                  valueStyle={{ color: '#1890ff' }}
                />
              </Col>
              <Col xs={12} md={6}>
                <Statistic
                  title="成功"
                  value={importResult.success}
                  valueStyle={{ color: '#52c41a' }}
                  prefix={<CheckOutlined />}
                />
              </Col>
              <Col xs={12} md={6}>
                <Statistic
                  title="失败"
                  value={importResult.failed}
                  valueStyle={{ color: '#f5222d' }}
                  prefix={<CloseOutlined />}
                />
              </Col>
              <Col xs={12} md={6}>
                <Statistic
                  title="成功率"
                  value={
                    importResult.success + importResult.failed > 0
                      ? Math.round(
                          (importResult.success / (importResult.success + importResult.failed)) * 100
                        )
                      : 0
                  }
                  suffix="%"
                  valueStyle={{ color: '#722ed1' }}
                />
              </Col>
            </Row>
          </Card>

          {importedData.length > 0 && (
            <Card title="预览数据" style={{ marginBottom: 16 }}>
              <Table
                dataSource={importedData}
                columns={columns}
                rowKey="employeeNo"
                pagination={{
                  pageSize: 10,
                  showSizeChanger: true,
                  pageSizeOptions: ['10', '20', '50']
                }}
                scroll={{ x: 'max-content' }}
              />
            </Card>
          )}

          {importResult.errors && importResult.errors.length > 0 && (
            <Card title="错误详情">
              <Alert
                type="error"
                showIcon
                message={`共 ${importResult.errors.length} 条错误，请修正后重新导入`}
                style={{ marginBottom: 16 }}
              />
              <Table
                dataSource={importResult.errors}
                columns={errorColumns}
                rowKey="row"
                pagination={false}
              />
            </Card>
          )}
        </>
      )}
    </div>
  );
}
