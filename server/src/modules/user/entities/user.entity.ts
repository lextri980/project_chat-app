import { Exclude } from 'class-transformer';
import { BaseEntity } from 'src/common/entities/base.entity';
import { USER_ROLE } from 'src/constants';
import { Rooms } from 'src/modules/room/entities/room.entity';
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class Users extends BaseEntity {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'email', unique: true })
  email: string;

  @Column({ name: 'password' })
  @Exclude()
  password: string;

  @Column({ name: 'name' })
  name: string;

  @Column({ name: 'avatar', nullable: true })
  avatar: string;

  @Column({ name: 'is_active', default: false })
  isActive: boolean;

  @Column({ name: 'role', default: USER_ROLE.USER })
  role: number;

  @Column({ name: 'isBanned', default: false })
  isBanned: boolean;

  @Column({ name: 'otp', nullable: true })
  otp: string;

  @OneToMany(() => Rooms, (room) => room.createdBy, { cascade: true })
  rooms: Rooms[];
}
