// Tracks sockets per user (supports multiple devices)
export const socketsByUser = new Map(); // userId => Set(socketId)

export function addSocket(userId, socketId) {
  const set = socketsByUser.get(userId) ?? new Set();
  set.add(socketId);
  socketsByUser.set(userId, set);
}

export function removeSocket(userId, socketId) {
  const set = socketsByUser.get(userId);
  if (!set) return;
  set.delete(socketId);
  if (!set.size) socketsByUser.delete(userId);
}

export function isOnline(userId) {
  return socketsByUser.has(userId);
}
