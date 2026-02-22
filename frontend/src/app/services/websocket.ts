import { Injectable, signal } from '@angular/core';

export interface ChatMessage {
  sender: number;
  receiver: number;
  content: string;
  created_at?: string;
}

@Injectable({
  providedIn: 'root',
})
export class Websocket {
  private socket!: WebSocket;

  messages = signal<ChatMessage[]>([]);
  connected = signal(false);

  connect(tokenOverride?: string) {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) return;

    const token = tokenOverride ?? sessionStorage.getItem('access_token');

    if (!token) {
      console.error('No hay token JWT');
      return;
    }

    this.socket = new WebSocket(
      `ws://127.0.0.1:8000/ws/chat/?token=${token}`
    );

    this.socket.onopen = () => {
      console.log('WebSocket conectado');
      this.connected.set(true);
    };

    this.socket.onmessage = (event) => {
      const data = JSON.parse(event.data);

      // Solo mensajes reales
      if (data.content && data.sender) {
        const normalized = {
          ...data,
          sender: Number(data.sender),
          receiver: Number(data.receiver ?? data.receiver_id),
        };
        this.messages.update((m) => [...m, normalized]);
      }
    };

    this.socket.onclose = () => {
      console.log('WebSocket desconectado');
      this.connected.set(false);
    };

    this.socket.onerror = (err) => {
      console.error('WebSocket error', err);
    };
  }

  send(receiverId: number, content: string) {
    if (!this.socket || this.socket.readyState !== WebSocket.OPEN) {
      console.warn('WebSocket no esta conectado');
      return;
    }

    if (this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(
        JSON.stringify({
          receiver_id: receiverId,
          content: content,
        })
      );
    }
  }
}