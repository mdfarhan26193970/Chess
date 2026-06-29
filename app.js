// const express = require('express');
// const socket = require('socket.io');
// const http = require('http');
// const { Chess } = require("chess.js");
// const path = require('path');

// const app = express();

// const server = http.createServer(app);
// const io = socket(server);

// const chess = new Chess();
// let players = {};
// var currentTurn = 'w';

// app.set('view engine', 'ejs');
// app.use(express.static(path.join(__dirname, 'public')));

// app.get("/", (req, res) =>{
//   res.render("index", { title: "Chess Game" });
// });

// io.on("connection", function (uniquesocket) {
//   console.log("connected");

//   if(!players.white){
//   players.white = uniquesocket.id;
//   uniquesocket.emit("playerRole", "white");
// } else if(!players.black){
//   players.black = uniquesocket.id;
//   uniquesocket.emit("playerRole", "black");
// }


// uniquesocket.on("disconnect", function (){
//   if(uniquesocket.id === players.white){
//     delete players.white;
//   } else if (uniquesocket.id === players.black){
//     delete players.black;
//   }

// });

// uniquesocket.on("move", (move) =>{
//   try{
//     if (chess.turn() === "w" && uniquesocket.id !== players.white) return;
//     if (chess.turn() === "b" && uniquesocket.id !== players.black) return;

//     const result = chess.move(move);
//     if(result) {
//       currentPlayer =chess.turn();
//       io.emit("move", move);
//       io.emit("boardState", chess.fen());
//     } else {
//       console.log("Invalid move", move);
//       uniquesocket.emit("invalidMove", move);
//     }
//   }
//   catch(err){
//     console.log(err);
//     uniquesocket.emit("Invalid move", move);
//   }
// });

// });


    
// server.listen(3000, () => {
//   console.log("Server is running on port 3000");
// });

const express = require("express");
const http = require("http");
const socketIO = require("socket.io");
const { Chess } = require("chess.js");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = socketIO(server);

const chess = new Chess();

let players = {
    white: null,
    black: null,
};

app.set("view engine", "ejs");
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
    res.render("index", {
        title: "Chess Game",
    });
});

io.on("connection", (socket) => {

    console.log("User Connected:", socket.id);

    if (!players.white) {

        players.white = socket.id;
        socket.emit("playerRole", "w");

    } else if (!players.black) {

        players.black = socket.id;
        socket.emit("playerRole", "b");

    } else {

        socket.emit("spectatorRole");

    }

    // Send current board to newly connected user
    socket.emit("boardState", chess.fen());

    socket.on("move", (move) => {

        try {

            if (
                chess.turn() === "w" &&
                socket.id !== players.white
            ) {
                return;
            }

            if (
                chess.turn() === "b" &&
                socket.id !== players.black
            ) {
                return;
            }

            const result = chess.move(move);

            if (result) {

                io.emit("move", move);
                io.emit("boardState", chess.fen());

            } else {

                socket.emit("invalidMove", move);

            }

        } catch (err) {

            console.log(err);
            socket.emit("invalidMove", move);

        }

    });

    socket.on("disconnect", () => {

        console.log("Disconnected:", socket.id);

        if (socket.id === players.white) {

            players.white = null;

        } else if (socket.id === players.black) {

            players.black = null;

        }

    });

});

server.listen(3000, () => {
    console.log("✅ Server Running on http://localhost:3000");
});