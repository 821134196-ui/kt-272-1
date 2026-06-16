import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import * as XLSX from 'xlsx';
import { v4 as uuidv4 } from 'uuid';
import { ShippingLabel } from '../entities/shipping-label.entity';
import { ShipmentBatch } from '../entities/shipment-batch.entity';
import { ShippingLabelFormat } from '../enums';
import { GenerateLabelsDto } from '../dto';
import { IBatchLabelGenerationResult, ILabelGenerationResult, ILabelData } from '../interfaces';
import { shipmentConfig, carrierNames } from '../config/shipment.config';
import { ShipmentBatchStatus } from '../enums';

@Injectable()
export class ShippingLabelService {
  constructor(
    @InjectRepository(ShippingLabel)
    private readonly labelRepository: Repository<ShippingLabel>,
    @InjectRepository(ShipmentBatch)
    private readonly batchRepository: Repository<ShipmentBatch>,
  ) {}

  async generateBatchLabels(dto: GenerateLabelsDto): Promise<IBatchLabelGenerationResult> {
    const batches = await this.batchRepository.find({
      where: { id: In(dto.batchIds) },
      relations: ['shipment'],
    });

    if (batches.length === 0) {
      throw new NotFoundException('未找到有效的批次');
    }

    const results: ILabelGenerationResult[] = [];

    for (const batch of batches) {
      const result = await this.generateSingleLabel(
        batch,
        dto.format,
        dto.senderName,
        dto.senderPhone,
        dto.senderAddress,
      );
      results.push(result);
    }

    const successCount = results.filter((r) => r.success).length;
    const failedCount = results.filter((r) => !r.success).length;

    let mergedFileUrl: string | undefined;
    if (dto.mergePrint && successCount > 0) {
      mergedFileUrl = await this.generateMergedLabels(
        results.filter((r) => r.success),
        dto.format,
      );
    }

    return {
      total: dto.batchIds.length,
      successCount,
      failedCount,
      results,
      mergedFileUrl,
      format: dto.format,
    };
  }

  async generateSingleLabel(
    batch: ShipmentBatch,
    format: ShippingLabelFormat,
    senderName?: string,
    senderPhone?: string,
    senderAddress?: any,
  ): Promise<ILabelGenerationResult> {
    try {
      if (!batch.shipment) {
        return {
          success: false,
          batchId: batch.id,
          error: '批次关联的发货单不存在',
        };
      }

      if (batch.status === ShipmentBatchStatus.PENDING) {
        return {
          success: false,
          batchId: batch.id,
          error: '批次尚未开始打包，无法生成物流单',
        };
      }

      const existingLabel = await this.labelRepository.findOne({
        where: { batchId: batch.id },
      });
      if (existingLabel) {
        return {
          success: true,
          batchId: batch.id,
          labelNo: existingLabel.labelNo,
          trackingNumber: existingLabel.trackingNumber,
          fileUrl: existingLabel.fileUrl,
        };
      }

      const carrierCode = batch.carrierCode || shipmentConfig.defaultCarrier;
      const trackingNumber = batch.trackingNumber || this.generateTrackingNumber(carrierCode);

      const labelData: ILabelData = {
        labelNo: this.generateLabelNo(),
        carrierCode,
        carrierName: carrierNames[carrierCode as keyof typeof carrierNames] || carrierCode,
        trackingNumber,
        sender: {
          name: senderName || '礼盒仓',
          phone: senderPhone || '400-888-8888',
          address: senderAddress || {
            province: '浙江省',
            city: '杭州市',
            district: '余杭区',
            detail: '文一西路969号',
            zipCode: '311121',
          },
        },
        recipient: {
          name: batch.shipment.recipientName,
          phone: batch.shipment.recipientPhone,
          address: batch.shipment.recipientAddress,
        },
        goods: {
          name: batch.itemDetails?.map((i) => i.itemName).join('、') || '礼品礼盒',
          quantity: batch.quantity,
        },
        shippingFee: 0,
        createdAt: new Date(),
      };

      const fileUrl = await this.generateLabelFile(labelData, format);

      const label = this.labelRepository.create({
        batchId: batch.id,
        labelNo: labelData.labelNo,
        carrierCode: labelData.carrierCode,
        carrierName: labelData.carrierName,
        trackingNumber: labelData.trackingNumber,
        senderName: labelData.sender.name,
        senderPhone: labelData.sender.phone,
        senderAddress: labelData.sender.address,
        recipientName: labelData.recipient.name,
        recipientPhone: labelData.recipient.phone,
        recipientAddress: labelData.recipient.address,
        goodsName: labelData.goods.name,
        goodsQuantity: labelData.goods.quantity,
        goodsWeight: labelData.goods.weight,
        goodsVolume: labelData.goods.volume,
        declaredValue: labelData.goods.declaredValue,
        shippingFee: labelData.shippingFee,
        format,
        fileUrl,
      });

      await this.labelRepository.save(label);

      if (!batch.trackingNumber) {
        batch.trackingNumber = trackingNumber;
        batch.carrierCode = carrierCode;
        await this.batchRepository.save(batch);
      }

      return {
        success: true,
        batchId: batch.id,
        labelNo: labelData.labelNo,
        trackingNumber,
        fileUrl,
      };
    } catch (error) {
      return {
        success: false,
        batchId: batch.id,
        error: error instanceof Error ? error.message : '生成物流单失败',
      };
    }
  }

  async getLabelById(id: string): Promise<ShippingLabel> {
    const label = await this.labelRepository.findOne({
      where: { id },
      relations: ['batch'],
    });
    if (!label) {
      throw new NotFoundException('物流单不存在');
    }
    return label;
  }

