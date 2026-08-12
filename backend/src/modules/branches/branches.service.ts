import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateBranchDto } from './dto/create-branch.dto';

@Injectable()
export class BranchesService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateBranchDto) {
    return this.prisma.branch.create({ data: dto });
  }

  findAll() {
    return this.prisma.branch.findMany({ orderBy: { createdAt: 'asc' } });
  }

  findById(id: string) {
    return this.prisma.branch.findUnique({ where: { id } });
  }

  /**
   * Signup doesn't ask for a branch — everyone joins the one branch that
   * exists today (§ single-branch bootstrap). Creates it on first use so
   * a fresh environment (no seed script run yet) still works.
   */
  async findOrCreateDefault() {
    const existing = await this.prisma.branch.findFirst({
      orderBy: { createdAt: 'asc' },
    });
    if (existing) return existing;
    return this.prisma.branch.create({ data: { name: 'Main Branch' } });
  }
}
