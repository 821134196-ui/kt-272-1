export function maskName(name: string): string {
  if (!name) return '';
  if (name.length <= 1) return name;
  return name.charAt(0) + '*'.repeat(name.length - 1);
}

export function maskPhone(phone: string): string {
  if (!phone || phone.length < 7) return phone;
  return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2');
}

export function maskIdCard(idCard: string): string {
  if (!idCard || idCard.length < 8) return idCard;
  return idCard.replace(/(\d{6})\d+(\d{4})/, '$1********$2');
}

export function maskEmail(email: string): string {
  if (!email || !email.includes('@')) return email;
  const [username, domain] = email.split('@');
  if (username.length <= 2) return username + '***@' + domain;
  return username.charAt(0) + '*'.repeat(username.length - 2) + username.charAt(username.length - 1) + '@' + domain;
}

export function maskAddress(address: string, showFirst: number = 6): string {
  if (!address) return '';
  if (address.length <= showFirst) return address;
  return address.slice(0, showFirst) + '***';
}

export function maskBankCard(bankCard: string): string {
  if (!bankCard || bankCard.length < 8) return bankCard;
  return bankCard.replace(/(\d{4})\d+(\d{4})/, '$1 **** **** $2');
}

export function maskFullAddress(province: string, city: string, district: string, address: string): string {
  const parts: string[] = [];
  if (province) parts.push(province);
  if (city) parts.push(city);
  if (district) parts.push(district);
  const prefix = parts.join('');
  if (address) {
    return prefix + maskAddress(address, 3);
  }
  return prefix + '***';
}

export type MaskType = 'name' | 'phone' | 'idCard' | 'email' | 'address' | 'bankCard';

export function maskValue(value: string, type: MaskType): string {
  switch (type) {
    case 'name':
      return maskName(value);
    case 'phone':
      return maskPhone(value);
    case 'idCard':
      return maskIdCard(value);
    case 'email':
      return maskEmail(value);
    case 'address':
      return maskAddress(value);
    case 'bankCard':
      return maskBankCard(value);
    default:
      return value;
  }
}
