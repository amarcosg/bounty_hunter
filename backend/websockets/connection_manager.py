from typing import List, Dict
from fastapi import WebSocket
import json


class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []
        self.user_connections: Dict[str, List[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, user_id: str = None):
        await websocket.accept()
        self.active_connections.append(websocket)

        if user_id:
            if user_id not in self.user_connections:
                self.user_connections[user_id] = []
            self.user_connections[user_id].append(websocket)

    def disconnect(self, websocket: WebSocket, user_id: str = None):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

        if user_id and user_id in self.user_connections:
            if websocket in self.user_connections[user_id]:
                self.user_connections[user_id].remove(websocket)
            if not self.user_connections[user_id]:
                del self.user_connections[user_id]

    async def send_personal_message(self, message: dict, websocket: WebSocket):
        await websocket.send_text(json.dumps(message))

    async def broadcast(self, message: dict):
        """Send message to all connected clients"""
        for connection in self.active_connections:
            try:
                await connection.send_text(json.dumps(message))
            except Exception as e:
                print(f"Error broadcasting message: {e}")

    async def send_to_user(self, user_id: str, message: dict):
        """Send message to specific user's connections"""
        if user_id in self.user_connections:
            for connection in self.user_connections[user_id]:
                try:
                    await connection.send_text(json.dumps(message))
                except Exception as e:
                    print(f"Error sending message to user {user_id}: {e}")


manager = ConnectionManager()


async def notify_new_bounty(bounty_title: str):
    """Notify all hunters about a new bounty"""
    await manager.broadcast({
        "type": "new_bounty",
        "title": bounty_title,
    })


async def notify_bounty_taken(creator_id: str, bounty_title: str, hunter_name: str):
    """Notify creator that their bounty was taken"""
    await manager.send_to_user(creator_id, {
        "type": "bounty_taken",
        "title": bounty_title,
        "hunterName": hunter_name,
    })


async def notify_solution_submitted(creator_id: str, bounty_title: str, hunter_name: str):
    """Notify creator about solution submission"""
    await manager.send_to_user(creator_id, {
        "type": "solution_submitted",
        "title": bounty_title,
        "hunterName": hunter_name,
    })


async def notify_solution_reviewed(hunter_id: str, approved: bool, feedback: str = None):
    """Notify hunter about review"""
    await manager.send_to_user(hunter_id, {
        "type": "solution_reviewed",
        "approved": approved,
        "feedback": feedback,
    })
