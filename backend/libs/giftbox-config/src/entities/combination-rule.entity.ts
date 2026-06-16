import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { GiftboxTemplate } from './giftbox-template.entity';

export enum RuleType {
  REQUIRED = 'required',
  OPTIONAL = 'optional',
  MUTUALLY_EXCLUSIVE = 'mutually_exclusive',
  EXTRA = 'extra',
}

@Entity('combination_rules')
@Index(['templateId', 'ruleType'])
export class CombinationRule {
  @ApiProperty({ description: '规则ID' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: '关联模板ID' })
  @Column({ type: 'uuid', nullable: false })
  templateId: string;

  @ApiProperty({ description: '规则名称' })
  @Column({ type: 'varchar', length: 200, nullable: false })
  name: string;

  @ApiProperty({ description: '规则类型', enum: RuleType })
  @Column({
    type: 'enum',
    enum: RuleType,
    nullable: false,
  })
  ruleType: RuleType;

  @ApiProperty({ description: '规则描述' })
  @Column({ type: 'text', nullable: true })
  description: string;

  @ApiProperty({ description: '关联的内容物ID列表' })
  @Column({ type: 'uuid', array: true, nullable: false, default: [] })
  itemIds: string[];

  @ApiProperty({ description: '最小选择数量（必选组使用）' })
  @Column({ type: 'int', nullable: true })
  minSelect: number;

  @ApiProperty({ description: '最大选择数量（可选组使用）' })
  @Column({ type: 'int', nullable: true })
  maxSelect: number;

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

  @ManyToOne(() => GiftboxTemplate, (template) => template.rules, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'templateId' })
  template: GiftboxTemplate;
}
