import { test } from "node:test";
import assert from "node:assert/strict";
import { ChessPieceSymbols } from "../src/index.ts";

const c = new ChessPieceSymbols();

test("symbol lookup by name and letter", () => {
  assert.equal(c.getSymbolByName("king", "white"), "♔");
  assert.equal(c.getSymbolByName("Q", "black"), "♛");
  assert.equal(c.getSymbolByName("dragon", "white"), undefined);
  assert.deepEqual(c.getNameBySymbol("♛"), { name: "queen", color: "black" });
  assert.equal(c.getNameBySymbol("x"), undefined);
});

test("letters", () => {
  assert.equal(c.unicodeSymbolToLetter("♘"), "N");
  assert.equal(c.unicodeSymbolToLetter("♞"), "n");
  assert.equal(c.letterToUnicodeSymbol("N"), "♘");
  assert.equal(c.letterToUnicodeSymbol("n"), "♞");
  assert.equal(c.letterToUnicodeSymbol("n", "white"), "♘");
});

test("FEN round trip keeps non-placement fields", () => {
  const fen = "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1";
  const u = c.fenToUnicodeFen(fen);
  assert.equal(u, "♜♞♝♛♚♝♞♜/♟♟♟♟♟♟♟♟/8/8/4♙3/8/♙♙♙♙1♙♙♙/♖♘♗♕♔♗♘♖ b KQkq e3 0 1");
  assert.equal(c.unicodeFenToFen(u), fen);
});

test("SAN", () => {
  assert.equal(c.algebraicToUnicodeAlgebraic("Nc3"), "♘c3");
  assert.equal(c.algebraicToUnicodeAlgebraic("Nf6", "black"), "♞f6");
  assert.equal(c.algebraicToUnicodeAlgebraic("exd8=Q+"), "exd8=♕+");
  assert.equal(c.algebraicToUnicodeAlgebraic("O-O"), "O-O");
  assert.equal(c.unicodeAlgebraicToAlgebraic("♞f6"), "Nf6");
  assert.equal(c.unicodeAlgebraicToAlgebraic("♟e5"), "e5");
});

test("PGN keeps tags, comments and results", () => {
  const pgn = `[Event "Test"]
[White "Ann"]

1. e4 e5 2. Nf3 Nc6 {Knights out} 3. Bb5 (3. Bc4 Bc5) 3... a6 4. O-O Nf6 1/2-1/2`;
  const u = c.pgnToUnicodePgn(pgn);
  assert.equal(
    u,
    `[Event "Test"]
[White "Ann"]

1. e4 e5 2. ♘f3 ♞c6 {Knights out} 3. ♗b5 (3. ♗c4 ♝c5) 3... a6 4. O-O ♞f6 1/2-1/2`,
  );
  assert.equal(c.unicodePgnToPgn(u), pgn);
});
