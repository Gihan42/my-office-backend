import { Expose } from 'class-transformer';
export class LoginResponse {
  @Expose({ name: 'access_token' })
  token?: string;
  @Expose({ name: 'refresh_token' })
  refreshToken?: string;
  @Expose({ name: 'user_details' })
  email?: string;
}
