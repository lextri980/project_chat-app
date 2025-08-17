import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { UserDto } from 'src/common/dto/user.dto';
import { CurrentUser } from 'src/decorators/current-user.decorator';
import { AuthGuard } from 'src/guards/auth.guard';
import { ResponseUtil } from 'src/utils/response.util';
import { CreateRoomDto } from './dto/create-room.dto';
import { RoomListQueryDto } from './dto/room-list-query.dto';
import { RoomService } from './room.service';

@Controller('room')
export class RoomController {
  constructor(private readonly roomService: RoomService) {}

  /**
   * [Router] GET /room/list?page=1&limit=10...
   * Get room list
   * @param res - Express response
   * @returns Room list with paginator
   */
  @Get('list')
  @UseGuards(AuthGuard)
  async getRoomList(@Res() res: Response, @Query() query: RoomListQueryDto) {
    const { data, paginator } = await this.roomService.getRoomList(query);
    return ResponseUtil.success(
      res,
      data,
      'Get room list successfully',
      paginator,
    );
  }

  /**
   * [Router] POST /room/create
   * Create a room
   * @param res - Express response
   * @param body - Created room data
   * @param currentUser - Current user
   * @returns Created room
   */
  @Post('create')
  @UseGuards(AuthGuard)
  async createRoom(
    @Res() res: Response,
    @Body() body: CreateRoomDto,
    @CurrentUser() currentUser: UserDto,
  ) {
    const data = await this.roomService.createRoom(body, currentUser);
    return ResponseUtil.success(res, data, 'Create room successfully');
  }

  /**
   * [Router] DELETE /room/terminate/:id
   * Terminate a room
   * @param res - Express response
   * @param id - Room id
   * @returns Deleted room
   */
  @Delete('terminate/:id')
  @UseGuards(AuthGuard)
  async terminateRoom(@Res() res: Response, @Param('id') id: string) {
    const data = await this.roomService.terminateRoom(id);
    return ResponseUtil.success(res, data, 'Terminate room successfully');
  }
}
