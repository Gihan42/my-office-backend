import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class UserCredentionalRepository {
  constructor(
    private readonly dataSource: DataSource,
  ) {}
}