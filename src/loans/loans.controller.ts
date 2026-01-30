import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Req,
  UseGuards,
  ForbiddenException,
} from '@nestjs/common';
import { LoansService } from './loans.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { CreateLoanDto } from './dto/create-loan.dto';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('loans')
export class LoansController {
  constructor(private readonly loans: LoansService) {}

  @Get()
  findAll(@Req() req) {
    return this.loans.findAll(req.user);
  }

  @Roles(Role.ADMIN, Role.LIBRARIAN)
  @Post()
  create(@Body() dto: CreateLoanDto) {
    return this.loans.create(dto);
  }

  @Post(':id/renew')
  async renew(@Param('id') id: string, @Req() req) {
    const loan = await this.loans.findOneOrFail(+id);

    if (
      req.user.role === Role.MEMBER &&
      loan.memberid !== req.user.userId
    ) {
      throw new ForbiddenException('Cannot renew others loans');
    }

    return this.loans.renew(+id);
  }

  @Roles(Role.ADMIN, Role.LIBRARIAN)
  @Post(':id/return')
  async returnBook(@Param('id') id: string) {
    // const loan = await this.loans.findOneOrFail(+id);
    return this.loans.returnBook(+id);
  }
}
