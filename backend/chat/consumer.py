import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from django.contrib.auth import get_user_model
from .models import Message

User = get_user_model()

class ChatConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        user = self.scope["user"]

        if not user.is_authenticated:
            await self.close()
            return

        self.user = user
        self.group_name = f"user_{user.id}"  # ✅ SOLO ASCII

        await self.channel_layer.group_add(
            self.group_name,
            self.channel_name
        )

        # Validación de Auth temporal
        print("User:", self.scope["user"])
        print("Is authenticated:", self.scope["user"].is_authenticated)

        await self.accept()

        await self.send(text_data=json.dumps({
            "message": "WebSocket conectado!!"
        }))

    async def disconnect(self, close_code):
        if hasattr(self, "group_name"):
            await self.channel_layer.group_discard(
                self.group_name,
                self.channel_name
            )

    async def receive(self, text_data):
        data = json.loads(text_data)

        receiver_id = data['receiver_id']
        content = data['content']

        receiver = await self.get_user(receiver_id)

        if receiver is None:
            await self.send(text_data=json.dumps({
                'error': 'Receiver not found'
            }))
            return

        message = await self.save_message(
            self.user,
            receiver,
            content
        )

        await self.channel_layer.group_send(
            f'user_{receiver.id}',
            {
                'type': 'chat.message',
                'sender': self.user.id,
                'receiver': receiver.id,
                'content': message.content,
                'created_at': message.created_at.isoformat(),
            }
        )

        await self.channel_layer.group_send(
            f'user_{self.user.id}',
            {
                'type': 'chat.message',
                'sender': self.user.id,
                'receiver': receiver.id,
                'content': message.content,
                'created_at': message.created_at.isoformat(),
            }
        )

    async def chat_message(self, event):
        await self.send(text_data=json.dumps(event))

    # DB
    @database_sync_to_async
    def get_user(self, user_id):
        try:
            return User.objects.get(id=user_id)
        except User.DoesNotExist:
            return None

    @database_sync_to_async
    def save_message(self, user, receiver, content):
        return Message.objects.create(
            sender=user,
            receiver=receiver,
            content=content
        )