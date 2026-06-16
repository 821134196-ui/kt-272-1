import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GiftboxTemplate } from './entities/giftbox-template.entity';
import { GiftboxItem } from './entities/giftbox-item.entity';
import { CombinationRule } from './entities/combination-rule.entity';
import { GiftboxTemplateService } from './services/giftbox-template.service';
import { CombinationValidatorService } from './services/combination-validator.service';
import { GiftboxAdminController } from './controllers/giftbox-admin.controller';
import { GiftboxPublicController } from './controllers/giftbox-public.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      GiftboxTemplate,
      GiftboxItem,
      CombinationRule,
    ]),
  ],
  controllers: [GiftboxAdminController, GiftboxPublicController],
  providers: [GiftboxTemplateService, CombinationValidatorService],
  exports: [
    GiftboxTemplateService,
    CombinationValidatorService,
    TypeOrmModule.forFeature([
      GiftboxTemplate,
      GiftboxItem,
      CombinationRule,
    ]),
  ],
})
export class GiftboxConfigModule {}
