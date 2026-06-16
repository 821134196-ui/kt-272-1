import { Entity, PrimaryGeneratedColumn, Column, OneToMany, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { GiftboxItem } from './giftbox-item.entity';
import { CombinationRule } from './combination-rule.entity';

export enum TemplateStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
  ARCHIVED = 'archived',
}

@Entity('giftbox_templates')
@Index(['status', 'isActive'])
export class GiftboxTemplate {
  @ApiProperty({ description: '模板ID' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: '模板名称' })
  @Column({ type: 'varchar', length: 200, nullable: false })
  name: string;

  @ApiProperty({ description: '模板描述' })
  @Column({ type: 'text', nullable: true })
  description: string;

  @ApiProperty({ description: '模板状态', enum: TemplateStatus })
  @Column({
    type: 'enum',
    enum: TemplateStatus,
    default: TemplateStatus.DRAFT,
    nullable: false,
  })
  status: TemplateStatus;

  @ApiProperty({ description: '基础价格（元）' })
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: false, default: 0 })
  basePrice: number;

  @ApiProperty({ description: '最低价格（元）' })
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  minPrice: number;

  @ApiProperty({ description: '最高价格（元）' })
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  maxPrice: number;

  @ApiProperty({ description: '预算上限（元），用于企业采购' })
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  budgetLimit: number;

  @ApiProperty({ description: '封面图片URL' })
  @Column({ type: 'varchar', length: 500, nullable: true })
  coverImageUrl: string;

  @ApiProperty({ description: '是否支持企业LOGO定制' })
  @Column({ type: 'boolean', nullable: false, default: false })
  supportLogoCustomization: boolean;

  @ApiProperty({ description: 'LOGO定制价格（元）' })
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  logoCustomizationPrice: number;

  @ApiProperty({ description: '是否支持贺卡定制' })
  @Column({ type: 'boolean', nullable: false, default: false })
  supportCardCustomization: boolean;

  @ApiProperty({ description: '贺卡定制价格（元）' })
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  cardCustomizationPrice: number;

  @ApiProperty({ description: '适用节日' })
  @Column({ type: 'varchar', length: 100, nullable: true })
  applicableFestival: string;

  @ApiProperty({ description: '生效开始时间' })
  @Column({ type: 'timestamp', nullable: true })
  validFrom: Date;

  @ApiProperty({ description: '生效结束时间' })
  @Column({ type: 'timestamp', nullable: true })
  validTo: Date;

  @ApiProperty({ description: '是否启用' })
  @Column({ type: 'boolean', nullable: false, default: true })
  isActive: boolean;

  @ApiProperty({ description: '创建时间' })
  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @ApiProperty({ description: '更新时间' })
  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;

  @OneToMany(() => GiftboxItem, (item) => item.template, {
    cascade: true,
    eager: false,
  })
  items: GiftboxItem[];

  @OneToMany(() => CombinationRule, (rule) => rule.template, {
    cascade: true,
    eager: false,
  })
  rules: CombinationRule[];
}
