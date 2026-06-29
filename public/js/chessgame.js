// const socket = io();
// const chess = new Chess();
// const boardElement = document.querySelector(".chessboard");

// let draggedPiece = null;
// let sourceSquare = null;
// let playerRole =  null;

// const renderBoard = () => {
//     const board = chess.board();
//     boardElement.innerHTML = "";
//     board.forEach((row, rowindex) =>{
//         row.forEach((squar, squareindex) => {
//           const squareElement = document.createElement("div");
//           squareElement.classList.add(
//             "square",
//             (rowindex + squareindex) % 2 === 0 ? "light" : "dark"
//           );

//           squareElement.dataset.row = rowindex;
//           squareElement.dataset.col = squareindex;

//           if(squar) {
//             const pieceElement = document.createElement("div");
//             pieceElement.classList.add(
//                 "piece",
//                 square.color === "w" ? "white" : "black"
//             );
//             pieceElement.innerText = getPieceUnicode(squar);
//             pieceElement.draggable = playerRole === square.color;

//             pieceElement.addEventListener("dragstart", (e) => {
//                 if(pieceElement.draggable) {
//                     draggedPiece = pieceElement;
//                     sourceSquare = { row: rowindex, col: squareindex };
//                     e.dataTransfer.setData("text/plain", "");
//                 }
//             });

//             pieceElement.addEventListener("dragend", () =>{
//                 draggedPiece = null;
//                 sourceSquare = null;
//             });

//               squareElement.appendChild(pieceElement); 
//           }

//           squareElement.addEventListener("dragend", function (e) {
//             e.preventDefault();
//             if(draggedPiece){
//                 const tragetSource = {
//                     row: parseInt(squareElement.dataset.row),
//                     col: parseInt(squareElement.dataset.col),
//                 };

//                 handleMove(sourceSquare, targetSource);
//             }
//           });
//            boardElement.appendChild(squareElement);
//         });
//     });

//     if (playerRole === "b") {
//         boardElement.classList.add("flipped");
//     } else {
//         boardElement.classList.remove("flipped");
//     }
// }; 

// const handleMove = (source, target) => {
//     const move = {
//          from: `${string.fromCharCode(97 + source.col)}${8 - source.row}`,
//             to: `${string.fromCharCode(97 + target.col)}${8 - target.row}`,
//             promotion: "q",
//     };

//     socket.emit("move", move);
// };

// const getPieceUnicode = (piece) => {
//     const unicodePieces = {
//           p: "♟",
//   r: "♜",
//   n: "♞",
//   b: "♝",
//   q: "♛",
//   k: "♚",
//   P: "♙",
//   R: "♖",
//   N: "♘",
//   B: "♗",
//   Q: "♕",
//   K: "♔",
//     };

//     return unicodePieces[piece.type] || "";
// };

// socket.on("playerRole", function (role) {
//     playerRole = role;
//     renderBoard();
// });

// socket.on("spectatorRole", function(){
//     playerRole = null;
//     renderBoard();
// });

// socket.on("boardState", function (fen){
//     chess.load(fen);
//     renderBoard();
// });

// socket.on("boardState", function (move) {
//     Chess.load(move);
//     renderBoard();
// });

// renderBoard();


const socket = io();
const chess = new Chess();
const boardElement = document.querySelector(".chessboard");

let draggedPiece = null;
let sourceSquare = null;
let playerRole = null;

const renderBoard = () => {
    const board = chess.board();
    boardElement.innerHTML = "";

    board.forEach((row, rowIndex) => {
        row.forEach((squar, squareIndex) => {

            const squareElement = document.createElement("div");

            squareElement.classList.add(
                "square",
                (rowIndex + squareIndex) % 2 === 0 ? "light" : "dark"
            );

            squareElement.dataset.row = rowIndex;
            squareElement.dataset.col = squareIndex;

            if (squar) {

                const pieceElement = document.createElement("div");

                pieceElement.classList.add(
                    "piece",
                    squar.color === "w" ? "white" : "black"
                );

                pieceElement.innerText = getPieceUnicode(squar);

                pieceElement.draggable = playerRole === squar.color;

                pieceElement.addEventListener("dragstart", (e) => {

                    if (!pieceElement.draggable) return;

                    draggedPiece = pieceElement;

                    sourceSquare = {
                        row: rowIndex,
                        col: squareIndex
                    };

                    e.dataTransfer.setData("text/plain", "");
                });

                pieceElement.addEventListener("dragend", () => {
                    draggedPiece = null;
                    sourceSquare = null;
                });

                squareElement.appendChild(pieceElement);
            }

            squareElement.addEventListener("dragover", (e) => {
                e.preventDefault();
            });

            squareElement.addEventListener("drop", (e) => {
                e.preventDefault();

                if (draggedPiece && sourceSquare) {

                    const targetSquare = {
                        row: parseInt(squareElement.dataset.row),
                        col: parseInt(squareElement.dataset.col),
                    };

                    handleMove(sourceSquare, targetSquare);

                    draggedPiece = null;
                    sourceSquare = null;
                }
            });

            boardElement.appendChild(squareElement);
        });
    });

    if (playerRole === "b") {
        boardElement.classList.add("flipped");
    } else {
        boardElement.classList.remove("flipped");
    }
};

const handleMove = (source, target) => {

    const move = {
        from: `${String.fromCharCode(97 + source.col)}${8 - source.row}`,
        to: `${String.fromCharCode(97 + target.col)}${8 - target.row}`,
        promotion: "q",
    };

    socket.emit("move", move);
};

const getPieceUnicode = (piece) => {

    const unicodePieces = {
        p: "♟",
        r: "♜",
        n: "♞",
        b: "♝",
        q: "♛",
        k: "♚",

        P: "♙",
        R: "♖",
        N: "♘",
        B: "♗",
        Q: "♕",
        K: "♔",
    };

    const key =
        piece.color === "w"
            ? piece.type.toUpperCase()
            : piece.type;

    return unicodePieces[key];
};

socket.on("playerRole", (role) => {
    playerRole = role;
    renderBoard();
});

socket.on("spectatorRole", () => {
    playerRole = null;
    renderBoard();
});

socket.on("boardState", (fen) => {
    chess.load(fen);
    renderBoard();
});

socket.on("move", (move) => {
    chess.move(move);
    renderBoard();
});

renderBoard();
