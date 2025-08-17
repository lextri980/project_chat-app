import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class InviteToRoomDto {
  // Room ID want to invite to
  @IsNotEmpty()
  @IsString()
  roomId: string;

  // User ID want to invite
  @IsNotEmpty()
  @IsNumber()
  userId: number;

  // Role of new member
  @IsOptional()
  @IsNumber()
  role: number;
}
