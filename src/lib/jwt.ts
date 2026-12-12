export function decodeToken(token: string): { sub: string; username: string } {
  const payload = token.split('.')[1]
  return JSON.parse(atob(payload))
}
