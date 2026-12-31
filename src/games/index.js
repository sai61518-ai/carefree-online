import gomoku from "./gomoku.js";
import xiangqi from "./xiangqi.js";
import tiaoqi from "./tiaoqi.js";
// 每款遊戲：opts 玩法選項（第一個是預設）、seats(選項) 座位數、init(第幾局, 選項)、act(盤面, 座位, 動作)、
// view(盤面) 可公開的部分（沒寫就全部公開）、turnSeat(盤面) 輪到誰（三人以上才需要）、
// bot(盤面, 棋力) 電腦的一步與 pause(盤面) 走之前等多久（可以用電腦補位的遊戲才需要）
export const GAMES = { gomoku, xiangqi, tiaoqi };
export const optOf = (game, o) => { const l = GAMES[game].opts; return !l ? "" : l.includes(o) ? o : l[0]; };
