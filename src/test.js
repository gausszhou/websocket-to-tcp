import webSocket2TCP from "./index.js";

const PORT = process.env.PORT || 8080;

webSocket2TCP({ port: PORT, target: '192.168.4.199:5902'})