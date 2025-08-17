import {
  Body,
  Controller,
  Param,
  Post,
  Put,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { UserDto } from 'src/common/dto/user.dto';
import { CurrentUser } from 'src/decorators/current-user.decorator';
import { AuthGuard } from 'src/guards/auth.guard';
import { ResponseUtil } from 'src/utils/response.util';
import { InviteToRoomDto } from './dto/invite-to-room.dto';
import { RoomMemberService } from './room-member.service';

@Controller('room-member')
export class RoomMemberController {
  constructor(private readonly roomMemberService: RoomMemberService) {}

  /**
   * [Router] POST /room-member/invite
   * Invite new member to room
   * This API is only for group message, not direct message
   * @param res - Response
   * @param body - Invite to room data
   * @returns New room member
   */
  @Post('invite')
  @UseGuards(AuthGuard)
  async inviteToRoom(
    @Res() res: Response,
    @Body() body: InviteToRoomDto,
    @CurrentUser() currentUser: UserDto,
  ) {
    const data = await this.roomMemberService.inviteToRoom(body, currentUser);
    return ResponseUtil.success(res, data, 'Invite successfully');
  }

  /**
   * [Router] PUT /room-member/accept-invitation/:roomMemberId
   * Accept invitation to room
   * This API is only for group message, not direct message
   * @param res - Express response
   * @param roomMemberId - Room member ID
   * @returns Updated room member
   */
  @Put('accept-invitation/:roomMemberId')
  @UseGuards(AuthGuard)
  async acceptInvitation(
    @Res() res: Response,
    @Param('roomMemberId') roomMemberId: string,
  ) {
    const data = await this.roomMemberService.acceptInvitation(roomMemberId);
    return ResponseUtil.success(res, data, 'Accept invitation successfully');
  }
}
