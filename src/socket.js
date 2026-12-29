import { io } from 'socket.io-client';

// Без адреса — подключится туда же, откуда открыт сайт (через туннель)
export const socket = io('https://loveca-server.onrender.com');