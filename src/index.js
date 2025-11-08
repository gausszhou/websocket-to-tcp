import { WebSocketServer } from 'ws';
import express from 'express';
import http from 'http';
import net from 'net';
import { analyzeVNCMessage } from "./utils.js";

export function useTCP(client, req, path = '') {
    const target = net.createConnection({
        host: path.split(':')[0],
        port: parseInt(path.split(':')[1], 10)
    });

    target.on('connect', () => {
        console.log('VNC 连接成功');
    });

    target.on('data', data => {
        analyzeVNCMessage(data, 'server_to_client');
        try {
            client.send(data);
        } catch (error) {
            console.error('发送数据到客户端时出错:', error);
            target.end();
        }
    });

    target.on('end', () => {
        console.log('VNC 连接断开');
        client.close();
    });

    target.on('error', err => {
        console.error('VNC 连接错误:', err);
        target.end();
        client.close();
    });
    // 监听客户端发送的终端输入
    client.on('message', message => {
        analyzeVNCMessage(message, 'client_to_server');
        target.write(message);
    });

    // 断开连接时清理资源
    client.on('close', () => {
        console.log('用户断开连接:', req.socket.remoteAddress);
        target.end();
    });
}
function webSocket2TCP({ port, target }) {
    const app = express();
    const server = http.createServer(app);
    const wss = new WebSocketServer({ server });

    // WebSocket连接处理
    wss.on('connection', (ws, req) => {
        console.log('用户连接:', req.socket.remoteAddress);
        useTCP(ws, req, target);
    });

    server.listen(port, () => {
        console.log(`HTTP 服务运行在 http://localhost:${port}`);
        console.log(`WebSocket 服务运行在 ws://localhost:${port}`)
    });
}

export default webSocket2TCP;



