import { IsInt, IsNotEmpty } from 'class-validator';

export class CreateLoanDto {
  @IsInt()
  @IsNotEmpty()
  bookid: number;

  @IsInt()
  @IsNotEmpty()
  memberid: number;
}
