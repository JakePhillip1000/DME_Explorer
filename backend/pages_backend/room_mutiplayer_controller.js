const roomName = "cdlc-room";
const player = new Map();

const IsValidPosition = (position) => {
    return (
        Array.isArray(position) && position.length === 3 &&
        position.every(Number.isFinite) && position.every(value => Math.abs(value) <= 1000)
    );
}

export function SetupRoomMultiplayer(io) {
    io.on("connection", socket => {
        const username = socket.request.session?.user?.username;
        const displayName = typeof username === "string" && username.trim() ? username.trim() : `Guest-${socket.id.slice(0, 10)}`;

        const player = {id: socket.id, displayName, position: [0, 1.5, 0], yaw: 0};
        player.set(socket.id, player);
        socket.join(roomName);
        socket.emit("room:players", [...player.values()].filter(item => item.id !== socket.id));
        
        socket.to(roomName).emit("player:joined", player);
        socket.data.lastMoveTime = 0;
        socket.data.lastChatTime = 0;

        socket.on("player:move", data => {
            const now = Date.now();
            
            if (now - socket.data.lastMoveTime < 50) {
                return;
            }
            if (!IsValidPosition(data?.position) || !Number.isFinite(data?.yaw)) {
                return;
            }

            socket.data.lastMoveTime = now;
            const updatedPlayer = {
                ...player, 
                position: data.position,
                yaw: data.yaw
            };

            player.set(socket.id, updatedPlayer);
            socket.to(roomName).volatile.emit("player:moved", updatedPlayer);
        });

        socket.on("chat:send", value => {
            const now = Date.now();
            const text = typeof value === "string" ? value.trim() : "";
            
            if (now - socket.data.lastChatTime < 700 || !text || text.length > 1000) {
                return;
            }

            socket.data.lastChatTime = now;
            io.to(roomName).emit("chat:message", {
                displayName,
                text,
                sendAt: now
            });
        });

        socket.on("disconnect", () => {
            players.delete(socket.id);

            socket.to(roomName).emit("player:left", {
                id: socket.id,
                displayName
            })
        })
    });
}

