import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { differenceInDays } from 'date-fns';
import { CreateLoanDto } from './dto/create-loan.dto';
import { Role } from '../common/enums/role.enum';

const LOAN_PERIOD = 14;
const RENEW_LIMIT = 21;
const FINE_AMOUNT = 100;

@Injectable()
export class LoansService {
  constructor(private readonly prisma: PrismaService) {}

  async findOneOrFail(id: number) {
    const loan = await this.prisma.loan.findUnique({
      where: { loanid: id },
    });

    if (!loan) {
      throw new NotFoundException('Loan not found');
    }

    return loan;
  }

  async create(dto: CreateLoanDto) {
    const book = await this.prisma.book.findUnique({
      where: { bookid: dto.bookid },
    });

    if (!book) {
      throw new NotFoundException('Book not found');
    }

    if (book.loanedout) {
      throw new BadRequestException('Book already loaned');
    }

    await this.prisma.book.update({
      where: { bookid: dto.bookid },
      data: { loanedout: true },
    });

    return this.prisma.loan.create({
      data: {
        bookid: dto.bookid,
        memberid: dto.memberid,
      },
    });
  }

  async findAll(user: { userId: number; role: Role }) {
    if (user.role === Role.MEMBER) {
      return this.prisma.loan.findMany({
        where: { memberid: user.userId },
      });
    }
    return this.prisma.loan.findMany();
  }

  async renew(id: number) {
    const loan = await this.findOneOrFail(id);

    if (loan.renewed) {
      throw new BadRequestException('Already renewed');
    }

    return this.prisma.loan.update({
      where: { loanid: id },
      data: {
        renewed: true,
        renewedAt: new Date(),
      },
    });
  }

  async returnBook(id: number) {
    const loan = await this.findOneOrFail(id);
    const returnedAt = new Date();

    const days = differenceInDays(returnedAt, loan.createdAt);

    let fine = 0;
    if (
      (loan.renewedAt && days > RENEW_LIMIT) ||
      (!loan.renewedAt && days > LOAN_PERIOD)
    ) {
      fine = FINE_AMOUNT;
    }

    await this.prisma.book.update({
      where: { bookid: loan.bookid },
      data: { loanedout: false },
    });

    return this.prisma.loan.update({
      where: { loanid: id },
      data: {
        returned: true,
        returnedAt,
        latefine: fine,
      },
    });
  }
}
