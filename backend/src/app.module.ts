import { Module } from '@nestjs/common';
import { FinnhubService } from './finnhub.service';
import { ExchangeRateService } from './exchange-rate.service';
import { ExchangeRateController } from './exchange-rate.controller';

@Module({
  controllers: [ExchangeRateController],
  providers: [FinnhubService, ExchangeRateService],
})
export class AppModule {}
