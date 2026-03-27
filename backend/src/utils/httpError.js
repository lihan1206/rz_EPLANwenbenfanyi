export function makeHttpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

