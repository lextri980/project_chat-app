import { IsOptional } from 'class-validator';
import { PaginatorQueryDto } from 'src/common/dto/paginator.dto';

export class RoomListQueryDto extends PaginatorQueryDto {
  @IsOptional()
  name: string;

  @IsOptional()
  code: string;

  @IsOptional()
  createdBy: number;
}
