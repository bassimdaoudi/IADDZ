const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());
const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "*", // يسمح للموقع تاعك في Netlify بالاتصال
        methods: ["GET", "POST"]
    }
});

// بيانات وهمية للتجربة (نقدروا نغيروها من الأدمن)
let appData = {
    balance: "5.00",
    status: "متصل",
    adminID: null
};

io.on('connection', (socket) => {
    console.log('مستخدم جديد اتصل:', socket.id);

    // إرسال البيانات الحالية فور الاتصال
    socket.emit('updateData', appData);

    // استقبال تحديثات من الأدمن
    socket.on('adminUpdate', (newData) => {
        appData = { ...appData, ...newData };
        io.emit('updateData', appData); // تحديث عند كل المستخدمين فوراً
    });

    // منطق الاتصال الصوتي (Signaling)
    socket.on('offer', (data) => socket.broadcast.emit('offer', data));
    socket.on('answer', (data) => socket.broadcast.emit('answer', data));
    socket.on('ice-candidate', (data) => socket.broadcast.emit('ice-candidate', data));

    socket.on('disconnect', () => console.log('انقطع الاتصال'));
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => console.log(`السيرفر شغال في البورت ${PORT}`));