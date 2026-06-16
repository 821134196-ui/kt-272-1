import { Progress, Tooltip } from 'antd';
import { OrderBatch, ShipmentStatus } from '@/types';

interface BatchProgressBarProps {
  batches: OrderBatch[];
  showDetail?: boolean;
  showTooltip?: boolean;
  size?: 'small' | 'default';
}

export default function BatchProgressBar({
  batches,
  showDetail = true,
  showTooltip = true,
  size = 'default'
}: BatchProgressBarProps) {
  if (!batches || batches.length === 0) {
    return <Progress percent={0} status="exception" />;
  }

  const totalItems = batches.reduce((sum, batch) => sum + batch.totalItems, 0);
  const shippedItems = batches.reduce((sum, batch) => sum + batch.shippedItems, 0);
  const overallPercent = totalItems > 0 ? Math.round((shippedItems / totalItems) * 100) : 0;

  const getStatusColor = (status: ShipmentStatus) => {
    switch (status) {
      case ShipmentStatus.DELIVERED:
        return '#52c41a';
      case ShipmentStatus.SHIPPED:
      case ShipmentStatus.IN_TRANSIT:
        return '#1890ff';
      case ShipmentStatus.PENDING:
        return '#fa8c16';
      case ShipmentStatus.RETURNED:
        return '#f5222d';
      default:
        return '#8c8c8c';
    }
  };

  const getStatusText = (status: ShipmentStatus) => {
    const map: Record<ShipmentStatus, string> = {
      [ShipmentStatus.PENDING]: '待发货',
      [ShipmentStatus.SHIPPED]: '已发货',
      [ShipmentStatus.IN_TRANSIT]: '运输中',
      [ShipmentStatus.DELIVERED]: '已送达',
      [ShipmentStatus.RETURNED]: '已退回'
    };
    return map[status] || status;
  };

  const progressColor = overallPercent === 100 ? '#52c41a' : '#1890ff';

  return (
    <div>
      <Tooltip
        title={
          <div>
            {batches.map((batch) => {
              const percent =
                batch.totalItems > 0
                  ? Math.round((batch.shippedItems / batch.totalItems) * 100)
                  : 0;
              return (
                <div
                  key={batch.id}
                  style={{ marginBottom: 8, padding: 8, background: 'rgba(0,0,0,0.1)', borderRadius: 4 }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span>{batch.batchNo}</span>
                    <span style={{ color: getStatusColor(batch.status) }}>
                      {getStatusText(batch.status)}
                    </span>
                  </div>
                  <Progress
                    percent={percent}
                    size="small"
                    strokeColor={getStatusColor(batch.status)}
                    showInfo={false}
                  />
                  <div style={{ fontSize: 12, color: '#999', marginTop: 4 }}>
                    {batch.shippedItems}/{batch.totalItems} 件
                  </div>
                </div>
              );
            })}
          </div>
        }
      >
        <Progress
          percent={overallPercent}
          size={size}
          strokeColor={progressColor}
          format={(percent) => `${percent}%`}
        />
      </Tooltip>
      {showDetail && (
        <div style={{ marginTop: 8, fontSize: 12, color: '#666' }}>
          共 {batches.length} 批，已发货 {shippedItems}/{totalItems} 件
        </div>
      )}
    </div>
  );
}

interface SimpleProgressProps {
  percent: number;
  label?: string;
  status?: 'normal' | 'success' | 'exception' | 'active';
}

export function SimpleProgress({ percent, label, status = 'normal' }: SimpleProgressProps) {
  return (
    <div>
      {label && (
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
          <span style={{ fontSize: 12, color: '#666' }}>{label}</span>
          <span style={{ fontSize: 12, fontWeight: 'bold' }}>{percent}%</span>
        </div>
      )}
      <Progress percent={percent} status={status} showInfo={false} />
    </div>
  );
}

export function BudgetProgress({ used, total }: { used: number; total: number }) {
  const percent = total > 0 ? Math.round((used / total) * 100) : 0;
  const status = percent >= 90 ? 'exception' : percent >= 70 ? 'active' : 'normal';

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
        <span style={{ fontSize: 12, color: '#666' }}>预算使用</span>
        <span style={{ fontSize: 12, fontWeight: 'bold' }}>
          ¥{used.toLocaleString()} / ¥{total.toLocaleString()} ({percent}%)
        </span>
      </div>
      <Progress percent={percent} status={status} />
    </div>
  );
}
