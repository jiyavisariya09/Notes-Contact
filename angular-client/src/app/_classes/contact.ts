export class Contact {
  constructor(
    public _id: string,
    public contactUser: { _id: string; name: string; username: string; email: string },
    public nickname: string,
    public addedAt: string
  ) {}
}
