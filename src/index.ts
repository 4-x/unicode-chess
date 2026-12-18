export type Color = "white" | "black";
export type PieceName = "king" | "queen" | "rook" | "bishop" | "knight" | "pawn";
export interface PieceInfo {
  name: PieceName;
  color: Color;
}

const SYMBOLS: Record<PieceName, Record<Color, string>> = {
  king: { white: "♔", black: "♚" },
  queen: { white: "♕", black: "♛" },
  rook: { white: "♖", black: "♜" },
  bishop: { white: "♗", black: "♝" },
  knight: { white: "♘", black: "♞" },
  pawn: { white: "♙", black: "♟" },
};

const LETTERS: Record<string, PieceName> = {
  k: "king",
  q: "queen",
  r: "rook",
  b: "bishop",
  n: "knight",
  p: "pawn",
};

const NAME_TO_LETTER = Object.fromEntries(
  Object.entries(LETTERS).map(([letter, name]) => [name, letter]),
) as Record<PieceName, string>;

const REVERSE: Record<string, PieceInfo> = {};
for (const name of Object.keys(SYMBOLS) as PieceName[]) {
  REVERSE[SYMBOLS[name].white] = { name, color: "white" };
  REVERSE[SYMBOLS[name].black] = { name, color: "black" };
}

const SYMBOL_PATTERN = /[\u2654-\u265F]/g;

function resolveName(nameOrLetter: string): PieceName | undefined {
  const key = nameOrLetter.toLowerCase();
  if (key in SYMBOLS) return key as PieceName;
  return LETTERS[key];
}

/**
 * Convert between Unicode chess symbols (♔♕♖♗♘♙♚♛♜♝♞♟) and standard
 * chess notation: piece letters, FEN, algebraic notation (SAN) and PGN.
 */
export class ChessPieceSymbols {
  /** Symbol for a piece, by name ("knight") or letter ("n"). */
  getSymbolByName(nameOrLetter: string, color: Color): string | undefined {
    const name = resolveName(nameOrLetter);
    return name ? SYMBOLS[name][color] : undefined;
  }

  /** Piece name and color for a symbol: "♛" → { name: "queen", color: "black" }. */
  getNameBySymbol(symbol: string): PieceInfo | undefined {
    const info = REVERSE[symbol];
    return info ? { ...info } : undefined;
  }

  /** FEN letter for a symbol, uppercase for white: "♘" → "N", "♞" → "n". */
  unicodeSymbolToLetter(symbol: string): string | undefined {
    const info = REVERSE[symbol];
    if (!info) return undefined;
    const letter = NAME_TO_LETTER[info.name];
    return info.color === "white" ? letter.toUpperCase() : letter;
  }

  /** Symbol for a letter. Color defaults to the letter's case (FEN convention). */
  letterToUnicodeSymbol(letter: string, color?: Color): string | undefined {
    const resolved = color ?? (letter === letter.toUpperCase() ? "white" : "black");
    return this.getSymbolByName(letter, resolved);
  }

  /**
   * FEN → Unicode FEN. Only the piece-placement field is converted, so
   * castling rights ("KQkq") and the other fields stay valid FEN.
   */
  fenToUnicodeFen(fen: string): string {
    const [placement, ...rest] = fen.split(" ");
    const converted = placement.replace(/[KQRBNPkqrbnp]/g, (c) => this.letterToUnicodeSymbol(c) ?? c);
    return [converted, ...rest].join(" ");
  }

  /** Unicode FEN → FEN. */
  unicodeFenToFen(unicodeFen: string): string {
    return unicodeFen.replace(SYMBOL_PATTERN, (s) => this.unicodeSymbolToLetter(s) ?? s);
  }

  /**
   * SAN move → figurine notation: "Nc3" → "♘c3", "e8=Q" → "e8=♕".
   * Color selects the glyph set; defaults to white.
   */
  algebraicToUnicodeAlgebraic(move: string, color: Color = "white"): string {
    return move.replace(/[KQRBN]/g, (c) => this.getSymbolByName(c, color) ?? c);
  }

  /** Figurine move → SAN: "♞f6" → "Nf6", "♟e5" → "e5". */
  unicodeAlgebraicToAlgebraic(move: string): string {
    return move.replace(SYMBOL_PATTERN, (s) => {
      const info = REVERSE[s];
      if (!info) return s;
      return info.name === "pawn" ? "" : NAME_TO_LETTER[info.name].toUpperCase();
    });
  }

  /**
   * PGN → figurine PGN. Tag pairs, comments, move numbers and results are
   * left untouched. White moves get white glyphs, black moves black glyphs.
   */
  pgnToUnicodePgn(pgn: string): string {
    return mapMovetext(pgn, (move, color) => this.algebraicToUnicodeAlgebraic(move, color));
  }

  /** Figurine PGN → PGN. */
  unicodePgnToPgn(pgn: string): string {
    return mapMovetext(pgn, (move) => this.unicodeAlgebraicToAlgebraic(move));
  }

  /** @deprecated Use pgnToUnicodePgn. */
  pgnToUnicodeFullPGN(pgn: string): string {
    return this.pgnToUnicodePgn(pgn);
  }

  /** @deprecated Use unicodePgnToPgn. */
  unicodePgnToPgnFullPGN(pgn: string): string {
    return this.unicodePgnToPgn(pgn);
  }
}

// Tokens in PGN movetext: tag pairs, {comments}, ;line comments, (variations),
// move numbers, results, NAGs, and moves. Only moves are rewritten.
const PGN_TOKEN =
  /(\[[^\]]*\])|(\{[^}]*\})|(;[^\n]*)|([()])|(\d+\.(?:\.\.)?)|(1-0|0-1|1\/2-1\/2|\*)|(\$\d+)|([^\s{}()[\];]+)/g;

function mapMovetext(pgn: string, convert: (move: string, color: Color) => string): string {
  let color: Color = "white";
  const stack: Color[] = [];
  return pgn.replace(PGN_TOKEN, (tok, tag, brace, line, paren, num, result, nag, move) => {
    if (num) {
      color = num.endsWith("...") ? "black" : "white";
      return tok;
    }
    if (paren === "(") {
      // A variation replaces the move just played, so it starts with that color.
      stack.push(color);
      color = color === "white" ? "black" : "white";
      return tok;
    }
    if (paren === ")") {
      color = stack.pop() ?? color;
      return tok;
    }
    if (move) {
      const out = convert(move, color);
      color = color === "white" ? "black" : "white";
      return out;
    }
    return tok;
  });
}
