import { Entity, Column, Index, ManyToOne, JoinColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { BaseEntityWithTenant } from '@giftbox/common';
import { StockReplacementStatus } from '../enums';
import { Shipment } from './shipment.entity';

@Entity('stock_replacements')
@Index(['shipmentId'])
@Index(['status'])
export class StockReplacement extends BaseEntityWithTenant {
  @ApiProperty({ description: '发货单ID' })
  @Column({ type: 'uuid', name: 'shipment_id' })
  shipmentId: string;

  @ApiProperty({ description: '订单ID' })
  @Column({ type: 'uuid', name: 'order_id' })
  orderId: string;

  @ApiProperty({ description: '原商品ID' })
  @Column({ type: 'uuid', name: 'original_item_id' })
  originalItemId: string;

  @ApiProperty({ description: '原商品名称' })
  @Column({ type: 'varchar', length: 200, name: 'original_item_name' })
  originalItemName: string;

  @ApiProperty({ description: '原商品SKU' })
  @Column({ type: 'varchar', length: 100, name: 'original_sku' })
  originalSku: string;

  @ApiProperty({ description: '原商品数量' })
  @Column({ type: 'int', name: 'original_quantity' })
  originalQuantity: number;

  @ApiProperty({ description: '缺货原因' })
  @Column({ type: 'varchar', length: 500, name: 'stockout_reason', nullable: true })
  stockoutReason?: string;

  @ApiProperty({ description: '推荐替换商品' })
  @Column({ type: 'jsonb', name: 'suggested_replacements', nullable: true })
  suggestedReplacements?: Array<{
    itemId: string;
    itemName: string;
    sku: string;
    price: number;
    matchScore: number;
    inStock: boolean;
  }>;

  @ApiProperty({ description: '已选替换商品ID' })
  @Column({ type: 'uuid', name: 'selected_replacement_id', nullable: true })
  selectedReplacementId?: string;

  @ApiProperty({ description: '已选替换商品名称' })
  @Column({ type: 'varchar', length: 200, name: 'selected_replacement_name', nullable: true })
  selectedReplacementName?: string;

  @ApiProperty({ description: '已选替换商品SKU' })
  @Column({ type: 'varchar', length: 100, name: 'selected_sku', nullable: true })
  selectedSku?: string;

  @ApiProperty({ description: '替换数量' })
  @Column({ type: 'int', name: 'replacement_quantity', default: 0 })
  replacementQuantity: number;

  @ApiProperty({ description: '替换状态', enum: StockReplacementStatus })
  @Column({
    type: 'enum',
    enum: StockReplacementStatus,
    default: StockReplacementStatus.PENDING,
  })
  status: StockReplacementStatus;

  @ApiProperty({ description: '是否需要审批' })
  @Column({ type: 'boolean', name: 'approval_required', default: true })
  approvalRequired: boolean;

  @ApiProperty({ description: '审批人ID' })
  @Column({ type: 'uuid', name: 'approved_by', nullable: true })
  approvedBy?: string;

  @ApiProperty({ description: '审批时间' })
  @Column({ type: 'timestamp', name: 'approved_at', nullable: true })
  approvedAt?: Date;

  @ApiProperty({ description: '审批意见' })
  @Column({ type: 'text', name: 'approval_remark', nullable: true })
  approvalRemark?: string;

  @ApiProperty({ description: '拒绝原因' })
  @Column({ type: 'text', name: 'reject_reason', nullable: true })
  rejectReason?: string;

  @ApiProperty({ description: '处理完成时间' })
  @Column({ type: 'timestamp', name: 'completed_at', nullable: true })
  completedAt?: Date;

  @ApiProperty({ description: '备注' })
  @Column({ type: 'text', nullable: true })
  remark?: string;

  @ApiProperty({ description: '发货单' })
  @ManyToOne(() => Shipment, (shipment) => shipment.replacements)
  @JoinColumn({ name: 'shipment_id' })
  shipment: Shipment;
}
