import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UserDto } from 'src/common/dto/user.dto';
import { ROOM_MEMBER_JOIN_STATUS, ROOM_MEMBER_ROLE } from 'src/constants';
import { Repository } from 'typeorm';
import { RoomService } from '../room/room.service';
import { UserService } from '../user/user.service';
import { InviteToRoomDto } from './dto/invite-to-room.dto';
import { RoomMembers } from './entities/room-member.entity';

@Injectable()
export class RoomMemberService {
  constructor(
    @InjectRepository(RoomMembers)
    private readonly roomMemberRepo: Repository<RoomMembers>,
    private readonly userService: UserService,
    private readonly roomService: RoomService,
  ) {}

  /**
   * [Service] Invite new member to room
   * @param body - Invite to room data
   * @param currentUser - User in session
   * @returns New room member
   */
  async inviteToRoom(body: InviteToRoomDto, currentUser: UserDto) {
    if (body.userId === currentUser?.id) {
      throw new BadRequestException('You cannot invite yourself to the room!');
    }
    await Promise.all([
      this.userService.getUserById(body.userId),
      this.roomService.getRoomById(body.roomId),
    ]);

    const roomMember = this.roomMemberRepo.create({
      room: { id: body.roomId },
      user: { id: body.userId },
      role: body.role || ROOM_MEMBER_ROLE.MEMBER,
      joinStatus: ROOM_MEMBER_JOIN_STATUS.PENDING,
    });
    const newRoomMember = await this.roomMemberRepo.save(roomMember);
    return newRoomMember;
  }

  /**
   * [Service] Accept invitation to room
   * @param roomMemberId - Room member ID
   * @returns Updated room member
   */
  async acceptInvitation(roomMemberId: string) {
    const roomMember = await this.roomMemberRepo.findOne({
      where: { id: roomMemberId, joinStatus: ROOM_MEMBER_JOIN_STATUS.PENDING },
    });
    if (!roomMember) {
      throw new BadRequestException(
        'Room member not found or already accepted!',
      );
    }
    const updatedRoomMember = await this.roomMemberRepo.update(roomMember.id, {
      joinStatus: ROOM_MEMBER_JOIN_STATUS.JOINED,
    });

    if (updatedRoomMember.affected === 0) {
      throw new BadRequestException('Accept invitation failed!');
    }
    return { ...roomMember, joinStatus: ROOM_MEMBER_JOIN_STATUS.JOINED };
  }
}
