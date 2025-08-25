// save as quick-socket-test.js and run with: node quick-socket-test.js
import { io } from "socket.io-client";

const URL = "http://localhost:4000";
const DOB = process.env.TOKEN; // set Alice or Bob token in env
const PEER_ID = process.env.PEER; // set the other user's Mongo _id

const socket = io(URL, { auth: { token: TOKEN } });

socket.on("connect", () => {
  console.log("connected", socket.id);
  socket.emit("message:send", { to: PEER_ID, text: "Hello!" }, (ack) => {
    console.log("ack:", ack);
  });
});

socket.on("message:new", (m) => console.log("new:", m));
socket.on("message:delivered", (d) => console.log("delivered:", d));
socket.on("message:read", (r) => console.log("read:", r));

// simulate typing
setTimeout(() => socket.emit("typing:start", { to: PEER_ID, conversationId: "FILL_LATER" }), 1000);
setTimeout(() => socket.emit("typing:stop", { to: PEER_ID, conversationId: "FILL_LATER" }), 3000);
