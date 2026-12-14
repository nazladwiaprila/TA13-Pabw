import { Transform } from 'class-transformer';
import { IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Max, MaxLength, Min, ValidateIf } from 'class-validator';
const trim = ({ value }) => typeof value === 'string' ? value.trim() : value;
export class UpdateBookDto {
  @ValidateIf((_object, value) => value !== undefined) @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(255) title;
  @ValidateIf((_object, value) => value !== undefined) @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(255) author;
  @ValidateIf((_object, value) => value !== undefined) @Transform(({ value }) => value === '' ? undefined : value === null ? null : Number(value)) @IsInt() @Min(1900) @Max(2100) year;
  @ValidateIf((_object, value) => value !== undefined) @Transform(trim) @IsString() @MaxLength(255) publisher;
  @ValidateIf((_object, value) => value !== undefined) @Transform(({ value }) => value === '' ? undefined : value === null ? null : Number(value)) @IsInt() @Min(0) stock;
  @IsOptional() @IsIn(['PATCH']) _method;
}
