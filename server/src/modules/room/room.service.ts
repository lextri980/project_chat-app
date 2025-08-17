import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UserDto } from 'src/common/dto/user.dto';
import { ROOM_MEMBER_JOIN_STATUS, ROOM_MEMBER_ROLE } from 'src/constants';
import { GenerateDataUtil } from 'src/utils/generate-data.util';
import { EntityManager, Repository } from 'typeorm';
import { RoomMembers } from '../room-member/entities/room-member.entity';
import { Users } from '../user/entities/user.entity';
import { CreateRoomDto } from './dto/create-room.dto';
import { RoomListQueryDto } from './dto/room-list-query.dto';
import { Rooms } from './entities/room.entity';

@Injectable()
export class RoomService {
  constructor(
    @InjectRepository(Rooms)
    private readonly roomRepo: Repository<Rooms>,
    @InjectRepository(Users)
    private readonly userRepo: Repository<Users>,
    private readonly entityManager: EntityManager,
  ) {}

  /**
   * [Service] Get room list
   * @returns Room list
   */
  async getRoomList(query: RoomListQueryDto) {
    const { size, skip, sortKey, sortValue } =
      GenerateDataUtil.paginationFields(query);
    const queryBuilder = this.roomRepo
      .createQueryBuilder('room')
      .where('room.isPrivate = :isPrivate', { isPrivate: false })
      .orderBy(`room.${sortKey}`, sortValue)
      .take(size)
      .skip(skip);

    if (query.search) {
      queryBuilder
        .where('room.name LIKE :search', { search: `%${query.search}%` })
        .orWhere('room.code LIKE :search', { search: `%${query.search}%` });
    } else {
      if (query.name) {
        queryBuilder.andWhere('room.name LIKE :name', {
          name: `%${query.name}%`,
        });
      }
      if (query.code) {
        queryBuilder.andWhere('room.code LIKE :code', {
          code: `%${query.code}%`,
        });
      }
      if (query.createdBy) {
        queryBuilder.andWhere('room.createdBy = :createdBy', {
          createdBy: query.createdBy,
        });
      }
    }

    const [roomList, totalData] = await queryBuilder.getManyAndCount();

    return {
      data: roomList,
      paginator: {
        page: Number(query.page) || 1,
        size,
        totalPage: Math.ceil(totalData / size),
        totalData,
      },
    };
  }

  /**
   * [Sub Service] Get room by id
   * @param roomId - Room id
   * @param isSelectMembers - If true, will query to members tables
   * @returns A room
   */
  async getRoomById(roomId: string, isSelectMembers: boolean = true) {
    const queryBuilder = this.roomRepo
      .createQueryBuilder('room')
      .where('room.id = :roomId', { roomId });
    if (isSelectMembers) {
      queryBuilder
        .leftJoin('room.members', 'members')
        .addSelect(['members.id']);
    }
    const room = await queryBuilder.getOne();
    if (!room) {
      throw new BadRequestException('Room not found!');
    }
    return room;
  }

  /**
   * [Service] Create room
   * @param body - Created room data
   * @param user - User in session
   */
  async createRoom(body: CreateRoomDto, currentUser: UserDto) {
    return await this.entityManager.transaction(async (manager) => {
      const roomCode = GenerateDataUtil.generateRoomCode();
      const directToUser = await this.userRepo.findOne({
        where: { id: body.directToUserId },
      });
      if (body.isDirect && !directToUser) {
        throw new BadRequestException('Direct to user not found!');
      }
      let roomBodyRequest = {};
      if (body.isDirect) {
        roomBodyRequest = {
          code: roomCode,
          isPrivate: true,
          isDirect: true,
          createdBy: { id: currentUser?.id },
        };
      } else {
        roomBodyRequest = {
          isDirect: false,
          name: body.name,
          code: roomCode,
          isPrivate: body.isPrivate ?? false,
          maxMembers: body.maxMembers ?? 10,
          createdBy: { id: currentUser?.id },
        };
      }
      const newRoomCreating = manager.create(Rooms, roomBodyRequest);
      const newRoom = await manager.save(newRoomCreating);
      let newRoomMemberCreating = {};
      if (body.isDirect) {
        newRoomMemberCreating = manager.create(RoomMembers, [
          {
            room: { id: newRoom.id },
            user: { id: currentUser?.id },
            role: ROOM_MEMBER_ROLE.DIRECT,
            joinStatus: ROOM_MEMBER_JOIN_STATUS.JOINED,
          },
          {
            room: { id: newRoom.id },
            user: { id: directToUser?.id },
            role: ROOM_MEMBER_ROLE.DIRECT,
            joinStatus: ROOM_MEMBER_JOIN_STATUS.JOINED,
          },
        ]);
      } else {
        newRoomMemberCreating = manager.create(RoomMembers, {
          room: { id: newRoom.id },
          user: { id: currentUser?.id },
          role: ROOM_MEMBER_ROLE.ADMIN,
          joinStatus: ROOM_MEMBER_JOIN_STATUS.JOINED,
        });
      }
      await manager.save(newRoomMemberCreating);
      return newRoom;
    });
  }

  /**
   * [Service] Terminate room
   * @param roomId - Room id
   * @returns Deleted room
   */
  async terminateRoom(roomId: string) {
    const room = await this.getRoomById(roomId, false);
    const deletedRoom = await this.roomRepo.delete(room.id);
    if (deletedRoom.affected === 0) {
      throw new BadRequestException('Failed to terminate room');
    }
    return room;
  }
}
