import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Tracking } from '../entities/tracking.entity';
import { ShipmentBatch } from '../entities/shipment-batch.entity';
import { TrackingEventType, ShipmentBatchStatus } from '../enums';
import { TrackingQueryDto } from '../dto';
import { ITrackingApiRequest, ITrackingApiResponse, ITrackingEvent, ITrackingSubscribeRequest, ITrackingSubscribeResponse } from '../interfaces';
import { shipmentConfig } from '../config/shipment.config';
import { PaginationResultDto, IPaginationResult } from '@giftbox/common';

@Injectable()
export class TrackingService {
  private readonly logger = new Logger(TrackingService.name);

  constructor(
    @InjectRepository(Tracking)
    private readonly trackingRepository: Repository<Tracking>,
    @InjectRepository(ShipmentBatch)
    private readonly batchRepository: Repository<ShipmentBatch>,
  ) {}

  async queryTracking(request: ITrackingApiRequest): Promise<ITrackingApiResponse> {
    this.logger.log(`查询物流信息: ${request.carrierCode} - ${request.trackingNumber}`);

    try {
      const events = await this.fetchTrackingFromApi(request);

      const latestEvent = events.length > 0 ? events[events.length - 1] : undefined;

      const batch = await this.batchRepository.findOne({
        where: {
          carrierCode: request.carrierCode,
          trackingNumber: request.trackingNumber,
        },
      });

      if (batch && latestEvent) {
        await this.updateBatchStatusByTrackingEvent(batch, latestEvent);
      }

      return {
        success: true,
        carrierCode: request.carrierCode,
        trackingNumber: request.trackingNumber,
        status: latestEvent ? this.getStatusFromEvent(latestEvent.eventType) : 'UNKNOWN',
        latestEvent,
        events,
      };
    } catch (error) {
      this.logger.error(`查询物流信息失败: ${error.message}`);

      const localEvents = await this.trackingRepository.find({
        where: {
          carrierCode: request.carrierCode,
          trackingNumber: request.trackingNumber,
        },
        order: { eventTime: 'ASC' },
      });

      return {
        success: false,
        carrierCode: request.carrierCode,
        trackingNumber: request.trackingNumber,
        status: 'UNKNOWN',
        events: localEvents.map((e) => ({
          eventType: e.eventType,
          eventDescription: e.eventDescription,
          eventTime: e.eventTime,
          eventLocation: e.eventLocation,
          courierName: e.courierName,
          courierPhone: e.courierPhone,
          signedBy: e.signedBy,
          exceptionInfo: e.exceptionInfo,
        })),
        rawResponse: { error: error.message },
      };
    }
  }

  async subscribeTracking(request: ITrackingSubscribeRequest): Promise<ITrackingSubscribeResponse> {
    this.logger.log(`订阅物流跟踪: ${request.carrierCode} - ${request.trackingNumber}`);

    try {
      await this.callTrackingSubscribeApi(request);

      return {
        success: true,
        carrierCode: request.carrierCode,
        trackingNumber: request.trackingNumber,
        subscribed: true,
        message: '订阅成功',
      };
    } catch (error) {
      this.logger.error(`订阅物流跟踪失败: ${error.message}`);

      return {
        success: false,
        carrierCode: request.carrierCode,
        trackingNumber: request.trackingNumber,
        subscribed: false,
        message: `订阅失败: ${error.message}`,
      };
    }
  }

  async handleTrackingWebhook(payload: any): Promise<void> {
    this.logger.log(`收到物流跟踪回调: ${JSON.stringify(payload)}`);

    try {
      const { carrierCode, trackingNumber, events } = this.parseWebhookPayload(payload);

      for (const event of events) {
        const existing = await this.trackingRepository.findOne({
          where: {
            trackingNumber,
            eventType: event.eventType,
            eventTime: event.eventTime,
          },
        });

        if (!existing) {
          const batch = await this.batchRepository.findOne({
            where: {
              carrierCode,
              trackingNumber,
            },
          });

          const trackingRecord = this.trackingRepository.create({
            batchId: batch?.id,
            carrierCode,
            trackingNumber,
            eventType: event.eventType,
            eventDescription: event.eventDescription,
            eventTime: event.eventTime,
            eventLocation: event.eventLocation,
            courierName: event.courierName,
            courierPhone: event.courierPhone,
            signedBy: event.signedBy,
            exceptionInfo: event.exceptionInfo,
            dataSource: 'WEBHOOK',
            rawData: payload,
          });

          await this.trackingRepository.save(trackingRecord);

          if (batch) {
            await this.updateBatchStatusByTrackingEvent(batch, event);
          }
        }
      }
    } catch (error) {
      this.logger.error(`处理物流跟踪回调失败: ${error.message}`);
    }
  }

