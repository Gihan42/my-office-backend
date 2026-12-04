import { Expose } from 'class-transformer';
export class AuthenticationRequestDTO {
  @Expose({ name: 'email' })
  email: string;
  @Expose({ name: 'password' })
  password: string;
}
