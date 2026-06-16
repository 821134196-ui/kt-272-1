import {
  Entity,
  Column,
  Index,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { BaseEntityWithTenant } from '@giftbox/common';
import { AfterSalesRequest } from './after-sales-request.entity';

@Entity('after_sales_items')
@Index(['afterSalesRequestId', 'giftboxItemId'], { unique: true })
export class AfterSalesItem extends BaseEntityWithTenant {
  @ApiProperty({ description: '售后申请ID' })
  @Column({ type: 'uuid', name: 'after_sales_request_id' })
  afterSalesRequestId: string;

  @ApiProperty({ description: '礼盒项ID' })
  @Column({ type: 'uuid', name: 'giftbox_item_id' })
  giftboxItemId: string;

  @ApiProperty({ description: '商品名称' })
  @Column({ type: 'varchar', length: 200, name: 'product_name' })
  productName: string;

  @ApiProperty({ description: '商品SKU' })
  @Column({ type: 'varchar', length: 100, nullable: true })
  sku?: string;

  @ApiProperty({ description: '商品图片', required: false })
  @Column({ type: 'varchar', length: 500, name: 'product_image', nullable: true })
  productImage?: string;

  @ApiProperty({ description: '数量' })
  @Column({ type: 'int', default: 1 })
  quantity: number;

  @ApiProperty({ description: '单价（元）' })
  @Column({ type: 'decimal', precision: 10, scale: 2, name: 'unit_price' })
  unitPrice: number;

  @ApiProperty({ description: '小计金额（元）' })
  @Column({ type: 'decimal', precision: 10, scale: 2, name: 'subtotal' })
  subtotal: number;

  @ApiProperty({ description: '问题描述', required: false })
  @Column({ type: 'text', name: 'problem_description', nullable: true })
  problemDescription?: string;

  @ApiProperty({ description: '问题照片URL列表', type: [String], required: false })
  @Column({ type: 'simple-array', name: 'problem_photos', nullable: true })
  problemPhotos?: string[];

  @ApiProperty({ description: '关联的售后申请' })
  @ManyToOne(() => AfterSalesRequest, (request) => request.items)
  @JoinColumn({ name: 'after_sales_request_id' })
  afterSalesRequest: AfterSalesRequest;
}