  async getLabelByBatchId(batchId: string): Promise<ShippingLabel> {
    const label = await this.labelRepository.findOne({
      where: { batchId },
      relations: ['batch'],
    });
    if (!label) {
      throw new NotFoundException('物流单不存在');
    }
    return label;
  }

  async getLabelByTrackingNumber(trackingNumber: string): Promise<ShippingLabel> {
    const label = await this.labelRepository.findOne({
      where: { trackingNumber },
      relations: ['batch'],
    });
    if (!label) {
      throw new NotFoundException('物流单不存在');
    }
    return label;
  }

  async markAsPrinted(id: string): Promise<ShippingLabel> {
    const label = await this.getLabelById(id);
    label.isPrinted = true;
    label.printTime = new Date();
    return this.labelRepository.save(label);
  }

  async reGenerateLabel(id: string, format?: ShippingLabelFormat): Promise<ShippingLabel> {
    const label = await this.getLabelById(id);

    const labelData: ILabelData = {
      labelNo: label.labelNo,
      carrierCode: label.carrierCode,
      carrierName: label.carrierName,
      trackingNumber: label.trackingNumber,
      sender: {
        name: label.senderName,
        phone: label.senderPhone,
        address: label.senderAddress,
      },
      recipient: {
        name: label.recipientName,
        phone: label.recipientPhone,
        address: label.recipientAddress,
      },
      goods: {
        name: label.goodsName,
        quantity: label.goodsQuantity,
        weight: label.goodsWeight,
        volume: label.goodsVolume,
        declaredValue: label.declaredValue,
      },
      shippingFee: label.shippingFee,
      createdAt: new Date(),
    };

    const fileUrl = await this.generateLabelFile(labelData, format || label.format);
    label.fileUrl = fileUrl;
    label.format = format || label.format;
    label.isPrinted = false;
    label.printTime = undefined;

    return this.labelRepository.save(label);
  }

  private async generateLabelFile(
    labelData: ILabelData,
    format: ShippingLabelFormat,
  ): Promise<string> {
    const timestamp = Date.now();
    const fileName = `shipping-label-${labelData.labelNo}-${timestamp}`;

    switch (format) {
      case ShippingLabelFormat.EXCEL:
        return this.generateExcelLabel(labelData, fileName);
      case ShippingLabelFormat.PDF:
      case ShippingLabelFormat.ZPL:
      default:
        return `/shipping-labels/${fileName}.${format.toLowerCase()}`;
    }
  }

  private async generateExcelLabel(
    labelData: ILabelData,
    fileName: string,
  ): Promise<string> {
    const data = [
      { 项目: '物流单号', 内容: labelData.labelNo },
      { 项目: '快递公司', 内容: labelData.carrierName },
      { 项目: '快递单号', 内容: labelData.trackingNumber },
      { 项目: '', 内容: '' },
      { 项目: '发件人', 内容: labelData.sender.name },
      { 项目: '发件电话', 内容: labelData.sender.phone },
      { 项目: '发件地址', 内容: this.formatAddress(labelData.sender.address) },
      { 项目: '', 内容: '' },
      { 项目: '收件人', 内容: labelData.recipient.name },
      { 项目: '收件电话', 内容: labelData.recipient.phone },
      { 项目: '收件地址', 内容: this.formatAddress(labelData.recipient.address) },
      { 项目: '', 内容: '' },
      { 项目: '物品名称', 内容: labelData.goods.name },
      { 项目: '物品数量', 内容: labelData.goods.quantity },
      { 项目: '运费', 内容: labelData.shippingFee },
      { 项目: '生成时间', 内容: labelData.createdAt.toLocaleString() },
    ];

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, '物流单');

    const filePath = `./public/shipping-labels/${fileName}.xlsx`;
    XLSX.writeFile(wb, filePath);

    return `/shipping-labels/${fileName}.xlsx`;
  }

  private async generateMergedLabels(
    results: ILabelGenerationResult[],
    format: ShippingLabelFormat,
  ): Promise<string> {
    const timestamp = Date.now();
    const fileName = `merged-labels-${timestamp}`;

    const labels = await this.labelRepository.find({
      where: { labelNo: In(results.filter((r) => r.labelNo).map((r) => r.labelNo!)) },
    });

    if (format === ShippingLabelFormat.EXCEL) {
      const data = labels.map((label) => ({
        物流单号: label.labelNo,
        快递公司: label.carrierName,
        快递单号: label.trackingNumber,
        收件人: label.recipientName,
        收件电话: label.recipientPhone,
        收件地址: this.formatAddress(label.recipientAddress),
        物品名称: label.goodsName,
        物品数量: label.goodsQuantity,
      }));

      const ws = XLSX.utils.json_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, '批量物流单');

      const filePath = `./public/shipping-labels/${fileName}.xlsx`;
      XLSX.writeFile(wb, filePath);

      return `/shipping-labels/${fileName}.xlsx`;
    }

    return `/shipping-labels/${fileName}.${format.toLowerCase()}`;
  }

  private generateLabelNo(): string {
    return `LB${Date.now()}${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
  }

  private generateTrackingNumber(carrierCode: string): string {
    const prefix = this.getCarrierPrefix(carrierCode);
    const timestamp = Date.now().toString().slice(-8);
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `${prefix}${timestamp}${random}`;
  }

  private getCarrierPrefix(carrierCode: string): string {
    const prefixes: Record<string, string> = {
      SF: 'SF',
      JD: 'JD',
      YT: 'YT',
      ZTO: 'ZT',
      STO: 'ST',
      YUNDA: 'YD',
      EMS: 'EM',
      OTHER: 'OT',
    };
    return prefixes[carrierCode] || 'OT';
  }

  private formatAddress(address: any): string {
    if (!address) return '';
    return `${address.province || ''}${address.city || ''}${address.district || ''}${address.detail || ''}`;
  }
}
