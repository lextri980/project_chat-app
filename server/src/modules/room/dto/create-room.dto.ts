import {
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateIf,
} from 'class-validator';

export class CreateRoomDto {
  @IsNotEmpty()
  @IsBoolean()
  isDirect: boolean;

  @ValidateIf((o: CreateRoomDto) => o.isDirect === true)
  @IsNotEmpty()
  @IsNumber()
  directToUserId?: number;

  @ValidateIf((o: CreateRoomDto) => o.isDirect === false)
  @IsNotEmpty()
  @IsString()
  name?: string;

  @IsOptional()
  @IsNumber()
  maxMembers: number;

  @IsOptional()
  @IsBoolean()
  isPrivate: boolean;
}
