import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Shipment } from './entities/shipment.entity';
import { ShipmentBatch } from './entities/shipment-batch.entity';
import { ShippingLabel } from './entities/shipping-label.entity';
import { Tracking } from './entities/tracking.entity';
import { StockReplacement } from './entities/stock-replacement.entity';
import { ShipmentService } from './services/shipment.service';
import { ShippingLabelService } from './services/shipping-label.service';
import { TrackingService } from './services/tracking.service';
import { StockReplacementService } from './services/stock-replacement.service';
import { ShipmentController } from './controllers/shipment.controller';
import { ShippingLabelController } from './controllers/shipping-label.controller';
import { TrackingController } from './controllers/tracking.controller';
import { StockReplacementController } from './controllers/stock-replacement.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Shipment,
      ShipmentBatch,
      ShippingLabel,
      Tracking,
      StockReplacement,
    ]),
  ],
  controllers: [
    ShipmentController,
    ShippingLabelController,
    TrackingController,
    StockReplacementController,
  ],
  providers: [
    ShipmentService,
    ShippingLabelService,
    TrackingService,
    StockReplacementService,
  ],
  exports: [
    ShipmentService,
    ShippingLabelService,
    TrackingService,
    StockReplacementService,
    TypeOrmModule.forFeature([
      Shipment,
      ShipmentBatch,
      ShippingLabel,
      Tracking,
      StockReplacement,
    ]),
  ],
})
export class ShipmentModule {}
