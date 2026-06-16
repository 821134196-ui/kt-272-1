import { Upload, Button, Progress, Alert, message } from 'antd';
import { UploadOutlined, FileExcelOutlined, FileOutlined } from '@ant-design/icons';
import { useState } from 'react';
import type { UploadProps, UploadFile } from 'antd/es/upload/interface';

interface FileUploadProps {
  accept?: string;
  maxSize?: number;
  maxCount?: number;
  multiple?: boolean;
  action?: string;
  uploadText?: string;
  tip?: string;
  onUpload?: (file: File) => Promise<any>;
  onSuccess?: (data: any, file: UploadFile) => void;
  onError?: (error: Error, file: UploadFile) => void;
  beforeUpload?: (file: File) => boolean | Promise<boolean>;
  showUploadList?: boolean;
}

export default function FileUpload({
  accept = '.xlsx,.xls,.csv',
  maxSize = 10 * 1024 * 1024,
  maxCount = 1,
  multiple = false,
  action,
  uploadText = '上传文件',
  tip,
  onUpload,
  onSuccess,
  onError,
  beforeUpload,
  showUploadList = true
}: FileUploadProps) {
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const validateFileType = (file: File): boolean => {
    const extension = file.name.split('.').pop()?.toLowerCase();
    if (!extension) return false;

    const allowedTypes = accept
      .split(',')
      .map((t) => t.trim().replace('.', ''));

    if (!allowedTypes.includes(extension)) {
      message.error(`不支持的文件类型，请上传 ${accept} 格式的文件`);
      return false;
    }

    return true;
  };

  const validateFileSize = (file: File): boolean => {
    if (file.size > maxSize) {
      message.error(`文件大小不能超过 ${maxSize / 1024 / 1024}MB`);
      return false;
    }
    return true;
  };

  const handleBeforeUpload: UploadProps['beforeUpload'] = async (file) => {
    if (!validateFileType(file)) return Upload.LIST_IGNORE;
    if (!validateFileSize(file)) return Upload.LIST_IGNORE;

    if (beforeUpload) {
      const result = await beforeUpload(file);
      if (!result) return Upload.LIST_IGNORE;
    }

    return false;
  };

  const handleChange: UploadProps['onChange'] = ({ fileList: newFileList }) => {
    setFileList(newFileList);
  };

  const handleUpload = async () => {
    if (fileList.length === 0) {
      message.warning('请先选择文件');
      return;
    }

    setUploading(true);
    setProgress(0);

    try {
      for (const file of fileList) {
        if (file.status !== 'done') {
          const simProgress = () => {
            let current = 0;
            const interval = setInterval(() => {
              current += 10;
              setProgress(current);
              if (current >= 90) clearInterval(interval);
            }, 200);
            return interval;
          };

          const interval = simProgress();

          try {
            let result;
            if (onUpload) {
              result = await onUpload(file.originFileObj as File);
            } else if (action) {
              const formData = new FormData();
              formData.append('file', file.originFileObj as File);
              const response = await fetch(action, { method: 'POST', body: formData });
              result = await response.json();
            }

            clearInterval(interval);
            setProgress(100);
            file.status = 'done';
            file.response = result;
            onSuccess?.(result, file);
            message.success(`${file.name} 上传成功`);
          } catch (error) {
            clearInterval(interval);
            file.status = 'error';
            file.error = error as Error;
            onError?.(error as Error, file);
            message.error(`${file.name} 上传失败: ${(error as Error).message}`);
          }
        }
      }
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const getFileIcon = (fileName: string) => {
    const ext = fileName.split('.').pop()?.toLowerCase();
    if (ext === 'xlsx' || ext === 'xls' || ext === 'csv') {
      return <FileExcelOutlined style={{ color: '#52c41a' }} />;
    }
    return <FileOutlined />;
  };

  const uploadProps: UploadProps = {
    beforeUpload: handleBeforeUpload,
    onChange: handleChange,
    fileList,
    accept,
    multiple,
    maxCount,
    showUploadList: false
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
        <Upload {...uploadProps}>
          <Button icon={<UploadOutlined />} disabled={uploading}>
            选择文件
          </Button>
        </Upload>
        <Button
          type="primary"
          onClick={handleUpload}
          loading={uploading}
          disabled={fileList.length === 0}
        >
          {uploadText}
        </Button>
      </div>

      {uploading && (
        <div style={{ marginBottom: 16 }}>
          <Progress percent={progress} />
        </div>
      )}

      {tip && (
        <Alert
          type="info"
          showIcon
          message={tip}
          style={{ marginBottom: 16 }}
        />
      )}

      {showUploadList && fileList.length > 0 && (
        <div>
          {fileList.map((file) => (
            <div
              key={file.uid}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '8px 12px',
                background: '#fafafa',
                borderRadius: 4,
                marginBottom: 8
              }}
            >
              {getFileIcon(file.name)}
              <span style={{ flex: 1 }}>{file.name}</span>
              <span style={{ fontSize: 12, color: '#999' }}>
                {file.size ? `${(file.size / 1024).toFixed(1)} KB` : '-'}
              </span>
              {file.status === 'done' && <span style={{ color: '#52c41a' }}>✓</span>}
              {file.status === 'error' && <span style={{ color: '#f5222d' }}>✗</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function ExcelUpload({
  onPreview,
  tip
}: {
  onPreview?: (data: any[]) => void;
  onImport?: (data: any[]) => Promise<any>;
  tip?: string;
}) {
  return (
    <FileUpload
      accept=".xlsx,.xls,.csv"
      uploadText="导入数据"
      tip={tip || '支持 Excel (.xlsx, .xls) 和 CSV 格式文件，最大 10MB'}
      onUpload={async (file) => {
        const formData = new FormData();
        formData.append('file', file);
        const { upload } = await import('@/utils/request');
        return upload('/employees/preview-import', file);
      }}
      onSuccess={(data) => {
        if (data?.data) {
          onPreview?.(data.data);
        }
      }}
    />
  );
}
