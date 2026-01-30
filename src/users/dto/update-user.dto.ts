import { IsOptional, IsString, IsEnum, IsEmail, IsStrongPassword } from 'class-validator';
import { Role } from '../../common/enums/role.enum';

export class UpdateUserDto {
  @IsOptional() @IsString()
  name?: string;

  @IsOptional()
  @IsEmail()
  @IsStrongPassword({
    minLength: 8,
    minLowercase: 1,
    minUppercase: 1,
    minNumbers: 1,
    minSymbols: 1,
    }, {
    message: 'Password is too weak. It must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one symbol.',
  })
  email?: string;

  @IsOptional() @IsEnum(Role)
  role?: Role;
}
