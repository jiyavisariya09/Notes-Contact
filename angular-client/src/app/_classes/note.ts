export class Note {
  constructor(
    public _id: string,
    public sender: { _id: string; name: string; username: string },
    public recipient: { _id: string; name: string; username: string },
    public title: string,
    public body: string,
    public read: boolean,
    public sentAt: string
  ) {}
}
