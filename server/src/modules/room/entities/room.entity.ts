import { BaseEntity } from 'src/common/entities/base.entity';
import { RoomMembers } from 'src/modules/room-member/entities/room-member.entity';
import { Users } from 'src/modules/user/entities/user.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity()
export class Rooms extends BaseEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'name', nullable: true })
  name: string;

  @Column({ name: 'is_private', default: false })
  isPrivate: boolean;

  @Column({ name: 'is_direct', default: false })
  isDirect: boolean;

  @Column({ name: 'code' })
  code: string;

  @Column({ name: 'max_members', nullable: true })
  maxMembers: number;

  @ManyToOne(() => Users, (user) => user.rooms, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'created_by' })
  createdBy: Users;

  @OneToMany(() => RoomMembers, (member) => member.room, { cascade: true })
  members: RoomMembers[];
}
