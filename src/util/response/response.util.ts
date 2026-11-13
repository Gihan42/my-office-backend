export class ResponseUtil {
  constructor(
    public status: number,
    public message: string,
    public data?: any,
  ) {}
}
