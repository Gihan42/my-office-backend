import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { LeaveRequest } from '../entity/leave-request.entity';

@Injectable()
export class LeaveRequestRepository {
    constructor(
        private readonly dataSource : DataSource
    ){}
    
}