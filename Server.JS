const io = require('socket.io')(3000, {
    cors: { origin: "*" }
});

const players = {};

io.on('connection', (socket) => {
    console.log('A player joined:', socket.id);
    
    // Create a new player entry
    players[socket.id] = { x: 0, y: 0, z: 0 };

    // Send the list of existing players to the new guy
    socket.emit('currentPlayers', players);

    // Tell everyone else a new player joined
    socket.broadcast.emit('newPlayer', { id: socket.id, pos: players[socket.id] });

    // When a player moves, update everyone
    socket.on('playerMovement', (movementData) => {
        players[socket.id] = movementData;
        socket.broadcast.emit('playerMoved', { id: socket.id, pos: movementData });
    });

    socket.on('disconnect', () => {
        delete players[socket.id];
        io.emit('playerDisconnected', socket.id);
    });
});