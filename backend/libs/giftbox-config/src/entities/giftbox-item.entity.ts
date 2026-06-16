import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { GiftboxTemplate } from './giftbox-template.entity';

export enum ItemCategory {
  FOOD = 'food',
  DAILY_NECESSITIES = 'daily_necessities',
  DIGITAL = 'digital',
  STATIONERY = 'stationery',
  OTHER = 'other',
}

@Entity('giftbox_items')
@Index(['templateId', 'category'])
export class GiftboxItem {
  @ApiProperty({ description: '内容物ID' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: '关联模板ID' })
  @Column({ type: 'uuid', nullable: false })
  templateId: string;

  @ApiProperty({ description: '内容物名称' })
  @Column({ type: 'varchar', length: 200, nullable: false })
  name: string;

  @ApiProperty({ description: '内容物描述' })
  @Column({ type: 'text', nullable: true })
  description: string;

  @ApiProperty({ description: '内容物分类', enum: ItemCategory })
  @Column({
    type: 'enum',
    enum: ItemCategory,
    default: ItemCategory.OTHER,
    nullable: false,
  })
  category: ItemCategory;

  @ApiProperty({ description: '基础价格（元）' })
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: false, default: 0 })
  basePrice: number;

  @ApiProperty({ description: '库存数量' })
  @Column({ type: 'int', nullable: false, default: 0 })
  stock: number;

  @ApiProperty({ description: '图片URL' })
  @Column({ type: 'varchar', length: 500, nullable: true })
  imageUrl: string;

  @ApiProperty({ description: '是否为加价项' })
  @Column({ type: 'boolean', nullable: false, default: false })
  isExtra: boolean;

  @ApiProperty({ description: '加价金额（仅当isExtra为true时生效' })
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  extraPrice: number;

  @ApiProperty({ description: '排序权重' })
  @Column({ type: 'int', nullable: false, default: 0 })
  sortOrder: number;

  @ApiProperty({ description: '是否启用' })
  @Column({ type: 'boolean', nullable: false, default: true })
  isActive: boolean;

  @ApiProperty({ description: '创建时间' })
  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @ApiProperty({ description: '更新时间' })
  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;

  @ManyToOne(() => GiftboxTemplate, (template) => template.items, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'templateId' })
  template: GiftboxTemplate;
}
