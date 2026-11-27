
import { Injectable, NotFoundException } from '@nestjs/common';

import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class ClinicsService {
  constructor(private readonly prisma: PrismaService) {}

  async findMyClinic(clinicId: string) {
    const clinic = await this.prisma.clinic.findUnique({
      where: {
        id: clinicId,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        cnpj: true,
        zipCode: true,
        street: true,
        number: true,
        complement: true,
        neighborhood: true,
        city: true,
        state: true,
        logoUrl: true,
      },
    });

    if (!clinic) {
      throw new NotFoundException('Clínica não encontrada.');
    }

    return clinic;
  }
}
