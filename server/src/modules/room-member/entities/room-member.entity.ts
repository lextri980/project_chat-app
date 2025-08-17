import { BaseEntity } from 'src/common/entities/base.entity';
import { ROOM_MEMBER_JOIN_STATUS, ROOM_MEMBER_ROLE } from 'src/constants';
import { Rooms } from 'src/modules/room/entities/room.entity';
import { Users } from 'src/modules/user/entities/user.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity()
export class RoomMembers extends BaseEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'role', default: ROOM_MEMBER_ROLE.MEMBER })
  role: number;

  @Column({ name: 'join_at', default: () => 'CURRENT_TIMESTAMP' })
  joinAt: Date;

  @Column({ name: 'left_at', nullable: true })
  leftAt: Date;

  @Column({ name: 'is_muted', default: false })
  isMuted: boolean;

  @Column({ name: 'join_status', default: ROOM_MEMBER_JOIN_STATUS.PENDING })
  joinStatus: number;

  @ManyToOne(() => Rooms, (room) => room.members, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'room_id' })
  room: Rooms;

  @ManyToOne(() => Users, (user) => user.rooms, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: Users;
}
