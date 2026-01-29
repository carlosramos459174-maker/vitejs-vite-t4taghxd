import "./style.css";
import { Game } from "./engine/game.js";

const game = new Game({
  canvas: document.querySelector("#c"),
  uiRoot: document.querySelector("#ui"),
});

game.start();
