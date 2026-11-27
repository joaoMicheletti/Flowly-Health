
import {
  Controller,
  Get,
  Request,
  UseGuards,
} from '@nestjs/common';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

import { ClinicsService } from './clinics.service';

@Controller('clinics')
@UseGuards(JwtAuthGuard)
export class ClinicsController {
  constructor(
    private readonly clinicsService: ClinicsService,
  ) {}

  @Get('me')
  findMyClinic(@Request() req: any) {
    return this.clinicsService.findMyClinic(
      req.user.clinicId,
    );
  }
}
