
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class ClinicsService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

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
      throw new NotFoundException(
        'Clínica não encontrada.',
      );
    }

    return clinic;
  }

  async updateMyClinic(
    clinicId: string,
    body: Record<string, unknown>,
  ) {
    const allowedFields = [
      'name',
      'email',
      'phone',
      'cnpj',
      'zipCode',
      'street',
      'number',
      'complement',
      'neighborhood',
      'city',
      'state',
      'logoUrl',
    ] as const;

    const data: Record<string, string | null> = {};

    for (const field of allowedFields) {
      if (body[field] === undefined) {
        continue;
      }

      const value = body[field];

      if (
        value !== null &&
        typeof value !== 'string'
      ) {
        throw new BadRequestException(
          `O campo ${field} deve ser um texto.`,
        );
      }

      data[field] =
        typeof value === 'string'
          ? value.trim()
          : null;
    }

    if (
      data.name !== undefined &&
      (!data.name || data.name.length === 0)
    ) {
      throw new BadRequestException(
        'O nome da clínica não pode ficar vazio.',
      );
    }

    if (Object.keys(data).length === 0) {
      throw new BadRequestException(
        'Nenhum dado foi enviado para atualização.',
      );
    }

    const clinic = await this.prisma.clinic.findUnique({
      where: {
        id: clinicId,
      },
      select: {
        id: true,
      },
    });

    if (!clinic) {
      throw new NotFoundException(
        'Clínica não encontrada.',
      );
    }

    return this.prisma.clinic.update({
      where: {
        id: clinicId,
      },
      data,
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
  }
}
