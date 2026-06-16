import { Tag } from 'antd';
import {
  OrderStatus,
  ApprovalStatus,
  ShipmentStatus,
  AfterSalesStatus,
  InvoiceStatus,
  GiftboxStatus
} from '@/types';
import {
  orderStatusMap,
  approvalStatusMap,
  shipmentStatusMap,
  afterSalesStatusMap,
  invoiceStatusMap,
  giftboxStatusMap,
  StatusConfig
} from '@/utils/status';

interface StatusBadgeProps {
  status: string;
  type?: 'order' | 'approval' | 'shipment' | 'aftersales' | 'invoice' | 'giftbox';
  size?: 'small' | 'default';
}

function getStatusConfig(
  status: string,
  type: StatusBadgeProps['type']
): StatusConfig {
  switch (type) {
    case 'order':
      return orderStatusMap[status as OrderStatus] || {
        text: status,
        color: '#8c8c8c',
        bgColor: '#fafafa'
      };
    case 'approval':
      return approvalStatusMap[status as ApprovalStatus] || {
        text: status,
        color: '#8c8c8c',
        bgColor: '#fafafa'
      };
    case 'shipment':
      return shipmentStatusMap[status as ShipmentStatus] || {
        text: status,
        color: '#8c8c8c',
        bgColor: '#fafafa'
      };
    case 'aftersales':
      return afterSalesStatusMap[status as AfterSalesStatus] || {
        text: status,
        color: '#8c8c8c',
        bgColor: '#fafafa'
      };
    case 'invoice':
      return invoiceStatusMap[status as InvoiceStatus] || {
        text: status,
        color: '#8c8c8c',
        bgColor: '#fafafa'
      };
    case 'giftbox':
      return giftboxStatusMap[status as GiftboxStatus] || {
        text: status,
        color: '#8c8c8c',
        bgColor: '#fafafa'
      };
    default:
      return {
        text: status,
        color: '#8c8c8c',
        bgColor: '#fafafa'
      };
  }
}

export default function StatusBadge({
  status,
  type = 'order',
  size = 'default'
}: StatusBadgeProps) {
  const config = getStatusConfig(status, type);

  return (
    <Tag
      color={config.bgColor}
      style={{
        color: config.color,
        borderColor: config.color,
        border: '1px solid',
        borderRadius: 4,
        fontSize: size === 'small' ? 12 : 14,
        padding: '0 8px',
        margin: 0
      }}
    >
      {config.text}
    </Tag>
  );
}

export function OrderStatusBadge({ status, size }: { status: OrderStatus; size?: 'small' | 'default' }) {
  return <StatusBadge status={status} type="order" size={size} />;
}

export function ApprovalStatusBadge({ status, size }: { status: ApprovalStatus; size?: 'small' | 'default' }) {
  return <StatusBadge status={status} type="approval" size={size} />;
}

export function ShipmentStatusBadge({ status, size }: { status: ShipmentStatus; size?: 'small' | 'default' }) {
  return <StatusBadge status={status} type="shipment" size={size} />;
}

export function AfterSalesStatusBadge({ status, size }: { status: AfterSalesStatus; size?: 'small' | 'default' }) {
  return <StatusBadge status={status} type="aftersales" size={size} />;
}

export function InvoiceStatusBadge({ status, size }: { status: InvoiceStatus; size?: 'small' | 'default' }) {
  return <StatusBadge status={status} type="invoice" size={size} />;
}

export function GiftboxStatusBadge({ status, size }: { status: GiftboxStatus; size?: 'small' | 'default' }) {
  return <StatusBadge status={status} type="giftbox" size={size} />;
}
