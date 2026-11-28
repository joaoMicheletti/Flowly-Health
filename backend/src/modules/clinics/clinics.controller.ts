
import {
  Body,
  Controller,
  Get,
  Patch,
  Request,
  UseGuards,
} from '@nestjs/common';

import { UserRole } from '@prisma/client';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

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

  @Patch('me')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  updateMyClinic(
    @Request() req: any,
    @Body() body: any,
  ) {
    return this.clinicsService.updateMyClinic(
      req.user.clinicId,
      body,
    );
  }
}
