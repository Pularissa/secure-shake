import { io } from 'socket.io-client';
import { API_URL } from './api';

const SOCKET_URL = API_URL.replace(/\/api$/, '');

class SocketService {
  socket = null;
  alertUpdateHandler = null;

  connect(token) {
    if (!token) return;

    if (this.socket?.connected) {
      return;
    }

    this.socket = io(SOCKET_URL, {
      transports: ['websocket'],
      auth: { token },
    });

    this.socket.on('connect', () => {
      this.socket.emit('join', token);
    });
  }

  onAlertUpdate(callback) {
    if (!this.socket) return;

    if (this.alertUpdateHandler) {
      this.socket.off('alert:update', this.alertUpdateHandler);
    }

    this.alertUpdateHandler = callback;
    this.socket.on('alert:update', callback);
  }

  disconnect() {
    if (this.socket) {
      if (this.alertUpdateHandler) {
        this.socket.off('alert:update', this.alertUpdateHandler);
      }

      this.socket.disconnect();
      this.socket = null;
      this.alertUpdateHandler = null;
    }
  }
}

export default new SocketService();
