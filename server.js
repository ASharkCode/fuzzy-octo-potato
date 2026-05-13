const io = require('socket.io')(process.env.PORT || 3000, {
    cors: { origin: "*" }
});

const players = {};

console.log("Shark Blox Server Running...");

io.on('connection', (socket) => {
    // 1. Create player in memory
    players[socket.id] = { x: 0, y: 1, z: 0, color: Math.random() * 0xffffff };

    // 2. Send existing players to the new person
    socket.emit('currentPlayers', players);

    // 3. Tell everyone else a new player joined
    socket.broadcast.emit('newPlayer', { id: socket.id, info: players[socket.id] });

    // 4. Handle Movement
    socket.on('playerMovement', (movementData) => {
        if (players[socket.id]) {
            players[socket.id].x = movementData.x;
            players[socket.id].z = movementData.z;
            socket.broadcast.emit('playerMoved', { id: socket.id, pos: movementData });
        }
    });

    // 5. Handle Disconnect
    socket.on('disconnect', () => {
        delete players[socket.id];
        io.emit('playerDisconnected', socket.id);
    });
});
