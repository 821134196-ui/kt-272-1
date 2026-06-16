import { useState } from 'react';
import { Button, Tooltip } from 'antd';
import { EyeOutlined, EyeInvisibleOutlined } from '@ant-design/icons';
import { maskValue, MaskType } from '@/utils/privacy';
import { useAuthStore } from '@/store/useAuthStore';

interface PrivacyMaskProps {
  value: string;
  type: MaskType;
  showToggle?: boolean;
  requiredRole?: string | string[];
  maskChar?: string;
}

export default function PrivacyMask({
  value,
  type,
  showToggle = true,
  requiredRole = 'admin',
  maskChar
}: PrivacyMaskProps) {
  const [visible, setVisible] = useState(false);
  const hasRole = useAuthStore((state) => state.hasRole);

  const canView = hasRole(requiredRole);
  const maskedValue = maskChar ? value.replace(/./g, maskChar) : maskValue(value, type);
  const displayValue = visible ? value : maskedValue;

  if (!showToggle || !canView) {
    return <span>{maskedValue}</span>;
  }

  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
      <span>{displayValue}</span>
      <Tooltip title={visible ? '点击隐藏' : '点击查看原文'}>
        <Button
          type="text"
          size="small"
          icon={visible ? <EyeInvisibleOutlined /> : <EyeOutlined />}
          onClick={() => setVisible(!visible)}
          style={{ padding: 0, height: 'auto' }}
        />
      </Tooltip>
    </span>
  );
}

export function PrivacyName({ value }: { value: string }) {
  return <PrivacyMask value={value} type="name" />;
}

export function PrivacyPhone({ value }: { value: string }) {
  return <PrivacyMask value={value} type="phone" />;
}

export function PrivacyEmail({ value }: { value: string }) {
  return <PrivacyMask value={value} type="email" />;
}

interface PrivacyAddressProps {
  value?: string;
  province?: string;
  city?: string;
  district?: string;
  address?: string;
}

export function PrivacyAddress({ value, province, city, district, address }: PrivacyAddressProps) {
  const fullAddress = value || [province, city, district, address].filter(Boolean).join('');
  return <PrivacyMask value={fullAddress} type="address" />;
}

export function PrivacyIdCard({ value }: { value: string }) {
  return <PrivacyMask value={value} type="idCard" />;
}
