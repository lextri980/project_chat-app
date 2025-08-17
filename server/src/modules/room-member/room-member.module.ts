import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Rooms } from '../room/entities/room.entity';
import { RoomModule } from '../room/room.module';
import { UserModule } from '../user/user.module';
import { RoomMembers } from './entities/room-member.entity';
import { RoomMemberController } from './room-member.controller';
import { RoomMemberService } from './room-member.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([RoomMembers, Rooms]),
    UserModule,
    RoomModule,
  ],
  controllers: [RoomMemberController],
  providers: [RoomMemberService],
  exports: [RoomMemberService],
})
export class RoomMemberModule {}
