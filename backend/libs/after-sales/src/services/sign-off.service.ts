import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SignOff } from '../entities/sign-off.entity';
import { SignOffStatus, DamageSeverity } from '../enums';
import { CreateSignOffDto, SignOffQueryDto } from '../dto';
import { ResponseDto, PaginationDto } from '@giftbox/common';

@Injectable()
export class SignOffService {
  constructor(
    @InjectRepository(SignOff)
    private readonly signOffRepository: Repository<SignOff>,
  ) {}

  async createSignOff(dto: CreateSignOffDto): Promise<SignOff> {
    this.validateSignOffData(dto);

    const existing = await this.signOffRepository.findOne({
      where: {
        shipmentId: dto.shipmentId,
        employeeId: dto.employeeId,
      },
    });

    if (existing) {
      throw new BadRequestException('该发货单已完成签收');
    }

    const signOff = this.signOffRepository.create({
      ...dto,
      signOffTime: new Date(),
    });

    return this.signOffRepository.save(signOff);
  }

  private validateSignOffData(dto: CreateSignOffDto): void {
    if (dto.signOffStatus === SignOffStatus.DAMAGED) {
      if (!dto.damageSeverity) {
        throw new BadRequestException('破损签收必须指定破损程度');
      }
      if (!dto.damagePhotos || dto.damagePhotos.length === 0) {
        throw new BadRequestException('破损签收必须上传破损照片');
      }
    }

    if (dto.signOffStatus === SignOffStatus.REJECTED && !dto.rejectReason) {
      throw new BadRequestException('拒收必须填写拒收原因');
    }
  }

  async getSignOffById(id: string): Promise<SignOff> {
    const signOff = await this.signOffRepository.findOne({
      where: { id },
      relations: ['afterSalesRequest'],
    });

    if (!signOff) {
      throw new NotFoundException('签收记录不存在');
    }

    return signOff;
  }

  async getSignOffByShipment(shipmentId: string, employeeId: string): Promise<SignOff | null> {
    return this.signOffRepository.findOne({
      where: { shipmentId, employeeId },
      relations: ['afterSalesRequest'],
    });
  }

  async getSignOffList(
    query: SignOffQueryDto,
  ): Promise<ResponseDto<{ list: SignOff[]; total: number; page: number; pageSize: number }>> {
    const { page = 1, pageSize = 10, enterpriseId, employeeId, shipmentId, trackingNumber, keyword } = query;

    const queryBuilder = this.signOffRepository
      .createQueryBuilder('signOff')
      .leftJoinAndSelect('signOff.afterSalesRequest', 'afterSalesRequest');

    if (enterpriseId) {
      queryBuilder.andWhere('signOff.enterpriseId = :enterpriseId', { enterpriseId });
    }

    if (employeeId) {
      queryBuilder.andWhere('signOff.employeeId = :employeeId', { employeeId });
    }

    if (shipmentId) {
      queryBuilder.andWhere('signOff.shipmentId = :shipmentId', { shipmentId });
    }

    if (trackingNumber) {
      queryBuilder.andWhere('signOff.trackingNumber LIKE :trackingNumber', {
        trackingNumber: `%${trackingNumber}%`,
      });
    }

    if (keyword) {
      queryBuilder.andWhere(
        '(signOff.employeeName LIKE :keyword OR signOff.trackingNumber LIKE :keyword)',
        { keyword: `%${keyword}%` },
      );
    }

    const [list, total] = await queryBuilder
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .orderBy('signOff.signOffTime', 'DESC')
      .getManyAndCount();

    return ResponseDto.success({
      list,
      total,
      page,
      pageSize,
    });
  }

  async getEmployeeSignOffList(
    employeeId: string,
    page: number = 1,
    pageSize: number = 10,
  ): Promise<ResponseDto<{ list: SignOff[]; total: number; page: number; pageSize: number }>> {
    const [list, total] = await this.signOffRepository.findAndCount({
      where: { employeeId },
      relations: ['afterSalesRequest'],
      skip: (page - 1) * pageSize,
      take: pageSize,
      order: { signOffTime: 'DESC' },
    });

    return ResponseDto.success({
      list,
      total,
      page,
      pageSize,
    });
  }

  async updateSignOff(id: string, updates: Partial<SignOff>): Promise<SignOff> {
    const signOff = await this.getSignOffById(id);
    Object.assign(signOff, updates);
    return this.signOffRepository.save(signOff);
  }

  async linkAfterSalesRequest(
    signOffId: string,
    afterSalesRequestId: string,
  ): Promise<SignOff> {
    const signOff = await this.getSignOffById(signOffId);

    if (signOff.hasAfterSales) {
      throw new BadRequestException('该签收记录已关联售后申请');
    }

    signOff.afterSalesRequestId = afterSalesRequestId;
    signOff.hasAfterSales = true;

    return this.signOffRepository.save(signOff);
  }

  async getStatistics(employeeId?: string, enterpriseId?: string): Promise<{
    total: number;
    normal: number;
    damaged: number;
    rejected: number;
    withAfterSales: number;
  }> {
    const queryBuilder = this.signOffRepository.createQueryBuilder('signOff');

    if (employeeId) {
      queryBuilder.andWhere('signOff.employeeId = :employeeId', { employeeId });
    }

    if (enterpriseId) {
      queryBuilder.andWhere('signOff.enterpriseId = :enterpriseId', { enterpriseId });
    }

    const total = await queryBuilder.getCount();
    const normal = await queryBuilder.andWhere('signOff.signOffStatus = :status', { status: SignOffStatus.NORMAL }).getCount();
    const damaged = await queryBuilder.andWhere('signOff.signOffStatus = :status', { status: SignOffStatus.DAMAGED }).getCount();
    const rejected = await queryBuilder.andWhere('signOff.signOffStatus = :status', { status: SignOffStatus.REJECTED }).getCount();
    const withAfterSales = await queryBuilder.andWhere('signOff.hasAfterSales = :hasAfterSales', { hasAfterSales: true }).getCount();

    return { total, normal, damaged, rejected, withAfterSales };
  }
}
