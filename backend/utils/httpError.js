// An error whose message is safe to show to the user.
export default class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
