import gomoku from "./gomoku.js";
import xiangqi from "./xiangqi.js";
import tiaoqi from "./tiaoqi.js";
import fangkuai from "./fangkuai.js";
<<<<<<< Updated upstream
import landking from "./landking.js";
=======
import gongta from "./gongta.js";
>>>>>>> Stashed changes
// 每款遊戲：opts 玩法選項（第一個是預設）、seats(選項) 座位數、init(第幾局, 選項)、act(盤面, 座位, 動作)、
// view(盤面) 可公開的部分（沒寫就全部公開）、turnSeat(盤面) 輪到誰（三人以上才需要）、
// live(盤面, 訊息) 即時遊戲要轉送給對手的內容（只轉送、不存檔）、
// bot(盤面, 棋力) 電腦的一步與 pause(盤面) 走之前等多久（可以用電腦補位的遊戲才需要）
// solo 只有一位真人也能用電腦補滿（沒寫就要兩位）
// coach(盤面) 即時遊戲的電腦陪練、tick 每幾毫秒走一步（玩法選項是 bot 時使用）
<<<<<<< Updated upstream
export const GAMES = { gomoku, xiangqi, tiaoqi, fangkuai, landking };
=======
// 整場在中間站計算的即時遊戲：run(盤面, 幾步, 電腦的座位, 真人的座位, 棋力)、cmd(盤面, 座位, 動作)、snap(盤面) 送給手機的戰況
export const GAMES = { gomoku, xiangqi, tiaoqi, fangkuai, gongta };
>>>>>>> Stashed changes
export const optOf = (game, o) => { const l = GAMES[game].opts; return !l ? "" : l.includes(o) ? o : l[0]; };
