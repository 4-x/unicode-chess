# Unicode Chess ♔♕♖♗♘♙♚♛♜♝♞♟

A small, dependency-free TypeScript library for converting between Unicode chess symbols and standard chess notation: piece letters, [FEN](https://en.wikipedia.org/wiki/Forsyth–Edwards_Notation), [algebraic notation](https://en.wikipedia.org/wiki/Algebraic_notation_(chess)) and [PGN](https://en.wikipedia.org/wiki/Portable_Game_Notation).

Useful for rendering boards and move lists as plain text: in terminals, chat, alt text, or anywhere you can't load piece images.

```ts
import { ChessPieceSymbols } from "unicode-chess";

const chess = new ChessPieceSymbols();

chess.fenToUnicodeFen("rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1");
// "♜♞♝♛♚♝♞♜/♟♟♟♟♟♟♟♟/8/8/4♙3/8/♙♙♙♙1♙♙♙/♖♘♗♕♔♗♘♖ b KQkq e3 0 1"
```

## Usage

### Pieces

```ts
chess.getSymbolByName("king", "white"); // "♔"
chess.getSymbolByName("n", "black");    // "♞"  (names or letters)
chess.getNameBySymbol("♛");             // { name: "queen", color: "black" }

chess.unicodeSymbolToLetter("♘");       // "N"  (uppercase = white, as in FEN)
chess.letterToUnicodeSymbol("n");       // "♞"  (color from case)
```

### FEN

Only the piece-placement field is converted, so castling rights like `KQkq` stay valid.

```ts
const unicode = chess.fenToUnicodeFen(fen);
chess.unicodeFenToFen(unicode); // back to the original FEN
```

### Algebraic notation (SAN)

```ts
chess.algebraicToUnicodeAlgebraic("Nc3");          // "♘c3"
chess.algebraicToUnicodeAlgebraic("Nf6", "black"); // "♞f6"
chess.algebraicToUnicodeAlgebraic("exd8=Q+");      // "exd8=♕+"

chess.unicodeAlgebraicToAlgebraic("♞f6"); // "Nf6"
chess.unicodeAlgebraicToAlgebraic("♟e5"); // "e5"
```

### PGN

Moves are converted with the right color for each side. Tag pairs, comments, variations, move numbers and results are left as they are.

```ts
const pgn = `[Event "F/S Return Match"]

1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 {This opening is called the Ruy Lopez.} 4. Ba4 Nf6`;

chess.pgnToUnicodePgn(pgn);
// [Event "F/S Return Match"]
//
// 1. e4 e5 2. ♘f3 ♞c6 3. ♗b5 a6 {This opening is called the Ruy Lopez.} 4. ♗a4 ♞f6

chess.unicodePgnToPgn(chess.pgnToUnicodePgn(pgn)) === pgn; // true
```

## Development

```sh
npm install
npm test       # node --test (Node 22.18+ runs the TypeScript directly)
npm run build  # compiles to dist/
```

## References

- [Chess symbols in Unicode](https://en.wikipedia.org/wiki/Chess_symbols_in_Unicode)
- [Algebraic notation (chess)](https://en.wikipedia.org/wiki/Algebraic_notation_(chess))
- [Forsyth–Edwards Notation](https://en.wikipedia.org/wiki/Forsyth–Edwards_Notation)
- [Portable Game Notation](https://en.wikipedia.org/wiki/Portable_Game_Notation)

## License

[MIT](LICENSE)