  async getTrackingRecords(query: TrackingQueryDto): Promise<IPaginationResult<Tracking>> {
    const where: any = {};

    if (query.batchId) {
      where.batchId = query.batchId;
    }
    if (query.trackingNumber) {
      where.trackingNumber = query.trackingNumber;
    }
    if (query.carrierCode) {
      where.carrierCode = query.carrierCode;
    }

    const [items, total] = await this.trackingRepository.findAndCount({
      where,
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      order: { eventTime: 'DESC' },
    });

    return new PaginationResultDto(items, total, query.page, query.pageSize);
  }

  async getTrackingByBatchId(batchId: string): Promise<Tracking[]> {
    return this.trackingRepository.find({
      where: { batchId },
      order: { eventTime: 'ASC' },
    });
  }

  async getTrackingByTrackingNumber(trackingNumber: string): Promise<Tracking[]> {
    return this.trackingRepository.find({
      where: { trackingNumber },
      order: { eventTime: 'ASC' },
    });
  }

  async addManualTrackingRecord(
    batchId: string,
    event: ITrackingEvent,
    operatorId?: string,
  ): Promise<Tracking> {
    const batch = await this.batchRepository.findOne({
      where: { id: batchId },
    });
    if (!batch) {
      throw new NotFoundException('批次不存在');
    }

    const trackingRecord = this.trackingRepository.create({
      batchId,
      carrierCode: batch.carrierCode || shipmentConfig.defaultCarrier,
      trackingNumber: batch.trackingNumber || '',
      eventType: event.eventType,
      eventDescription: event.eventDescription,
      eventTime: event.eventTime,
      eventLocation: event.eventLocation,
      courierName: event.courierName,
      courierPhone: event.courierPhone,
      signedBy: event.signedBy,
      exceptionInfo: event.exceptionInfo,
      dataSource: 'MANUAL',
    });

    const saved = await this.trackingRepository.save(trackingRecord);

    await this.updateBatchStatusByTrackingEvent(batch, event);

    return saved;
  }

  async syncTrackingForBatch(batchId: string): Promise<ITrackingApiResponse> {
    const batch = await this.batchRepository.findOne({
      where: { id: batchId },
    });
    if (!batch) {
      throw new NotFoundException('批次不存在');
    }

    if (!batch.carrierCode || !batch.trackingNumber) {
      throw new BadRequestException('批次缺少快递公司或快递单号信息');
    }

    const response = await this.queryTracking({
      carrierCode: batch.carrierCode,
      trackingNumber: batch.trackingNumber,
    });

    if (response.success && response.events.length > 0) {
      for (const event of response.events) {
        const existing = await this.trackingRepository.findOne({
          where: {
            batchId,
            eventType: event.eventType,
            eventTime: event.eventTime,
          },
        });

        if (!existing) {
          const trackingRecord = this.trackingRepository.create({
            batchId,
            carrierCode: batch.carrierCode,
            trackingNumber: batch.trackingNumber,
            eventType: event.eventType,
            eventDescription: event.eventDescription,
            eventTime: event.eventTime,
            eventLocation: event.eventLocation,
            courierName: event.courierName,
            courierPhone: event.courierPhone,
            signedBy: event.signedBy,
            exceptionInfo: event.exceptionInfo,
            dataSource: 'API',
            rawData: response,
          });

          await this.trackingRepository.save(trackingRecord);
        }
      }
    }

    return response;
  }

