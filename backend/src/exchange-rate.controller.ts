import { Controller, Get, Res, Logger } from '@nestjs/common';
import { Response } from 'express';
import { ExchangeRateService } from './exchange-rate.service';
import { ExchangeRate } from './exchange-rate.types';

@Controller('api')
export class ExchangeRateController {
  private logger = new Logger(ExchangeRateController.name);

  constructor(private exchangeRateService: ExchangeRateService) {}

  @Get('rates/stream')
  streamRates(@Res() res: Response): void {
    this.logger.debug('New SSE connection request');
    this.exchangeRateService.addClient(res);
  }

  @Get('rates/current')
  getCurrentRates(): ExchangeRate[] {
    return this.exchangeRateService.getCurrentRates();
  }

  @Get('rates/clients')
  getClientCount(): { clients: number } {
    return { clients: this.exchangeRateService.getClientCount() };
  }
}
