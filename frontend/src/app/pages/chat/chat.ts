import { Component, OnInit, signal } from '@angular/core';
import { Websocket } from '../../services/websocket';
import { ActivatedRoute } from '@angular/router';
import { Auth } from '../../services/auth';
import { Api } from '../../services/api';

@Component({
  selector: 'app-chat',
  templateUrl: './chat.html',
})
export class Chat implements OnInit {
  userId!: number;
  receiverId!: number;
  chatInput = '';
  users = signal<{ id: number; username: string }[]>([]);
  receiverName = '';

  constructor(
    public ws: Websocket,
    private route: ActivatedRoute,
    private auth: Auth,
    private api: Api
  ) {}

  ngOnInit() {
    this.receiverId = Number(this.route.snapshot.queryParamMap.get('to'));

    const token = this.auth.getToken();

    if (!token) {
      this.auth.logout();
      window.location.href = '/login';
      return;
    }

    const tokenUserId = this.getUserIdFromToken(token);
    this.userId = Number.isFinite(tokenUserId) ? tokenUserId! : NaN;

    if (!Number.isFinite(this.userId)) {
      this.auth.logout();
      window.location.href = '/login';
      return;
    }

    this.auth.verifyToken().subscribe({
      next: () => {
        this.ws.connect(token);
        this.loadUsers(token);
      },
      error: () => {
        this.auth.logout();
        window.location.href = '/login';
      },
    });
  }

  sendChat() {
    if (!this.chatInput.trim()) return;
    if (!Number.isFinite(this.receiverId)) return;
    const content = this.chatInput;

    this.ws.messages.update((m) => [
      ...m,
      {
        sender: this.userId,
        receiver: this.receiverId,
        content,
        created_at: new Date().toISOString(),
      },
    ]);

    this.ws.send(this.receiverId, content);
    this.chatInput = '';
  }

  selectReceiver(userId: number) {
    this.receiverId = userId;
    const user = this.users().find((u) => u.id === userId);
    this.receiverName = user ? user.username : '';
    const url = new URL(window.location.href);
    url.searchParams.set('to', String(userId));
    window.history.replaceState({}, '', url.toString());
  }

  filteredMessages() {
    if (!Number.isFinite(this.receiverId)) return [];

    return this.ws.messages().filter((msg) => {
      const senderId = Number(msg.sender);
      const receiverId = Number(msg.receiver);
      const isFromSelected = senderId === this.receiverId && receiverId === this.userId;
      const isToSelected = senderId === this.userId && receiverId === this.receiverId;
      if (Number.isFinite(receiverId)) {
        return isFromSelected || isToSelected;
      }

      return senderId === this.userId || senderId === this.receiverId;
    });
  }

  private loadUsers(token: string) {
    this.api.getUsers(token).subscribe({
      next: (users) => {
        this.users.set(users);
        if (Number.isFinite(this.receiverId)) {
          const user = users.find((u) => u.id === this.receiverId);
          this.receiverName = user ? user.username : '';
        }
      },
      error: () => {
        this.users.set([]);
      },
    });
  }

  private getUserIdFromToken(token: string) {
    try {
      const payload = token.split('.')[1];
      const normalized = payload.replace(/-/g, '+').replace(/_/g, '/');
      const padded = normalized.padEnd(
        normalized.length + ((4 - (normalized.length % 4)) % 4),
        '='
      );
      const decoded = JSON.parse(atob(padded));
      return Number(decoded.user_id);
    } catch {
      return null;
    }
  }
}