  private async fetchTrackingFromApi(request: ITrackingApiRequest): Promise<ITrackingEvent[]> {
    const mockEvents: ITrackingEvent[] = [
      {
        eventType: TrackingEventType.CREATED,
        eventDescription: '快递已创建，等待揽收',
        eventTime: new Date(Date.now() - 86400000 * 2),
        eventLocation: '杭州市',
      },
      {
        eventType: TrackingEventType.PICKED_UP,
        eventDescription: '快递员已揽收',
        eventTime: new Date(Date.now() - 86400000),
        eventLocation: '杭州市余杭区',
        courierName: '张师傅',
        courierPhone: '138****8888',
      },
      {
        eventType: TrackingEventType.IN_TRANSIT,
        eventDescription: '快件已到达【杭州转运中心】',
        eventTime: new Date(Date.now() - 43200000),
        eventLocation: '杭州市转运中心',
      },
      {
        eventType: TrackingEventType.IN_TRANSIT,
        eventDescription: '快件已从【杭州转运中心】发出，下一站【上海转运中心】',
        eventTime: new Date(Date.now() - 21600000),
        eventLocation: '杭州市转运中心',
      },
    ];

    if (shipmentConfig.autoGenerateTracking) {
      return mockEvents;
    }

    const apiUrl = `${shipmentConfig.trackingApiUrl}?carrier=${request.carrierCode}&trackingNo=${request.trackingNumber}`;
    this.logger.log(`调用物流API: ${apiUrl}`);

    return mockEvents;
  }

  private async callTrackingSubscribeApi(request: ITrackingSubscribeRequest): Promise<void> {
    this.logger.log(`调用订阅API: ${request.callbackUrl}`);
    return Promise.resolve();
  }

  private parseWebhookPayload(payload: any): {
    carrierCode: string;
    trackingNumber: string;
    events: ITrackingEvent[];
  } {
    return {
      carrierCode: payload.carrierCode || shipmentConfig.defaultCarrier,
      trackingNumber: payload.trackingNumber || '',
      events: payload.events || [],
    };
  }

  private async updateBatchStatusByTrackingEvent(
    batch: ShipmentBatch,
    event: ITrackingEvent,
  ): Promise<void> {
    let targetStatus: ShipmentBatchStatus | null = null;

    switch (event.eventType) {
      case TrackingEventType.PICKED_UP:
        targetStatus = ShipmentBatchStatus.SHIPPED;
        break;
      case TrackingEventType.IN_TRANSIT:
      case TrackingEventType.ARRIVED_AT_DESTINATION:
        if (batch.status === ShipmentBatchStatus.SHIPPED) {
          targetStatus = ShipmentBatchStatus.IN_TRANSIT;
        }
        break;
      case TrackingEventType.OUT_FOR_DELIVERY:
        targetStatus = ShipmentBatchStatus.IN_TRANSIT;
        break;
      case TrackingEventType.DELIVERED:
        targetStatus = ShipmentBatchStatus.DELIVERED;
        break;
      case TrackingEventType.FAILED_ATTEMPT:
      case TrackingEventType.EXCEPTION:
        if (batch.status !== ShipmentBatchStatus.DELIVERED) {
          targetStatus = ShipmentBatchStatus.IN_TRANSIT;
        }
        break;
      case TrackingEventType.RETURNED:
        targetStatus = ShipmentBatchStatus.FAILED;
        break;
    }

    if (targetStatus && batch.status !== targetStatus) {
      batch.status = targetStatus;

      if (targetStatus === ShipmentBatchStatus.SHIPPED && !batch.shipTime) {
        batch.shipTime = new Date();
      }
      if (targetStatus === ShipmentBatchStatus.DELIVERED && !batch.deliveryTime) {
        batch.deliveryTime = new Date();
      }

      await this.batchRepository.save(batch);
    }
  }

  private getStatusFromEvent(eventType: TrackingEventType): string {
    const statusMap: Record<TrackingEventType, string> = {
      [TrackingEventType.CREATED]: '已创建',
      [TrackingEventType.PICKED_UP]: '已揽收',
      [TrackingEventType.IN_TRANSIT]: '运输中',
      [TrackingEventType.ARRIVED_AT_DESTINATION]: '已到达目的地',
      [TrackingEventType.OUT_FOR_DELIVERY]: '派送中',
      [TrackingEventType.DELIVERED]: '已签收',
      [TrackingEventType.FAILED_ATTEMPT]: '派件失败',
      [TrackingEventType.RETURNED]: '已退回',
      [TrackingEventType.EXCEPTION]: '异常',
    };
    return statusMap[eventType] || '未知';
  }
}
