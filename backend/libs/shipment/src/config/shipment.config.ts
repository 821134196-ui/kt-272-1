export const shipmentConfig = {
  defaultCarrier: process.env.SHIPMENT_DEFAULT_CARRIER || 'SF',
  trackingApiUrl: process.env.SHIPMENT_TRACKING_API_URL || 'https://api.logistics.example.com/track',
  trackingApiKey: process.env.SHIPMENT_TRACKING_API_KEY || '',
  labelTemplatePath: process.env.SHIPMENT_LABEL_TEMPLATE_PATH || './templates/shipping-label',
  batchSize: parseInt(process.env.SHIPMENT_BATCH_SIZE || '50', 10),
  autoGenerateTracking: process.env.SHIPMENT_AUTO_GENERATE_TRACKING === 'true',
  replacementApprovalRequired: process.env.SHIPMENT_REPLACEMENT_APPROVAL_REQUIRED !== 'false',
};

export enum ShipmentCarrier {
  SF = 'SF',
  JD = 'JD',
  YT = 'YT',
  ZTO = 'ZTO',
  STO = 'STO',
  YUNDA = 'YUNDA',
  EMS = 'EMS',
  OTHER = 'OTHER',
}

export const carrierNames: Record<ShipmentCarrier, string> = {
  [ShipmentCarrier.SF]: '顺丰速运',
  [ShipmentCarrier.JD]: '京东物流',
  [ShipmentCarrier.YT]: '圆通速递',
  [ShipmentCarrier.ZTO]: '中通快递',
  [ShipmentCarrier.STO]: '申通快递',
  [ShipmentCarrier.YUNDA]: '韵达速递',
  [ShipmentCarrier.EMS]: 'EMS',
  [ShipmentCarrier.OTHER]: '其他',
};
