import { Entity, Column, Index, ManyToOne, JoinColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { BaseEntityWithTenant } from '@giftbox/common';
import { Supplier } from './supplier.entity';

@Entity('supplier_items')
@Index(['supplierId', 'itemId'], { unique: true })
@Index(['itemId'])
@Index(['sku'])
export class SupplierItem extends BaseEntityWithTenant {
  @ApiProperty({ description: '供应商ID' })
  @Column({ type: 'uuid', name: 'supplier_id' })
  supplierId: string;

  @ApiProperty({ description: '商品ID' })
  @Column({ type: 'uuid', name: 'item_id' })
  itemId: string;

  @ApiProperty({ description: '商品名称' })
  @Column({ type: 'varchar', length: 200, name: 'item_name' })
  itemName: string;

  @ApiProperty({ description: '商品SKU' })
  @Column({ type: 'varchar', length: 100, name: 'sku' })
  sku: string;

  @ApiProperty({ description: '商品分类' })
  @Column({ type: 'varchar', length: 100, nullable: true })
  category?: string;

  @ApiProperty({ description: '供应商报价' })
  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'supplier_price', default: 0 })
  supplierPrice: number;

  @ApiProperty({ description: '建议零售价' })
  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'suggested_price', nullable: true })
  suggestedPrice?: number;

  @ApiProperty({ description: '当前库存' })
  @Column({ type: 'int', name: 'stock_quantity', default: 0 })
  stockQuantity: number;

  @ApiProperty({ description: '安全库存' })
  @Column({ type: 'int', name: 'safety_stock', default: 10 })
  safetyStock: number;

  @ApiProperty({ description: '是否启用' })
  @Column({ type: 'boolean', name: 'is_active', default: true })
  isActive: boolean;

  @ApiProperty({ description: '是否为推荐商品' })
  @Column({ type: 'boolean', name: 'is_recommended', default: false })
  isRecommended: boolean;

  @ApiProperty({ description: '优先级（1-10，越大越高）' })
  @Column({ type: 'int', default: 1 })
  priority: number;

  @ApiProperty({ description: '商品规格' })
  @Column({ type: 'jsonb', name: 'specifications', nullable: true })
  specifications?: Record<string, any>;

  @ApiProperty({ description: '商品图片' })
  @Column({ type: 'varchar', length: 500, name: 'image_url', nullable: true })
  imageUrl?: string;

  @ApiProperty({ description: '商品描述' })
  @Column({ type: 'text', name: 'description', nullable: true })
  description?: string;

  @ApiProperty({ description: '备注' })
  @Column({ type: 'text', nullable: true })
  remark?: string;

  @ApiProperty({ description: '供应商' })
  @ManyToOne(() => Supplier, (supplier) => supplier.items)
  @JoinColumn({ name: 'supplier_id' })
  supplier: Supplier;

  isLowStock(): boolean {
    return this.stockQuantity <= this.safetyStock;
  }

  canFulfill(quantity: number): boolean {
    return this.isActive && this.stockQuantity >= quantity;
  }
}
