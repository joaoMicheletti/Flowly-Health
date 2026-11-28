
import {
  IsEmail,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

export class RegisterClinicDto {
  @IsString()
  @MinLength(2)
  clinicName!: string;

  @IsOptional()
  @IsEmail()
  clinicEmail?: string;

  @IsOptional()
  @IsString()
  clinicPhone?: string;

  @IsString()
  @MinLength(2)
  name!: string;

  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(6)
  password!: string;
}
