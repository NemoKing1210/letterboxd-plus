// ==UserScript==
// @name               Letterboxd Plus
// @name:ru            Letterboxd Plus
// @name:es            Letterboxd Plus
// @name:pt-BR         Letterboxd Plus
// @name:de            Letterboxd Plus
// @name:fr            Letterboxd Plus
// @name:zh-CN         Letterboxd Plus
// @namespace          https://github.com/NemoKing1210/letterboxd-plus
// @version            0.27.2
// @author             NemoKing1210
// @description        Adds external ratings, film hover mini-cards, and enhanced cast to Letterboxd
// @description:ru     Добавляет в Letterboxd внешние рейтинги, мини-карточки фильмов и карточки актёров
// @description:es     Añade valoraciones externas, mini tarjetas de películas y fichas del reparto a Letterboxd
// @description:pt-BR  Adiciona avaliações externas, mini cartões de filmes e cartões do elenco ao Letterboxd
// @description:de     Ergänzt Letterboxd um externe Wertungen, Film-Minikarten und Besetzungskarten
// @description:fr     Ajoute des notes externes, des mini-cartes de films et des fiches de distribution à Letterboxd
// @description:zh-CN  为 Letterboxd 添加外部评分、影片迷你卡片和增强演员卡片
// @license            MIT
// @icon               https://raw.githubusercontent.com/NemoKing1210/letterboxd-plus/main/site/src/assets/favicon.svg
// @homepage           https://github.com/NemoKing1210/letterboxd-plus
// @homepageURL        https://github.com/NemoKing1210/letterboxd-plus
// @source             https://github.com/NemoKing1210/letterboxd-plus.git
// @supportURL         https://github.com/NemoKing1210/letterboxd-plus/issues
// @downloadURL        https://raw.githubusercontent.com/NemoKing1210/letterboxd-plus/main/letterboxd-plus.user.js
// @updateURL          https://raw.githubusercontent.com/NemoKing1210/letterboxd-plus/main/letterboxd-plus.user.js
// @match              https://letterboxd.com/*
// @match              https://www.letterboxd.com/*
// @tag                letterboxd
// @tag                movies
// @tag                ratings
// @connect            www.rottentomatoes.com
// @connect            rottentomatoes.com
// @connect            backend.metacritic.com
// @connect            translate.googleapis.com
// @grant              GM_addStyle
// @grant              GM_deleteValue
// @grant              GM_getValue
// @grant              GM_listValues
// @grant              GM_registerMenuCommand
// @grant              GM_setValue
// @grant              GM_xmlhttpRequest
// @run-at             document-idle
// @noframes
// ==/UserScript==

;(function (css) {
  if (typeof GM_addStyle == "function") {
    GM_addStyle(css);
    return;
  }
  const style = document.createElement("style");
  style.textContent = css;
  document.head.append(style);
})(
[
  " :root {\n",
  "  --lbp-bg: #14181c;\n",
  "  --lbp-panel: #1f252b;\n",
  "  --lbp-panel-2: #2c3440;\n",
  "  --lbp-text: #f3f6f8;\n",
  "  --lbp-muted: #9ab;\n",
  "  --lbp-green: #00e054;\n",
  "  --lbp-blue: #40bcf4;\n",
  "  --lbp-orange: #ff8000;\n",
  "  --lbp-line: rgba(255, 255, 255, 0.1);\n",
  "}\n",
  "\n",
  "@media (max-width: 620px) {\n",
  "  .lbp-toast-host[data-position='top-right'],\n",
  "  .lbp-toast-host[data-position='top-left'],\n",
  "  .lbp-toast-host[data-position='top-center'] {\n",
  "    top: 12px;\n",
  "  }\n",
  "\n",
  "  .lbp-toast-host[data-position='bottom-right'],\n",
  "  .lbp-toast-host[data-position='bottom-left'],\n",
  "  .lbp-toast-host[data-position='bottom-center'] {\n",
  "    bottom: 12px;\n",
  "  }\n",
  "\n",
  "  .lbp-toast-host[data-position='top-right'],\n",
  "  .lbp-toast-host[data-position='bottom-right'] {\n",
  "    right: 12px;\n",
  "  }\n",
  "\n",
  "  .lbp-toast-host[data-position='top-left'],\n",
  "  .lbp-toast-host[data-position='bottom-left'] {\n",
  "    left: 12px;\n",
  "  }\n",
  "}\n",
  "\n",
  "@media (prefers-reduced-motion: reduce) {\n",
  "  .lbp-rating__skeleton,\n",
  "  .lbp-cast-card,\n",
  "  .lbp-cast-card__portrait::after,\n",
  "  .lbp-cast-card__portrait img,\n",
  "  .lbp-crew-card,\n",
  "  .lbp-crew-card__portrait::after,\n",
  "  .lbp-crew-card__portrait img,\n",
  "  .lbp-toast {\n",
  "    animation: none !important;\n",
  "    filter: none !important;\n",
  "    transition: none !important;\n",
  "    transform: none !important;\n",
  "  }\n",
  "\n",
  "  .lbp-toast-host[data-position='top-center'],\n",
  "  .lbp-toast-host[data-position='bottom-center'] {\n",
  "    transform: translateX(-50%);\n",
  "  }\n",
  "}\n",
  ".lbp-cast-list--enhanced {\n",
  "  display: grid;\n",
  "  gap: 8px;\n",
  "  grid-template-columns: repeat(auto-fill, minmax(145px, 1fr));\n",
  "}\n",
  "\n",
  ".lbp-cast-list--enhanced .lbp-cast-card.text-slug {\n",
  "  align-items: center;\n",
  "  background: #242c34;\n",
  "  border-radius: 3px;\n",
  "  color: #c8d4dc;\n",
  "  display: grid;\n",
  "  float: none;\n",
  "  gap: 9px;\n",
  "  grid-template-columns: 46px minmax(0, 1fr);\n",
  "  margin: 0;\n",
  "  min-height: 64px;\n",
  "  overflow: hidden;\n",
  "  padding: 0 8px 0 0;\n",
  "  text-decoration: none;\n",
  "  transition: background-color 0.15s ease;\n",
  "}\n",
  "\n",
  ".lbp-cast-list--enhanced .lbp-cast-card:hover,\n",
  ".lbp-cast-list--enhanced .lbp-cast-card:focus-visible {\n",
  "  background: #303840;\n",
  "  color: #fff;\n",
  "  outline: 2px solid var(--lbp-green);\n",
  "  outline-offset: 2px;\n",
  "}\n",
  "\n",
  ".lbp-cast-card__portrait {\n",
  "  align-self: stretch;\n",
  "  background:\n",
  "    radial-gradient(circle at 50% 34%, #566574 0 15%, transparent 16%),\n",
  "    radial-gradient(ellipse at 50% 105%, #566574 0 42%, transparent 43%),\n",
  "    #303943;\n",
  "  display: block;\n",
  "  min-height: 64px;\n",
  "  overflow: hidden;\n",
  "  position: relative;\n",
  "}\n",
  "\n",
  ".lbp-cast-card[data-lbp-portrait-state=\"loading\"]\n",
  "  .lbp-cast-card__portrait::after {\n",
  "  animation: lbp-shimmer 1.25s ease-in-out infinite;\n",
  "  background: linear-gradient(\n",
  "    90deg,\n",
  "    transparent 20%,\n",
  "    rgba(255, 255, 255, 0.1) 50%,\n",
  "    transparent 80%\n",
  "  );\n",
  "  background-size: 220% 100%;\n",
  "  content: \"\";\n",
  "  inset: 0;\n",
  "  position: absolute;\n",
  "}\n",
  "\n",
  ".lbp-cast-card__portrait img {\n",
  "  height: 100%;\n",
  "  inset: 0;\n",
  "  object-fit: cover;\n",
  "  opacity: 0;\n",
  "  position: absolute;\n",
  "  transition: opacity 0.18s ease, transform 0.18s ease;\n",
  "  width: 100%;\n",
  "}\n",
  "\n",
  ".lbp-cast-card[data-lbp-portrait-state=\"loaded\"]\n",
  "  .lbp-cast-card__portrait img {\n",
  "  opacity: 1;\n",
  "}\n",
  "\n",
  ".lbp-cast-card:hover .lbp-cast-card__portrait img {\n",
  "  transform: scale(1.035);\n",
  "}\n",
  "\n",
  ".lbp-cast-card__copy {\n",
  "  display: flex;\n",
  "  flex-direction: column;\n",
  "  min-width: 0;\n",
  "}\n",
  "\n",
  ".lbp-cast-card__copy strong {\n",
  "  color: inherit;\n",
  "  font-size: 11px;\n",
  "  line-height: 1.25;\n",
  "  overflow: hidden;\n",
  "  text-overflow: ellipsis;\n",
  "  white-space: nowrap;\n",
  "}\n",
  "\n",
  ".lbp-cast-card__copy small {\n",
  "  color: #789;\n",
  "  display: -webkit-box;\n",
  "  font-size: 9px;\n",
  "  line-height: 1.3;\n",
  "  margin-top: 3px;\n",
  "  overflow: hidden;\n",
  "  -webkit-box-orient: vertical;\n",
  "  -webkit-line-clamp: 2;\n",
  "}\n",
  "\n",
  ".lbp-cast-list--enhanced > .lbp-cast-show-all {\n",
  "  grid-column: 1 / -1;\n",
  "}\n",
  "\n",
  ".lbp-cast-list--enhanced > .lbp-cast-show-all {\n",
  "  cursor: pointer;\n",
  "  justify-self: start;\n",
  "}\n",
  "\n",
  ".lbp-cast-list--enhanced > button.lbp-cast-show-all {\n",
  "  appearance: none;\n",
  "  border: 0;\n",
  "  font: inherit;\n",
  "}\n",
  "\n",
  ".lbp-cast-list--enhanced > .lbp-cast-show-all[hidden] {\n",
  "  display: none;\n",
  "}\n",
  "\n",
  ".lbp-cast-show-less {\n",
  "  appearance: none;\n",
  "  border: 0;\n",
  "  bottom: 12px;\n",
  "  box-shadow: inset 0 1px #ffffff0d, 0 6px 16px rgba(0, 0, 0, 0.35);\n",
  "  box-sizing: border-box;\n",
  "  cursor: pointer;\n",
  "  display: block;\n",
  "  font: inherit;\n",
  "  font-size: var(--font-size, 0.8125rem);\n",
  "  line-height: 1.5;\n",
  "  margin-top: 12px;\n",
  "  position: sticky;\n",
  "  transition: background-color 0.15s ease, color 0.15s ease;\n",
  "  width: fit-content;\n",
  "  z-index: 4;\n",
  "}\n",
  "\n",
  ".lbp-cast-show-less:hover,\n",
  ".lbp-cast-show-less:active {\n",
  "  background: #303840;\n",
  "  color: #def;\n",
  "}\n",
  "\n",
  ".lbp-cast-show-less:focus-visible {\n",
  "  outline: 2px solid var(--lbp-blue);\n",
  "  outline-offset: 2px;\n",
  "}\n",
  "\n",
  ".lbp-cast-show-less[hidden] {\n",
  "  display: none;\n",
  "}\n",
  "\n",
  "@media (prefers-reduced-motion: reduce) {\n",
  "  .lbp-cast-show-less {\n",
  "    transition: none;\n",
  "  }\n",
  "}\n",
  "\n",
  ".lbp-cast-list--enhanced:not(.lbp-cast-list--expanded)\n",
  "  .lbp-cast-card--extra {\n",
  "  display: none;\n",
  "}\n",
  "\n",
  ".lbp-cast-list--enhanced\n",
  "  > #cast-overflow {\n",
  "  grid-column: 1 / -1;\n",
  "}\n",
  "\n",
  ".lbp-cast-list--enhanced.lbp-cast-list--expanded\n",
  "  > #cast-overflow {\n",
  "  display: grid !important;\n",
  "  gap: 8px;\n",
  "  grid-template-columns: repeat(auto-fill, minmax(145px, 1fr));\n",
  "}\n",
  ".lbp-crew-list--enhanced {\n",
  "  display: grid;\n",
  "  gap: 8px;\n",
  "  grid-template-columns: repeat(auto-fill, minmax(145px, 1fr));\n",
  "}\n",
  "\n",
  ".lbp-crew-list--enhanced .lbp-crew-card.text-slug {\n",
  "  align-items: center;\n",
  "  background: #242c34;\n",
  "  border-radius: 3px;\n",
  "  color: #c8d4dc;\n",
  "  display: grid;\n",
  "  float: none;\n",
  "  gap: 9px;\n",
  "  grid-template-columns: 46px minmax(0, 1fr);\n",
  "  margin: 0;\n",
  "  min-height: 64px;\n",
  "  overflow: hidden;\n",
  "  padding: 0 8px 0 0;\n",
  "  text-decoration: none;\n",
  "  transition: background-color 0.15s ease;\n",
  "}\n",
  "\n",
  ".lbp-crew-list--enhanced .lbp-crew-card:hover,\n",
  ".lbp-crew-list--enhanced .lbp-crew-card:focus-visible {\n",
  "  background: #303840;\n",
  "  color: #fff;\n",
  "  outline: 2px solid var(--lbp-green);\n",
  "  outline-offset: 2px;\n",
  "}\n",
  "\n",
  ".lbp-crew-card__portrait {\n",
  "  align-self: stretch;\n",
  "  background:\n",
  "    radial-gradient(circle at 50% 34%, #566574 0 15%, transparent 16%),\n",
  "    radial-gradient(ellipse at 50% 105%, #566574 0 42%, transparent 43%),\n",
  "    #303943;\n",
  "  display: block;\n",
  "  min-height: 64px;\n",
  "  overflow: hidden;\n",
  "  position: relative;\n",
  "}\n",
  "\n",
  ".lbp-crew-card[data-lbp-portrait-state=\"loading\"]\n",
  "  .lbp-crew-card__portrait::after {\n",
  "  animation: lbp-shimmer 1.25s ease-in-out infinite;\n",
  "  background: linear-gradient(\n",
  "    90deg,\n",
  "    transparent 20%,\n",
  "    rgba(255, 255, 255, 0.1) 50%,\n",
  "    transparent 80%\n",
  "  );\n",
  "  background-size: 220% 100%;\n",
  "  content: \"\";\n",
  "  inset: 0;\n",
  "  position: absolute;\n",
  "}\n",
  "\n",
  ".lbp-crew-card__portrait img {\n",
  "  height: 100%;\n",
  "  inset: 0;\n",
  "  object-fit: cover;\n",
  "  opacity: 0;\n",
  "  position: absolute;\n",
  "  transition: opacity 0.18s ease, transform 0.18s ease;\n",
  "  width: 100%;\n",
  "}\n",
  "\n",
  ".lbp-crew-card[data-lbp-portrait-state=\"loaded\"]\n",
  "  .lbp-crew-card__portrait img {\n",
  "  opacity: 1;\n",
  "}\n",
  "\n",
  ".lbp-crew-card:hover .lbp-crew-card__portrait img {\n",
  "  transform: scale(1.035);\n",
  "}\n",
  "\n",
  ".lbp-crew-card__copy {\n",
  "  display: flex;\n",
  "  flex-direction: column;\n",
  "  justify-content: center;\n",
  "  min-width: 0;\n",
  "}\n",
  "\n",
  ".lbp-crew-card__copy strong {\n",
  "  color: inherit;\n",
  "  font-size: 11px;\n",
  "  line-height: 1.25;\n",
  "  overflow: hidden;\n",
  "  text-overflow: ellipsis;\n",
  "  white-space: nowrap;\n",
  "}\n",
  "/* Film mini-profile — Letterboxd / settings-panel language (see DESIGN.md) */\n",
  "\n",
  ".film-poster[data-lbp-fmp-hover='1'],\n",
  ".react-component[data-component-class='LazyPoster'][data-lbp-fmp-hover='1'],\n",
  ".lbp-ump__poster[data-lbp-fmp-hover='1'] {\n",
  "  outline: 1px solid rgba(64, 188, 244, 0.35);\n",
  "}\n",
  "\n",
  ".lbp-fmp {\n",
  "  position: fixed;\n",
  "  z-index: 1000005;\n",
  "  width: min(300px, calc(100vw - 24px));\n",
  "  pointer-events: none;\n",
  "  opacity: 0;\n",
  "  transform: translateY(10px);\n",
  "  transition:\n",
  "    opacity 0.18s ease,\n",
  "    transform 0.18s ease;\n",
  "  font: 13px/1.45 'Graphik Web', GraphikWeb, Arial, Helvetica, sans-serif;\n",
  "  color: var(--lbp-text, #f3f6f8);\n",
  "}\n",
  "\n",
  "/* Sit above the parent user mini-profile when opened from its posters. */\n",
  ".lbp-fmp.lbp-fmp--nested {\n",
  "  z-index: 1000006;\n",
  "}\n",
  "\n",
  ".lbp-fmp.is-open {\n",
  "  pointer-events: auto;\n",
  "  opacity: 1;\n",
  "  transform: none;\n",
  "}\n",
  "\n",
  ".lbp-fmp.is-leaving {\n",
  "  pointer-events: none;\n",
  "  opacity: 0;\n",
  "  transform: translateY(8px);\n",
  "  transition:\n",
  "    opacity 0.16s ease,\n",
  "    transform 0.16s ease;\n",
  "}\n",
  "\n",
  ".lbp-fmp__card {\n",
  "  overflow: hidden;\n",
  "  border-radius: 4px;\n",
  "  background: #2c3440;\n",
  "  border: 1px solid #445566;\n",
  "  box-shadow: 0 18px 50px rgba(0, 0, 0, 0.72);\n",
  "}\n",
  "\n",
  ".lbp-fmp__body {\n",
  "  padding: 14px 14px 12px;\n",
  "}\n",
  "\n",
  ".lbp-fmp__hero {\n",
  "  display: grid;\n",
  "  grid-template-columns: 64px minmax(0, 1fr);\n",
  "  gap: 12px;\n",
  "  align-items: start;\n",
  "}\n",
  "\n",
  ".lbp-fmp__cover-link {\n",
  "  display: block;\n",
  "  text-decoration: none;\n",
  "  border-radius: 3px;\n",
  "}\n",
  "\n",
  ".lbp-fmp__cover-link:focus-visible {\n",
  "  outline: 2px solid rgba(64, 188, 244, 0.55);\n",
  "  outline-offset: 2px;\n",
  "}\n",
  "\n",
  ".lbp-fmp__cover {\n",
  "  width: 64px;\n",
  "  aspect-ratio: 2 / 3;\n",
  "  border-radius: 3px;\n",
  "  overflow: hidden;\n",
  "  background: #1d2329;\n",
  "  border: 1px solid #3d4854;\n",
  "}\n",
  "\n",
  ".lbp-fmp__cover img {\n",
  "  display: block;\n",
  "  width: 100%;\n",
  "  height: 100%;\n",
  "  object-fit: cover;\n",
  "}\n",
  "\n",
  ".lbp-fmp__cover-ph {\n",
  "  display: block;\n",
  "  width: 100%;\n",
  "  height: 100%;\n",
  "  background: #242b33;\n",
  "}\n",
  "\n",
  ".lbp-fmp__hero-meta {\n",
  "  min-width: 0;\n",
  "  display: flex;\n",
  "  flex-direction: column;\n",
  "  gap: 6px;\n",
  "  padding-top: 1px;\n",
  "}\n",
  "\n",
  ".lbp-fmp__title {\n",
  "  color: #fff;\n",
  "  font-size: 15px;\n",
  "  font-weight: 700;\n",
  "  letter-spacing: -0.015em;\n",
  "  line-height: 1.2;\n",
  "  text-decoration: none;\n",
  "  display: -webkit-box;\n",
  "  -webkit-line-clamp: 3;\n",
  "  -webkit-box-orient: vertical;\n",
  "  overflow: hidden;\n",
  "}\n",
  "\n",
  ".lbp-fmp__title--skel {\n",
  "  display: flex;\n",
  "  flex-direction: column;\n",
  "  gap: 4px;\n",
  "  -webkit-line-clamp: unset;\n",
  "}\n",
  "\n",
  ".lbp-fmp__title:hover,\n",
  ".lbp-fmp__title:focus-visible {\n",
  "  color: var(--lbp-blue, #40bcf4);\n",
  "  outline: none;\n",
  "}\n",
  "\n",
  ".lbp-fmp__sub {\n",
  "  display: flex;\n",
  "  flex-wrap: wrap;\n",
  "  align-items: center;\n",
  "  gap: 8px;\n",
  "  min-height: 16px;\n",
  "}\n",
  "\n",
  ".lbp-fmp__year,\n",
  ".lbp-fmp__runtime {\n",
  "  color: #9ab;\n",
  "  font-size: 11px;\n",
  "}\n",
  "\n",
  ".lbp-fmp__runtime .lbp-fmp__sep {\n",
  "  margin-right: 8px;\n",
  "}\n",
  "\n",
  ".lbp-fmp__ratings {\n",
  "  display: inline-flex;\n",
  "  flex-wrap: wrap;\n",
  "  align-items: baseline;\n",
  "  gap: 8px;\n",
  "}\n",
  "\n",
  ".lbp-fmp__rating {\n",
  "  color: #ffc800;\n",
  "  font-size: 12px;\n",
  "  font-weight: 700;\n",
  "  font-variant-numeric: tabular-nums;\n",
  "}\n",
  "\n",
  ".lbp-fmp__rating-count {\n",
  "  color: #789;\n",
  "  font-size: 11px;\n",
  "  font-variant-numeric: tabular-nums;\n",
  "}\n",
  "\n",
  ".lbp-fmp__ext-scores {\n",
  "  display: flex;\n",
  "  flex-wrap: wrap;\n",
  "  align-items: center;\n",
  "  gap: 5px;\n",
  "}\n",
  "\n",
  ".lbp-fmp__ext-score {\n",
  "  display: inline-flex;\n",
  "  align-items: center;\n",
  "  gap: 5px;\n",
  "  max-width: 100%;\n",
  "  padding: 3px 7px 3px 5px;\n",
  "  border-radius: 3px;\n",
  "  border: 1px solid #3d4854;\n",
  "  background: #242b33;\n",
  "  color: inherit;\n",
  "  text-decoration: none;\n",
  "  transition: background-color 0.15s ease, border-color 0.15s ease;\n",
  "}\n",
  "\n",
  ".lbp-fmp__ext-score:hover,\n",
  ".lbp-fmp__ext-score:focus-visible {\n",
  "  background: #303840;\n",
  "  border-color: #607080;\n",
  "  outline: none;\n",
  "}\n",
  "\n",
  ".lbp-fmp__ext-score.is-skeleton {\n",
  "  pointer-events: none;\n",
  "}\n",
  "\n",
  ".lbp-fmp__ext-score-icon {\n",
  "  display: block;\n",
  "  flex: 0 0 auto;\n",
  "  width: 14px;\n",
  "  height: 14px;\n",
  "  object-fit: contain;\n",
  "  border-radius: 2px;\n",
  "}\n",
  "\n",
  ".lbp-fmp__ext-score-value {\n",
  "  color: #fff;\n",
  "  font-size: 12px;\n",
  "  font-weight: 700;\n",
  "  font-variant-numeric: tabular-nums;\n",
  "  letter-spacing: -0.02em;\n",
  "  line-height: 1.15;\n",
  "}\n",
  "\n",
  ".lbp-fmp__ext-score-value--sec {\n",
  "  color: #9ab;\n",
  "  font-weight: 600;\n",
  "}\n",
  "\n",
  ".lbp-fmp__user {\n",
  "  display: flex;\n",
  "  flex-wrap: wrap;\n",
  "  align-items: center;\n",
  "  gap: 6px;\n",
  "}\n",
  "\n",
  ".lbp-fmp__user-rating {\n",
  "  color: #40bcf4;\n",
  "  font-size: 12px;\n",
  "  font-weight: 700;\n",
  "  font-variant-numeric: tabular-nums;\n",
  "}\n",
  "\n",
  ".lbp-fmp__badge {\n",
  "  display: inline-flex;\n",
  "  align-items: center;\n",
  "  padding: 2px 7px;\n",
  "  border-radius: 3px;\n",
  "  border: 1px solid #3d4854;\n",
  "  background: #242b33;\n",
  "  color: #c8d4dc;\n",
  "  font-size: 10px;\n",
  "  font-weight: 700;\n",
  "  letter-spacing: 0.02em;\n",
  "}\n",
  "\n",
  ".lbp-fmp__badge--watched {\n",
  "  border-color: rgba(0, 224, 84, 0.35);\n",
  "  color: var(--lbp-green, #00e054);\n",
  "}\n",
  "\n",
  ".lbp-fmp__badge--liked {\n",
  "  border-color: rgba(255, 128, 0, 0.4);\n",
  "  color: var(--lbp-orange, #ff8000);\n",
  "}\n",
  "\n",
  ".lbp-fmp__badge--watchlist {\n",
  "  border-color: rgba(64, 188, 244, 0.35);\n",
  "  color: var(--lbp-blue, #40bcf4);\n",
  "}\n",
  "\n",
  "/* Tier theming — accent via --lbp-fmp-tier*; card wash + cover ring */\n",
  ".lbp-fmp__card[class*='lbp-fmp__card--tier-'] {\n",
  "  background:\n",
  "    radial-gradient(\n",
  "      ellipse 130% 90% at 12% -10%,\n",
  "      var(--lbp-fmp-tier-glow, transparent),\n",
  "      transparent 58%\n",
  "    ),\n",
  "    linear-gradient(\n",
  "      160deg,\n",
  "      var(--lbp-fmp-tier-wash, #323a46) 0%,\n",
  "      #2c3440 48%,\n",
  "      var(--lbp-fmp-tier-deep, #242b33) 100%\n",
  "    );\n",
  "}\n",
  "\n",
  ".lbp-fmp__card[class*='lbp-fmp__card--tier-'] .lbp-fmp__cover {\n",
  "  border-width: 2px;\n",
  "  border-color: var(--lbp-fmp-tier, #5a6a7a);\n",
  "  box-shadow:\n",
  "    0 0 0 3px var(--lbp-fmp-tier-ring, transparent),\n",
  "    0 0 18px var(--lbp-fmp-tier-glow, transparent);\n",
  "}\n",
  "\n",
  ".lbp-fmp__card[class*='lbp-fmp__card--tier-'] .lbp-fmp__footer {\n",
  "  border-top-color: var(--lbp-fmp-tier-line, #456);\n",
  "  background: linear-gradient(\n",
  "    180deg,\n",
  "    var(--lbp-fmp-tier-footer, #242b33) 0%,\n",
  "    #1d2329 100%\n",
  "  );\n",
  "}\n",
  "\n",
  ".lbp-fmp__card[class*='lbp-fmp__card--tier-'] .lbp-fmp__stats {\n",
  "  border-color: var(--lbp-fmp-tier-line, #3d4854);\n",
  "  background: rgba(29, 35, 41, 0.72);\n",
  "}\n",
  "\n",
  ".lbp-fmp__card--tier-poor {\n",
  "  --lbp-fmp-tier: #678;\n",
  "  --lbp-fmp-tier-text: #c8d4dc;\n",
  "  --lbp-fmp-tier-wash: #303846;\n",
  "  --lbp-fmp-tier-deep: #262c34;\n",
  "  --lbp-fmp-tier-glow: rgba(120, 140, 160, 0.12);\n",
  "  --lbp-fmp-tier-ring: rgba(120, 140, 160, 0.12);\n",
  "  --lbp-fmp-tier-line: #3d4854;\n",
  "  --lbp-fmp-tier-panel: rgba(48, 56, 68, 0.85);\n",
  "  --lbp-fmp-tier-footer: #242b33;\n",
  "  --lbp-fmp-tier-bar-from: #556676;\n",
  "  border-color: #445566;\n",
  "}\n",
  "\n",
  ".lbp-fmp__card--tier-weak {\n",
  "  --lbp-fmp-tier: #7a92a8;\n",
  "  --lbp-fmp-tier-text: #d0dce6;\n",
  "  --lbp-fmp-tier-wash: #34404c;\n",
  "  --lbp-fmp-tier-deep: #252d36;\n",
  "  --lbp-fmp-tier-glow: rgba(122, 146, 168, 0.28);\n",
  "  --lbp-fmp-tier-ring: rgba(122, 146, 168, 0.2);\n",
  "  --lbp-fmp-tier-line: rgba(122, 146, 168, 0.4);\n",
  "  --lbp-fmp-tier-panel: rgba(52, 68, 84, 0.9);\n",
  "  --lbp-fmp-tier-footer: #2a343e;\n",
  "  --lbp-fmp-tier-bar-from: #5a7088;\n",
  "  border-color: #5a7088;\n",
  "}\n",
  "\n",
  ".lbp-fmp__card--tier-fair {\n",
  "  --lbp-fmp-tier: #6f9aba;\n",
  "  --lbp-fmp-tier-text: #d4e4f0;\n",
  "  --lbp-fmp-tier-wash: #2e4458;\n",
  "  --lbp-fmp-tier-deep: #243038;\n",
  "  --lbp-fmp-tier-glow: rgba(111, 154, 186, 0.32);\n",
  "  --lbp-fmp-tier-ring: rgba(111, 154, 186, 0.22);\n",
  "  --lbp-fmp-tier-line: rgba(111, 154, 186, 0.42);\n",
  "  --lbp-fmp-tier-panel: rgba(46, 72, 92, 0.92);\n",
  "  --lbp-fmp-tier-footer: #283848;\n",
  "  --lbp-fmp-tier-bar-from: #4a7898;\n",
  "  border-color: #4f7a98;\n",
  "}\n",
  "\n",
  ".lbp-fmp__card--tier-mixed {\n",
  "  --lbp-fmp-tier: #5eb0d4;\n",
  "  --lbp-fmp-tier-text: #dff0f8;\n",
  "  --lbp-fmp-tier-wash: #2a4e62;\n",
  "  --lbp-fmp-tier-deep: #223440;\n",
  "  --lbp-fmp-tier-glow: rgba(94, 176, 212, 0.36);\n",
  "  --lbp-fmp-tier-ring: rgba(94, 176, 212, 0.25);\n",
  "  --lbp-fmp-tier-line: rgba(94, 176, 212, 0.45);\n",
  "  --lbp-fmp-tier-panel: rgba(40, 82, 102, 0.94);\n",
  "  --lbp-fmp-tier-footer: #264454;\n",
  "  --lbp-fmp-tier-bar-from: #3a88a8;\n",
  "  border-color: #4a8eae;\n",
  "}\n",
  "\n",
  ".lbp-fmp__card--tier-solid {\n",
  "  --lbp-fmp-tier: #40bcf4;\n",
  "  --lbp-fmp-tier-text: #d8f4ff;\n",
  "  --lbp-fmp-tier-wash: #1e4860;\n",
  "  --lbp-fmp-tier-deep: #1e3444;\n",
  "  --lbp-fmp-tier-glow: rgba(64, 188, 244, 0.4);\n",
  "  --lbp-fmp-tier-ring: rgba(64, 188, 244, 0.28);\n",
  "  --lbp-fmp-tier-line: rgba(64, 188, 244, 0.48);\n",
  "  --lbp-fmp-tier-panel: rgba(32, 80, 108, 0.95);\n",
  "  --lbp-fmp-tier-footer: #1e4054;\n",
  "  --lbp-fmp-tier-bar-from: #2a88b8;\n",
  "  border-color: #40a8d4;\n",
  "}\n",
  "\n",
  ".lbp-fmp__card--tier-bronze {\n",
  "  --lbp-fmp-tier: #c8944a;\n",
  "  --lbp-fmp-tier-text: #f0d4a8;\n",
  "  --lbp-fmp-tier-wash: #4a3828;\n",
  "  --lbp-fmp-tier-deep: #2e2820;\n",
  "  --lbp-fmp-tier-glow: rgba(200, 148, 74, 0.42);\n",
  "  --lbp-fmp-tier-ring: rgba(200, 148, 74, 0.28);\n",
  "  --lbp-fmp-tier-line: rgba(200, 148, 74, 0.5);\n",
  "  --lbp-fmp-tier-panel: rgba(78, 56, 32, 0.95);\n",
  "  --lbp-fmp-tier-footer: #3a2e22;\n",
  "  --lbp-fmp-tier-bar-from: #8a6230;\n",
  "  border-color: #a07840;\n",
  "}\n",
  "\n",
  ".lbp-fmp__card--tier-silver {\n",
  "  --lbp-fmp-tier: #c0d0dc;\n",
  "  --lbp-fmp-tier-text: #eef4f8;\n",
  "  --lbp-fmp-tier-wash: #3e4a56;\n",
  "  --lbp-fmp-tier-deep: #2a3038;\n",
  "  --lbp-fmp-tier-glow: rgba(192, 208, 220, 0.4);\n",
  "  --lbp-fmp-tier-ring: rgba(192, 208, 220, 0.28);\n",
  "  --lbp-fmp-tier-line: rgba(192, 208, 220, 0.48);\n",
  "  --lbp-fmp-tier-panel: rgba(64, 78, 90, 0.95);\n",
  "  --lbp-fmp-tier-footer: #343e48;\n",
  "  --lbp-fmp-tier-bar-from: #8898a8;\n",
  "  border-color: #8a9eae;\n",
  "}\n",
  "\n",
  ".lbp-fmp__card--tier-gold {\n",
  "  --lbp-fmp-tier: #e0b84a;\n",
  "  --lbp-fmp-tier-text: #ffe9a0;\n",
  "  --lbp-fmp-tier-wash: #4e4020;\n",
  "  --lbp-fmp-tier-deep: #322c1c;\n",
  "  --lbp-fmp-tier-glow: rgba(224, 184, 74, 0.48);\n",
  "  --lbp-fmp-tier-ring: rgba(224, 184, 74, 0.32);\n",
  "  --lbp-fmp-tier-line: rgba(224, 184, 74, 0.55);\n",
  "  --lbp-fmp-tier-panel: rgba(86, 68, 24, 0.96);\n",
  "  --lbp-fmp-tier-footer: #3e3418;\n",
  "  --lbp-fmp-tier-bar-from: #a88828;\n",
  "  border-color: #c4a03a;\n",
  "}\n",
  "\n",
  ".lbp-fmp__card--tier-platinum {\n",
  "  --lbp-fmp-tier: #d0e4f0;\n",
  "  --lbp-fmp-tier-text: #f4fafc;\n",
  "  --lbp-fmp-tier-wash: #3a4e5e;\n",
  "  --lbp-fmp-tier-deep: #283440;\n",
  "  --lbp-fmp-tier-glow: rgba(176, 208, 228, 0.48);\n",
  "  --lbp-fmp-tier-ring: rgba(176, 208, 228, 0.32);\n",
  "  --lbp-fmp-tier-line: rgba(176, 208, 228, 0.52);\n",
  "  --lbp-fmp-tier-panel: rgba(56, 80, 98, 0.96);\n",
  "  --lbp-fmp-tier-footer: #304454;\n",
  "  --lbp-fmp-tier-bar-from: #88a8bc;\n",
  "  border-color: #9ab8cc;\n",
  "}\n",
  "\n",
  ".lbp-fmp__card--tier-sapphire {\n",
  "  --lbp-fmp-tier: #4a9ae0;\n",
  "  --lbp-fmp-tier-text: #b8dcff;\n",
  "  --lbp-fmp-tier-wash: #1e3e68;\n",
  "  --lbp-fmp-tier-deep: #1a2c44;\n",
  "  --lbp-fmp-tier-glow: rgba(74, 154, 224, 0.5);\n",
  "  --lbp-fmp-tier-ring: rgba(74, 154, 224, 0.34);\n",
  "  --lbp-fmp-tier-line: rgba(74, 154, 224, 0.55);\n",
  "  --lbp-fmp-tier-panel: rgba(28, 68, 112, 0.96);\n",
  "  --lbp-fmp-tier-footer: #1e3a58;\n",
  "  --lbp-fmp-tier-bar-from: #2868b0;\n",
  "  border-color: #3a7ec4;\n",
  "}\n",
  "\n",
  ".lbp-fmp__card--tier-ruby {\n",
  "  --lbp-fmp-tier: #e05a70;\n",
  "  --lbp-fmp-tier-text: #ffc0cc;\n",
  "  --lbp-fmp-tier-wash: #582030;\n",
  "  --lbp-fmp-tier-deep: #341820;\n",
  "  --lbp-fmp-tier-glow: rgba(224, 90, 112, 0.48);\n",
  "  --lbp-fmp-tier-ring: rgba(224, 90, 112, 0.34);\n",
  "  --lbp-fmp-tier-line: rgba(224, 90, 112, 0.55);\n",
  "  --lbp-fmp-tier-panel: rgba(96, 32, 48, 0.96);\n",
  "  --lbp-fmp-tier-footer: #441c28;\n",
  "  --lbp-fmp-tier-bar-from: #a03048;\n",
  "  border-color: #b84458;\n",
  "}\n",
  "\n",
  ".lbp-fmp__card--tier-emerald {\n",
  "  --lbp-fmp-tier: #3cbc6e;\n",
  "  --lbp-fmp-tier-text: #b8f0cc;\n",
  "  --lbp-fmp-tier-wash: #1e4834;\n",
  "  --lbp-fmp-tier-deep: #1a3028;\n",
  "  --lbp-fmp-tier-glow: rgba(60, 188, 110, 0.48);\n",
  "  --lbp-fmp-tier-ring: rgba(60, 188, 110, 0.34);\n",
  "  --lbp-fmp-tier-line: rgba(60, 188, 110, 0.55);\n",
  "  --lbp-fmp-tier-panel: rgba(28, 84, 56, 0.96);\n",
  "  --lbp-fmp-tier-footer: #1e3e2c;\n",
  "  --lbp-fmp-tier-bar-from: #24884c;\n",
  "  border-color: #2e9a58;\n",
  "}\n",
  "\n",
  ".lbp-fmp__card--tier-diamond {\n",
  "  --lbp-fmp-tier: #7ad4f0;\n",
  "  --lbp-fmp-tier-text: #d8f6ff;\n",
  "  --lbp-fmp-tier-wash: #1e4e62;\n",
  "  --lbp-fmp-tier-deep: #1a3444;\n",
  "  --lbp-fmp-tier-glow: rgba(122, 212, 240, 0.55);\n",
  "  --lbp-fmp-tier-ring: rgba(122, 212, 240, 0.38);\n",
  "  --lbp-fmp-tier-line: rgba(122, 212, 240, 0.58);\n",
  "  --lbp-fmp-tier-panel: rgba(32, 88, 112, 0.97);\n",
  "  --lbp-fmp-tier-footer: #1e4458;\n",
  "  --lbp-fmp-tier-bar-from: #3a98b8;\n",
  "  border-color: #5ab8d4;\n",
  "  box-shadow:\n",
  "    0 18px 50px rgba(0, 0, 0, 0.72),\n",
  "    0 0 28px rgba(122, 212, 240, 0.18);\n",
  "}\n",
  "\n",
  ".lbp-fmp__card--tier-master {\n",
  "  --lbp-fmp-tier: #3ec8b4;\n",
  "  --lbp-fmp-tier-text: #b8f4ea;\n",
  "  --lbp-fmp-tier-wash: #1a4a44;\n",
  "  --lbp-fmp-tier-deep: #1a3230;\n",
  "  --lbp-fmp-tier-glow: rgba(62, 200, 180, 0.52);\n",
  "  --lbp-fmp-tier-ring: rgba(62, 200, 180, 0.38);\n",
  "  --lbp-fmp-tier-line: rgba(62, 200, 180, 0.58);\n",
  "  --lbp-fmp-tier-panel: rgba(24, 88, 80, 0.97);\n",
  "  --lbp-fmp-tier-footer: #1a403c;\n",
  "  --lbp-fmp-tier-bar-from: #249888;\n",
  "  border-color: #2eaea0;\n",
  "  box-shadow:\n",
  "    0 18px 50px rgba(0, 0, 0, 0.72),\n",
  "    0 0 28px rgba(62, 200, 180, 0.18);\n",
  "}\n",
  "\n",
  ".lbp-fmp__card--tier-legend {\n",
  "  --lbp-fmp-tier: #ff8a3a;\n",
  "  --lbp-fmp-tier-text: #ffd0a8;\n",
  "  --lbp-fmp-tier-wash: #5a3018;\n",
  "  --lbp-fmp-tier-deep: #362018;\n",
  "  --lbp-fmp-tier-glow: rgba(255, 138, 58, 0.55);\n",
  "  --lbp-fmp-tier-ring: rgba(255, 138, 58, 0.4);\n",
  "  --lbp-fmp-tier-line: rgba(255, 138, 58, 0.6);\n",
  "  --lbp-fmp-tier-panel: rgba(104, 52, 20, 0.97);\n",
  "  --lbp-fmp-tier-footer: #442414;\n",
  "  --lbp-fmp-tier-bar-from: #c85a20;\n",
  "  border-color: #e07830;\n",
  "  box-shadow:\n",
  "    0 18px 50px rgba(0, 0, 0, 0.72),\n",
  "    0 0 32px rgba(255, 138, 58, 0.22);\n",
  "}\n",
  "\n",
  ".lbp-fmp__card--tier-hallOfFame {\n",
  "  --lbp-fmp-tier: #f0d060;\n",
  "  --lbp-fmp-tier-text: #fff2b8;\n",
  "  --lbp-fmp-tier-wash: #5a4820;\n",
  "  --lbp-fmp-tier-deep: #382e18;\n",
  "  --lbp-fmp-tier-glow: rgba(240, 208, 96, 0.58);\n",
  "  --lbp-fmp-tier-ring: rgba(240, 208, 96, 0.42);\n",
  "  --lbp-fmp-tier-line: rgba(240, 208, 96, 0.62);\n",
  "  --lbp-fmp-tier-panel: rgba(104, 82, 24, 0.98);\n",
  "  --lbp-fmp-tier-footer: #463818;\n",
  "  --lbp-fmp-tier-bar-from: #c4a028;\n",
  "  border-color: #e8c84a;\n",
  "  box-shadow:\n",
  "    0 18px 50px rgba(0, 0, 0, 0.72),\n",
  "    0 0 36px rgba(240, 208, 96, 0.28);\n",
  "}\n",
  "\n",
  ".lbp-fmp__section {\n",
  "  margin-top: 12px;\n",
  "}\n",
  "\n",
  ".lbp-fmp__section-label {\n",
  "  margin-bottom: 6px;\n",
  "  color: #789;\n",
  "  font-size: 9px;\n",
  "  font-weight: 800;\n",
  "  letter-spacing: 0.12em;\n",
  "  text-transform: uppercase;\n",
  "}\n",
  "\n",
  ".lbp-fmp__cast-list {\n",
  "  list-style: none;\n",
  "  margin: 0;\n",
  "  padding: 0;\n",
  "  display: grid;\n",
  "  gap: 4px;\n",
  "}\n",
  "\n",
  ".lbp-fmp__cast-item {\n",
  "  display: grid;\n",
  "  grid-template-columns: minmax(0, 1fr) auto;\n",
  "  gap: 8px;\n",
  "  align-items: baseline;\n",
  "  min-width: 0;\n",
  "}\n",
  "\n",
  ".lbp-fmp__cast-name {\n",
  "  min-width: 0;\n",
  "  overflow: hidden;\n",
  "  text-overflow: ellipsis;\n",
  "  white-space: nowrap;\n",
  "  color: #def;\n",
  "  font-size: 12px;\n",
  "  font-weight: 600;\n",
  "  text-decoration: none;\n",
  "}\n",
  "\n",
  "a.lbp-fmp__cast-name:hover,\n",
  "a.lbp-fmp__cast-name:focus-visible {\n",
  "  color: var(--lbp-blue, #40bcf4);\n",
  "  outline: none;\n",
  "}\n",
  "\n",
  ".lbp-fmp__cast-role {\n",
  "  color: #789;\n",
  "  font-size: 11px;\n",
  "  text-align: right;\n",
  "  overflow: hidden;\n",
  "  text-overflow: ellipsis;\n",
  "  white-space: nowrap;\n",
  "  max-width: 120px;\n",
  "}\n",
  "\n",
  ".lbp-fmp__tagline {\n",
  "  margin: 12px 0 0;\n",
  "  color: #c8d4dc;\n",
  "  font-size: 12px;\n",
  "  font-style: italic;\n",
  "  line-height: 1.4;\n",
  "}\n",
  "\n",
  ".lbp-fmp__stats {\n",
  "  display: flex;\n",
  "  flex-wrap: wrap;\n",
  "  align-items: center;\n",
  "  gap: 12px;\n",
  "}\n",
  "\n",
  ".lbp-fmp__stat {\n",
  "  display: inline-flex;\n",
  "  align-items: center;\n",
  "  gap: 5px;\n",
  "  color: #9ab;\n",
  "  font-size: 11px;\n",
  "  font-weight: 600;\n",
  "  font-variant-numeric: tabular-nums;\n",
  "  text-decoration: none;\n",
  "  line-height: 1;\n",
  "}\n",
  "\n",
  "a.lbp-fmp__stat:hover,\n",
  "a.lbp-fmp__stat:focus-visible {\n",
  "  color: var(--lbp-blue, #40bcf4);\n",
  "  outline: none;\n",
  "}\n",
  "\n",
  ".lbp-fmp__stat-icon {\n",
  "  flex: 0 0 auto;\n",
  "  display: block;\n",
  "  opacity: 0.85;\n",
  "}\n",
  "\n",
  ".lbp-fmp__stat-label {\n",
  "  line-height: 1;\n",
  "}\n",
  "\n",
  ".lbp-fmp__directors {\n",
  "  color: #9ab;\n",
  "  font-size: 12px;\n",
  "  line-height: 1.35;\n",
  "  margin-bottom: 8px;\n",
  "}\n",
  "\n",
  ".lbp-fmp__director {\n",
  "  color: #9ab;\n",
  "  text-decoration: none;\n",
  "}\n",
  "\n",
  ".lbp-fmp__director:hover,\n",
  ".lbp-fmp__director:focus-visible {\n",
  "  color: var(--lbp-blue, #40bcf4);\n",
  "  outline: none;\n",
  "}\n",
  "\n",
  ".lbp-fmp__sep {\n",
  "  opacity: 0.55;\n",
  "}\n",
  "\n",
  ".lbp-fmp__chips {\n",
  "  display: flex;\n",
  "  flex-wrap: wrap;\n",
  "  gap: 5px;\n",
  "}\n",
  "\n",
  ".lbp-fmp__chip {\n",
  "  max-width: 100%;\n",
  "  overflow: hidden;\n",
  "  text-overflow: ellipsis;\n",
  "  white-space: nowrap;\n",
  "  padding: 2px 7px;\n",
  "  border-radius: 3px;\n",
  "  border: 1px solid #3d4854;\n",
  "  background: #242b33;\n",
  "  color: #c8d4dc;\n",
  "  font-size: 10px;\n",
  "  font-weight: 600;\n",
  "}\n",
  "\n",
  ".lbp-fmp__desc {\n",
  "  margin: 12px 0 0;\n",
  "  color: #9ab;\n",
  "  font-size: 12px;\n",
  "  line-height: 1.45;\n",
  "  display: -webkit-box;\n",
  "  -webkit-line-clamp: 4;\n",
  "  -webkit-box-orient: vertical;\n",
  "  overflow: hidden;\n",
  "}\n",
  "\n",
  ".lbp-fmp__desc--expanded {\n",
  "  display: block;\n",
  "  -webkit-line-clamp: unset;\n",
  "  overflow: visible;\n",
  "}\n",
  "\n",
  ".lbp-fmp__links {\n",
  "  display: flex;\n",
  "  flex-wrap: wrap;\n",
  "  gap: 6px;\n",
  "}\n",
  "\n",
  ".lbp-fmp__link {\n",
  "  display: inline-flex;\n",
  "  align-items: center;\n",
  "  gap: 5px;\n",
  "  padding: 4px 8px;\n",
  "  border-radius: 3px;\n",
  "  border: 1px solid #3d4854;\n",
  "  background: #242b33;\n",
  "  color: #9ab;\n",
  "  font-size: 11px;\n",
  "  font-weight: 600;\n",
  "  text-decoration: none;\n",
  "}\n",
  "\n",
  ".lbp-fmp__link:hover,\n",
  ".lbp-fmp__link:focus-visible {\n",
  "  color: #fff;\n",
  "  border-color: #607080;\n",
  "  background: #303840;\n",
  "  outline: none;\n",
  "}\n",
  "\n",
  ".lbp-fmp__status {\n",
  "  margin-top: 12px;\n",
  "  color: #789;\n",
  "  font-size: 12px;\n",
  "  line-height: 1.45;\n",
  "  text-align: center;\n",
  "}\n",
  "\n",
  ".lbp-fmp__footer {\n",
  "  display: flex;\n",
  "  justify-content: stretch;\n",
  "  gap: 8px;\n",
  "  padding: 12px 14px;\n",
  "  background: #242b33;\n",
  "  border-top: 1px solid #456;\n",
  "}\n",
  "\n",
  ".lbp-fmp__cta {\n",
  "  display: flex;\n",
  "  flex: 1 1 auto;\n",
  "  align-items: center;\n",
  "  justify-content: center;\n",
  "  width: 100%;\n",
  "  box-sizing: border-box;\n",
  "  text-align: center;\n",
  "  text-decoration: none;\n",
  "}\n",
  "\n",
  ".lbp-fmp__cta:focus-visible {\n",
  "  outline: 2px solid rgba(64, 188, 244, 0.55);\n",
  "  outline-offset: 2px;\n",
  "}\n",
  "\n",
  ".lbp-fmp__card.is-skeleton-loading .lbp-fmp__body {\n",
  "  min-height: 200px;\n",
  "}\n",
  "\n",
  ".lbp-fmp__skel-row {\n",
  "  display: flex;\n",
  "  flex-wrap: wrap;\n",
  "  gap: 6px;\n",
  "  align-items: center;\n",
  "}\n",
  "\n",
  ".lbp-fmp__bone {\n",
  "  display: inline-block;\n",
  "  vertical-align: middle;\n",
  "  border-radius: 2px;\n",
  "  background: linear-gradient(90deg, #303943 20%, #3d4853 50%, #303943 80%);\n",
  "  background-size: 220% 100%;\n",
  "  animation: lbp-fmp-shimmer 1.25s ease-in-out infinite;\n",
  "}\n",
  "\n",
  ".lbp-fmp__bone--cover {\n",
  "  display: block;\n",
  "  width: 100%;\n",
  "  height: 100%;\n",
  "  border-radius: 3px;\n",
  "}\n",
  "\n",
  ".lbp-fmp__bone--title {\n",
  "  display: block;\n",
  "  width: 92%;\n",
  "  height: 14px;\n",
  "}\n",
  "\n",
  ".lbp-fmp__bone--title-2 {\n",
  "  display: block;\n",
  "  width: 56%;\n",
  "  height: 14px;\n",
  "}\n",
  "\n",
  ".lbp-fmp__year .lbp-fmp__bone--year,\n",
  ".lbp-fmp__runtime .lbp-fmp__bone--runtime,\n",
  ".lbp-fmp__rating .lbp-fmp__bone--rating {\n",
  "  display: block;\n",
  "}\n",
  "\n",
  ".lbp-fmp__bone--year {\n",
  "  width: 32px;\n",
  "  height: 10px;\n",
  "}\n",
  "\n",
  ".lbp-fmp__bone--runtime {\n",
  "  width: 42px;\n",
  "  height: 10px;\n",
  "}\n",
  "\n",
  ".lbp-fmp__bone--rating {\n",
  "  width: 34px;\n",
  "  height: 12px;\n",
  "}\n",
  "\n",
  ".lbp-fmp__bone--ext-icon {\n",
  "  flex: 0 0 auto;\n",
  "  width: 14px;\n",
  "  height: 14px;\n",
  "  border-radius: 2px;\n",
  "}\n",
  "\n",
  ".lbp-fmp__bone--ext-val {\n",
  "  width: 26px;\n",
  "  height: 11px;\n",
  "}\n",
  "\n",
  ".lbp-fmp__bone--ext-val-sec {\n",
  "  width: 22px;\n",
  "}\n",
  "\n",
  ".lbp-fmp__bone--line {\n",
  "  display: block;\n",
  "  width: 72%;\n",
  "  height: 10px;\n",
  "  margin-bottom: 8px;\n",
  "}\n",
  "\n",
  ".lbp-fmp__bone--line-short {\n",
  "  width: 48%;\n",
  "}\n",
  "\n",
  ".lbp-fmp__bone--chip {\n",
  "  width: 52px;\n",
  "  height: 18px;\n",
  "  border-radius: 3px;\n",
  "}\n",
  "\n",
  ".lbp-fmp__bone--label {\n",
  "  width: 88px;\n",
  "  height: 10px;\n",
  "}\n",
  "\n",
  ".lbp-fmp__bone--desc {\n",
  "  display: block;\n",
  "  width: 100%;\n",
  "  height: 10px;\n",
  "  margin-bottom: 6px;\n",
  "}\n",
  "\n",
  ".lbp-fmp__bone--desc-short {\n",
  "  display: block;\n",
  "  width: 62%;\n",
  "  height: 10px;\n",
  "}\n",
  "\n",
  "@keyframes lbp-fmp-shimmer {\n",
  "  from {\n",
  "    background-position: 100% 0;\n",
  "  }\n",
  "  to {\n",
  "    background-position: -100% 0;\n",
  "  }\n",
  "}\n",
  "\n",
  "@media (prefers-reduced-motion: reduce) {\n",
  "  .lbp-fmp,\n",
  "  .lbp-fmp.is-leaving,\n",
  "  .lbp-fmp__ext-score,\n",
  "  .lbp-fmp__bone {\n",
  "    animation: none !important;\n",
  "    transition: none !important;\n",
  "  }\n",
  "\n",
  "  .lbp-fmp.is-open {\n",
  "    opacity: 1;\n",
  "    transform: none;\n",
  "  }\n",
  "}\n",
  "/* Translate controls reuse Letterboxd `.button.-action`; only Plus-specific chrome here. */\n",
  "\n",
  ".lbp-translate-btn {\n",
  "  cursor: pointer;\n",
  "  display: inline-flex;\n",
  "  align-items: center;\n",
  "  justify-content: center;\n",
  "  gap: 0.4em;\n",
  "  vertical-align: middle;\n",
  "}\n",
  "\n",
  ".lbp-translate-btn__spin {\n",
  "  border: 2px solid color-mix(in srgb, #fff 35%, transparent);\n",
  "  border-radius: 50%;\n",
  "  border-top-color: #fff;\n",
  "  flex: 0 0 auto;\n",
  "  height: 11px;\n",
  "  width: 11px;\n",
  "  animation: lbp-translate-spin 0.65s linear infinite;\n",
  "}\n",
  "\n",
  ".lbp-translate-btn__label {\n",
  "  white-space: nowrap;\n",
  "}\n",
  "\n",
  ".lbp-translate-btn.is-loading {\n",
  "  cursor: wait;\n",
  "  opacity: 0.85;\n",
  "  pointer-events: none;\n",
  "}\n",
  "\n",
  ".lbp-translate-btn--review {\n",
  "  font-size: 11px;\n",
  "  line-height: 1.2;\n",
  "  padding-block: 0.28em;\n",
  "  padding-inline: 0.85em;\n",
  "}\n",
  "\n",
  ".lbp-translate-btn--review .lbp-translate-btn__spin {\n",
  "  height: 10px;\n",
  "  width: 10px;\n",
  "}\n",
  "\n",
  ".lbp-translate-desc-slot {\n",
  "  align-items: center;\n",
  "  display: flex;\n",
  "  margin: 0.55rem 0 0;\n",
  "}\n",
  "\n",
  ".lbp-translate-fmp-desc-slot {\n",
  "  align-items: center;\n",
  "  display: flex;\n",
  "  margin: 0.45rem 0 0;\n",
  "}\n",
  "\n",
  ".lbp-translate-btn--fmp {\n",
  "  font-size: 10px;\n",
  "  line-height: 1.2;\n",
  "  padding-block: 0.22em;\n",
  "  padding-inline: 0.7em;\n",
  "}\n",
  "\n",
  ".lbp-translate-btn--fmp .lbp-translate-btn__spin {\n",
  "  height: 9px;\n",
  "  width: 9px;\n",
  "}\n",
  "\n",
  ".lbp-fmp .lbp-translate-result--card {\n",
  "  margin: 0.45rem 0 0.35rem;\n",
  "  padding: 0.5rem 0.6rem 0.55rem;\n",
  "}\n",
  "\n",
  ".lbp-fmp .lbp-translate-result__head {\n",
  "  font-size: 9px;\n",
  "  margin: 0 0 0.3rem;\n",
  "}\n",
  "\n",
  ".lbp-fmp .lbp-translate-result__body {\n",
  "  font-size: 12px;\n",
  "  line-height: 1.45;\n",
  "}\n",
  "\n",
  ".lbp-translate-review-slot {\n",
  "  display: inline-flex;\n",
  "  align-items: center;\n",
  "  margin-inline-start: 0.65rem;\n",
  "}\n",
  "\n",
  ".review-tile .lbp-translate-review-slot {\n",
  "  flex: 0 0 auto;\n",
  "  margin-block: 0.15rem;\n",
  "  vertical-align: middle;\n",
  "}\n",
  "\n",
  ".review-tile .lbp-translate-result--card {\n",
  "  box-sizing: border-box;\n",
  "  max-width: 100%;\n",
  "}\n",
  "\n",
  ".lbp-translate-comment-slot {\n",
  "  clear: both;\n",
  "  display: flex;\n",
  "  float: none;\n",
  "  justify-content: flex-end;\n",
  "  margin: 0.5rem 0 0.35rem;\n",
  "  position: relative;\n",
  "  width: 100%;\n",
  "}\n",
  "\n",
  ".lbp-translate-result--card {\n",
  "  background: color-mix(in srgb, var(--lbp-green) 8%, #1a2229);\n",
  "  border: 1px solid color-mix(in srgb, var(--lbp-green) 24%, transparent);\n",
  "  border-radius: 3px;\n",
  "  box-shadow: none;\n",
  "  box-sizing: border-box;\n",
  "  clear: both;\n",
  "  display: block;\n",
  "  float: none;\n",
  "  margin: 0.55rem 0 0.65rem;\n",
  "  opacity: 0;\n",
  "  overflow: visible;\n",
  "  padding: 0.65rem 0.75rem 0.7rem;\n",
  "  position: relative;\n",
  "  transform: translateY(4px);\n",
  "  transition:\n",
  "    opacity 0.22s ease,\n",
  "    transform 0.22s ease;\n",
  "  width: 100%;\n",
  "  white-space: normal;\n",
  "  z-index: 1;\n",
  "}\n",
  "\n",
  ".lbp-translate-result--card.is-in {\n",
  "  opacity: 1;\n",
  "  transform: translateY(0);\n",
  "}\n",
  "\n",
  ".lbp-translate-result__head {\n",
  "  color: var(--lbp-green);\n",
  "  font-size: 10px;\n",
  "  font-weight: 800;\n",
  "  letter-spacing: 0.12em;\n",
  "  margin: 0 0 0.4rem;\n",
  "  opacity: 0.9;\n",
  "  text-transform: uppercase;\n",
  "}\n",
  "\n",
  ".lbp-translate-result__body {\n",
  "  color: var(--lbp-text);\n",
  "  font-size: inherit;\n",
  "  line-height: 1.45;\n",
  "  opacity: 0.95;\n",
  "  overflow-wrap: anywhere;\n",
  "  white-space: pre-wrap;\n",
  "  word-break: break-word;\n",
  "}\n",
  "\n",
  "@keyframes lbp-translate-spin {\n",
  "  to {\n",
  "    transform: rotate(360deg);\n",
  "  }\n",
  "}\n",
  "\n",
  "@media (prefers-reduced-motion: reduce) {\n",
  "  .lbp-translate-btn__spin {\n",
  "    animation: none;\n",
  "    border-color: #fff;\n",
  "    opacity: 0.55;\n",
  "  }\n",
  "\n",
  "  .lbp-translate-result--card {\n",
  "    opacity: 1;\n",
  "    transform: none;\n",
  "    transition: none;\n",
  "  }\n",
  "}\n",
  "/* Person mini-card — Letterboxd / settings-panel language (see DESIGN.md) */\n",
  "\n",
  "a.lbp-cast-card[data-lbp-pmp-hover='1'],\n",
  "a.lbp-crew-card[data-lbp-pmp-hover='1'] {\n",
  "  outline: 1px solid rgba(64, 188, 244, 0.35);\n",
  "}\n",
  "\n",
  ".lbp-pmp {\n",
  "  position: fixed;\n",
  "  z-index: 1000005;\n",
  "  width: min(340px, calc(100vw - 24px));\n",
  "  pointer-events: none;\n",
  "  opacity: 0;\n",
  "  transform: translateY(10px);\n",
  "  transition:\n",
  "    opacity 0.18s ease,\n",
  "    transform 0.18s ease;\n",
  "  font: 13px/1.45 'Graphik Web', GraphikWeb, Arial, Helvetica, sans-serif;\n",
  "  color: var(--lbp-text, #f3f6f8);\n",
  "}\n",
  "\n",
  ".lbp-pmp.is-open {\n",
  "  pointer-events: auto;\n",
  "  opacity: 1;\n",
  "  transform: none;\n",
  "}\n",
  "\n",
  ".lbp-pmp.is-leaving {\n",
  "  pointer-events: none;\n",
  "  opacity: 0;\n",
  "  transform: translateY(8px);\n",
  "  transition:\n",
  "    opacity 0.16s ease,\n",
  "    transform 0.16s ease;\n",
  "}\n",
  "\n",
  ".lbp-pmp__card {\n",
  "  overflow: hidden;\n",
  "  border-radius: 4px;\n",
  "  background: #2c3440;\n",
  "  border: 1px solid #445566;\n",
  "  box-shadow: 0 18px 50px rgba(0, 0, 0, 0.72);\n",
  "}\n",
  "\n",
  ".lbp-pmp__body {\n",
  "  padding: 14px 14px 12px;\n",
  "  display: flex;\n",
  "  flex-direction: column;\n",
  "  gap: 12px;\n",
  "}\n",
  "\n",
  ".lbp-pmp__hero {\n",
  "  display: grid;\n",
  "  grid-template-columns: 56px minmax(0, 1fr);\n",
  "  gap: 12px;\n",
  "  align-items: start;\n",
  "}\n",
  "\n",
  ".lbp-pmp__portrait-link {\n",
  "  display: block;\n",
  "  text-decoration: none;\n",
  "  border-radius: 3px;\n",
  "}\n",
  "\n",
  ".lbp-pmp__portrait-link:focus-visible {\n",
  "  outline: 2px solid rgba(64, 188, 244, 0.55);\n",
  "  outline-offset: 2px;\n",
  "}\n",
  "\n",
  ".lbp-pmp__portrait {\n",
  "  display: block;\n",
  "  width: 56px;\n",
  "  aspect-ratio: 2 / 3;\n",
  "  border-radius: 3px;\n",
  "  overflow: hidden;\n",
  "  background: #1d2329;\n",
  "  border: 1px solid #3d4854;\n",
  "}\n",
  "\n",
  ".lbp-pmp__portrait img {\n",
  "  display: block;\n",
  "  width: 100%;\n",
  "  height: 100%;\n",
  "  object-fit: cover;\n",
  "}\n",
  "\n",
  ".lbp-pmp__portrait-ph {\n",
  "  display: block;\n",
  "  width: 100%;\n",
  "  height: 100%;\n",
  "  background:\n",
  "    radial-gradient(circle at 50% 34%, #445060 0 15%, transparent 16%),\n",
  "    radial-gradient(ellipse at 50% 105%, #445060 0 42%, transparent 43%),\n",
  "    #242b33;\n",
  "}\n",
  "\n",
  ".lbp-pmp__hero-meta {\n",
  "  min-width: 0;\n",
  "  display: flex;\n",
  "  flex-direction: column;\n",
  "  gap: 4px;\n",
  "  padding-top: 2px;\n",
  "}\n",
  "\n",
  ".lbp-pmp__name {\n",
  "  color: #fff;\n",
  "  font-size: 15px;\n",
  "  font-weight: 700;\n",
  "  letter-spacing: -0.015em;\n",
  "  line-height: 1.2;\n",
  "  text-decoration: none;\n",
  "  display: -webkit-box;\n",
  "  -webkit-line-clamp: 2;\n",
  "  -webkit-box-orient: vertical;\n",
  "  overflow: hidden;\n",
  "}\n",
  "\n",
  ".lbp-pmp__name--skel {\n",
  "  display: flex;\n",
  "  flex-direction: column;\n",
  "  gap: 5px;\n",
  "  -webkit-line-clamp: unset;\n",
  "  width: 100%;\n",
  "}\n",
  "\n",
  ".lbp-pmp__name:hover,\n",
  ".lbp-pmp__name:focus-visible {\n",
  "  color: var(--lbp-blue, #40bcf4);\n",
  "  outline: none;\n",
  "}\n",
  "\n",
  ".lbp-pmp__bio {\n",
  "  margin: 0;\n",
  "  color: #c8d4dc;\n",
  "  font-size: 12px;\n",
  "  line-height: 1.45;\n",
  "  display: -webkit-box;\n",
  "  -webkit-line-clamp: 3;\n",
  "  -webkit-box-orient: vertical;\n",
  "  overflow: hidden;\n",
  "}\n",
  "\n",
  ".lbp-pmp__section {\n",
  "  min-width: 0;\n",
  "}\n",
  "\n",
  ".lbp-pmp__progress {\n",
  "  display: flex;\n",
  "  flex-direction: column;\n",
  "  gap: 5px;\n",
  "}\n",
  "\n",
  ".lbp-pmp__progress-head {\n",
  "  display: flex;\n",
  "  align-items: baseline;\n",
  "  justify-content: space-between;\n",
  "  gap: 8px;\n",
  "  min-width: 0;\n",
  "}\n",
  "\n",
  ".lbp-pmp__progress-label {\n",
  "  color: #9ab;\n",
  "  font-size: 11px;\n",
  "  font-weight: 600;\n",
  "  font-variant-numeric: tabular-nums;\n",
  "  line-height: 1.3;\n",
  "}\n",
  "\n",
  ".lbp-pmp__progress-percent {\n",
  "  flex: 0 0 auto;\n",
  "  color: #789;\n",
  "  font-size: 10px;\n",
  "  font-weight: 700;\n",
  "  font-variant-numeric: tabular-nums;\n",
  "}\n",
  "\n",
  ".lbp-pmp__progress-bar {\n",
  "  position: relative;\n",
  "  height: 6px;\n",
  "  overflow: hidden;\n",
  "  border-radius: 2px;\n",
  "  background: #1d2329;\n",
  "  border: 1px solid #3d4854;\n",
  "}\n",
  "\n",
  ".lbp-pmp__progress-fill {\n",
  "  display: block;\n",
  "  height: 100%;\n",
  "  border-radius: 1px;\n",
  "  background: var(--lbp-green, #00e054);\n",
  "  transition: width 0.2s ease;\n",
  "}\n",
  "\n",
  ".lbp-pmp__section-title {\n",
  "  display: block;\n",
  "  margin: 0 0 8px;\n",
  "  padding-bottom: 4px;\n",
  "  border-bottom: 1px solid #456;\n",
  "  color: #789;\n",
  "  font-size: 10px;\n",
  "  font-weight: 800;\n",
  "  letter-spacing: 0.1em;\n",
  "  line-height: 1.2;\n",
  "  text-transform: uppercase;\n",
  "  text-decoration: none;\n",
  "}\n",
  "\n",
  "a.lbp-pmp__section-title:hover,\n",
  "a.lbp-pmp__section-title:focus-visible {\n",
  "  color: var(--lbp-blue, #40bcf4);\n",
  "  outline: none;\n",
  "}\n",
  "\n",
  ".lbp-pmp__poster-row {\n",
  "  display: grid;\n",
  "  grid-template-columns: repeat(4, minmax(0, 1fr));\n",
  "  gap: 8px;\n",
  "}\n",
  "\n",
  ".lbp-pmp__poster {\n",
  "  display: block;\n",
  "  min-width: 0;\n",
  "  text-decoration: none;\n",
  "  color: inherit;\n",
  "}\n",
  "\n",
  ".lbp-pmp__poster:focus-visible {\n",
  "  outline: none;\n",
  "}\n",
  "\n",
  ".lbp-pmp__poster:focus-visible .lbp-pmp__poster-frame {\n",
  "  outline: 2px solid rgba(64, 188, 244, 0.55);\n",
  "  outline-offset: 1px;\n",
  "}\n",
  "\n",
  ".lbp-pmp__poster-frame {\n",
  "  display: block;\n",
  "  aspect-ratio: 2 / 3;\n",
  "  border-radius: 3px;\n",
  "  overflow: hidden;\n",
  "  background: #1d2329;\n",
  "  border: 1px solid #3d4854;\n",
  "  transition: border-color 0.15s ease;\n",
  "}\n",
  "\n",
  ".lbp-pmp__poster:hover .lbp-pmp__poster-frame {\n",
  "  border-color: #678;\n",
  "}\n",
  "\n",
  ".lbp-pmp__poster-frame img,\n",
  ".lbp-pmp__poster-ph {\n",
  "  display: block;\n",
  "  width: 100%;\n",
  "  height: 100%;\n",
  "  object-fit: cover;\n",
  "}\n",
  "\n",
  ".lbp-pmp__poster-ph {\n",
  "  background: #242b33;\n",
  "}\n",
  "\n",
  ".lbp-pmp__poster.is-skeleton {\n",
  "  pointer-events: none;\n",
  "}\n",
  "\n",
  ".lbp-pmp__status {\n",
  "  color: #9ab;\n",
  "  font-size: 12px;\n",
  "}\n",
  "\n",
  ".lbp-pmp__footer {\n",
  "  display: flex;\n",
  "  justify-content: stretch;\n",
  "  gap: 8px;\n",
  "  padding: 10px 12px;\n",
  "  background: #242b33;\n",
  "  border-top: 1px solid #456;\n",
  "}\n",
  "\n",
  ".lbp-pmp__cta {\n",
  "  display: flex;\n",
  "  flex: 1 1 auto;\n",
  "  align-items: center;\n",
  "  justify-content: center;\n",
  "  width: 100%;\n",
  "  box-sizing: border-box;\n",
  "  text-align: center;\n",
  "  text-decoration: none;\n",
  "}\n",
  "\n",
  ".lbp-pmp__cta:focus-visible {\n",
  "  outline: 2px solid rgba(64, 188, 244, 0.55);\n",
  "  outline-offset: 2px;\n",
  "}\n",
  "\n",
  ".lbp-pmp__bone {\n",
  "  display: inline-block;\n",
  "  border-radius: 3px;\n",
  "  background: linear-gradient(90deg, #242b33 0%, #303840 50%, #242b33 100%);\n",
  "  background-size: 200% 100%;\n",
  "  animation: lbp-pmp-shimmer 1.1s ease-in-out infinite;\n",
  "}\n",
  "\n",
  ".lbp-pmp__bone--portrait {\n",
  "  display: block;\n",
  "  width: 100%;\n",
  "  height: 100%;\n",
  "  border-radius: 0;\n",
  "  background: linear-gradient(90deg, #1d2329 0%, #2c3540 50%, #1d2329 100%);\n",
  "  background-size: 200% 100%;\n",
  "}\n",
  "\n",
  ".lbp-pmp__bone--title {\n",
  "  width: 72%;\n",
  "  height: 12px;\n",
  "}\n",
  "\n",
  ".lbp-pmp__bone--title-2 {\n",
  "  width: 46%;\n",
  "  height: 12px;\n",
  "}\n",
  "\n",
  ".lbp-pmp__bone--bio {\n",
  "  display: block;\n",
  "  width: 100%;\n",
  "  height: 10px;\n",
  "  margin-bottom: 6px;\n",
  "}\n",
  "\n",
  ".lbp-pmp__bone--bio-2 {\n",
  "  display: block;\n",
  "  width: 74%;\n",
  "  height: 10px;\n",
  "}\n",
  "\n",
  ".lbp-pmp__bone--progress-label {\n",
  "  width: 42%;\n",
  "  height: 10px;\n",
  "}\n",
  "\n",
  ".lbp-pmp__bone--progress-fill {\n",
  "  display: block;\n",
  "  width: 55%;\n",
  "  height: 100%;\n",
  "  border-radius: 0;\n",
  "}\n",
  "\n",
  ".lbp-pmp__bone--section-title {\n",
  "  display: block;\n",
  "  width: 36%;\n",
  "  height: 10px;\n",
  "  margin-bottom: 10px;\n",
  "}\n",
  "\n",
  ".lbp-pmp__bone--poster {\n",
  "  display: block;\n",
  "  width: 100%;\n",
  "  height: 100%;\n",
  "  border-radius: 0;\n",
  "}\n",
  "\n",
  "@keyframes lbp-pmp-shimmer {\n",
  "  0% {\n",
  "    background-position: 200% 0;\n",
  "  }\n",
  "  100% {\n",
  "    background-position: -200% 0;\n",
  "  }\n",
  "}\n",
  "\n",
  "@media (prefers-reduced-motion: reduce) {\n",
  "  .lbp-pmp,\n",
  "  .lbp-pmp__bone,\n",
  "  .lbp-pmp__progress-fill,\n",
  "  .lbp-pmp__poster-frame {\n",
  "    animation: none !important;\n",
  "    transition: none !important;\n",
  "    transform: none !important;\n",
  "  }\n",
  "}\n",
  ".lbp-rating {\n",
  "  box-sizing: border-box;\n",
  "  margin: 0 0 28px;\n",
  "  padding: 0;\n",
  "}\n",
  "\n",
  ".lbp-rating__header {\n",
  "  align-items: center;\n",
  "  border-bottom: 1px solid #456;\n",
  "  display: flex;\n",
  "  gap: 7px;\n",
  "  justify-content: space-between;\n",
  "}\n",
  "\n",
  ".lbp-rating__favicon {\n",
  "  display: block;\n",
  "  flex: 0 0 auto;\n",
  "  height: 16px;\n",
  "  margin-bottom: 5px;\n",
  "  object-fit: contain;\n",
  "  width: 16px;\n",
  "}\n",
  "\n",
  ".lbp-rating__header .section-heading {\n",
  "  border-bottom: 0;\n",
  "  flex: 1 1 auto;\n",
  "  margin-bottom: 0;\n",
  "  padding-bottom: 5px;\n",
  "}\n",
  "\n",
  ".lbp-rating__body {\n",
  "  padding-top: 10px;\n",
  "}\n",
  "\n",
  ".lbp-rating__link {\n",
  "  color: inherit;\n",
  "  display: block;\n",
  "  text-decoration: none;\n",
  "}\n",
  "\n",
  ".lbp-rating__score {\n",
  "  align-items: center;\n",
  "  background: #242c34;\n",
  "  border-radius: 3px;\n",
  "  display: grid;\n",
  "  gap: 12px;\n",
  "  grid-template-columns: 58px minmax(0, 1fr);\n",
  "  min-height: 50px;\n",
  "  padding: 8px 10px;\n",
  "  transition: background-color 0.15s ease;\n",
  "}\n",
  "\n",
  ".lbp-rating__score + .lbp-rating__score {\n",
  "  border-top: 1px solid #14181c;\n",
  "}\n",
  "\n",
  ".lbp-rating__link:hover .lbp-rating__score,\n",
  ".lbp-rating__link:focus-visible .lbp-rating__score {\n",
  "  background: #303840;\n",
  "}\n",
  "\n",
  ".lbp-rating__link:focus-visible {\n",
  "  outline: 2px solid var(--lbp-blue);\n",
  "  outline-offset: 2px;\n",
  "}\n",
  "\n",
  ".lbp-rating__value {\n",
  "  color: #fff;\n",
  "  font-size: 20px;\n",
  "  font-variant-numeric: tabular-nums;\n",
  "  font-weight: 700;\n",
  "  letter-spacing: -0.035em;\n",
  "}\n",
  "\n",
  ".lbp-rating__score--critics .lbp-rating__value {\n",
  "  border-left: 3px solid var(--lbp-orange);\n",
  "  padding-left: 8px;\n",
  "}\n",
  "\n",
  ".lbp-rating__score--audience .lbp-rating__value {\n",
  "  border-left: 3px solid var(--lbp-green);\n",
  "  padding-left: 8px;\n",
  "}\n",
  "\n",
  ".lbp-rating__score--metascore .lbp-rating__value,\n",
  ".lbp-rating__score--user-score .lbp-rating__value {\n",
  "  border-left: 3px solid #789;\n",
  "  padding-left: 8px;\n",
  "}\n",
  "\n",
  ".lbp-rating__score--average .lbp-rating__value {\n",
  "  border-left: 3px solid var(--lbp-blue);\n",
  "  padding-left: 8px;\n",
  "}\n",
  "\n",
  ".lbp-rating__score--positive .lbp-rating__value {\n",
  "  border-left-color: var(--lbp-green);\n",
  "}\n",
  "\n",
  ".lbp-rating__score--mixed .lbp-rating__value {\n",
  "  border-left-color: #fc0;\n",
  "}\n",
  "\n",
  ".lbp-rating__score--negative .lbp-rating__value {\n",
  "  border-left-color: #e54b4b;\n",
  "}\n",
  "\n",
  ".lbp-rating__meta {\n",
  "  display: flex;\n",
  "  flex-direction: column;\n",
  "  min-width: 0;\n",
  "}\n",
  "\n",
  ".lbp-rating__meta strong {\n",
  "  color: #c8d4dc;\n",
  "  font-size: 11px;\n",
  "  line-height: 1.25;\n",
  "}\n",
  "\n",
  ".lbp-rating__meta small {\n",
  "  color: #789;\n",
  "  font-size: 10px;\n",
  "  line-height: 1.3;\n",
  "  margin-top: 2px;\n",
  "}\n",
  "\n",
  ".lbp-rating__body.is-loading {\n",
  "  cursor: progress;\n",
  "}\n",
  "\n",
  ".lbp-rating__skeleton {\n",
  "  pointer-events: none;\n",
  "}\n",
  "\n",
  ".lbp-rating__skeleton-value,\n",
  ".lbp-rating__skeleton-copy span {\n",
  "  animation: lbp-shimmer 1.25s ease-in-out infinite;\n",
  "  background: linear-gradient(90deg, #303943 20%, #3d4853 50%, #303943 80%);\n",
  "  background-size: 220% 100%;\n",
  "  border-radius: 2px;\n",
  "  display: block;\n",
  "}\n",
  "\n",
  ".lbp-rating__skeleton-value {\n",
  "  border-left: 3px solid #3d4853;\n",
  "  height: 20px;\n",
  "  margin-left: 0;\n",
  "  width: 45px;\n",
  "}\n",
  "\n",
  ".lbp-rating__skeleton-copy {\n",
  "  display: grid;\n",
  "  gap: 7px;\n",
  "}\n",
  "\n",
  ".lbp-rating__skeleton-copy span:first-child {\n",
  "  height: 9px;\n",
  "  width: min(110px, 72%);\n",
  "}\n",
  "\n",
  ".lbp-rating__skeleton-copy span:last-child {\n",
  "  height: 7px;\n",
  "  width: min(76px, 50%);\n",
  "}\n",
  "\n",
  ".lbp-rating__body.is-empty {\n",
  "  color: #789;\n",
  "  font-size: 11px;\n",
  "  line-height: 1.45;\n",
  "}\n",
  "\n",
  "@keyframes lbp-shimmer {\n",
  "  from { background-position: 100% 0; }\n",
  "  to { background-position: -100% 0; }\n",
  "}\n",
  "/* Docked settings rail, controls, search, cache, About, and confirmations. */\n",
  "\n",
  "/* ── Docked page geometry ─────────────────────────────────────────────── */\n",
  "\n",
  ".lbp-settings-dock {\n",
  "  inset: 0;\n",
  "  pointer-events: none;\n",
  "  position: fixed;\n",
  "  z-index: 2147483000;\n",
  "}\n",
  "\n",
  "html.lbp-settings-docked body {\n",
  "  box-sizing: border-box !important;\n",
  "  padding-right: var(--lbp-settings-dock, 0px) !important;\n",
  "  transition: padding-right 280ms cubic-bezier(0.22, 0.61, 0.36, 1);\n",
  "}\n",
  "\n",
  "/* Letterboxd's desktop canvas is a fixed 950px column; let it fit the page\n",
  "   that remains beside the rail instead of overflowing under it. */\n",
  "html.lbp-settings-docked .content-wrap:not(.-col14) {\n",
  "  box-sizing: border-box;\n",
  "  max-width: 950px;\n",
  "  min-width: 0 !important;\n",
  "  width: auto !important;\n",
  "}\n",
  "\n",
  "html.lbp-settings-docked .content-wrap.-col14 {\n",
  "  box-sizing: border-box;\n",
  "  max-width: 1120px;\n",
  "  min-width: 0 !important;\n",
  "  width: auto !important;\n",
  "}\n",
  "\n",
  "html.lbp-settings-docked .site-header section {\n",
  "  box-sizing: border-box;\n",
  "  max-width: 950px;\n",
  "  min-width: 0;\n",
  "  width: auto !important;\n",
  "}\n",
  "\n",
  "html.lbp-settings-docked .lbp-toast-host[data-position='top-right'],\n",
  "html.lbp-settings-docked .lbp-toast-host[data-position='bottom-right'] {\n",
  "  right: calc(12px + var(--lbp-settings-dock, 0px)) !important;\n",
  "}\n",
  "\n",
  "html.lbp-settings-resizing,\n",
  "html.lbp-settings-resizing * {\n",
  "  cursor: col-resize !important;\n",
  "  transition: none !important;\n",
  "  user-select: none !important;\n",
  "}\n",
  "\n",
  "html.lbp-settings-full,\n",
  "html.lbp-settings-full body {\n",
  "  overflow-x: hidden !important;\n",
  "}\n",
  "\n",
  "/* ── Rail shell ───────────────────────────────────────────────────────── */\n",
  "\n",
  ".lbp-settings {\n",
  "  background: #2c3440;\n",
  "  border-left: 1px solid #445566;\n",
  "  box-shadow: -12px 0 32px rgba(0, 0, 0, 0.34);\n",
  "  box-sizing: border-box;\n",
  "  color: var(--lbp-text);\n",
  "  color-scheme: dark;\n",
  "  display: flex;\n",
  "  flex-direction: column;\n",
  "  font: 14px/1.45 'Graphik Web', 'GraphikWeb', Arial, Helvetica, sans-serif;\n",
  "  height: 100vh;\n",
  "  height: 100dvh;\n",
  "  max-width: 100vw;\n",
  "  overflow: hidden;\n",
  "  overflow-wrap: anywhere;\n",
  "  overscroll-behavior: contain;\n",
  "  pointer-events: auto;\n",
  "  position: absolute;\n",
  "  right: 0;\n",
  "  top: 0;\n",
  "  touch-action: auto;\n",
  "  transform: translateX(100%);\n",
  "  transition: transform 280ms cubic-bezier(0.22, 0.61, 0.36, 1);\n",
  "  width: var(--lbp-settings-panel, 560px);\n",
  "}\n",
  "\n",
  ".lbp-settings-dock.is-open .lbp-settings {\n",
  "  transform: none;\n",
  "}\n",
  "\n",
  ".lbp-settings-dock.is-closing,\n",
  ".lbp-settings-dock.is-closing * {\n",
  "  pointer-events: none !important;\n",
  "}\n",
  "\n",
  ".lbp-settings-dock.is-closing .lbp-settings {\n",
  "  transform: translateX(100%);\n",
  "}\n",
  "\n",
  ".lbp-settings-dock.is-full .lbp-settings {\n",
  "  border-left: 0;\n",
  "  box-shadow: none;\n",
  "  width: 100%;\n",
  "}\n",
  "\n",
  ".lbp-settings [hidden] {\n",
  "  display: none !important;\n",
  "}\n",
  "\n",
  ".lbp-settings,\n",
  ".lbp-settings * {\n",
  "  scrollbar-color: #556677 #1a2026;\n",
  "  scrollbar-width: thin;\n",
  "}\n",
  "\n",
  ".lbp-settings::-webkit-scrollbar,\n",
  ".lbp-settings *::-webkit-scrollbar {\n",
  "  height: 10px;\n",
  "  width: 10px;\n",
  "}\n",
  "\n",
  ".lbp-settings::-webkit-scrollbar-track,\n",
  ".lbp-settings *::-webkit-scrollbar-track {\n",
  "  background: #1a2026;\n",
  "  border-radius: 999px;\n",
  "}\n",
  "\n",
  ".lbp-settings::-webkit-scrollbar-thumb,\n",
  ".lbp-settings *::-webkit-scrollbar-thumb {\n",
  "  background: #556677;\n",
  "  border: 2px solid #1a2026;\n",
  "  border-radius: 999px;\n",
  "}\n",
  "\n",
  ".lbp-settings::-webkit-scrollbar-thumb:hover,\n",
  ".lbp-settings *::-webkit-scrollbar-thumb:hover {\n",
  "  background: #6a7d90;\n",
  "}\n",
  "\n",
  ".lbp-settings::-webkit-scrollbar-thumb:active,\n",
  ".lbp-settings *::-webkit-scrollbar-thumb:active {\n",
  "  background: #789;\n",
  "}\n",
  "\n",
  ".lbp-settings::-webkit-scrollbar-corner,\n",
  ".lbp-settings *::-webkit-scrollbar-corner {\n",
  "  background: #1a2026;\n",
  "}\n",
  "\n",
  "/* Drag handle on the rail's left edge */\n",
  ".lbp-settings__resizer {\n",
  "  bottom: 0;\n",
  "  cursor: col-resize;\n",
  "  outline: none;\n",
  "  pointer-events: auto;\n",
  "  position: absolute;\n",
  "  right: calc(var(--lbp-settings-panel, 560px) - 3px);\n",
  "  top: 0;\n",
  "  touch-action: none;\n",
  "  width: 6px;\n",
  "  z-index: 2;\n",
  "}\n",
  "\n",
  ".lbp-settings__resizer::after {\n",
  "  background: transparent;\n",
  "  bottom: 0;\n",
  "  content: '';\n",
  "  left: 2px;\n",
  "  position: absolute;\n",
  "  top: 0;\n",
  "  transition: background-color 150ms ease;\n",
  "  width: 2px;\n",
  "}\n",
  "\n",
  ".lbp-settings__resizer:hover::after,\n",
  ".lbp-settings__resizer.is-active::after {\n",
  "  background: var(--lbp-green);\n",
  "}\n",
  "\n",
  ".lbp-settings__resizer:focus-visible::after {\n",
  "  background: var(--lbp-blue);\n",
  "  left: 1px;\n",
  "  width: 4px;\n",
  "}\n",
  "\n",
  ".lbp-settings-dock.is-full .lbp-settings__resizer {\n",
  "  display: none;\n",
  "}\n",
  "\n",
  "/* ── Header ───────────────────────────────────────────────────────────── */\n",
  "\n",
  ".lbp-settings__header {\n",
  "  align-items: center;\n",
  "  background: #14181c;\n",
  "  border-bottom: 1px solid #456;\n",
  "  display: flex;\n",
  "  flex: 0 0 auto;\n",
  "  gap: 10px;\n",
  "  min-height: 60px;\n",
  "  padding: 12px 12px 12px 16px;\n",
  "  position: relative;\n",
  "}\n",
  "\n",
  ".lbp-settings__heading {\n",
  "  align-items: center;\n",
  "  display: flex;\n",
  "  flex: 0 0 auto;\n",
  "  gap: 8px;\n",
  "  min-width: 0;\n",
  "}\n",
  "\n",
  ".lbp-settings__title {\n",
  "  color: #fff;\n",
  "  font-size: 14px;\n",
  "  font-weight: 700;\n",
  "  letter-spacing: -0.015em;\n",
  "  line-height: 1.2;\n",
  "  margin: 0;\n",
  "  white-space: nowrap;\n",
  "}\n",
  "\n",
  ".lbp-settings__ver {\n",
  "  color: #789;\n",
  "  font-size: 10px;\n",
  "  font-variant-numeric: tabular-nums;\n",
  "  font-weight: 600;\n",
  "  white-space: nowrap;\n",
  "}\n",
  "\n",
  ".lbp-settings__search {\n",
  "  flex: 1 1 auto;\n",
  "  min-width: 0;\n",
  "}\n",
  "\n",
  ".lbp-search {\n",
  "  align-items: center;\n",
  "  display: flex;\n",
  "  position: relative;\n",
  "}\n",
  "\n",
  ".lbp-search__icon {\n",
  "  color: #789;\n",
  "  display: flex;\n",
  "  left: 9px;\n",
  "  pointer-events: none;\n",
  "  position: absolute;\n",
  "}\n",
  "\n",
  ".lbp-search__input {\n",
  "  background: #242b33;\n",
  "  border: 1px solid #3d4854;\n",
  "  border-radius: 3px;\n",
  "  box-sizing: border-box;\n",
  "  color: #fff;\n",
  "  font: inherit;\n",
  "  font-size: 12px;\n",
  "  height: 34px;\n",
  "  padding: 0 32px 0 31px;\n",
  "  transition: border-color 0.15s ease, box-shadow 0.15s ease;\n",
  "  width: 100%;\n",
  "}\n",
  "\n",
  ".lbp-search__input::placeholder {\n",
  "  color: #789;\n",
  "}\n",
  "\n",
  ".lbp-search__input:hover {\n",
  "  border-color: #546270;\n",
  "}\n",
  "\n",
  ".lbp-search__input:focus {\n",
  "  border-color: var(--lbp-blue);\n",
  "  box-shadow: 0 0 0 3px rgba(64, 188, 244, 0.12);\n",
  "  outline: none;\n",
  "}\n",
  "\n",
  ".lbp-search__clear {\n",
  "  align-items: center;\n",
  "  appearance: none;\n",
  "  background: transparent;\n",
  "  border: 0;\n",
  "  border-radius: 3px;\n",
  "  color: #9ab;\n",
  "  cursor: pointer;\n",
  "  display: flex;\n",
  "  height: 26px;\n",
  "  justify-content: center;\n",
  "  padding: 0;\n",
  "  position: absolute;\n",
  "  right: 4px;\n",
  "  width: 26px;\n",
  "}\n",
  "\n",
  ".lbp-search__clear:hover {\n",
  "  background: rgba(255, 255, 255, 0.07);\n",
  "  color: #fff;\n",
  "}\n",
  "\n",
  ".lbp-search__clear:focus-visible {\n",
  "  outline: 2px solid var(--lbp-blue);\n",
  "  outline-offset: -1px;\n",
  "}\n",
  "\n",
  ".lbp-settings__close {\n",
  "  align-items: center;\n",
  "  appearance: none;\n",
  "  background: transparent;\n",
  "  border: 0;\n",
  "  border-radius: 3px;\n",
  "  color: var(--lbp-muted);\n",
  "  cursor: pointer;\n",
  "  display: flex;\n",
  "  flex: 0 0 auto;\n",
  "  height: 34px;\n",
  "  justify-content: center;\n",
  "  padding: 0;\n",
  "  transition: background-color 0.15s ease, color 0.15s ease;\n",
  "  width: 34px;\n",
  "}\n",
  "\n",
  ".lbp-settings__close:hover {\n",
  "  background: rgba(255, 255, 255, 0.06);\n",
  "  color: #fff;\n",
  "}\n",
  "\n",
  ".lbp-settings__close:focus-visible {\n",
  "  background: rgba(255, 255, 255, 0.06);\n",
  "  color: #fff;\n",
  "  outline: 2px solid rgba(64, 188, 244, 0.55);\n",
  "}\n",
  "\n",
  "/* ── Main split: vertical tab rail + content ──────────────────────────── */\n",
  "\n",
  ".lbp-settings__main {\n",
  "  display: flex;\n",
  "  flex: 1 1 auto;\n",
  "  min-height: 0;\n",
  "  min-width: 0;\n",
  "}\n",
  "\n",
  ".lbp-settings__tabs {\n",
  "  background: #242b33;\n",
  "  border-right: 1px solid #456;\n",
  "  box-sizing: border-box;\n",
  "  display: flex;\n",
  "  flex: 0 0 auto;\n",
  "  flex-direction: column;\n",
  "  gap: 2px;\n",
  "  overflow-x: hidden;\n",
  "  overflow-y: auto;\n",
  "  padding: 10px 8px;\n",
  "  position: relative;\n",
  "  width: 148px;\n",
  "}\n",
  "\n",
  ".lbp-settings__tab-ink {\n",
  "  background: #37414c;\n",
  "  border-radius: 3px;\n",
  "  box-shadow: inset 3px 0 0 var(--lbp-green);\n",
  "  height: 38px;\n",
  "  left: 8px;\n",
  "  pointer-events: none;\n",
  "  position: absolute;\n",
  "  right: 8px;\n",
  "  top: 0;\n",
  "  transition: height 0.2s ease, transform 0.2s ease;\n",
  "  z-index: 0;\n",
  "}\n",
  "\n",
  ".lbp-settings__tab {\n",
  "  align-items: center;\n",
  "  appearance: none;\n",
  "  background: transparent;\n",
  "  border: 0;\n",
  "  border-radius: 3px;\n",
  "  color: var(--lbp-muted);\n",
  "  cursor: pointer;\n",
  "  display: flex;\n",
  "  flex: 0 0 auto;\n",
  "  font: inherit;\n",
  "  font-size: 12px;\n",
  "  font-weight: 700;\n",
  "  gap: 8px;\n",
  "  min-height: 38px;\n",
  "  padding: 8px 9px;\n",
  "  position: relative;\n",
  "  text-align: left;\n",
  "  transition: color 0.15s ease;\n",
  "  width: 100%;\n",
  "  z-index: 1;\n",
  "}\n",
  "\n",
  ".lbp-settings__tab:hover {\n",
  "  color: #fff;\n",
  "}\n",
  "\n",
  ".lbp-settings__tab.is-active {\n",
  "  color: #fff;\n",
  "}\n",
  "\n",
  ".lbp-settings__tab:focus-visible {\n",
  "  outline: 2px solid var(--lbp-blue);\n",
  "  outline-offset: -2px;\n",
  "}\n",
  "\n",
  ".lbp-settings__tab-icon {\n",
  "  align-items: center;\n",
  "  display: inline-flex;\n",
  "  flex: 0 0 auto;\n",
  "  height: 20px;\n",
  "  justify-content: center;\n",
  "  width: 20px;\n",
  "}\n",
  "\n",
  ".lbp-settings__tab-label {\n",
  "  flex: 1 1 auto;\n",
  "  min-width: 0;\n",
  "  overflow: hidden;\n",
  "  text-overflow: ellipsis;\n",
  "  white-space: nowrap;\n",
  "}\n",
  "\n",
  ".lbp-settings__tab-badge {\n",
  "  align-items: center;\n",
  "  background: #3a4652;\n",
  "  border-radius: 999px;\n",
  "  color: #b7c4cf;\n",
  "  display: inline-flex;\n",
  "  flex: 0 0 auto;\n",
  "  font-size: 9px;\n",
  "  font-variant-numeric: tabular-nums;\n",
  "  justify-content: center;\n",
  "  min-width: 17px;\n",
  "  padding: 1px 5px;\n",
  "}\n",
  "\n",
  ".lbp-settings-dock.is-compact .lbp-settings__tabs {\n",
  "  align-items: center;\n",
  "  padding: 10px 6px;\n",
  "  width: 56px;\n",
  "}\n",
  "\n",
  ".lbp-settings-dock.is-compact .lbp-settings__tab-ink {\n",
  "  left: 6px;\n",
  "  right: 6px;\n",
  "}\n",
  "\n",
  ".lbp-settings-dock.is-compact .lbp-settings__tab {\n",
  "  gap: 0;\n",
  "  justify-content: center;\n",
  "  padding: 9px 6px;\n",
  "}\n",
  "\n",
  ".lbp-settings-dock.is-compact .lbp-settings__tab-label {\n",
  "  border: 0;\n",
  "  clip: rect(0 0 0 0);\n",
  "  height: 1px;\n",
  "  margin: -1px;\n",
  "  overflow: hidden;\n",
  "  padding: 0;\n",
  "  position: absolute;\n",
  "  white-space: nowrap;\n",
  "  width: 1px;\n",
  "}\n",
  "\n",
  ".lbp-settings-dock.is-compact .lbp-settings__ver {\n",
  "  display: none;\n",
  "}\n",
  "\n",
  ".lbp-settings__content {\n",
  "  background: #2c3440;\n",
  "  display: flex;\n",
  "  flex: 1 1 auto;\n",
  "  flex-direction: column;\n",
  "  min-height: 0;\n",
  "  min-width: 0;\n",
  "}\n",
  "\n",
  ".lbp-settings__content-head {\n",
  "  align-items: center;\n",
  "  border-bottom: 1px solid #3d4854;\n",
  "  display: flex;\n",
  "  flex: 0 0 auto;\n",
  "  gap: 8px;\n",
  "  justify-content: space-between;\n",
  "  padding: 13px 16px 11px;\n",
  "}\n",
  "\n",
  ".lbp-settings__tab-title {\n",
  "  color: #fff;\n",
  "  font-size: 16px;\n",
  "  font-weight: 700;\n",
  "  letter-spacing: -0.02em;\n",
  "  line-height: 1.2;\n",
  "  margin: 0;\n",
  "}\n",
  "\n",
  ".lbp-settings__content-head .lbp-settings__tab-badge {\n",
  "  padding: 2px 7px;\n",
  "}\n",
  "\n",
  ".lbp-settings__body {\n",
  "  flex: 1 1 auto;\n",
  "  min-height: 0;\n",
  "  overflow: auto;\n",
  "  padding: 16px 16px 20px;\n",
  "}\n",
  "\n",
  ".lbp-settings-dock.is-searching .lbp-settings__content-head,\n",
  ".lbp-settings-dock.is-searching .lbp-settings__panels {\n",
  "  display: none;\n",
  "}\n",
  "\n",
  ".lbp-settings-dock.is-searching .lbp-settings__body {\n",
  "  padding-top: 12px;\n",
  "}\n",
  "\n",
  "/* ── Footer actions ───────────────────────────────────────────────────── */\n",
  "\n",
  ".lbp-settings__actions {\n",
  "  background: #242b33;\n",
  "  border-top: 1px solid #456;\n",
  "  display: flex;\n",
  "  flex: 0 0 auto;\n",
  "  flex-direction: column;\n",
  "  gap: 8px;\n",
  "  padding: 10px 14px;\n",
  "}\n",
  "\n",
  ".lbp-settings__status {\n",
  "  align-items: center;\n",
  "  align-self: flex-start;\n",
  "  color: var(--lbp-green);\n",
  "  display: inline-flex;\n",
  "  font-size: 10px;\n",
  "  font-weight: 800;\n",
  "  gap: 6px;\n",
  "  letter-spacing: 0.06em;\n",
  "  text-transform: uppercase;\n",
  "}\n",
  "\n",
  ".lbp-settings__status-dot {\n",
  "  background: var(--lbp-green);\n",
  "  border-radius: 50%;\n",
  "  box-shadow: 0 0 0 3px rgba(0, 224, 84, 0.14);\n",
  "  display: inline-block;\n",
  "  flex: none;\n",
  "  height: 6px;\n",
  "  width: 6px;\n",
  "}\n",
  "\n",
  ".lbp-settings__actions-row {\n",
  "  align-items: center;\n",
  "  display: flex;\n",
  "  flex-wrap: wrap;\n",
  "  gap: 8px;\n",
  "}\n",
  "\n",
  ".lbp-settings__spacer {\n",
  "  flex: 1 1 auto;\n",
  "}\n",
  "\n",
  ".lbp-btn {\n",
  "  appearance: none;\n",
  "  background: #37414c;\n",
  "  border: 1px solid #456;\n",
  "  border-radius: 3px;\n",
  "  color: #c8d4dc;\n",
  "  cursor: pointer;\n",
  "  font: inherit;\n",
  "  font-size: 12px;\n",
  "  font-weight: 700;\n",
  "  min-height: 34px;\n",
  "  padding: 8px 13px;\n",
  "  transition:\n",
  "    background-color 0.15s ease,\n",
  "    border-color 0.15s ease,\n",
  "    color 0.15s ease,\n",
  "    transform 0.1s ease;\n",
  "}\n",
  "\n",
  ".lbp-btn:hover {\n",
  "  background: #45515d;\n",
  "  border-color: #607080;\n",
  "  color: #fff;\n",
  "}\n",
  "\n",
  ".lbp-btn:focus-visible {\n",
  "  border-color: #607080;\n",
  "  color: #fff;\n",
  "  outline: 2px solid var(--lbp-blue);\n",
  "  outline-offset: 2px;\n",
  "}\n",
  "\n",
  ".lbp-btn:active {\n",
  "  transform: translateY(1px);\n",
  "}\n",
  "\n",
  ".lbp-btn:disabled {\n",
  "  cursor: not-allowed;\n",
  "  opacity: 0.5;\n",
  "}\n",
  "\n",
  ".lbp-btn--ghost {\n",
  "  background: transparent;\n",
  "  border-color: transparent;\n",
  "  color: #9ab;\n",
  "}\n",
  "\n",
  ".lbp-btn--ghost:hover,\n",
  ".lbp-btn--ghost:focus-visible {\n",
  "  background: rgba(255, 255, 255, 0.05);\n",
  "  border-color: #456;\n",
  "  color: #fff;\n",
  "}\n",
  "\n",
  ".lbp-btn--tonal {\n",
  "  background: #37414c;\n",
  "  border-color: #456;\n",
  "  color: #c8d4dc;\n",
  "}\n",
  "\n",
  ".lbp-btn--primary {\n",
  "  background: var(--lbp-green);\n",
  "  border-color: transparent;\n",
  "  color: #07160c;\n",
  "}\n",
  "\n",
  ".lbp-btn--primary:hover,\n",
  ".lbp-btn--primary:focus-visible {\n",
  "  background: #23eb69;\n",
  "  border-color: transparent;\n",
  "  color: #07160c;\n",
  "}\n",
  "\n",
  ".lbp-btn--danger {\n",
  "  background: #e54b4b;\n",
  "  border-color: transparent;\n",
  "  color: #fff;\n",
  "}\n",
  "\n",
  ".lbp-btn--danger:hover,\n",
  ".lbp-btn--danger:focus-visible {\n",
  "  background: #ef5c5c;\n",
  "  border-color: transparent;\n",
  "  color: #fff;\n",
  "}\n",
  "\n",
  ".lbp-settings-dock.is-full .lbp-settings__close {\n",
  "  height: 44px;\n",
  "  width: 44px;\n",
  "}\n",
  "\n",
  ".lbp-settings-dock.is-full .lbp-settings__actions-row {\n",
  "  gap: 10px;\n",
  "}\n",
  "\n",
  ".lbp-settings-dock.is-full .lbp-settings__actions-row > .lbp-btn--ghost {\n",
  "  flex: 1 1 100%;\n",
  "  min-height: 44px;\n",
  "}\n",
  "\n",
  ".lbp-settings-dock.is-full .lbp-settings__actions-row > .lbp-btn--tonal,\n",
  ".lbp-settings-dock.is-full .lbp-settings__actions-row > .lbp-btn--primary {\n",
  "  flex: 1 1 0;\n",
  "  min-height: 44px;\n",
  "}\n",
  "\n",
  ".lbp-settings-dock.is-full .lbp-settings__spacer {\n",
  "  display: none;\n",
  "}\n",
  "\n",
  "/* ── Search hits ──────────────────────────────────────────────────────── */\n",
  "\n",
  ".lbp-hits {\n",
  "  display: flex;\n",
  "  flex-direction: column;\n",
  "  gap: 4px;\n",
  "}\n",
  "\n",
  ".lbp-hit {\n",
  "  appearance: none;\n",
  "  background: #242b33;\n",
  "  border: 1px solid #3d4854;\n",
  "  border-radius: 3px;\n",
  "  color: inherit;\n",
  "  cursor: pointer;\n",
  "  display: flex;\n",
  "  flex-direction: column;\n",
  "  font: inherit;\n",
  "  gap: 2px;\n",
  "  padding: 10px 11px;\n",
  "  text-align: left;\n",
  "  transition: background-color 0.12s ease, border-color 0.12s ease;\n",
  "  width: 100%;\n",
  "}\n",
  "\n",
  ".lbp-hit:hover,\n",
  ".lbp-hit.is-active {\n",
  "  background: #303840;\n",
  "  border-color: #52606d;\n",
  "}\n",
  "\n",
  ".lbp-hit:focus-visible {\n",
  "  outline: 2px solid var(--lbp-blue);\n",
  "  outline-offset: -2px;\n",
  "}\n",
  "\n",
  ".lbp-hit__title {\n",
  "  color: #fff;\n",
  "  font-size: 12.5px;\n",
  "  font-weight: 700;\n",
  "  line-height: 1.35;\n",
  "}\n",
  "\n",
  ".lbp-hit__crumb {\n",
  "  color: #789;\n",
  "  font-size: 10px;\n",
  "  font-weight: 600;\n",
  "  line-height: 1.3;\n",
  "}\n",
  "\n",
  ".lbp-hit__hint {\n",
  "  color: #9ab;\n",
  "  font-size: 11px;\n",
  "  line-height: 1.4;\n",
  "}\n",
  "\n",
  ".lbp-hit mark {\n",
  "  background: rgba(0, 224, 84, 0.18);\n",
  "  border-radius: 2px;\n",
  "  color: #e6fff0;\n",
  "  padding: 0 1px;\n",
  "}\n",
  "\n",
  ".lbp-hits__empty {\n",
  "  align-items: center;\n",
  "  display: flex;\n",
  "  flex-direction: column;\n",
  "  gap: 4px;\n",
  "  padding: 26px 14px;\n",
  "  text-align: center;\n",
  "}\n",
  "\n",
  ".lbp-hits__empty-icon {\n",
  "  color: #678;\n",
  "  display: flex;\n",
  "  margin-bottom: 4px;\n",
  "}\n",
  "\n",
  ".lbp-hits__empty-title {\n",
  "  color: #fff;\n",
  "  font-size: 13px;\n",
  "  font-weight: 700;\n",
  "  margin: 0;\n",
  "}\n",
  "\n",
  ".lbp-hits__empty-hint {\n",
  "  color: #9ab;\n",
  "  font-size: 11.5px;\n",
  "  line-height: 1.45;\n",
  "  margin: 0 0 10px;\n",
  "  max-width: 260px;\n",
  "}\n",
  "\n",
  "/* ── Settings sections and lists ──────────────────────────────────────── */\n",
  "\n",
  ".lbp-settings h3,\n",
  ".lbp-settings p {\n",
  "  margin-top: 0;\n",
  "}\n",
  "\n",
  ".lbp-settings-section {\n",
  "  margin: 0 0 24px;\n",
  "}\n",
  "\n",
  ".lbp-settings-section:last-child {\n",
  "  margin-bottom: 0;\n",
  "}\n",
  "\n",
  ".lbp-settings-section + .lbp-settings-section {\n",
  "  border-top: 1px solid #456;\n",
  "  margin-top: 4px;\n",
  "  padding-top: 20px;\n",
  "}\n",
  "\n",
  ".lbp-settings-section__head {\n",
  "  margin: 0 0 12px;\n",
  "}\n",
  "\n",
  ".lbp-settings__kicker {\n",
  "  color: var(--lbp-green);\n",
  "  display: block;\n",
  "  font-size: 10px;\n",
  "  font-weight: 800;\n",
  "  letter-spacing: 0.14em;\n",
  "  margin: 0;\n",
  "  text-transform: uppercase;\n",
  "}\n",
  "\n",
  ".lbp-settings-group {\n",
  "  margin: 0 0 20px;\n",
  "}\n",
  "\n",
  ".lbp-settings-group:last-child {\n",
  "  margin-bottom: 0;\n",
  "}\n",
  "\n",
  ".lbp-settings-group__head {\n",
  "  margin: 0 0 9px;\n",
  "}\n",
  "\n",
  ".lbp-settings-group__head h3 {\n",
  "  color: var(--lbp-muted);\n",
  "  font-size: 11px;\n",
  "  font-weight: 800;\n",
  "  letter-spacing: 0.1em;\n",
  "  margin: 0;\n",
  "  text-transform: uppercase;\n",
  "}\n",
  "\n",
  ".lbp-settings__intro {\n",
  "  color: var(--lbp-muted);\n",
  "  font-size: 12px;\n",
  "  line-height: 1.5;\n",
  "  margin: 5px 0 0;\n",
  "  max-width: 540px;\n",
  "}\n",
  "\n",
  ".lbp-settings-list {\n",
  "  background: #242b33;\n",
  "  border: 1px solid #3d4854;\n",
  "  border-radius: 3px;\n",
  "  display: flex;\n",
  "  flex-direction: column;\n",
  "  margin: 0;\n",
  "  overflow: hidden;\n",
  "  padding: 0;\n",
  "}\n",
  "\n",
  ".lbp-settings-list--stack {\n",
  "  gap: 12px;\n",
  "  padding: 14px 16px;\n",
  "}\n",
  "\n",
  ".lbp-settings-list > .lbp-setting-row + .lbp-setting-row,\n",
  ".lbp-settings-list > .lbp-field + .lbp-setting-row,\n",
  ".lbp-settings-list > .lbp-setting-row + .lbp-field,\n",
  ".lbp-settings-list > .lbp-field + .lbp-field {\n",
  "  border-top: 1px solid #3d4854;\n",
  "}\n",
  "\n",
  ".lbp-setting-row {\n",
  "  align-items: center;\n",
  "  cursor: pointer;\n",
  "  display: flex;\n",
  "  gap: 16px;\n",
  "  justify-content: space-between;\n",
  "  padding: 12px 14px;\n",
  "  transition: background-color 0.15s ease, opacity 0.15s ease;\n",
  "}\n",
  "\n",
  ".lbp-setting-row:hover {\n",
  "  background: rgba(255, 255, 255, 0.025);\n",
  "}\n",
  "\n",
  ".lbp-setting-row.is-disabled,\n",
  ".lbp-field.is-disabled {\n",
  "  cursor: not-allowed;\n",
  "  opacity: 0.48;\n",
  "  pointer-events: none;\n",
  "}\n",
  "\n",
  ".lbp-setting-row__copy {\n",
  "  display: flex;\n",
  "  flex-direction: column;\n",
  "  min-width: 0;\n",
  "}\n",
  "\n",
  ".lbp-setting-row strong,\n",
  ".lbp-field > span:first-child {\n",
  "  color: #f3f6f8;\n",
  "  font-size: 13px;\n",
  "  font-weight: 600;\n",
  "  line-height: 1.3;\n",
  "}\n",
  "\n",
  ".lbp-setting-row small,\n",
  ".lbp-field small {\n",
  "  color: var(--lbp-muted);\n",
  "  font-size: 11px;\n",
  "  line-height: 1.4;\n",
  "  margin-top: 3px;\n",
  "}\n",
  "\n",
  ".lbp-field {\n",
  "  display: flex;\n",
  "  flex-direction: column;\n",
  "  margin: 0;\n",
  "  min-width: 0;\n",
  "  padding: 12px 14px;\n",
  "}\n",
  "\n",
  ".lbp-field + .lbp-field {\n",
  "  border-top: 1px solid #3d4854;\n",
  "}\n",
  "\n",
  ".lbp-field__input {\n",
  "  align-items: center;\n",
  "  color: var(--lbp-muted);\n",
  "  display: flex;\n",
  "  font-size: 11px;\n",
  "  gap: 8px;\n",
  "  margin-top: 10px;\n",
  "}\n",
  "\n",
  ".lbp-field input,\n",
  ".lbp-field select {\n",
  "  background: #14181c;\n",
  "  border: 1px solid #456;\n",
  "  border-radius: 3px;\n",
  "  box-sizing: border-box;\n",
  "  color: #fff;\n",
  "  font: inherit;\n",
  "  font-size: 12px;\n",
  "  padding: 8px 10px;\n",
  "  transition: border-color 0.15s ease, box-shadow 0.15s ease;\n",
  "}\n",
  "\n",
  ".lbp-field input {\n",
  "  width: 86px;\n",
  "}\n",
  "\n",
  ".lbp-field select {\n",
  "  margin-top: 10px;\n",
  "  width: 100%;\n",
  "}\n",
  "\n",
  ".lbp-field select option {\n",
  "  background: #14181c;\n",
  "  color: #fff;\n",
  "}\n",
  "\n",
  ".lbp-field input:hover,\n",
  ".lbp-field select:hover {\n",
  "  border-color: #607080;\n",
  "}\n",
  "\n",
  ".lbp-field input:focus,\n",
  ".lbp-field select:focus {\n",
  "  border-color: var(--lbp-blue);\n",
  "  box-shadow: 0 0 0 3px rgba(64, 188, 244, 0.12);\n",
  "  outline: none;\n",
  "}\n",
  "\n",
  ".lbp-field select:disabled,\n",
  ".lbp-field input:disabled {\n",
  "  cursor: not-allowed;\n",
  "  opacity: 0.7;\n",
  "}\n",
  "\n",
  ".lbp-switch {\n",
  "  appearance: none;\n",
  "  background: #3a434c;\n",
  "  border: 0;\n",
  "  border-radius: 999px;\n",
  "  cursor: pointer;\n",
  "  flex: 0 0 auto;\n",
  "  height: 24px;\n",
  "  padding: 3px;\n",
  "  transition: background-color 0.18s ease;\n",
  "  width: 42px;\n",
  "}\n",
  "\n",
  ".lbp-switch span {\n",
  "  background: #d8e1e8;\n",
  "  border-radius: 50%;\n",
  "  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.35);\n",
  "  display: block;\n",
  "  height: 18px;\n",
  "  transition: transform 0.2s ease;\n",
  "  width: 18px;\n",
  "}\n",
  "\n",
  ".lbp-switch.is-on {\n",
  "  background: var(--lbp-green);\n",
  "}\n",
  "\n",
  ".lbp-switch.is-on span {\n",
  "  transform: translateX(18px);\n",
  "}\n",
  "\n",
  ".lbp-switch:focus-visible {\n",
  "  outline: 2px solid var(--lbp-blue);\n",
  "  outline-offset: 2px;\n",
  "}\n",
  "\n",
  ".lbp-switch:disabled {\n",
  "  cursor: not-allowed;\n",
  "  opacity: 0.7;\n",
  "}\n",
  "\n",
  "/* ── Cache panel ──────────────────────────────────────────────────────── */\n",
  "\n",
  ".lbp-cache-meter {\n",
  "  background: #1d2329;\n",
  "  border: 1px solid #3d4854;\n",
  "  border-radius: 3px;\n",
  "  padding: 14px;\n",
  "}\n",
  "\n",
  ".lbp-settings-list--stack .lbp-cache-meter {\n",
  "  background: transparent;\n",
  "  border: 0;\n",
  "  border-radius: 0;\n",
  "  padding: 0;\n",
  "}\n",
  "\n",
  ".lbp-cache-meter__head {\n",
  "  align-items: baseline;\n",
  "  display: flex;\n",
  "  gap: 16px;\n",
  "  justify-content: space-between;\n",
  "  margin-bottom: 10px;\n",
  "}\n",
  "\n",
  ".lbp-cache-meter__percent {\n",
  "  color: #fff;\n",
  "  font-size: 21px;\n",
  "  font-variant-numeric: tabular-nums;\n",
  "  font-weight: 700;\n",
  "  letter-spacing: -0.03em;\n",
  "}\n",
  "\n",
  ".lbp-cache-meter__used {\n",
  "  color: var(--lbp-muted);\n",
  "  font-size: 11px;\n",
  "  font-variant-numeric: tabular-nums;\n",
  "}\n",
  "\n",
  ".lbp-cache-meter__bar {\n",
  "  background: #11161a;\n",
  "  border: 1px solid #3d4854;\n",
  "  border-radius: 999px;\n",
  "  display: flex;\n",
  "  height: 10px;\n",
  "  overflow: hidden;\n",
  "}\n",
  "\n",
  ".lbp-cache-meter__segment {\n",
  "  display: block;\n",
  "  flex: 0 0 auto;\n",
  "  min-width: 0;\n",
  "}\n",
  "\n",
  ".lbp-cache-meter__segment.is-film {\n",
  "  background: #00e054;\n",
  "}\n",
  "\n",
  ".lbp-cache-meter__segment.is-rt {\n",
  "  background: #ff8000;\n",
  "}\n",
  "\n",
  ".lbp-cache-meter__segment.is-mc {\n",
  "  background: #40bcf4;\n",
  "}\n",
  "\n",
  ".lbp-cache-meter__segment.is-gtx {\n",
  "  background: #9ab;\n",
  "}\n",
  "\n",
  ".lbp-cache-meter__segment.is-person {\n",
  "  background: #f0d060;\n",
  "}\n",
  "\n",
  ".lbp-cache-meter__legend {\n",
  "  display: grid;\n",
  "  gap: 6px;\n",
  "  grid-template-columns: repeat(2, minmax(0, 1fr));\n",
  "  margin-top: 11px;\n",
  "}\n",
  "\n",
  ".lbp-cache-meter__legend--types {\n",
  "  grid-template-columns: 1fr;\n",
  "}\n",
  "\n",
  ".lbp-cache-meter__legend span {\n",
  "  align-items: center;\n",
  "  color: #b7c4cf;\n",
  "  display: flex;\n",
  "  font-size: 11px;\n",
  "  gap: 7px;\n",
  "  min-width: 0;\n",
  "}\n",
  "\n",
  ".lbp-cache-meter__legend i {\n",
  "  border-radius: 2px;\n",
  "  display: inline-block;\n",
  "  flex: 0 0 auto;\n",
  "  height: 8px;\n",
  "  width: 8px;\n",
  "}\n",
  "\n",
  ".lbp-cache-meter__legend i.is-film {\n",
  "  background: #00e054;\n",
  "}\n",
  "\n",
  ".lbp-cache-meter__legend i.is-rt {\n",
  "  background: #ff8000;\n",
  "}\n",
  "\n",
  ".lbp-cache-meter__legend i.is-mc {\n",
  "  background: #40bcf4;\n",
  "}\n",
  "\n",
  ".lbp-cache-meter__legend i.is-gtx {\n",
  "  background: #9ab;\n",
  "}\n",
  "\n",
  ".lbp-cache-meter__legend i.is-person {\n",
  "  background: #f0d060;\n",
  "}\n",
  "\n",
  ".lbp-cache-meter > p {\n",
  "  border-top: 1px solid #313b44;\n",
  "  color: #789;\n",
  "  font-size: 10px;\n",
  "  line-height: 1.45;\n",
  "  margin: 12px 0 0;\n",
  "  padding-top: 10px;\n",
  "}\n",
  "\n",
  ".lbp-cache-entities {\n",
  "  display: grid;\n",
  "  gap: 10px;\n",
  "  margin: 0;\n",
  "}\n",
  "\n",
  ".lbp-cache-entity {\n",
  "  background: #242b33;\n",
  "  border: 1px solid #3d4854;\n",
  "  border-left-width: 3px;\n",
  "  border-radius: 3px;\n",
  "  overflow: hidden;\n",
  "}\n",
  "\n",
  ".lbp-cache-entity--film {\n",
  "  border-left-color: #00e054;\n",
  "}\n",
  "\n",
  ".lbp-cache-entity--user {\n",
  "  border-left-color: var(--lbp-blue);\n",
  "}\n",
  "\n",
  ".lbp-cache-entity--rt {\n",
  "  border-left-color: #ff8000;\n",
  "}\n",
  "\n",
  ".lbp-cache-entity--metacritic {\n",
  "  border-left-color: #66cc33;\n",
  "}\n",
  "\n",
  ".lbp-cache-entity--gtx {\n",
  "  border-left-color: #9ab;\n",
  "}\n",
  "\n",
  ".lbp-cache-entity__header {\n",
  "  align-items: flex-start;\n",
  "  display: flex;\n",
  "  gap: 10px;\n",
  "  justify-content: space-between;\n",
  "  padding: 11px 12px 9px;\n",
  "}\n",
  "\n",
  ".lbp-cache-entity__copy {\n",
  "  min-width: 0;\n",
  "}\n",
  "\n",
  ".lbp-cache-entity__copy strong {\n",
  "  color: #fff;\n",
  "  display: block;\n",
  "  font-size: 13px;\n",
  "  font-weight: 700;\n",
  "  letter-spacing: -0.01em;\n",
  "  margin-bottom: 4px;\n",
  "}\n",
  "\n",
  ".lbp-cache-entity__copy p {\n",
  "  color: #9ab;\n",
  "  font-size: 11px;\n",
  "  line-height: 1.45;\n",
  "  margin: 0 0 6px;\n",
  "}\n",
  "\n",
  ".lbp-cache-entity__copy small {\n",
  "  color: #789;\n",
  "  font-size: 10px;\n",
  "}\n",
  "\n",
  ".lbp-cache-entity__controls {\n",
  "  align-items: center;\n",
  "  display: flex;\n",
  "  flex: 0 0 auto;\n",
  "  gap: 8px;\n",
  "}\n",
  "\n",
  ".lbp-cache-entity__clear {\n",
  "  background: #37414c;\n",
  "  border: 1px solid #456;\n",
  "  border-radius: 3px;\n",
  "  color: #def;\n",
  "  cursor: pointer;\n",
  "  font: inherit;\n",
  "  font-size: 11px;\n",
  "  font-weight: 700;\n",
  "  padding: 5px 8px;\n",
  "  transition: border-color 0.15s ease, color 0.15s ease;\n",
  "}\n",
  "\n",
  ".lbp-cache-entity__clear:hover,\n",
  ".lbp-cache-entity__clear:focus-visible {\n",
  "  border-color: #789;\n",
  "  color: #fff;\n",
  "}\n",
  "\n",
  ".lbp-cache-entity__clear:focus-visible {\n",
  "  outline: 2px solid var(--lbp-blue);\n",
  "  outline-offset: 2px;\n",
  "}\n",
  "\n",
  ".lbp-cache-entity__toggle {\n",
  "  align-items: center;\n",
  "  appearance: none;\n",
  "  background: transparent;\n",
  "  border: 0;\n",
  "  border-top: 1px solid #313b44;\n",
  "  color: #9ab;\n",
  "  cursor: pointer;\n",
  "  display: flex;\n",
  "  font: inherit;\n",
  "  font-size: 11px;\n",
  "  font-weight: 700;\n",
  "  gap: 8px;\n",
  "  justify-content: space-between;\n",
  "  padding: 8px 12px;\n",
  "  text-align: left;\n",
  "  transition: background-color 0.15s ease, color 0.15s ease;\n",
  "  width: 100%;\n",
  "}\n",
  "\n",
  ".lbp-cache-entity__toggle:hover {\n",
  "  background: #2a323b;\n",
  "  color: #def;\n",
  "}\n",
  "\n",
  ".lbp-cache-entity__toggle:focus-visible {\n",
  "  outline: 2px solid var(--lbp-blue);\n",
  "  outline-offset: -2px;\n",
  "}\n",
  "\n",
  ".lbp-cache-entity__chevron {\n",
  "  border-bottom: 1.5px solid currentColor;\n",
  "  border-right: 1.5px solid currentColor;\n",
  "  display: inline-block;\n",
  "  flex: 0 0 auto;\n",
  "  height: 6px;\n",
  "  transform: rotate(45deg);\n",
  "  transition: transform 0.15s ease;\n",
  "  width: 6px;\n",
  "}\n",
  "\n",
  ".lbp-cache-entity:not(.is-collapsed) .lbp-cache-entity__chevron {\n",
  "  transform: rotate(225deg);\n",
  "}\n",
  "\n",
  ".lbp-cache-entity.is-collapsed .lbp-cache-entity__body {\n",
  "  display: none;\n",
  "}\n",
  "\n",
  ".lbp-cache-entity__body {\n",
  "  border-top: 1px solid #313b44;\n",
  "}\n",
  "\n",
  ".lbp-cache-entity__empty {\n",
  "  color: #678;\n",
  "  font-size: 11px;\n",
  "  margin: 0;\n",
  "  padding: 10px 12px 12px;\n",
  "}\n",
  "\n",
  ".lbp-cache-entity__list {\n",
  "  list-style: none;\n",
  "  margin: 0;\n",
  "  max-height: 148px;\n",
  "  overflow: auto;\n",
  "  padding: 0;\n",
  "}\n",
  "\n",
  ".lbp-cache-entry {\n",
  "  align-items: center;\n",
  "  border-bottom: 1px solid #313b44;\n",
  "  display: flex;\n",
  "  gap: 10px;\n",
  "  justify-content: space-between;\n",
  "  padding: 7px 12px;\n",
  "}\n",
  "\n",
  ".lbp-cache-entry:last-child {\n",
  "  border-bottom: none;\n",
  "}\n",
  "\n",
  ".lbp-cache-entry__label {\n",
  "  color: #def;\n",
  "  flex: 1 1 auto;\n",
  "  font-size: 11px;\n",
  "  min-width: 0;\n",
  "  overflow: hidden;\n",
  "  text-overflow: ellipsis;\n",
  "  white-space: nowrap;\n",
  "}\n",
  "\n",
  ".lbp-cache-entry__meta {\n",
  "  color: #789;\n",
  "  display: flex;\n",
  "  flex: 0 0 auto;\n",
  "  font-size: 10px;\n",
  "  font-variant-numeric: tabular-nums;\n",
  "  gap: 8px;\n",
  "}\n",
  "\n",
  ".lbp-cache-entry.is-expired .lbp-cache-entry__label {\n",
  "  color: #9ab;\n",
  "}\n",
  "\n",
  ".lbp-cache-entry__status {\n",
  "  color: #9ab;\n",
  "}\n",
  "\n",
  ".lbp-cache-entry.is-active .lbp-cache-entry__status {\n",
  "  color: #00e054;\n",
  "}\n",
  "\n",
  ".lbp-cache-entry.is-expired .lbp-cache-entry__status {\n",
  "  color: #ff8000;\n",
  "}\n",
  "\n",
  ".lbp-cache-actions {\n",
  "  align-items: center;\n",
  "  display: flex;\n",
  "  gap: 12px;\n",
  "  margin: 0;\n",
  "}\n",
  "\n",
  ".lbp-cache-actions__clear {\n",
  "  appearance: none;\n",
  "  background: #37414c;\n",
  "  border: 1px solid #52606d;\n",
  "  border-radius: 3px;\n",
  "  color: #fff;\n",
  "  cursor: pointer;\n",
  "  flex: 0 0 auto;\n",
  "  font: inherit;\n",
  "  font-size: 11px;\n",
  "  font-weight: 700;\n",
  "  padding: 8px 12px;\n",
  "  transition:\n",
  "    background-color 0.15s ease,\n",
  "    border-color 0.15s ease,\n",
  "    transform 0.1s ease;\n",
  "}\n",
  "\n",
  ".lbp-cache-actions__clear:hover {\n",
  "  background: #45515d;\n",
  "  border-color: #71808d;\n",
  "}\n",
  "\n",
  ".lbp-cache-actions__clear:focus-visible {\n",
  "  border-color: #71808d;\n",
  "  outline: 2px solid var(--lbp-blue);\n",
  "  outline-offset: 2px;\n",
  "}\n",
  "\n",
  ".lbp-cache-actions__clear:active {\n",
  "  transform: translateY(1px);\n",
  "}\n",
  "\n",
  ".lbp-cache-actions > span {\n",
  "  color: var(--lbp-muted);\n",
  "  font-size: 10px;\n",
  "  line-height: 1.4;\n",
  "}\n",
  "\n",
  ".lbp-cache-status {\n",
  "  color: var(--lbp-green);\n",
  "  font-size: 11px;\n",
  "  min-height: 1.4em;\n",
  "  margin: 0 !important;\n",
  "}\n",
  "\n",
  "/* ── About panel ──────────────────────────────────────────────────────── */\n",
  "\n",
  ".lbp-about {\n",
  "  display: flex;\n",
  "  flex-direction: column;\n",
  "  gap: 14px;\n",
  "}\n",
  "\n",
  ".lbp-about__hero {\n",
  "  align-items: flex-start;\n",
  "  background: #242b33;\n",
  "  border: 1px solid #3d4854;\n",
  "  border-left: 3px solid var(--lbp-green);\n",
  "  border-radius: 3px;\n",
  "  display: flex;\n",
  "  gap: 14px;\n",
  "  padding: 16px;\n",
  "}\n",
  "\n",
  ".lbp-about__mark {\n",
  "  align-items: center;\n",
  "  display: flex;\n",
  "  flex: 0 0 auto;\n",
  "  gap: 5px;\n",
  "  padding-top: 4px;\n",
  "}\n",
  "\n",
  ".lbp-about__mark i {\n",
  "  border-radius: 50%;\n",
  "  display: block;\n",
  "  height: 13px;\n",
  "  width: 13px;\n",
  "}\n",
  "\n",
  ".lbp-about__mark--lg i {\n",
  "  height: 14px;\n",
  "  width: 14px;\n",
  "}\n",
  "\n",
  ".lbp-about__mark i:nth-child(1) {\n",
  "  background: var(--lbp-orange);\n",
  "}\n",
  "\n",
  ".lbp-about__mark i:nth-child(2) {\n",
  "  background: var(--lbp-green);\n",
  "}\n",
  "\n",
  ".lbp-about__mark i:nth-child(3) {\n",
  "  background: var(--lbp-blue);\n",
  "}\n",
  "\n",
  ".lbp-about__hero-copy {\n",
  "  min-width: 0;\n",
  "}\n",
  "\n",
  ".lbp-about__eyebrow {\n",
  "  color: #789;\n",
  "  display: block;\n",
  "  font-size: 9px;\n",
  "  font-weight: 800;\n",
  "  letter-spacing: 0.14em;\n",
  "  margin-bottom: 4px;\n",
  "  text-transform: uppercase;\n",
  "}\n",
  "\n",
  ".lbp-about__title {\n",
  "  color: #fff;\n",
  "  font-size: 20px;\n",
  "  font-weight: 700;\n",
  "  letter-spacing: -0.025em;\n",
  "  line-height: 1.1;\n",
  "  margin: 0;\n",
  "}\n",
  "\n",
  ".lbp-about__description {\n",
  "  color: #c8d4dc;\n",
  "  font-size: 12px;\n",
  "  line-height: 1.55;\n",
  "  margin: 8px 0 0;\n",
  "  max-width: 520px;\n",
  "}\n",
  "\n",
  ".lbp-about__chips {\n",
  "  display: flex;\n",
  "  flex-wrap: wrap;\n",
  "  gap: 6px;\n",
  "  margin-top: 10px;\n",
  "}\n",
  "\n",
  ".lbp-about__chips span {\n",
  "  background: #2c3440;\n",
  "  border: 1px solid #465360;\n",
  "  border-radius: 3px;\n",
  "  color: #9ab;\n",
  "  font-size: 9px;\n",
  "  font-variant-numeric: tabular-nums;\n",
  "  font-weight: 700;\n",
  "  letter-spacing: 0.04em;\n",
  "  padding: 3px 7px;\n",
  "  text-transform: uppercase;\n",
  "}\n",
  "\n",
  ".lbp-about__repo {\n",
  "  align-items: center;\n",
  "  background: #1b2127;\n",
  "  border: 1px solid #3d4854;\n",
  "  border-radius: 3px;\n",
  "  color: inherit;\n",
  "  display: grid;\n",
  "  gap: 10px;\n",
  "  grid-template-columns: auto minmax(0, 1fr) auto;\n",
  "  padding: 11px 12px;\n",
  "  text-decoration: none;\n",
  "  transition: background-color 0.15s ease, border-color 0.15s ease;\n",
  "}\n",
  "\n",
  ".lbp-about__repo:hover {\n",
  "  background: #202830;\n",
  "  border-color: #607080;\n",
  "}\n",
  "\n",
  ".lbp-about__repo:focus-visible {\n",
  "  background: #202830;\n",
  "  border-color: #607080;\n",
  "  outline: 2px solid var(--lbp-blue);\n",
  "  outline-offset: 2px;\n",
  "}\n",
  "\n",
  ".lbp-about__repo-icon {\n",
  "  align-items: center;\n",
  "  background: #f4f6f8;\n",
  "  border-radius: 50%;\n",
  "  color: #14181c;\n",
  "  display: inline-flex;\n",
  "  font-size: 8px;\n",
  "  font-weight: 900;\n",
  "  height: 26px;\n",
  "  justify-content: center;\n",
  "  width: 26px;\n",
  "}\n",
  "\n",
  ".lbp-about__repo > span:nth-child(2) {\n",
  "  display: flex;\n",
  "  flex-direction: column;\n",
  "  min-width: 0;\n",
  "}\n",
  "\n",
  ".lbp-about__repo strong {\n",
  "  color: var(--lbp-blue);\n",
  "  font-size: 12px;\n",
  "}\n",
  "\n",
  ".lbp-about__repo small {\n",
  "  color: #789;\n",
  "  font-size: 10px;\n",
  "  margin-top: 2px;\n",
  "}\n",
  "\n",
  ".lbp-about__repo b {\n",
  "  color: #789;\n",
  "  font-size: 14px;\n",
  "}\n",
  "\n",
  ".lbp-about__section {\n",
  "  background: #242b33;\n",
  "  border: 1px solid #3d4854;\n",
  "  border-radius: 3px;\n",
  "  padding: 14px 15px;\n",
  "}\n",
  "\n",
  ".lbp-about__section-title {\n",
  "  color: var(--lbp-muted);\n",
  "  font-size: 10px;\n",
  "  font-weight: 800;\n",
  "  letter-spacing: 0.1em;\n",
  "  margin: 0 0 10px;\n",
  "  text-transform: uppercase;\n",
  "}\n",
  "\n",
  ".lbp-about__features {\n",
  "  display: grid;\n",
  "  gap: 10px;\n",
  "  list-style: none;\n",
  "  margin: 0;\n",
  "  padding: 0;\n",
  "}\n",
  "\n",
  ".lbp-about__feature {\n",
  "  align-items: flex-start;\n",
  "  display: flex;\n",
  "  gap: 9px;\n",
  "}\n",
  "\n",
  ".lbp-about__feature-dot {\n",
  "  background: var(--lbp-green);\n",
  "  border-radius: 50%;\n",
  "  flex: none;\n",
  "  height: 6px;\n",
  "  margin-top: 5px;\n",
  "  width: 6px;\n",
  "}\n",
  "\n",
  ".lbp-about__feature strong {\n",
  "  color: #def;\n",
  "  display: block;\n",
  "  font-size: 12px;\n",
  "  font-weight: 700;\n",
  "  line-height: 1.3;\n",
  "}\n",
  "\n",
  ".lbp-about__feature small {\n",
  "  color: #9ab;\n",
  "  display: block;\n",
  "  font-size: 10.5px;\n",
  "  line-height: 1.45;\n",
  "  margin-top: 2px;\n",
  "}\n",
  "\n",
  ".lbp-about__privacy {\n",
  "  align-items: flex-start;\n",
  "  border-left: 3px solid var(--lbp-blue);\n",
  "  display: flex;\n",
  "  gap: 11px;\n",
  "}\n",
  "\n",
  ".lbp-about__privacy-icon {\n",
  "  color: var(--lbp-blue);\n",
  "  display: flex;\n",
  "  flex: none;\n",
  "  margin-top: 1px;\n",
  "}\n",
  "\n",
  ".lbp-about__privacy .lbp-about__section-title {\n",
  "  margin-bottom: 5px;\n",
  "}\n",
  "\n",
  ".lbp-about__privacy p {\n",
  "  color: #9ab;\n",
  "  font-size: 11px;\n",
  "  line-height: 1.5;\n",
  "  margin: 0;\n",
  "}\n",
  "\n",
  ".lbp-about__details {\n",
  "  display: flex;\n",
  "  flex-direction: column;\n",
  "  gap: 8px;\n",
  "  margin: 0;\n",
  "}\n",
  "\n",
  ".lbp-about__details > div {\n",
  "  align-items: baseline;\n",
  "  display: flex;\n",
  "  gap: 10px;\n",
  "}\n",
  "\n",
  ".lbp-about__details dt {\n",
  "  color: #789;\n",
  "  flex: 0 0 110px;\n",
  "  font-size: 10px;\n",
  "  font-weight: 700;\n",
  "  letter-spacing: 0.04em;\n",
  "  text-transform: uppercase;\n",
  "}\n",
  "\n",
  ".lbp-about__details dd {\n",
  "  color: #def;\n",
  "  font-size: 11px;\n",
  "  margin: 0;\n",
  "  min-width: 0;\n",
  "  overflow-wrap: anywhere;\n",
  "}\n",
  "\n",
  ".lbp-about__details a {\n",
  "  color: var(--lbp-blue);\n",
  "  text-decoration: none;\n",
  "}\n",
  "\n",
  ".lbp-about__details a:hover {\n",
  "  text-decoration: underline;\n",
  "}\n",
  "\n",
  ".lbp-about__details a:focus-visible {\n",
  "  outline: 2px solid var(--lbp-blue);\n",
  "  outline-offset: 2px;\n",
  "}\n",
  "\n",
  ".lbp-about__author {\n",
  "  align-items: center;\n",
  "  display: flex;\n",
  "  gap: 13px;\n",
  "}\n",
  "\n",
  ".lbp-about__author > a {\n",
  "  flex: 0 0 auto;\n",
  "  line-height: 0;\n",
  "}\n",
  "\n",
  ".lbp-about__author img {\n",
  "  background: #333d47;\n",
  "  border: 2px solid #536170;\n",
  "  border-radius: 50%;\n",
  "  display: block;\n",
  "  height: 56px;\n",
  "  object-fit: cover;\n",
  "  width: 56px;\n",
  "}\n",
  "\n",
  ".lbp-about__author > span {\n",
  "  align-items: flex-start;\n",
  "  display: flex;\n",
  "  flex-direction: column;\n",
  "  min-width: 0;\n",
  "}\n",
  "\n",
  ".lbp-about__author-name {\n",
  "  color: #fff;\n",
  "  font-size: 14px;\n",
  "  font-weight: 700;\n",
  "  text-decoration: none;\n",
  "}\n",
  "\n",
  ".lbp-about__author-name:hover {\n",
  "  color: var(--lbp-blue);\n",
  "}\n",
  "\n",
  ".lbp-about__author-name:focus-visible {\n",
  "  outline: 2px solid var(--lbp-blue);\n",
  "  outline-offset: 2px;\n",
  "}\n",
  "\n",
  ".lbp-about__author small {\n",
  "  color: #789;\n",
  "  font-size: 10px;\n",
  "  margin-top: 1px;\n",
  "}\n",
  "\n",
  ".lbp-about__email {\n",
  "  color: var(--lbp-blue);\n",
  "  font-size: 10px;\n",
  "  margin-top: 5px;\n",
  "  text-decoration: none;\n",
  "  word-break: break-all;\n",
  "}\n",
  "\n",
  ".lbp-about__email:hover {\n",
  "  text-decoration: underline;\n",
  "}\n",
  "\n",
  ".lbp-about__email:focus-visible {\n",
  "  outline: 2px solid var(--lbp-blue);\n",
  "  outline-offset: 2px;\n",
  "}\n",
  "\n",
  "/* ── Live page spotlight ──────────────────────────────────────────────── */\n",
  "\n",
  ".lbp-spotlight {\n",
  "  animation: lbp-spotlight-pulse 1.6s ease-in-out infinite;\n",
  "  border-radius: 4px;\n",
  "  outline: 2px solid var(--lbp-green);\n",
  "  outline-offset: 3px;\n",
  "  scroll-margin-block: 96px;\n",
  "}\n",
  "\n",
  "@keyframes lbp-spotlight-pulse {\n",
  "  0%,\n",
  "  100% {\n",
  "    box-shadow: 0 0 0 5px rgba(0, 224, 84, 0.12);\n",
  "  }\n",
  "\n",
  "  50% {\n",
  "    box-shadow: 0 0 0 8px rgba(0, 224, 84, 0.3);\n",
  "  }\n",
  "}\n",
  "\n",
  "/* ── Confirm dialog ───────────────────────────────────────────────────── */\n",
  "\n",
  ".lbp-confirm {\n",
  "  align-items: center;\n",
  "  background: rgba(0, 0, 0, 0.62);\n",
  "  display: flex;\n",
  "  inset: 0;\n",
  "  justify-content: center;\n",
  "  padding: 18px;\n",
  "  position: absolute;\n",
  "  z-index: 5;\n",
  "}\n",
  "\n",
  ".lbp-confirm__card {\n",
  "  background: #2c3440;\n",
  "  border: 1px solid #456;\n",
  "  border-radius: 4px;\n",
  "  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.55);\n",
  "  box-sizing: border-box;\n",
  "  max-width: 360px;\n",
  "  padding: 18px 18px 16px;\n",
  "  width: 100%;\n",
  "}\n",
  "\n",
  ".lbp-confirm__card h3 {\n",
  "  color: #fff;\n",
  "  font-size: 16px;\n",
  "  font-weight: 700;\n",
  "  letter-spacing: -0.02em;\n",
  "  margin: 0 0 8px;\n",
  "}\n",
  "\n",
  ".lbp-confirm__card p {\n",
  "  color: #9ab;\n",
  "  font-size: 12px;\n",
  "  line-height: 1.45;\n",
  "  margin: 0 0 16px;\n",
  "}\n",
  "\n",
  ".lbp-confirm__actions {\n",
  "  display: flex;\n",
  "  gap: 8px;\n",
  "  justify-content: flex-end;\n",
  "}\n",
  "\n",
  "/* ── Panel transitions and found feedback ─────────────────────────────── */\n",
  "\n",
  ".lbp-settings__panel:focus {\n",
  "  outline: none;\n",
  "}\n",
  "\n",
  ".lbp-settings__panel.is-entering {\n",
  "  animation: lbp-settings-panel-in 0.2s ease both;\n",
  "}\n",
  "\n",
  "@keyframes lbp-settings-panel-in {\n",
  "  from {\n",
  "    opacity: 0;\n",
  "    transform: translateY(8px);\n",
  "  }\n",
  "  to {\n",
  "    opacity: 1;\n",
  "    transform: none;\n",
  "  }\n",
  "}\n",
  "\n",
  ".lbp-settings .is-found {\n",
  "  animation: lbp-settings-found 1.2s ease;\n",
  "}\n",
  "\n",
  "@keyframes lbp-settings-found {\n",
  "  0%,\n",
  "  30% {\n",
  "    background-color: rgba(0, 224, 84, 0.08);\n",
  "    box-shadow:\n",
  "      inset 3px 0 0 var(--lbp-green),\n",
  "      0 0 0 1px rgba(0, 224, 84, 0.35);\n",
  "  }\n",
  "  100% {\n",
  "    background-color: transparent;\n",
  "    box-shadow: none;\n",
  "  }\n",
  "}\n",
  "\n",
  "/* ── Account menu entry ───────────────────────────────────────────────── */\n",
  "\n",
  ".main-nav .nav-account > .subnav > .lbp-nav-settings,\n",
  ".main-nav .nav-account > .subnav > .lbp-nav-settings > a {\n",
  "  border: none;\n",
  "  box-shadow: none;\n",
  "}\n",
  "\n",
  ".main-nav .nav-account > .subnav > .lbp-nav-settings > a {\n",
  "  color: #00e054;\n",
  "  font-weight: 700;\n",
  "  letter-spacing: -0.01em;\n",
  "}\n",
  "\n",
  ".main-nav .nav-account > .subnav > .lbp-nav-settings > a:hover,\n",
  ".main-nav .nav-account > .subnav > .lbp-nav-settings > a:focus-visible {\n",
  "  color: #00e054;\n",
  "}\n",
  "\n",
  "@media (max-width: 420px) {\n",
  "  .lbp-cache-meter__legend {\n",
  "    grid-template-columns: 1fr;\n",
  "  }\n",
  "\n",
  "  .lbp-cache-actions {\n",
  "    align-items: flex-start;\n",
  "    flex-direction: column;\n",
  "  }\n",
  "\n",
  "  .lbp-about__hero {\n",
  "    flex-direction: column;\n",
  "    gap: 8px;\n",
  "  }\n",
  "\n",
  "  .lbp-about__mark {\n",
  "    padding-top: 0;\n",
  "  }\n",
  "}\n",
  "\n",
  "@media (prefers-reduced-motion: reduce) {\n",
  "  html.lbp-settings-docked body,\n",
  "  .lbp-settings,\n",
  "  .lbp-settings__tab-ink,\n",
  "  .lbp-settings__tab,\n",
  "  .lbp-settings__panel.is-entering,\n",
  "  .lbp-hit,\n",
  "  .lbp-switch,\n",
  "  .lbp-switch span,\n",
  "  .lbp-btn,\n",
  "  .lbp-cache-actions__clear,\n",
  "  .lbp-cache-entity__chevron,\n",
  "  .lbp-setting-row,\n",
  "  .lbp-about__repo,\n",
  "  .lbp-field input,\n",
  "  .lbp-field select,\n",
  "  .lbp-search__input,\n",
  "  .lbp-settings__close,\n",
  "  .lbp-settings .is-found,\n",
  "  .lbp-spotlight {\n",
  "    animation: none !important;\n",
  "    transition: none !important;\n",
  "    transform: none !important;\n",
  "  }\n",
  "\n",
  "  .lbp-settings-dock.is-closing .lbp-settings {\n",
  "    transform: translateX(100%);\n",
  "  }\n",
  "}\n",
  ".lbp-toast-host {\n",
  "  display: flex;\n",
  "  flex-direction: column;\n",
  "  gap: 8px;\n",
  "  max-width: min(360px, calc(100vw - 24px));\n",
  "  pointer-events: none;\n",
  "  position: fixed;\n",
  "  width: 100%;\n",
  "  z-index: 999990;\n",
  "}\n",
  "\n",
  ".lbp-toast-host[data-position='top-right'] {\n",
  "  right: 20px;\n",
  "  top: 20px;\n",
  "}\n",
  "\n",
  ".lbp-toast-host[data-position='top-left'] {\n",
  "  left: 20px;\n",
  "  top: 20px;\n",
  "}\n",
  "\n",
  ".lbp-toast-host[data-position='top-center'] {\n",
  "  left: 50%;\n",
  "  top: 20px;\n",
  "  transform: translateX(-50%);\n",
  "}\n",
  "\n",
  ".lbp-toast-host[data-position='bottom-right'] {\n",
  "  bottom: 20px;\n",
  "  right: 20px;\n",
  "}\n",
  "\n",
  ".lbp-toast-host[data-position='bottom-left'] {\n",
  "  bottom: 20px;\n",
  "  left: 20px;\n",
  "}\n",
  "\n",
  ".lbp-toast-host[data-position='bottom-center'] {\n",
  "  bottom: 20px;\n",
  "  left: 50%;\n",
  "  transform: translateX(-50%);\n",
  "}\n",
  "\n",
  ".lbp-toast {\n",
  "  align-items: flex-start;\n",
  "  background: #2c3440;\n",
  "  border: 1px solid #456;\n",
  "  border-radius: 4px;\n",
  "  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.55);\n",
  "  color: var(--lbp-text);\n",
  "  display: flex;\n",
  "  gap: 8px;\n",
  "  opacity: 0;\n",
  "  overflow: hidden;\n",
  "  padding: 12px 12px 12px 14px;\n",
  "  pointer-events: auto;\n",
  "  position: relative;\n",
  "  transform: translateY(8px);\n",
  "  transition:\n",
  "    opacity 0.2s ease,\n",
  "    transform 0.2s ease;\n",
  "}\n",
  "\n",
  ".lbp-toast-host[data-position^='top-'] .lbp-toast {\n",
  "  transform: translateY(-8px);\n",
  "}\n",
  "\n",
  ".lbp-toast.is-open {\n",
  "  opacity: 1;\n",
  "  transform: translateY(0);\n",
  "}\n",
  "\n",
  ".lbp-toast.is-leaving {\n",
  "  opacity: 0;\n",
  "  transform: translateY(6px);\n",
  "}\n",
  "\n",
  ".lbp-toast-host[data-position^='top-'] .lbp-toast.is-leaving {\n",
  "  transform: translateY(-6px);\n",
  "}\n",
  "\n",
  ".lbp-toast.is-clickable {\n",
  "  cursor: pointer;\n",
  "}\n",
  "\n",
  ".lbp-toast.is-clickable:hover,\n",
  ".lbp-toast.is-clickable:focus-visible {\n",
  "  border-color: #789;\n",
  "  outline: none;\n",
  "}\n",
  "\n",
  ".lbp-toast.is-clickable:focus-visible {\n",
  "  box-shadow:\n",
  "    0 12px 32px rgba(0, 0, 0, 0.55),\n",
  "    0 0 0 2px rgba(64, 188, 244, 0.45);\n",
  "}\n",
  "\n",
  ".lbp-toast__body {\n",
  "  display: flex;\n",
  "  flex: 1 1 auto;\n",
  "  flex-direction: column;\n",
  "  gap: 4px;\n",
  "  min-width: 0;\n",
  "}\n",
  "\n",
  ".lbp-toast__title {\n",
  "  color: #f3f6f8;\n",
  "  font-size: 13px;\n",
  "  font-weight: 700;\n",
  "  letter-spacing: -0.015em;\n",
  "  line-height: 1.35;\n",
  "}\n",
  "\n",
  ".lbp-toast__message {\n",
  "  color: #9ab;\n",
  "  font-size: 12px;\n",
  "  line-height: 1.45;\n",
  "  margin: 0;\n",
  "}\n",
  "\n",
  ".lbp-toast__action {\n",
  "  align-self: flex-start;\n",
  "  appearance: none;\n",
  "  background: none;\n",
  "  border: 0;\n",
  "  color: var(--lbp-blue);\n",
  "  cursor: pointer;\n",
  "  font: inherit;\n",
  "  font-size: 12px;\n",
  "  font-weight: 700;\n",
  "  margin-top: 2px;\n",
  "  padding: 0;\n",
  "  text-align: left;\n",
  "}\n",
  "\n",
  ".lbp-toast__action:hover,\n",
  ".lbp-toast__action:focus-visible {\n",
  "  color: #7ad4f8;\n",
  "  outline: none;\n",
  "  text-decoration: underline;\n",
  "}\n",
  "\n",
  ".lbp-toast__close {\n",
  "  appearance: none;\n",
  "  background: transparent;\n",
  "  border: 0;\n",
  "  border-radius: 3px;\n",
  "  color: #789;\n",
  "  cursor: pointer;\n",
  "  flex: 0 0 auto;\n",
  "  font: inherit;\n",
  "  font-size: 18px;\n",
  "  font-weight: 700;\n",
  "  line-height: 1;\n",
  "  margin: -4px -2px 0 0;\n",
  "  padding: 2px 6px;\n",
  "}\n",
  "\n",
  ".lbp-toast__close:hover,\n",
  ".lbp-toast__close:focus-visible {\n",
  "  color: #fff;\n",
  "  outline: none;\n",
  "}\n",
  "\n",
  ".lbp-toast__progress {\n",
  "  background: var(--lbp-green);\n",
  "  bottom: 0;\n",
  "  height: 2px;\n",
  "  left: 0;\n",
  "  opacity: 0.85;\n",
  "  pointer-events: none;\n",
  "  position: absolute;\n",
  "  right: 0;\n",
  "  transform: scaleX(1);\n",
  "  transform-origin: left center;\n",
  "}\n",
  "\n",
  ".lbp-toast.is-open .lbp-toast__progress {\n",
  "  animation: lbp-toast-progress var(--lbp-toast-ms, 4500ms) linear forwards;\n",
  "}\n",
  "\n",
  "@keyframes lbp-toast-progress {\n",
  "  from {\n",
  "    transform: scaleX(1);\n",
  "  }\n",
  "\n",
  "  to {\n",
  "    transform: scaleX(0);\n",
  "  }\n",
  "}\n",
  "\n",
  "@media (prefers-reduced-motion: reduce) {\n",
  "  .lbp-toast__progress {\n",
  "    animation: none !important;\n",
  "    opacity: 0.35;\n",
  "    transform: scaleX(1);\n",
  "  }\n",
  "}\n",
  "/* User mini-profile — Letterboxd / settings-panel language (see DESIGN.md) */\n",
  "\n",
  "a.avatar[data-lbp-ump-hover='1'],\n",
  "a[data-lbp-ump-hover='1'] {\n",
  "  outline: 1px solid rgba(64, 188, 244, 0.35);\n",
  "}\n",
  "\n",
  ".lbp-ump {\n",
  "  position: fixed;\n",
  "  z-index: 1000005;\n",
  "  width: min(340px, calc(100vw - 24px));\n",
  "  pointer-events: none;\n",
  "  opacity: 0;\n",
  "  transform: translateY(10px);\n",
  "  transition:\n",
  "    opacity 0.18s ease,\n",
  "    transform 0.18s ease;\n",
  "  font: 13px/1.45 'Graphik Web', GraphikWeb, Arial, Helvetica, sans-serif;\n",
  "  color: var(--lbp-text, #f3f6f8);\n",
  "}\n",
  "\n",
  ".lbp-ump.is-open {\n",
  "  pointer-events: auto;\n",
  "  opacity: 1;\n",
  "  transform: none;\n",
  "}\n",
  "\n",
  ".lbp-ump.is-leaving {\n",
  "  pointer-events: none;\n",
  "  opacity: 0;\n",
  "  transform: translateY(8px);\n",
  "  transition:\n",
  "    opacity 0.16s ease,\n",
  "    transform 0.16s ease;\n",
  "}\n",
  "\n",
  ".lbp-ump__card {\n",
  "  overflow: hidden;\n",
  "  border-radius: 4px;\n",
  "  background: #2c3440;\n",
  "  border: 1px solid #445566;\n",
  "  box-shadow: 0 18px 50px rgba(0, 0, 0, 0.72);\n",
  "}\n",
  "\n",
  ".lbp-ump__body {\n",
  "  padding: 14px 14px 12px;\n",
  "  display: flex;\n",
  "  flex-direction: column;\n",
  "  gap: 12px;\n",
  "}\n",
  "\n",
  ".lbp-ump__hero {\n",
  "  display: grid;\n",
  "  grid-template-columns: 56px minmax(0, 1fr);\n",
  "  gap: 12px;\n",
  "  align-items: start;\n",
  "}\n",
  "\n",
  ".lbp-ump__avatar-link {\n",
  "  display: block;\n",
  "  text-decoration: none;\n",
  "  border-radius: 50%;\n",
  "}\n",
  "\n",
  ".lbp-ump__avatar-link:focus-visible {\n",
  "  outline: 2px solid rgba(64, 188, 244, 0.55);\n",
  "  outline-offset: 2px;\n",
  "}\n",
  "\n",
  ".lbp-ump__avatar {\n",
  "  width: 56px;\n",
  "  height: 56px;\n",
  "  border-radius: 50%;\n",
  "  overflow: hidden;\n",
  "  background: #1d2329;\n",
  "  border: 1px solid #3d4854;\n",
  "}\n",
  "\n",
  ".lbp-ump__avatar img {\n",
  "  display: block;\n",
  "  width: 100%;\n",
  "  height: 100%;\n",
  "  object-fit: cover;\n",
  "}\n",
  "\n",
  ".lbp-ump__avatar-ph {\n",
  "  display: block;\n",
  "  width: 100%;\n",
  "  height: 100%;\n",
  "  background: #242b33;\n",
  "}\n",
  "\n",
  ".lbp-ump__hero-meta {\n",
  "  min-width: 0;\n",
  "  display: flex;\n",
  "  flex-direction: column;\n",
  "  gap: 4px;\n",
  "  padding-top: 2px;\n",
  "}\n",
  "\n",
  ".lbp-ump__name-row {\n",
  "  display: flex;\n",
  "  flex-wrap: wrap;\n",
  "  align-items: center;\n",
  "  gap: 6px;\n",
  "}\n",
  "\n",
  ".lbp-ump__name {\n",
  "  color: #fff;\n",
  "  font-size: 15px;\n",
  "  font-weight: 700;\n",
  "  letter-spacing: -0.015em;\n",
  "  line-height: 1.2;\n",
  "  text-decoration: none;\n",
  "  display: -webkit-box;\n",
  "  -webkit-line-clamp: 2;\n",
  "  -webkit-box-orient: vertical;\n",
  "  overflow: hidden;\n",
  "}\n",
  "\n",
  ".lbp-ump__name--skel {\n",
  "  display: flex;\n",
  "  flex-direction: column;\n",
  "  gap: 4px;\n",
  "  -webkit-line-clamp: unset;\n",
  "  width: 100%;\n",
  "}\n",
  "\n",
  ".lbp-ump__name:hover,\n",
  ".lbp-ump__name:focus-visible {\n",
  "  color: var(--lbp-blue, #40bcf4);\n",
  "  outline: none;\n",
  "}\n",
  "\n",
  ".lbp-ump__handle {\n",
  "  color: #9ab;\n",
  "  font-size: 11px;\n",
  "  text-decoration: none;\n",
  "}\n",
  "\n",
  ".lbp-ump__handle:hover,\n",
  ".lbp-ump__handle:focus-visible {\n",
  "  color: var(--lbp-blue, #40bcf4);\n",
  "  outline: none;\n",
  "}\n",
  "\n",
  ".lbp-ump__badge {\n",
  "  display: inline-flex;\n",
  "  align-items: center;\n",
  "  padding: 1px 6px;\n",
  "  border-radius: 3px;\n",
  "  border: 1px solid #3d4854;\n",
  "  background: #242b33;\n",
  "  color: #c8d4dc;\n",
  "  font-size: 9px;\n",
  "  font-weight: 800;\n",
  "  letter-spacing: 0.08em;\n",
  "  text-transform: uppercase;\n",
  "}\n",
  "\n",
  ".lbp-ump__badge--patron {\n",
  "  border-color: rgba(0, 224, 84, 0.35);\n",
  "  color: var(--lbp-green, #00e054);\n",
  "}\n",
  "\n",
  ".lbp-ump__level {\n",
  "  display: flex;\n",
  "  flex-direction: column;\n",
  "  gap: 8px;\n",
  "  padding: 10px 10px 9px;\n",
  "  border: 1px solid #3d4854;\n",
  "  border-radius: 3px;\n",
  "  background: #242b33;\n",
  "}\n",
  "\n",
  ".lbp-ump__level-head {\n",
  "  display: flex;\n",
  "  align-items: center;\n",
  "  gap: 8px;\n",
  "  min-width: 0;\n",
  "}\n",
  "\n",
  ".lbp-ump__level-badge {\n",
  "  flex: 0 0 auto;\n",
  "  display: inline-flex;\n",
  "  align-items: center;\n",
  "  padding: 2px 6px;\n",
  "  border-radius: 3px;\n",
  "  border: 1px solid #3d4854;\n",
  "  background: #1d2329;\n",
  "  color: #c8d4dc;\n",
  "  font-size: 9px;\n",
  "  font-weight: 800;\n",
  "  letter-spacing: 0.06em;\n",
  "  text-transform: uppercase;\n",
  "  white-space: nowrap;\n",
  "}\n",
  "\n",
  ".lbp-ump__level-name {\n",
  "  min-width: 0;\n",
  "  color: #fff;\n",
  "  font-size: 12px;\n",
  "  font-weight: 700;\n",
  "  letter-spacing: -0.01em;\n",
  "  line-height: 1.25;\n",
  "  overflow: hidden;\n",
  "  text-overflow: ellipsis;\n",
  "  white-space: nowrap;\n",
  "}\n",
  "\n",
  ".lbp-ump__level-bar {\n",
  "  position: relative;\n",
  "  height: 8px;\n",
  "  overflow: hidden;\n",
  "  border-radius: 2px;\n",
  "  background: #1d2329;\n",
  "  border: 1px solid #3d4854;\n",
  "}\n",
  "\n",
  ".lbp-ump__level-bar-fill {\n",
  "  display: block;\n",
  "  height: 100%;\n",
  "  width: 0;\n",
  "  border-radius: 1px;\n",
  "  background: #678;\n",
  "  transition: width 0.2s ease;\n",
  "}\n",
  "\n",
  ".lbp-ump__level-foot {\n",
  "  display: flex;\n",
  "  align-items: baseline;\n",
  "  justify-content: space-between;\n",
  "  gap: 8px;\n",
  "  min-width: 0;\n",
  "}\n",
  "\n",
  ".lbp-ump__level-counts {\n",
  "  flex: 0 0 auto;\n",
  "  color: #9ab;\n",
  "  font-size: 10px;\n",
  "  font-weight: 600;\n",
  "  font-variant-numeric: tabular-nums;\n",
  "}\n",
  "\n",
  ".lbp-ump__level-meta {\n",
  "  min-width: 0;\n",
  "  margin: 0;\n",
  "  color: #789;\n",
  "  font-size: 10px;\n",
  "  line-height: 1.3;\n",
  "  text-align: right;\n",
  "  overflow: hidden;\n",
  "  text-overflow: ellipsis;\n",
  "  white-space: nowrap;\n",
  "}\n",
  "\n",
  "/* Tier theming — accent via --lbp-ump-tier*; card wash + avatar ring + level panel */\n",
  ".lbp-ump__card[class*='lbp-ump__card--tier-'] {\n",
  "  background:\n",
  "    radial-gradient(\n",
  "      ellipse 130% 90% at 12% -10%,\n",
  "      var(--lbp-ump-tier-glow, transparent),\n",
  "      transparent 58%\n",
  "    ),\n",
  "    linear-gradient(\n",
  "      160deg,\n",
  "      var(--lbp-ump-tier-wash, #323a46) 0%,\n",
  "      #2c3440 48%,\n",
  "      var(--lbp-ump-tier-deep, #242b33) 100%\n",
  "    );\n",
  "}\n",
  "\n",
  ".lbp-ump__card[class*='lbp-ump__card--tier-'] .lbp-ump__avatar {\n",
  "  border-width: 2px;\n",
  "  border-color: var(--lbp-ump-tier, #5a6a7a);\n",
  "  box-shadow:\n",
  "    0 0 0 3px var(--lbp-ump-tier-ring, transparent),\n",
  "    0 0 18px var(--lbp-ump-tier-glow, transparent);\n",
  "}\n",
  "\n",
  ".lbp-ump__card[class*='lbp-ump__card--tier-'] .lbp-ump__level {\n",
  "  border-color: var(--lbp-ump-tier-line, #3d4854);\n",
  "  background:\n",
  "    linear-gradient(\n",
  "      135deg,\n",
  "      var(--lbp-ump-tier-panel, rgba(36, 43, 51, 0.95)) 0%,\n",
  "      rgba(29, 35, 41, 0.92) 100%\n",
  "    );\n",
  "}\n",
  "\n",
  ".lbp-ump__card[class*='lbp-ump__card--tier-'] .lbp-ump__level-badge {\n",
  "  border-color: var(--lbp-ump-tier-line, #3d4854);\n",
  "  background: rgba(16, 20, 24, 0.55);\n",
  "  color: var(--lbp-ump-tier-text, #c8d4dc);\n",
  "}\n",
  "\n",
  ".lbp-ump__card[class*='lbp-ump__card--tier-'] .lbp-ump__level-name {\n",
  "  color: var(--lbp-ump-tier-text, #fff);\n",
  "}\n",
  "\n",
  ".lbp-ump__card[class*='lbp-ump__card--tier-'] .lbp-ump__level-bar {\n",
  "  border-color: var(--lbp-ump-tier-line, #3d4854);\n",
  "  background: rgba(16, 20, 24, 0.65);\n",
  "}\n",
  "\n",
  ".lbp-ump__card[class*='lbp-ump__card--tier-'] .lbp-ump__level-bar-fill {\n",
  "  background: linear-gradient(\n",
  "    90deg,\n",
  "    var(--lbp-ump-tier-bar-from, #678),\n",
  "    var(--lbp-ump-tier, #9ab)\n",
  "  );\n",
  "}\n",
  "\n",
  ".lbp-ump__card[class*='lbp-ump__card--tier-'] .lbp-ump__footer {\n",
  "  border-top-color: var(--lbp-ump-tier-line, #456);\n",
  "  background: linear-gradient(\n",
  "    180deg,\n",
  "    var(--lbp-ump-tier-footer, #242b33) 0%,\n",
  "    #1d2329 100%\n",
  "  );\n",
  "}\n",
  "\n",
  ".lbp-ump__card[class*='lbp-ump__card--tier-'] .lbp-ump__stats {\n",
  "  border-color: var(--lbp-ump-tier-line, #3d4854);\n",
  "  background: rgba(29, 35, 41, 0.72);\n",
  "}\n",
  "\n",
  ".lbp-ump__card--tier-newcomer {\n",
  "  --lbp-ump-tier: #678;\n",
  "  --lbp-ump-tier-text: #c8d4dc;\n",
  "  --lbp-ump-tier-wash: #303846;\n",
  "  --lbp-ump-tier-deep: #262c34;\n",
  "  --lbp-ump-tier-glow: rgba(120, 140, 160, 0.12);\n",
  "  --lbp-ump-tier-ring: rgba(120, 140, 160, 0.12);\n",
  "  --lbp-ump-tier-line: #3d4854;\n",
  "  --lbp-ump-tier-panel: rgba(48, 56, 68, 0.85);\n",
  "  --lbp-ump-tier-footer: #242b33;\n",
  "  --lbp-ump-tier-bar-from: #556676;\n",
  "  border-color: #445566;\n",
  "}\n",
  "\n",
  ".lbp-ump__card--tier-explorer {\n",
  "  --lbp-ump-tier: #7a92a8;\n",
  "  --lbp-ump-tier-text: #d0dce6;\n",
  "  --lbp-ump-tier-wash: #34404c;\n",
  "  --lbp-ump-tier-deep: #252d36;\n",
  "  --lbp-ump-tier-glow: rgba(122, 146, 168, 0.28);\n",
  "  --lbp-ump-tier-ring: rgba(122, 146, 168, 0.2);\n",
  "  --lbp-ump-tier-line: rgba(122, 146, 168, 0.4);\n",
  "  --lbp-ump-tier-panel: rgba(52, 68, 84, 0.9);\n",
  "  --lbp-ump-tier-footer: #2a343e;\n",
  "  --lbp-ump-tier-bar-from: #5a7088;\n",
  "  border-color: #5a7088;\n",
  "}\n",
  "\n",
  ".lbp-ump__card--tier-regular {\n",
  "  --lbp-ump-tier: #6f9aba;\n",
  "  --lbp-ump-tier-text: #d4e4f0;\n",
  "  --lbp-ump-tier-wash: #2e4458;\n",
  "  --lbp-ump-tier-deep: #243038;\n",
  "  --lbp-ump-tier-glow: rgba(111, 154, 186, 0.32);\n",
  "  --lbp-ump-tier-ring: rgba(111, 154, 186, 0.22);\n",
  "  --lbp-ump-tier-line: rgba(111, 154, 186, 0.42);\n",
  "  --lbp-ump-tier-panel: rgba(46, 72, 92, 0.92);\n",
  "  --lbp-ump-tier-footer: #283848;\n",
  "  --lbp-ump-tier-bar-from: #4a7898;\n",
  "  border-color: #4f7a98;\n",
  "}\n",
  "\n",
  ".lbp-ump__card--tier-enthusiast {\n",
  "  --lbp-ump-tier: #5eb0d4;\n",
  "  --lbp-ump-tier-text: #dff0f8;\n",
  "  --lbp-ump-tier-wash: #2a4e62;\n",
  "  --lbp-ump-tier-deep: #223440;\n",
  "  --lbp-ump-tier-glow: rgba(94, 176, 212, 0.36);\n",
  "  --lbp-ump-tier-ring: rgba(94, 176, 212, 0.25);\n",
  "  --lbp-ump-tier-line: rgba(94, 176, 212, 0.45);\n",
  "  --lbp-ump-tier-panel: rgba(40, 82, 102, 0.94);\n",
  "  --lbp-ump-tier-footer: #264454;\n",
  "  --lbp-ump-tier-bar-from: #3a88a8;\n",
  "  border-color: #4a8eae;\n",
  "}\n",
  "\n",
  ".lbp-ump__card--tier-bronze {\n",
  "  --lbp-ump-tier: #c8944a;\n",
  "  --lbp-ump-tier-text: #f0d4a8;\n",
  "  --lbp-ump-tier-wash: #4a3828;\n",
  "  --lbp-ump-tier-deep: #2e2820;\n",
  "  --lbp-ump-tier-glow: rgba(200, 148, 74, 0.42);\n",
  "  --lbp-ump-tier-ring: rgba(200, 148, 74, 0.28);\n",
  "  --lbp-ump-tier-line: rgba(200, 148, 74, 0.5);\n",
  "  --lbp-ump-tier-panel: rgba(78, 56, 32, 0.95);\n",
  "  --lbp-ump-tier-footer: #3a2e22;\n",
  "  --lbp-ump-tier-bar-from: #8a6230;\n",
  "  border-color: #a07840;\n",
  "}\n",
  "\n",
  ".lbp-ump__card--tier-silver {\n",
  "  --lbp-ump-tier: #c0d0dc;\n",
  "  --lbp-ump-tier-text: #eef4f8;\n",
  "  --lbp-ump-tier-wash: #3e4a56;\n",
  "  --lbp-ump-tier-deep: #2a3038;\n",
  "  --lbp-ump-tier-glow: rgba(192, 208, 220, 0.4);\n",
  "  --lbp-ump-tier-ring: rgba(192, 208, 220, 0.28);\n",
  "  --lbp-ump-tier-line: rgba(192, 208, 220, 0.48);\n",
  "  --lbp-ump-tier-panel: rgba(64, 78, 90, 0.95);\n",
  "  --lbp-ump-tier-footer: #343e48;\n",
  "  --lbp-ump-tier-bar-from: #8898a8;\n",
  "  border-color: #8a9eae;\n",
  "}\n",
  "\n",
  ".lbp-ump__card--tier-gold {\n",
  "  --lbp-ump-tier: #e0b84a;\n",
  "  --lbp-ump-tier-text: #ffe9a0;\n",
  "  --lbp-ump-tier-wash: #4e4020;\n",
  "  --lbp-ump-tier-deep: #322c1c;\n",
  "  --lbp-ump-tier-glow: rgba(224, 184, 74, 0.48);\n",
  "  --lbp-ump-tier-ring: rgba(224, 184, 74, 0.32);\n",
  "  --lbp-ump-tier-line: rgba(224, 184, 74, 0.55);\n",
  "  --lbp-ump-tier-panel: rgba(86, 68, 24, 0.96);\n",
  "  --lbp-ump-tier-footer: #3e3418;\n",
  "  --lbp-ump-tier-bar-from: #a88828;\n",
  "  border-color: #c4a03a;\n",
  "}\n",
  "\n",
  ".lbp-ump__card--tier-platinum {\n",
  "  --lbp-ump-tier: #d0e4f0;\n",
  "  --lbp-ump-tier-text: #f4fafc;\n",
  "  --lbp-ump-tier-wash: #3a4e5e;\n",
  "  --lbp-ump-tier-deep: #283440;\n",
  "  --lbp-ump-tier-glow: rgba(176, 208, 228, 0.48);\n",
  "  --lbp-ump-tier-ring: rgba(176, 208, 228, 0.32);\n",
  "  --lbp-ump-tier-line: rgba(176, 208, 228, 0.52);\n",
  "  --lbp-ump-tier-panel: rgba(56, 80, 98, 0.96);\n",
  "  --lbp-ump-tier-footer: #304454;\n",
  "  --lbp-ump-tier-bar-from: #88a8bc;\n",
  "  border-color: #9ab8cc;\n",
  "}\n",
  "\n",
  ".lbp-ump__card--tier-sapphire {\n",
  "  --lbp-ump-tier: #4a9ae0;\n",
  "  --lbp-ump-tier-text: #b8dcff;\n",
  "  --lbp-ump-tier-wash: #1e3e68;\n",
  "  --lbp-ump-tier-deep: #1a2c44;\n",
  "  --lbp-ump-tier-glow: rgba(74, 154, 224, 0.5);\n",
  "  --lbp-ump-tier-ring: rgba(74, 154, 224, 0.34);\n",
  "  --lbp-ump-tier-line: rgba(74, 154, 224, 0.55);\n",
  "  --lbp-ump-tier-panel: rgba(28, 68, 112, 0.96);\n",
  "  --lbp-ump-tier-footer: #1e3a58;\n",
  "  --lbp-ump-tier-bar-from: #2868b0;\n",
  "  border-color: #3a7ec4;\n",
  "}\n",
  "\n",
  ".lbp-ump__card--tier-ruby {\n",
  "  --lbp-ump-tier: #e05a70;\n",
  "  --lbp-ump-tier-text: #ffc0cc;\n",
  "  --lbp-ump-tier-wash: #582030;\n",
  "  --lbp-ump-tier-deep: #341820;\n",
  "  --lbp-ump-tier-glow: rgba(224, 90, 112, 0.48);\n",
  "  --lbp-ump-tier-ring: rgba(224, 90, 112, 0.34);\n",
  "  --lbp-ump-tier-line: rgba(224, 90, 112, 0.55);\n",
  "  --lbp-ump-tier-panel: rgba(96, 32, 48, 0.96);\n",
  "  --lbp-ump-tier-footer: #441c28;\n",
  "  --lbp-ump-tier-bar-from: #a03048;\n",
  "  border-color: #b84458;\n",
  "}\n",
  "\n",
  ".lbp-ump__card--tier-emerald {\n",
  "  --lbp-ump-tier: #3cbc6e;\n",
  "  --lbp-ump-tier-text: #b8f0cc;\n",
  "  --lbp-ump-tier-wash: #1e4834;\n",
  "  --lbp-ump-tier-deep: #1a3028;\n",
  "  --lbp-ump-tier-glow: rgba(60, 188, 110, 0.48);\n",
  "  --lbp-ump-tier-ring: rgba(60, 188, 110, 0.34);\n",
  "  --lbp-ump-tier-line: rgba(60, 188, 110, 0.55);\n",
  "  --lbp-ump-tier-panel: rgba(28, 84, 56, 0.96);\n",
  "  --lbp-ump-tier-footer: #1e3e2c;\n",
  "  --lbp-ump-tier-bar-from: #24884c;\n",
  "  border-color: #2e9a58;\n",
  "}\n",
  "\n",
  ".lbp-ump__card--tier-diamond {\n",
  "  --lbp-ump-tier: #7ad4f0;\n",
  "  --lbp-ump-tier-text: #d8f6ff;\n",
  "  --lbp-ump-tier-wash: #1e4e62;\n",
  "  --lbp-ump-tier-deep: #1a3444;\n",
  "  --lbp-ump-tier-glow: rgba(122, 212, 240, 0.55);\n",
  "  --lbp-ump-tier-ring: rgba(122, 212, 240, 0.38);\n",
  "  --lbp-ump-tier-line: rgba(122, 212, 240, 0.58);\n",
  "  --lbp-ump-tier-panel: rgba(32, 88, 112, 0.97);\n",
  "  --lbp-ump-tier-footer: #1e4458;\n",
  "  --lbp-ump-tier-bar-from: #3a98b8;\n",
  "  border-color: #5ab8d4;\n",
  "  box-shadow:\n",
  "    0 18px 50px rgba(0, 0, 0, 0.72),\n",
  "    0 0 28px rgba(122, 212, 240, 0.18);\n",
  "}\n",
  "\n",
  ".lbp-ump__card--tier-master {\n",
  "  --lbp-ump-tier: #3ec8b4;\n",
  "  --lbp-ump-tier-text: #b8f4ea;\n",
  "  --lbp-ump-tier-wash: #1a4a44;\n",
  "  --lbp-ump-tier-deep: #1a3230;\n",
  "  --lbp-ump-tier-glow: rgba(62, 200, 180, 0.52);\n",
  "  --lbp-ump-tier-ring: rgba(62, 200, 180, 0.38);\n",
  "  --lbp-ump-tier-line: rgba(62, 200, 180, 0.58);\n",
  "  --lbp-ump-tier-panel: rgba(24, 88, 80, 0.97);\n",
  "  --lbp-ump-tier-footer: #1a403c;\n",
  "  --lbp-ump-tier-bar-from: #249888;\n",
  "  border-color: #2eaea0;\n",
  "  box-shadow:\n",
  "    0 18px 50px rgba(0, 0, 0, 0.72),\n",
  "    0 0 28px rgba(62, 200, 180, 0.18);\n",
  "}\n",
  "\n",
  ".lbp-ump__card--tier-legend {\n",
  "  --lbp-ump-tier: #ff8a3a;\n",
  "  --lbp-ump-tier-text: #ffd0a8;\n",
  "  --lbp-ump-tier-wash: #5a3018;\n",
  "  --lbp-ump-tier-deep: #362018;\n",
  "  --lbp-ump-tier-glow: rgba(255, 138, 58, 0.55);\n",
  "  --lbp-ump-tier-ring: rgba(255, 138, 58, 0.4);\n",
  "  --lbp-ump-tier-line: rgba(255, 138, 58, 0.6);\n",
  "  --lbp-ump-tier-panel: rgba(104, 52, 20, 0.97);\n",
  "  --lbp-ump-tier-footer: #442414;\n",
  "  --lbp-ump-tier-bar-from: #c85a20;\n",
  "  border-color: #e07830;\n",
  "  box-shadow:\n",
  "    0 18px 50px rgba(0, 0, 0, 0.72),\n",
  "    0 0 32px rgba(255, 138, 58, 0.22);\n",
  "}\n",
  "\n",
  ".lbp-ump__card--tier-hallOfFame {\n",
  "  --lbp-ump-tier: #f0d060;\n",
  "  --lbp-ump-tier-text: #fff2b8;\n",
  "  --lbp-ump-tier-wash: #5a4820;\n",
  "  --lbp-ump-tier-deep: #382e18;\n",
  "  --lbp-ump-tier-glow: rgba(240, 208, 96, 0.58);\n",
  "  --lbp-ump-tier-ring: rgba(240, 208, 96, 0.42);\n",
  "  --lbp-ump-tier-line: rgba(240, 208, 96, 0.62);\n",
  "  --lbp-ump-tier-panel: rgba(104, 82, 24, 0.98);\n",
  "  --lbp-ump-tier-footer: #463818;\n",
  "  --lbp-ump-tier-bar-from: #c4a028;\n",
  "  border-color: #e8c84a;\n",
  "  box-shadow:\n",
  "    0 18px 50px rgba(0, 0, 0, 0.72),\n",
  "    0 0 36px rgba(240, 208, 96, 0.28);\n",
  "}\n",
  "\n",
  ".lbp-ump__location {\n",
  "  margin: 0;\n",
  "  color: #9ab;\n",
  "  font-size: 11px;\n",
  "}\n",
  "\n",
  ".lbp-ump__bio {\n",
  "  margin: 0;\n",
  "  color: #c8d4dc;\n",
  "  font-size: 12px;\n",
  "  line-height: 1.45;\n",
  "  display: -webkit-box;\n",
  "  -webkit-line-clamp: 3;\n",
  "  -webkit-box-orient: vertical;\n",
  "  overflow: hidden;\n",
  "}\n",
  "\n",
  ".lbp-ump__section {\n",
  "  min-width: 0;\n",
  "}\n",
  "\n",
  ".lbp-ump__section-title {\n",
  "  display: block;\n",
  "  margin: 0 0 8px;\n",
  "  padding-bottom: 4px;\n",
  "  border-bottom: 1px solid #456;\n",
  "  color: #789;\n",
  "  font-size: 10px;\n",
  "  font-weight: 800;\n",
  "  letter-spacing: 0.1em;\n",
  "  line-height: 1.2;\n",
  "  text-transform: uppercase;\n",
  "  text-decoration: none;\n",
  "}\n",
  "\n",
  "a.lbp-ump__section-title:hover,\n",
  "a.lbp-ump__section-title:focus-visible {\n",
  "  color: var(--lbp-blue, #40bcf4);\n",
  "  outline: none;\n",
  "}\n",
  "\n",
  ".lbp-ump__stats {\n",
  "  display: flex;\n",
  "  align-items: stretch;\n",
  "  overflow: hidden;\n",
  "  border: 1px solid #3d4854;\n",
  "  border-radius: 3px;\n",
  "  background: #242b33;\n",
  "}\n",
  "\n",
  ".lbp-ump__stat {\n",
  "  display: flex;\n",
  "  flex: 1 1 0;\n",
  "  flex-direction: column;\n",
  "  align-items: center;\n",
  "  justify-content: flex-start;\n",
  "  gap: 4px;\n",
  "  min-width: 0;\n",
  "  padding: 10px 2px 9px;\n",
  "  text-align: center;\n",
  "  text-decoration: none;\n",
  "  color: inherit;\n",
  "  transition: background-color 0.15s ease;\n",
  "}\n",
  "\n",
  ".lbp-ump__stat + .lbp-ump__stat {\n",
  "  border-left: 1px solid #456;\n",
  "}\n",
  "\n",
  "a.lbp-ump__stat:hover,\n",
  "a.lbp-ump__stat:focus-visible {\n",
  "  background: #303840;\n",
  "  outline: none;\n",
  "}\n",
  "\n",
  "a.lbp-ump__stat:hover .lbp-ump__stat-value,\n",
  "a.lbp-ump__stat:focus-visible .lbp-ump__stat-value {\n",
  "  color: var(--lbp-blue, #40bcf4);\n",
  "}\n",
  "\n",
  "a.lbp-ump__stat:focus-visible {\n",
  "  outline: 2px solid rgba(64, 188, 244, 0.55);\n",
  "  outline-offset: -2px;\n",
  "  z-index: 1;\n",
  "}\n",
  "\n",
  ".lbp-ump__stat-value {\n",
  "  color: #fff;\n",
  "  font-size: 15px;\n",
  "  font-weight: 700;\n",
  "  font-variant-numeric: tabular-nums;\n",
  "  letter-spacing: -0.03em;\n",
  "  line-height: 1.1;\n",
  "}\n",
  "\n",
  ".lbp-ump__stat-label {\n",
  "  display: -webkit-box;\n",
  "  -webkit-box-orient: vertical;\n",
  "  -webkit-line-clamp: 2;\n",
  "  overflow: hidden;\n",
  "  max-width: 100%;\n",
  "  color: #789;\n",
  "  font-size: 8px;\n",
  "  font-weight: 800;\n",
  "  letter-spacing: 0.03em;\n",
  "  text-transform: uppercase;\n",
  "  line-height: 1.2;\n",
  "  word-break: break-word;\n",
  "}\n",
  "\n",
  ".lbp-ump__poster-row {\n",
  "  display: grid;\n",
  "  grid-template-columns: repeat(4, minmax(0, 1fr));\n",
  "  gap: 6px;\n",
  "}\n",
  "\n",
  ".lbp-ump__poster {\n",
  "  display: flex;\n",
  "  flex-direction: column;\n",
  "  gap: 4px;\n",
  "  min-width: 0;\n",
  "  text-decoration: none;\n",
  "  color: inherit;\n",
  "}\n",
  "\n",
  ".lbp-ump__poster:focus-visible .lbp-ump__poster-frame {\n",
  "  outline: 2px solid rgba(64, 188, 244, 0.55);\n",
  "  outline-offset: 1px;\n",
  "}\n",
  "\n",
  ".lbp-ump__poster-frame {\n",
  "  display: block;\n",
  "  aspect-ratio: 2 / 3;\n",
  "  border-radius: 3px;\n",
  "  overflow: hidden;\n",
  "  background: #1d2329;\n",
  "  border: 1px solid #3d4854;\n",
  "}\n",
  "\n",
  ".lbp-ump__poster:hover .lbp-ump__poster-frame {\n",
  "  border-color: #678;\n",
  "}\n",
  "\n",
  ".lbp-ump__poster-frame img,\n",
  ".lbp-ump__poster-ph {\n",
  "  display: block;\n",
  "  width: 100%;\n",
  "  height: 100%;\n",
  "  object-fit: cover;\n",
  "}\n",
  "\n",
  ".lbp-ump__poster-ph {\n",
  "  background: #242b33;\n",
  "}\n",
  "\n",
  ".lbp-ump__poster-rating {\n",
  "  display: block;\n",
  "  min-height: 12px;\n",
  "  color: #00c030;\n",
  "  font-size: 10px;\n",
  "  font-weight: 700;\n",
  "  letter-spacing: -0.02em;\n",
  "  line-height: 1.2;\n",
  "  text-align: center;\n",
  "  font-variant-numeric: tabular-nums;\n",
  "}\n",
  "\n",
  ".lbp-ump__poster-rating--empty {\n",
  "  visibility: hidden;\n",
  "}\n",
  "\n",
  ".lbp-ump__status {\n",
  "  color: #9ab;\n",
  "  font-size: 12px;\n",
  "}\n",
  "\n",
  ".lbp-ump__footer {\n",
  "  display: flex;\n",
  "  justify-content: stretch;\n",
  "  gap: 8px;\n",
  "  padding: 10px 12px;\n",
  "  background: #242b33;\n",
  "  border-top: 1px solid #456;\n",
  "}\n",
  "\n",
  ".lbp-ump__cta {\n",
  "  display: flex;\n",
  "  flex: 1 1 auto;\n",
  "  align-items: center;\n",
  "  justify-content: center;\n",
  "  width: 100%;\n",
  "  box-sizing: border-box;\n",
  "  text-align: center;\n",
  "  text-decoration: none;\n",
  "}\n",
  "\n",
  ".lbp-ump__cta:focus-visible {\n",
  "  outline: 2px solid rgba(64, 188, 244, 0.55);\n",
  "  outline-offset: 2px;\n",
  "}\n",
  "\n",
  ".lbp-ump__bone {\n",
  "  display: inline-block;\n",
  "  border-radius: 3px;\n",
  "  background: linear-gradient(90deg, #242b33 0%, #303840 50%, #242b33 100%);\n",
  "  background-size: 200% 100%;\n",
  "  animation: lbp-ump-shimmer 1.1s ease-in-out infinite;\n",
  "}\n",
  "\n",
  ".lbp-ump__bone--avatar {\n",
  "  width: 100%;\n",
  "  height: 100%;\n",
  "  border-radius: 50%;\n",
  "}\n",
  "\n",
  ".lbp-ump__bone--title {\n",
  "  width: 70%;\n",
  "  height: 14px;\n",
  "}\n",
  "\n",
  ".lbp-ump__bone--title-2 {\n",
  "  width: 45%;\n",
  "  height: 14px;\n",
  "}\n",
  "\n",
  ".lbp-ump__bone--handle {\n",
  "  width: 36%;\n",
  "  height: 10px;\n",
  "}\n",
  "\n",
  ".lbp-ump__bone--line-short {\n",
  "  width: 40%;\n",
  "  height: 10px;\n",
  "}\n",
  "\n",
  ".lbp-ump__bone--desc {\n",
  "  display: block;\n",
  "  width: 100%;\n",
  "  height: 10px;\n",
  "  margin-bottom: 6px;\n",
  "}\n",
  "\n",
  ".lbp-ump__bone--desc-short {\n",
  "  display: block;\n",
  "  width: 72%;\n",
  "  height: 10px;\n",
  "}\n",
  "\n",
  ".lbp-ump__stats .lbp-ump__bone--stat {\n",
  "  flex: 1 1 0;\n",
  "  width: auto;\n",
  "  height: 46px;\n",
  "  margin: 0;\n",
  "  border-radius: 0;\n",
  "}\n",
  "\n",
  ".lbp-ump__stats .lbp-ump__bone--stat + .lbp-ump__bone--stat {\n",
  "  border-left: 1px solid #456;\n",
  "}\n",
  "\n",
  ".lbp-ump__bone--section {\n",
  "  width: 48%;\n",
  "  height: 10px;\n",
  "}\n",
  "\n",
  ".lbp-ump__bone--poster {\n",
  "  display: block;\n",
  "  width: 100%;\n",
  "  height: 100%;\n",
  "  border-radius: 3px;\n",
  "}\n",
  "\n",
  ".lbp-ump__bone--rating {\n",
  "  width: 28px;\n",
  "  height: 8px;\n",
  "  margin: 0 auto;\n",
  "}\n",
  "\n",
  ".lbp-ump__bone--level-badge {\n",
  "  width: 36px;\n",
  "  height: 16px;\n",
  "  flex: 0 0 auto;\n",
  "}\n",
  "\n",
  ".lbp-ump__bone--level-title {\n",
  "  width: 42%;\n",
  "  height: 12px;\n",
  "}\n",
  "\n",
  ".lbp-ump__bone--level-bar {\n",
  "  display: block;\n",
  "  width: 100%;\n",
  "  height: 6px;\n",
  "  border-radius: 2px;\n",
  "}\n",
  "\n",
  ".lbp-ump__bone--level-meta {\n",
  "  display: block;\n",
  "  width: 55%;\n",
  "  height: 8px;\n",
  "}\n",
  "\n",
  "@keyframes lbp-ump-shimmer {\n",
  "  0% {\n",
  "    background-position: 100% 0;\n",
  "  }\n",
  "  100% {\n",
  "    background-position: -100% 0;\n",
  "  }\n",
  "}\n",
  "\n",
  "@media (prefers-reduced-motion: reduce) {\n",
  "  .lbp-ump,\n",
  "  .lbp-ump.is-leaving {\n",
  "    transition: none;\n",
  "  }\n",
  "\n",
  "  .lbp-ump__stat {\n",
  "    transition: none;\n",
  "  }\n",
  "\n",
  "  .lbp-ump__level-bar-fill {\n",
  "    transition: none;\n",
  "  }\n",
  "\n",
  "  .lbp-ump__bone {\n",
  "    animation: none;\n",
  "  }\n",
  "}\n",
  "/* Live preview cards inside settings tabs. Example UI only. */\n",
  "\n",
  ".lbp-preview {\n",
  "  background: #1b2127;\n",
  "  border: 1px solid #3d4854;\n",
  "  border-left: 3px solid var(--lbp-green);\n",
  "  border-radius: 3px;\n",
  "  margin: 0 0 18px;\n",
  "  overflow: hidden;\n",
  "  padding: 12px 13px 11px;\n",
  "  position: relative;\n",
  "}\n",
  "\n",
  ".lbp-preview [hidden] {\n",
  "  display: none !important;\n",
  "}\n",
  "\n",
  ".lbp-preview__head {\n",
  "  align-items: center;\n",
  "  display: flex;\n",
  "  gap: 10px;\n",
  "  justify-content: space-between;\n",
  "  margin-bottom: 9px;\n",
  "  min-width: 0;\n",
  "}\n",
  "\n",
  ".lbp-preview__eyebrow {\n",
  "  align-items: center;\n",
  "  color: var(--lbp-green);\n",
  "  display: inline-flex;\n",
  "  flex: 0 0 auto;\n",
  "  font-size: 9px;\n",
  "  font-weight: 800;\n",
  "  gap: 7px;\n",
  "  letter-spacing: 0.14em;\n",
  "  text-transform: uppercase;\n",
  "}\n",
  "\n",
  ".lbp-preview__live-dot {\n",
  "  background: var(--lbp-green);\n",
  "  border-radius: 50%;\n",
  "  box-shadow: 0 0 0 3px rgba(0, 224, 84, 0.14);\n",
  "  display: inline-block;\n",
  "  height: 6px;\n",
  "  width: 6px;\n",
  "}\n",
  "\n",
  ".lbp-preview__meta {\n",
  "  color: #789;\n",
  "  font-size: 10px;\n",
  "  font-weight: 600;\n",
  "  letter-spacing: 0.02em;\n",
  "  min-width: 0;\n",
  "  overflow: hidden;\n",
  "  text-align: right;\n",
  "  text-overflow: ellipsis;\n",
  "  white-space: nowrap;\n",
  "}\n",
  "\n",
  ".lbp-preview__stage {\n",
  "  background: #14181c;\n",
  "  border: 1px solid #313b44;\n",
  "  border-radius: 3px;\n",
  "  overflow: hidden;\n",
  "  position: relative;\n",
  "}\n",
  "\n",
  ".lbp-preview__note {\n",
  "  align-items: baseline;\n",
  "  color: #9ab;\n",
  "  display: flex;\n",
  "  flex-wrap: wrap;\n",
  "  font-size: 10.5px;\n",
  "  gap: 5px;\n",
  "  line-height: 1.45;\n",
  "  margin: 8px 0 0;\n",
  "}\n",
  "\n",
  ".lbp-preview__note b {\n",
  "  color: #def;\n",
  "  font-weight: 700;\n",
  "}\n",
  "\n",
  ".lbp-preview__empty {\n",
  "  color: #678;\n",
  "  font-size: 10px;\n",
  "  line-height: 1.4;\n",
  "  margin: 2px 0 0;\n",
  "}\n",
  "\n",
  ".lbp-preview__spot-hint {\n",
  "  align-items: center;\n",
  "  color: #789;\n",
  "  display: flex;\n",
  "  font-size: 10px;\n",
  "  gap: 6px;\n",
  "  line-height: 1.4;\n",
  "  margin: 6px 0 0;\n",
  "}\n",
  "\n",
  ".lbp-preview__spot-hint::before {\n",
  "  border: 1px solid rgba(0, 224, 84, 0.65);\n",
  "  border-radius: 2px;\n",
  "  content: '';\n",
  "  flex: none;\n",
  "  height: 7px;\n",
  "  width: 7px;\n",
  "}\n",
  "\n",
  ".lbp-preview .is-sample {\n",
  "  background-color: rgba(0, 224, 84, 0.09);\n",
  "  border-radius: 3px;\n",
  "  outline: 2px solid var(--lbp-green);\n",
  "  outline-offset: 2px;\n",
  "}\n",
  "\n",
  ".lbp-preview__off {\n",
  "  align-items: center;\n",
  "  background: rgba(20, 24, 28, 0.78);\n",
  "  color: #c8d4dc;\n",
  "  display: grid;\n",
  "  font-size: 10px;\n",
  "  font-weight: 700;\n",
  "  inset: 0;\n",
  "  letter-spacing: 0.06em;\n",
  "  padding: 12px;\n",
  "  place-items: center;\n",
  "  position: absolute;\n",
  "  text-align: center;\n",
  "  text-transform: uppercase;\n",
  "  z-index: 2;\n",
  "}\n",
  "\n",
  ".lbp-preview .is-preview-dim {\n",
  "  filter: grayscale(0.35);\n",
  "  opacity: 0.24;\n",
  "  pointer-events: none;\n",
  "}\n",
  "\n",
  "/* General: toast placement ------------------------------------------------ */\n",
  "\n",
  ".lbp-preview__stage--toast {\n",
  "  height: 158px;\n",
  "}\n",
  "\n",
  ".lbp-preview__mini-page {\n",
  "  display: flex;\n",
  "  flex-direction: column;\n",
  "  gap: 7px;\n",
  "  inset: 0;\n",
  "  padding: 13px 14px;\n",
  "  position: absolute;\n",
  "}\n",
  "\n",
  ".lbp-preview__mini-brand {\n",
  "  display: flex;\n",
  "  gap: 4px;\n",
  "  margin-bottom: 4px;\n",
  "}\n",
  "\n",
  ".lbp-preview__mini-brand i {\n",
  "  border-radius: 50%;\n",
  "  display: block;\n",
  "  height: 7px;\n",
  "  width: 7px;\n",
  "}\n",
  "\n",
  ".lbp-preview__mini-brand i:nth-child(1) {\n",
  "  background: var(--lbp-orange);\n",
  "}\n",
  "\n",
  ".lbp-preview__mini-brand i:nth-child(2) {\n",
  "  background: var(--lbp-green);\n",
  "}\n",
  "\n",
  ".lbp-preview__mini-brand i:nth-child(3) {\n",
  "  background: var(--lbp-blue);\n",
  "}\n",
  "\n",
  ".lbp-preview__mini-line {\n",
  "  background: #2a333d;\n",
  "  border-radius: 2px;\n",
  "  display: block;\n",
  "  height: 5px;\n",
  "}\n",
  "\n",
  ".lbp-preview__mini-poster {\n",
  "  background: linear-gradient(145deg, #37414c 0%, #232b33 70%);\n",
  "  border: 1px solid #3d4854;\n",
  "  border-radius: 3px;\n",
  "  height: 54px;\n",
  "  margin-top: 4px;\n",
  "  width: 37px;\n",
  "}\n",
  "\n",
  ".lbp-preview__toast {\n",
  "  align-items: flex-start;\n",
  "  background: #2c3440;\n",
  "  border: 1px solid #456;\n",
  "  border-radius: 4px;\n",
  "  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.5);\n",
  "  display: flex;\n",
  "  gap: 7px;\n",
  "  max-width: 74%;\n",
  "  padding: 8px 9px;\n",
  "  position: absolute;\n",
  "  width: 210px;\n",
  "  z-index: 1;\n",
  "}\n",
  "\n",
  ".lbp-preview__toast[data-pos='top-right'] {\n",
  "  right: 9px;\n",
  "  top: 9px;\n",
  "}\n",
  "\n",
  ".lbp-preview__toast[data-pos='top-left'] {\n",
  "  left: 9px;\n",
  "  top: 9px;\n",
  "}\n",
  "\n",
  ".lbp-preview__toast[data-pos='top-center'] {\n",
  "  left: 50%;\n",
  "  top: 9px;\n",
  "  transform: translateX(-50%);\n",
  "}\n",
  "\n",
  ".lbp-preview__toast[data-pos='bottom-right'] {\n",
  "  bottom: 9px;\n",
  "  right: 9px;\n",
  "}\n",
  "\n",
  ".lbp-preview__toast[data-pos='bottom-left'] {\n",
  "  bottom: 9px;\n",
  "  left: 9px;\n",
  "}\n",
  "\n",
  ".lbp-preview__toast[data-pos='bottom-center'] {\n",
  "  bottom: 9px;\n",
  "  left: 50%;\n",
  "  transform: translateX(-50%);\n",
  "}\n",
  "\n",
  ".lbp-preview__toast-dot {\n",
  "  background: var(--lbp-green);\n",
  "  border-radius: 50%;\n",
  "  flex: none;\n",
  "  height: 6px;\n",
  "  margin-top: 4px;\n",
  "  width: 6px;\n",
  "}\n",
  "\n",
  ".lbp-preview__toast-copy {\n",
  "  display: flex;\n",
  "  flex-direction: column;\n",
  "  min-width: 0;\n",
  "}\n",
  "\n",
  ".lbp-preview__toast-copy strong {\n",
  "  color: #f3f6f8;\n",
  "  font-size: 10.5px;\n",
  "  font-weight: 700;\n",
  "  line-height: 1.3;\n",
  "}\n",
  "\n",
  ".lbp-preview__toast-copy small {\n",
  "  color: #9ab;\n",
  "  font-size: 9.5px;\n",
  "  line-height: 1.35;\n",
  "  margin-top: 1px;\n",
  "}\n",
  "\n",
  "/* Film page: scores + cast ----------------------------------------------- */\n",
  "\n",
  ".lbp-preview__stage--film-page {\n",
  "  display: grid;\n",
  "  gap: 9px;\n",
  "  grid-template-columns: repeat(auto-fit, minmax(128px, 1fr));\n",
  "  padding: 10px;\n",
  "}\n",
  "\n",
  ".lbp-preview__side,\n",
  ".lbp-preview__film-main {\n",
  "  display: flex;\n",
  "  flex-direction: column;\n",
  "  gap: 8px;\n",
  "  min-width: 0;\n",
  "}\n",
  "\n",
  ".lbp-preview__rating-block {\n",
  "  background: #242b33;\n",
  "  border: 1px solid #3d4854;\n",
  "  border-radius: 3px;\n",
  "  overflow: hidden;\n",
  "  padding: 7px 8px 5px;\n",
  "}\n",
  "\n",
  ".lbp-preview__source {\n",
  "  align-items: center;\n",
  "  color: #c8d4dc;\n",
  "  display: flex;\n",
  "  font-size: 9px;\n",
  "  font-weight: 800;\n",
  "  gap: 6px;\n",
  "  letter-spacing: 0.08em;\n",
  "  margin-bottom: 3px;\n",
  "  text-transform: uppercase;\n",
  "}\n",
  "\n",
  ".lbp-preview__source i,\n",
  ".lbp-fmp-demo__ext i {\n",
  "  border-radius: 50%;\n",
  "  display: inline-block;\n",
  "  flex: none;\n",
  "  height: 6px;\n",
  "  width: 6px;\n",
  "}\n",
  "\n",
  ".lbp-preview__source i.is-rt,\n",
  ".lbp-fmp-demo__ext i.is-rt {\n",
  "  background: var(--lbp-orange);\n",
  "}\n",
  "\n",
  ".lbp-preview__source i.is-mc,\n",
  ".lbp-fmp-demo__ext i.is-mc {\n",
  "  background: #66cc33;\n",
  "}\n",
  "\n",
  ".lbp-preview__score-row {\n",
  "  align-items: center;\n",
  "  border-top: 1px solid #313b44;\n",
  "  display: flex;\n",
  "  gap: 8px;\n",
  "  padding: 5px 0;\n",
  "}\n",
  "\n",
  ".lbp-preview__score-row:first-of-type {\n",
  "  border-top: 0;\n",
  "}\n",
  "\n",
  ".lbp-preview__score-row strong {\n",
  "  color: #fff;\n",
  "  flex: none;\n",
  "  font-size: 15px;\n",
  "  font-variant-numeric: tabular-nums;\n",
  "  font-weight: 700;\n",
  "  letter-spacing: -0.03em;\n",
  "  min-width: 36px;\n",
  "}\n",
  "\n",
  ".lbp-preview__score-row.is-critics strong {\n",
  "  color: var(--lbp-orange);\n",
  "}\n",
  "\n",
  ".lbp-preview__score-row.is-audience strong {\n",
  "  color: #ffb640;\n",
  "}\n",
  "\n",
  ".lbp-preview__score-row.is-metascore strong {\n",
  "  color: #66cc33;\n",
  "}\n",
  "\n",
  ".lbp-preview__score-row > span {\n",
  "  display: flex;\n",
  "  flex-direction: column;\n",
  "  min-width: 0;\n",
  "}\n",
  "\n",
  ".lbp-preview__score-row b {\n",
  "  color: #f3f6f8;\n",
  "  font-size: 10px;\n",
  "  font-weight: 600;\n",
  "  line-height: 1.25;\n",
  "}\n",
  "\n",
  ".lbp-preview__score-row small {\n",
  "  color: #789;\n",
  "  font-size: 9px;\n",
  "  line-height: 1.3;\n",
  "  margin-top: 1px;\n",
  "  overflow: hidden;\n",
  "  text-overflow: ellipsis;\n",
  "  white-space: nowrap;\n",
  "}\n",
  "\n",
  ".lbp-preview__mini-label {\n",
  "  color: #789;\n",
  "  display: block;\n",
  "  font-size: 8.5px;\n",
  "  font-weight: 800;\n",
  "  letter-spacing: 0.1em;\n",
  "  margin-bottom: 5px;\n",
  "  text-transform: uppercase;\n",
  "}\n",
  "\n",
  ".lbp-preview__faces {\n",
  "  display: flex;\n",
  "  flex-wrap: wrap;\n",
  "  gap: 6px;\n",
  "}\n",
  "\n",
  ".lbp-preview__face {\n",
  "  align-items: center;\n",
  "  display: flex;\n",
  "  flex-direction: column;\n",
  "  gap: 3px;\n",
  "  text-align: center;\n",
  "  width: 52px;\n",
  "}\n",
  "\n",
  ".lbp-preview__face i {\n",
  "  align-items: center;\n",
  "  background: linear-gradient(145deg, #3a4652 0%, #252e37 100%);\n",
  "  border: 1px solid #44505c;\n",
  "  border-radius: 50%;\n",
  "  color: #c8d4dc;\n",
  "  display: flex;\n",
  "  font-size: 9px;\n",
  "  font-style: normal;\n",
  "  font-weight: 700;\n",
  "  height: 32px;\n",
  "  justify-content: center;\n",
  "  width: 32px;\n",
  "}\n",
  "\n",
  ".lbp-preview__faces--crew .lbp-preview__face i {\n",
  "  border-radius: 4px;\n",
  "}\n",
  "\n",
  ".lbp-preview__face small {\n",
  "  color: #9ab;\n",
  "  font-size: 8.5px;\n",
  "  line-height: 1.25;\n",
  "  max-width: 100%;\n",
  "  overflow: hidden;\n",
  "  text-overflow: ellipsis;\n",
  "  white-space: nowrap;\n",
  "}\n",
  "\n",
  "/* Film card mock --------------------------------------------------------- */\n",
  "\n",
  ".lbp-preview__stage--card {\n",
  "  padding: 10px;\n",
  "}\n",
  "\n",
  ".lbp-fmp-demo,\n",
  ".lbp-ump-demo,\n",
  ".lbp-pmp-demo {\n",
  "  background: #242b33;\n",
  "  border: 1px solid #3d4854;\n",
  "  border-radius: 3px;\n",
  "  padding: 10px;\n",
  "  position: relative;\n",
  "  transition: border-color 0.15s ease, box-shadow 0.15s ease;\n",
  "}\n",
  "\n",
  ".lbp-fmp-demo.is-leveled {\n",
  "  border-color: #7f95a8;\n",
  "  box-shadow: 0 0 0 2px rgba(127, 149, 168, 0.12);\n",
  "}\n",
  "\n",
  ".lbp-fmp-demo__top {\n",
  "  display: grid;\n",
  "  gap: 10px;\n",
  "  grid-template-columns: 54px minmax(0, 1fr);\n",
  "}\n",
  "\n",
  ".lbp-fmp-demo__poster {\n",
  "  align-items: flex-end;\n",
  "  background:\n",
  "    linear-gradient(160deg, rgba(255, 128, 0, 0.2) 0%, transparent 55%),\n",
  "    linear-gradient(145deg, #5a6f88 0%, #26313d 72%);\n",
  "  border: 1px solid #44505c;\n",
  "  border-radius: 3px;\n",
  "  display: flex;\n",
  "  height: 81px;\n",
  "  justify-content: center;\n",
  "  padding-bottom: 5px;\n",
  "  width: 54px;\n",
  "}\n",
  "\n",
  ".lbp-fmp-demo__poster span {\n",
  "  color: rgba(255, 255, 255, 0.72);\n",
  "  font-size: 7.5px;\n",
  "  font-weight: 800;\n",
  "  letter-spacing: 0.12em;\n",
  "}\n",
  "\n",
  ".lbp-fmp-demo__head {\n",
  "  min-width: 0;\n",
  "}\n",
  "\n",
  ".lbp-fmp-demo__title-row {\n",
  "  display: flex;\n",
  "  align-items: baseline;\n",
  "  gap: 6px;\n",
  "}\n",
  "\n",
  ".lbp-fmp-demo__title {\n",
  "  color: #fff;\n",
  "  font-size: 13px;\n",
  "  font-weight: 700;\n",
  "  letter-spacing: -0.015em;\n",
  "  line-height: 1.2;\n",
  "}\n",
  "\n",
  ".lbp-fmp-demo__meta {\n",
  "  align-items: center;\n",
  "  color: #9ab;\n",
  "  display: flex;\n",
  "  font-size: 9.5px;\n",
  "  gap: 6px;\n",
  "  margin-top: 2px;\n",
  "}\n",
  "\n",
  ".lbp-fmp-demo__meta span + span::before {\n",
  "  color: #678;\n",
  "  content: '·';\n",
  "  margin-right: 6px;\n",
  "}\n",
  "\n",
  ".lbp-fmp-demo__rating {\n",
  "  align-items: baseline;\n",
  "  display: flex;\n",
  "  gap: 6px;\n",
  "  margin-top: 5px;\n",
  "  min-width: 0;\n",
  "}\n",
  "\n",
  ".lbp-fmp-demo__rating b {\n",
  "  color: var(--lbp-green);\n",
  "  flex: none;\n",
  "  font-size: 12px;\n",
  "  font-variant-numeric: tabular-nums;\n",
  "  font-weight: 700;\n",
  "}\n",
  "\n",
  ".lbp-fmp-demo__rating small {\n",
  "  color: #9ab;\n",
  "  font-size: 9px;\n",
  "  overflow: hidden;\n",
  "  text-overflow: ellipsis;\n",
  "  white-space: nowrap;\n",
  "}\n",
  "\n",
  ".lbp-fmp-demo__ext-scores {\n",
  "  display: flex;\n",
  "  flex-wrap: wrap;\n",
  "  gap: 5px;\n",
  "  margin-top: 6px;\n",
  "}\n",
  "\n",
  ".lbp-fmp-demo__ext {\n",
  "  align-items: center;\n",
  "  background: #1d2329;\n",
  "  border: 1px solid #3d4854;\n",
  "  border-radius: 3px;\n",
  "  color: #f3f6f8;\n",
  "  display: inline-flex;\n",
  "  font-size: 9.5px;\n",
  "  font-variant-numeric: tabular-nums;\n",
  "  font-weight: 700;\n",
  "  gap: 4px;\n",
  "  padding: 2px 5px;\n",
  "}\n",
  "\n",
  ".lbp-fmp-demo__ext b {\n",
  "  border-left: 1px solid #3d4854;\n",
  "  color: #9ab;\n",
  "  font-weight: 600;\n",
  "  margin-left: 3px;\n",
  "  padding-left: 4px;\n",
  "}\n",
  "\n",
  ".lbp-fmp-demo__status {\n",
  "  align-items: center;\n",
  "  display: flex;\n",
  "  flex-wrap: wrap;\n",
  "  gap: 4px;\n",
  "  margin-top: 8px;\n",
  "}\n",
  "\n",
  ".lbp-fmp-demo__status span {\n",
  "  background: #1d2329;\n",
  "  border: 1px solid #3d4854;\n",
  "  border-radius: 3px;\n",
  "  color: #c8d4dc;\n",
  "  font-size: 8.5px;\n",
  "  font-weight: 600;\n",
  "  padding: 2px 5px;\n",
  "}\n",
  "\n",
  ".lbp-fmp-demo__status span:nth-child(1) {\n",
  "  border-color: rgba(0, 224, 84, 0.35);\n",
  "  color: var(--lbp-green);\n",
  "}\n",
  "\n",
  ".lbp-fmp-demo__status b {\n",
  "  color: #ff8000;\n",
  "  font-size: 10px;\n",
  "  font-variant-numeric: tabular-nums;\n",
  "  margin-left: auto;\n",
  "}\n",
  "\n",
  ".lbp-fmp-demo__level {\n",
  "  align-items: center;\n",
  "  background: #1d2329;\n",
  "  border: 1px solid #3d4854;\n",
  "  border-radius: 3px;\n",
  "  display: flex;\n",
  "  gap: 6px;\n",
  "  margin-top: 7px;\n",
  "  padding: 5px 7px;\n",
  "}\n",
  "\n",
  ".lbp-fmp-demo__level-badge,\n",
  ".lbp-ump-demo__level-badge {\n",
  "  background: rgba(0, 224, 84, 0.12);\n",
  "  border: 1px solid rgba(0, 224, 84, 0.35);\n",
  "  border-radius: 3px;\n",
  "  color: var(--lbp-green);\n",
  "  font-size: 8.5px;\n",
  "  font-variant-numeric: tabular-nums;\n",
  "  font-weight: 800;\n",
  "  padding: 1px 4px;\n",
  "}\n",
  "\n",
  ".lbp-fmp-demo__level b,\n",
  ".lbp-ump-demo__level-head b {\n",
  "  color: #def;\n",
  "  font-size: 9.5px;\n",
  "  font-weight: 700;\n",
  "}\n",
  "\n",
  ".lbp-fmp-demo__level-bar,\n",
  ".lbp-ump-demo__level-bar {\n",
  "  background: #14181c;\n",
  "  border-radius: 999px;\n",
  "  display: block;\n",
  "  flex: 1 1 auto;\n",
  "  height: 4px;\n",
  "  min-width: 26px;\n",
  "  overflow: hidden;\n",
  "}\n",
  "\n",
  ".lbp-fmp-demo__level-bar i,\n",
  ".lbp-ump-demo__level-bar i {\n",
  "  background: var(--lbp-green);\n",
  "  border-radius: inherit;\n",
  "  display: block;\n",
  "  height: 100%;\n",
  "}\n",
  "\n",
  ".lbp-fmp-demo__tagline {\n",
  "  border-left: 2px solid #456;\n",
  "  color: #c8d4dc;\n",
  "  font-size: 9.5px;\n",
  "  font-style: italic;\n",
  "  line-height: 1.45;\n",
  "  margin: 8px 0 0;\n",
  "  padding-left: 7px;\n",
  "}\n",
  "\n",
  ".lbp-fmp-demo__genres {\n",
  "  display: flex;\n",
  "  flex-wrap: wrap;\n",
  "  gap: 4px;\n",
  "  margin-top: 7px;\n",
  "}\n",
  "\n",
  ".lbp-fmp-demo__genres span {\n",
  "  background: #2c3440;\n",
  "  border: 1px solid #3d4854;\n",
  "  border-radius: 3px;\n",
  "  color: #9ab;\n",
  "  font-size: 8px;\n",
  "  font-weight: 700;\n",
  "  letter-spacing: 0.04em;\n",
  "  padding: 2px 5px;\n",
  "  text-transform: uppercase;\n",
  "}\n",
  "\n",
  ".lbp-fmp-demo__desc {\n",
  "  color: #9ab;\n",
  "  display: -webkit-box;\n",
  "  font-size: 9.5px;\n",
  "  line-height: 1.45;\n",
  "  margin: 7px 0 0;\n",
  "  overflow: hidden;\n",
  "  -webkit-box-orient: vertical;\n",
  "  -webkit-line-clamp: 2;\n",
  "}\n",
  "\n",
  ".lbp-fmp-demo__facts {\n",
  "  display: flex;\n",
  "  flex-direction: column;\n",
  "  gap: 4px;\n",
  "  margin: 8px 0 0;\n",
  "}\n",
  "\n",
  ".lbp-fmp-demo__facts > div {\n",
  "  display: flex;\n",
  "  gap: 8px;\n",
  "  min-width: 0;\n",
  "}\n",
  "\n",
  ".lbp-fmp-demo__facts dt {\n",
  "  color: #789;\n",
  "  flex: 0 0 58px;\n",
  "  font-size: 8px;\n",
  "  font-weight: 800;\n",
  "  letter-spacing: 0.08em;\n",
  "  line-height: 1.45;\n",
  "  text-transform: uppercase;\n",
  "}\n",
  "\n",
  ".lbp-fmp-demo__facts dd {\n",
  "  color: #c8d4dc;\n",
  "  font-size: 9.5px;\n",
  "  line-height: 1.4;\n",
  "  margin: 0;\n",
  "  min-width: 0;\n",
  "}\n",
  "\n",
  ".lbp-fmp-demo__stats {\n",
  "  display: flex;\n",
  "  flex-wrap: wrap;\n",
  "  gap: 4px 9px;\n",
  "  margin-top: 8px;\n",
  "}\n",
  "\n",
  ".lbp-fmp-demo__stats span {\n",
  "  color: #9ab;\n",
  "  font-size: 9px;\n",
  "  font-variant-numeric: tabular-nums;\n",
  "}\n",
  "\n",
  ".lbp-fmp-demo__foot,\n",
  ".lbp-ump-demo__foot,\n",
  ".lbp-pmp-demo__foot {\n",
  "  border-top: 1px solid #3d4854;\n",
  "  color: #40bcf4;\n",
  "  display: flex;\n",
  "  font-size: 9.5px;\n",
  "  font-weight: 700;\n",
  "  justify-content: space-between;\n",
  "  gap: 8px;\n",
  "  margin-top: 8px;\n",
  "  padding-top: 7px;\n",
  "}\n",
  "\n",
  ".lbp-ump-demo__foot span:last-child,\n",
  ".lbp-pmp-demo__foot span:last-child {\n",
  "  color: #789;\n",
  "  font-weight: 600;\n",
  "}\n",
  "\n",
  "/* User card mock --------------------------------------------------------- */\n",
  "\n",
  ".lbp-ump-demo__hero {\n",
  "  align-items: center;\n",
  "  display: flex;\n",
  "  gap: 9px;\n",
  "}\n",
  "\n",
  ".lbp-ump-demo__avatar {\n",
  "  align-items: center;\n",
  "  background: linear-gradient(145deg, #4f6b8a 0%, #2c3d52 100%);\n",
  "  border: 1px solid #5b7896;\n",
  "  border-radius: 50%;\n",
  "  color: #fff;\n",
  "  display: flex;\n",
  "  flex: none;\n",
  "  font-size: 11px;\n",
  "  font-weight: 800;\n",
  "  height: 38px;\n",
  "  justify-content: center;\n",
  "  width: 38px;\n",
  "}\n",
  "\n",
  ".lbp-ump-demo__identity {\n",
  "  min-width: 0;\n",
  "}\n",
  "\n",
  ".lbp-ump-demo__name-row {\n",
  "  align-items: center;\n",
  "  display: flex;\n",
  "  flex-wrap: wrap;\n",
  "  gap: 6px;\n",
  "}\n",
  "\n",
  ".lbp-ump-demo__name-row strong {\n",
  "  color: #fff;\n",
  "  font-size: 12.5px;\n",
  "  font-weight: 700;\n",
  "  letter-spacing: -0.01em;\n",
  "}\n",
  "\n",
  ".lbp-ump-demo__badge {\n",
  "  background: rgba(255, 128, 0, 0.12);\n",
  "  border: 1px solid rgba(255, 128, 0, 0.35);\n",
  "  border-radius: 3px;\n",
  "  color: #ff9a33;\n",
  "  font-size: 8px;\n",
  "  font-weight: 800;\n",
  "  letter-spacing: 0.05em;\n",
  "  padding: 1px 4px;\n",
  "  text-transform: uppercase;\n",
  "}\n",
  "\n",
  ".lbp-ump-demo__identity small {\n",
  "  color: #789;\n",
  "  display: block;\n",
  "  font-size: 9.5px;\n",
  "  margin-top: 1px;\n",
  "}\n",
  "\n",
  ".lbp-ump-demo__bio {\n",
  "  color: #c8d4dc;\n",
  "  font-size: 10px;\n",
  "  line-height: 1.45;\n",
  "  margin: 8px 0 0;\n",
  "}\n",
  "\n",
  ".lbp-ump-demo__location {\n",
  "  color: #789;\n",
  "  font-size: 9.5px;\n",
  "  margin: 5px 0 0;\n",
  "}\n",
  "\n",
  ".lbp-ump-demo__location::before {\n",
  "  color: #40bcf4;\n",
  "  content: '●';\n",
  "  font-size: 6px;\n",
  "  margin-right: 5px;\n",
  "  vertical-align: middle;\n",
  "}\n",
  "\n",
  ".lbp-ump-demo__level {\n",
  "  background: #1d2329;\n",
  "  border: 1px solid #3d4854;\n",
  "  border-radius: 3px;\n",
  "  margin-top: 8px;\n",
  "  padding: 7px;\n",
  "}\n",
  "\n",
  ".lbp-ump-demo__level-head {\n",
  "  align-items: center;\n",
  "  display: flex;\n",
  "  gap: 6px;\n",
  "  margin-bottom: 5px;\n",
  "}\n",
  "\n",
  ".lbp-ump-demo__level-bar {\n",
  "  display: block;\n",
  "  width: 100%;\n",
  "}\n",
  "\n",
  ".lbp-ump-demo__level-foot {\n",
  "  color: #789;\n",
  "  display: flex;\n",
  "  font-size: 8.5px;\n",
  "  font-variant-numeric: tabular-nums;\n",
  "  justify-content: space-between;\n",
  "  gap: 8px;\n",
  "  margin-top: 5px;\n",
  "}\n",
  "\n",
  ".lbp-ump-demo__stats {\n",
  "  display: grid;\n",
  "  gap: 4px;\n",
  "  grid-template-columns: repeat(5, minmax(0, 1fr));\n",
  "  margin-top: 8px;\n",
  "}\n",
  "\n",
  ".lbp-ump-demo__stats span {\n",
  "  background: #1d2329;\n",
  "  border: 1px solid #313b44;\n",
  "  border-radius: 3px;\n",
  "  min-width: 0;\n",
  "  padding: 5px 3px;\n",
  "  text-align: center;\n",
  "}\n",
  "\n",
  ".lbp-ump-demo__stats b {\n",
  "  color: #f3f6f8;\n",
  "  display: block;\n",
  "  font-size: 10.5px;\n",
  "  font-variant-numeric: tabular-nums;\n",
  "  font-weight: 700;\n",
  "  line-height: 1.2;\n",
  "}\n",
  "\n",
  ".lbp-ump-demo__stats small {\n",
  "  color: #789;\n",
  "  display: block;\n",
  "  font-size: 7.5px;\n",
  "  line-height: 1.2;\n",
  "  margin-top: 2px;\n",
  "  overflow: hidden;\n",
  "  text-overflow: ellipsis;\n",
  "  white-space: nowrap;\n",
  "}\n",
  "\n",
  ".lbp-ump-demo__section {\n",
  "  margin-top: 9px;\n",
  "}\n",
  "\n",
  ".lbp-ump-demo__section-title {\n",
  "  color: #789;\n",
  "  display: block;\n",
  "  font-size: 8px;\n",
  "  font-weight: 800;\n",
  "  letter-spacing: 0.1em;\n",
  "  margin-bottom: 5px;\n",
  "  text-transform: uppercase;\n",
  "}\n",
  "\n",
  ".lbp-ump-demo__posters {\n",
  "  display: grid;\n",
  "  gap: 5px;\n",
  "  grid-template-columns: repeat(4, minmax(0, 1fr));\n",
  "}\n",
  "\n",
  ".lbp-ump-demo__posters span {\n",
  "  aspect-ratio: 2 / 3;\n",
  "  border: 1px solid #3d4854;\n",
  "  border-radius: 3px;\n",
  "  display: block;\n",
  "}\n",
  "\n",
  ".lbp-ump-demo__posters .is-a,\n",
  ".lbp-ump-demo__recent .is-a {\n",
  "  background: linear-gradient(150deg, #cc6b3b 0%, #4a2a20 75%);\n",
  "}\n",
  "\n",
  ".lbp-ump-demo__posters .is-b {\n",
  "  background: linear-gradient(150deg, #4a7ba8 0%, #1d3046 75%);\n",
  "}\n",
  "\n",
  ".lbp-ump-demo__posters .is-c,\n",
  ".lbp-ump-demo__recent .is-c {\n",
  "  background: linear-gradient(150deg, #6b8e5a 0%, #263521 75%);\n",
  "}\n",
  "\n",
  ".lbp-ump-demo__posters .is-d {\n",
  "  background: linear-gradient(150deg, #8b6a9c 0%, #33253d 75%);\n",
  "}\n",
  "\n",
  ".lbp-ump-demo__recent {\n",
  "  display: flex;\n",
  "  flex-direction: column;\n",
  "  gap: 5px;\n",
  "}\n",
  "\n",
  ".lbp-ump-demo__recent > span {\n",
  "  align-items: center;\n",
  "  display: flex;\n",
  "  gap: 6px;\n",
  "  min-width: 0;\n",
  "}\n",
  "\n",
  ".lbp-ump-demo__recent i {\n",
  "  border-radius: 2px;\n",
  "  flex: none;\n",
  "  height: 26px;\n",
  "  width: 18px;\n",
  "}\n",
  "\n",
  ".lbp-ump-demo__recent b {\n",
  "  color: #def;\n",
  "  flex: 1 1 auto;\n",
  "  font-size: 9.5px;\n",
  "  font-weight: 600;\n",
  "  min-width: 0;\n",
  "  overflow: hidden;\n",
  "  text-overflow: ellipsis;\n",
  "  white-space: nowrap;\n",
  "}\n",
  "\n",
  ".lbp-ump-demo__recent small {\n",
  "  color: var(--lbp-green);\n",
  "  flex: none;\n",
  "  font-size: 9px;\n",
  "  font-variant-numeric: tabular-nums;\n",
  "  font-weight: 700;\n",
  "}\n",
  "\n",
  "/* Translation mock ------------------------------------------------------- */\n",
  "\n",
  ".lbp-preview__stage--translate {\n",
  "  padding: 10px;\n",
  "}\n",
  "\n",
  ".lbp-translate-demo__block {\n",
  "  background: #242b33;\n",
  "  border: 1px solid #3d4854;\n",
  "  border-radius: 3px;\n",
  "  padding: 8px 9px;\n",
  "}\n",
  "\n",
  ".lbp-translate-demo__block + .lbp-translate-demo__block,\n",
  ".lbp-translate-demo__comment {\n",
  "  margin-top: 7px;\n",
  "}\n",
  "\n",
  ".lbp-translate-demo__head {\n",
  "  align-items: center;\n",
  "  display: flex;\n",
  "  gap: 8px;\n",
  "  justify-content: space-between;\n",
  "  margin-bottom: 6px;\n",
  "}\n",
  "\n",
  ".lbp-translate-demo__head > span:first-child {\n",
  "  color: #789;\n",
  "  font-size: 8.5px;\n",
  "  font-weight: 800;\n",
  "  letter-spacing: 0.1em;\n",
  "  text-transform: uppercase;\n",
  "}\n",
  "\n",
  ".lbp-translate-demo__btn {\n",
  "  background: #37414c;\n",
  "  border: 1px solid #456;\n",
  "  border-radius: 3px;\n",
  "  color: #def;\n",
  "  flex: none;\n",
  "  font-size: 9px;\n",
  "  font-weight: 700;\n",
  "  padding: 2px 6px;\n",
  "}\n",
  "\n",
  ".lbp-translate-demo__orig {\n",
  "  color: #9ab;\n",
  "  font-size: 9.5px;\n",
  "  line-height: 1.45;\n",
  "  margin: 0;\n",
  "}\n",
  "\n",
  ".lbp-translate-demo__result {\n",
  "  border-left: 2px solid var(--lbp-green);\n",
  "  margin-top: 8px;\n",
  "  padding-left: 8px;\n",
  "}\n",
  "\n",
  ".lbp-translate-demo__result-label {\n",
  "  color: var(--lbp-green);\n",
  "  display: block;\n",
  "  font-size: 8px;\n",
  "  font-weight: 800;\n",
  "  letter-spacing: 0.1em;\n",
  "  margin-bottom: 2px;\n",
  "  text-transform: uppercase;\n",
  "}\n",
  "\n",
  ".lbp-translate-demo__result p {\n",
  "  color: #f3f6f8;\n",
  "  font-size: 10px;\n",
  "  line-height: 1.45;\n",
  "  margin: 0;\n",
  "}\n",
  "\n",
  ".lbp-translate-demo__show-original {\n",
  "  color: var(--lbp-blue);\n",
  "  display: none;\n",
  "  font-size: 9px;\n",
  "  font-weight: 600;\n",
  "  margin-top: 5px;\n",
  "}\n",
  "\n",
  ".lbp-preview--translate[data-mode='replace'] .lbp-translate-demo__orig,\n",
  ".lbp-preview--translate[data-mode='replace'] .lbp-translate-demo__result-label {\n",
  "  display: none;\n",
  "}\n",
  "\n",
  ".lbp-preview--translate[data-mode='replace'] .lbp-translate-demo__result {\n",
  "  margin-top: 0;\n",
  "}\n",
  "\n",
  ".lbp-preview--translate[data-mode='replace'] .lbp-translate-demo__show-original {\n",
  "  display: inline-block;\n",
  "}\n",
  "\n",
  ".lbp-translate-demo__stars {\n",
  "  color: var(--lbp-green) !important;\n",
  "  font-size: 10px !important;\n",
  "  letter-spacing: 0.04em !important;\n",
  "}\n",
  "\n",
  ".lbp-translate-demo__review {\n",
  "  color: #c8d4dc;\n",
  "  font-size: 9.5px;\n",
  "  line-height: 1.45;\n",
  "  margin: 0;\n",
  "}\n",
  "\n",
  ".lbp-translate-demo__auto {\n",
  "  background: rgba(0, 224, 84, 0.12);\n",
  "  border: 1px solid rgba(0, 224, 84, 0.3);\n",
  "  border-radius: 3px;\n",
  "  color: var(--lbp-green);\n",
  "  display: inline-block;\n",
  "  font-size: 8px;\n",
  "  font-weight: 700;\n",
  "  letter-spacing: 0.04em;\n",
  "  margin-top: 6px;\n",
  "  max-width: 100%;\n",
  "  overflow: hidden;\n",
  "  padding: 2px 5px;\n",
  "  text-overflow: ellipsis;\n",
  "  white-space: nowrap;\n",
  "}\n",
  "\n",
  ".lbp-translate-demo__comment {\n",
  "  align-items: flex-start;\n",
  "  color: #9ab;\n",
  "  display: flex;\n",
  "  gap: 7px;\n",
  "}\n",
  "\n",
  ".lbp-translate-demo__avatar {\n",
  "  align-items: center;\n",
  "  background: #37414c;\n",
  "  border: 1px solid #456;\n",
  "  border-radius: 50%;\n",
  "  color: #def;\n",
  "  display: flex;\n",
  "  flex: none;\n",
  "  font-size: 8px;\n",
  "  font-weight: 800;\n",
  "  height: 20px;\n",
  "  justify-content: center;\n",
  "  width: 20px;\n",
  "}\n",
  "\n",
  ".lbp-translate-demo__comment p {\n",
  "  flex: 1 1 auto;\n",
  "  font-size: 9.5px;\n",
  "  line-height: 1.4;\n",
  "  margin: 2px 0 0;\n",
  "  min-width: 0;\n",
  "}\n",
  "\n",
  "/* Person card mock ------------------------------------------------------- */\n",
  "\n",
  ".lbp-pmp-demo__hero {\n",
  "  align-items: center;\n",
  "  display: flex;\n",
  "  gap: 9px;\n",
  "}\n",
  "\n",
  ".lbp-pmp-demo__portrait {\n",
  "  align-items: center;\n",
  "  background: linear-gradient(145deg, #4f6b8a 0%, #2c3d52 100%);\n",
  "  border: 1px solid #5b7896;\n",
  "  border-radius: 3px;\n",
  "  color: #fff;\n",
  "  display: flex;\n",
  "  flex: none;\n",
  "  font-size: 10px;\n",
  "  font-weight: 800;\n",
  "  height: 38px;\n",
  "  justify-content: center;\n",
  "  width: 27px;\n",
  "}\n",
  "\n",
  ".lbp-pmp-demo__identity {\n",
  "  min-width: 0;\n",
  "}\n",
  "\n",
  ".lbp-pmp-demo__identity strong {\n",
  "  color: #fff;\n",
  "  display: block;\n",
  "  font-size: 12.5px;\n",
  "  font-weight: 700;\n",
  "  letter-spacing: -0.015em;\n",
  "  line-height: 1.2;\n",
  "}\n",
  "\n",
  ".lbp-pmp-demo__identity small {\n",
  "  color: #789;\n",
  "  display: block;\n",
  "  font-size: 9px;\n",
  "  margin-top: 2px;\n",
  "}\n",
  "\n",
  ".lbp-pmp-demo__bio {\n",
  "  color: #c8d4dc;\n",
  "  display: -webkit-box;\n",
  "  font-size: 9.5px;\n",
  "  line-height: 1.4;\n",
  "  margin: 7px 0 0;\n",
  "  overflow: hidden;\n",
  "  -webkit-box-orient: vertical;\n",
  "  -webkit-line-clamp: 3;\n",
  "}\n",
  "\n",
  ".lbp-pmp-demo__progress {\n",
  "  margin-top: 7px;\n",
  "}\n",
  "\n",
  ".lbp-pmp-demo__progress-head {\n",
  "  align-items: baseline;\n",
  "  color: #9ab;\n",
  "  display: flex;\n",
  "  font-size: 9px;\n",
  "  font-variant-numeric: tabular-nums;\n",
  "  justify-content: space-between;\n",
  "  gap: 8px;\n",
  "}\n",
  "\n",
  ".lbp-pmp-demo__progress-head b {\n",
  "  color: #789;\n",
  "  font-size: 8.5px;\n",
  "  font-weight: 700;\n",
  "}\n",
  "\n",
  ".lbp-pmp-demo__progress-bar {\n",
  "  background: #14181c;\n",
  "  border: 1px solid #3d4854;\n",
  "  border-radius: 2px;\n",
  "  display: block;\n",
  "  height: 5px;\n",
  "  margin-top: 4px;\n",
  "  overflow: hidden;\n",
  "}\n",
  "\n",
  ".lbp-pmp-demo__progress-bar i {\n",
  "  background: var(--lbp-green);\n",
  "  display: block;\n",
  "  height: 100%;\n",
  "}\n",
  "\n",
  ".lbp-pmp-demo__section {\n",
  "  margin-top: 8px;\n",
  "}\n",
  "\n",
  ".lbp-pmp-demo__section-title {\n",
  "  border-bottom: 1px solid #3d4854;\n",
  "  color: #789;\n",
  "  display: block;\n",
  "  font-size: 8px;\n",
  "  font-weight: 800;\n",
  "  letter-spacing: 0.08em;\n",
  "  line-height: 1.2;\n",
  "  margin-bottom: 5px;\n",
  "  padding-bottom: 3px;\n",
  "  text-transform: uppercase;\n",
  "}\n",
  "\n",
  ".lbp-pmp-demo__posters {\n",
  "  display: grid;\n",
  "  gap: 5px;\n",
  "  grid-template-columns: repeat(4, minmax(0, 1fr));\n",
  "}\n",
  "\n",
  ".lbp-pmp-demo__posters span {\n",
  "  aspect-ratio: 2 / 3;\n",
  "  background: linear-gradient(150deg, #5a6f88 0%, #26313d 72%);\n",
  "  border: 1px solid #3d4854;\n",
  "  border-radius: 2px;\n",
  "  display: block;\n",
  "}\n",
  "\n",
  ".lbp-pmp-demo__posters .is-b {\n",
  "  background: linear-gradient(150deg, #6d5a78 0%, #2d2537 72%);\n",
  "}\n",
  "\n",
  ".lbp-pmp-demo__posters .is-c {\n",
  "  background: linear-gradient(150deg, #4e7a6f 0%, #1f302d 72%);\n",
  "}\n",
  "\n",
  ".lbp-pmp-demo__posters .is-d {\n",
  "  background: linear-gradient(150deg, #80684f 0%, #32291f 72%);\n",
  "}\n",
  "\n",
  "@media (max-width: 420px) {\n",
  "  .lbp-ump-demo__stats {\n",
  "    grid-template-columns: repeat(3, minmax(0, 1fr));\n",
  "  }\n",
  "}\n",
  "\n",
  "@media (prefers-reduced-motion: reduce) {\n",
  "  .lbp-fmp-demo,\n",
  "  .lbp-ump-demo,\n",
  "  .lbp-pmp-demo,\n",
  "  .lbp-preview .is-sample {\n",
  "    animation: none !important;\n",
  "    transition: none !important;\n",
  "  }\n",
  "} "
].join("")
);

(function () {
  'use strict';

  var _GM_deleteValue = /* @__PURE__ */ (() => typeof GM_deleteValue != "undefined" ? GM_deleteValue : void 0)();
  var _GM_getValue = /* @__PURE__ */ (() => typeof GM_getValue != "undefined" ? GM_getValue : void 0)();
  var _GM_listValues = /* @__PURE__ */ (() => typeof GM_listValues != "undefined" ? GM_listValues : void 0)();
  var _GM_registerMenuCommand = /* @__PURE__ */ (() => typeof GM_registerMenuCommand != "undefined" ? GM_registerMenuCommand : void 0)();
  var _GM_setValue = /* @__PURE__ */ (() => typeof GM_setValue != "undefined" ? GM_setValue : void 0)();
  var _GM_xmlhttpRequest = /* @__PURE__ */ (() => typeof GM_xmlhttpRequest != "undefined" ? GM_xmlhttpRequest : void 0)();
  const version = "0.27.2";
  const pkg = {
    version
  };
  const SCRIPT_VERSION = pkg.version;
  const ROOT_ATTR = "data-lbp-root";
  const SETTINGS_KEY = "lbp_settings";
  const SETTINGS_UI_KEY = "lbp_settings_ui";
  const CACHE_PREFIX = "lbp_rt_v1:";
  const ROTTEN_TOMATOES_ORIGIN = "https://www.rottentomatoes.com";
  const METACRITIC_ORIGIN = "https://www.metacritic.com";
  const METACRITIC_API_ORIGIN = "https://backend.metacritic.com";
  const REQUEST_TIMEOUT_MS = 12e3;
  const CACHE_HOURS_MAX = 168;
  const CACHE_SOFT_LIMIT_BYTES = 5 * 1024 * 1024;
  const FILM_HOVER_OPEN_MS = 280;
  const FILM_HOVER_CLOSE_MS = 180;
  const FILM_LEAVE_MS = 300;
  const FILM_FETCH_CONCURRENCY = 2;
  const FILM_PRELOAD_ROOT_MARGIN = "160px 0px";
  const FILM_POSTER_SKIP_ANCESTOR = "#js-poster-col, .modal-dialog, .lbp-settings-dock";
  const USER_MINI_SKIP_ANCESTOR = "#header, .main-nav, .modal-dialog, .lbp-settings-dock, #lbp-film-mini-profile, .lbp-fmp, #lbp-person-mini-profile, .lbp-pmp";
  const USER_FETCH_CONCURRENCY = 2;
  const USER_PRELOAD_ROOT_MARGIN = "160px 0px";
  const REPO_URL = "https://github.com/NemoKing1210/letterboxd-plus";
  const AUTHOR_NAME = "NemoKing";
  const AUTHOR_HANDLE = "NemoKing1210";
  const AUTHOR_URL = "https://github.com/NemoKing1210";
  const AUTHOR_EMAIL = "nemoking1210@gmail.com";
  const AUTHOR_AVATAR_URL = "https://avatars.githubusercontent.com/u/58397369?s=112&v=4";
  const DEFAULT_SETTINGS = Object.freeze({
    uiLocale: "auto",
    toastPosition: "top-right",
    showRottenTomatoes: true,
    showAudienceScore: true,
    showMetacritic: true,
    showMetacriticUserScore: true,
    enhanceCast: true,
    enhanceCrew: true,
    showFilmMiniProfile: true,
    fmpOpenMode: "hover",
    preloadFilmMiniProfile: false,
    fmpShowCommunityRating: true,
    fmpShowUserStatus: true,
    fmpShowCast: true,
    fmpShowDirectors: true,
    fmpShowGenres: true,
    fmpShowTagline: true,
    fmpShowRuntime: true,
    fmpShowDescription: true,
    fmpShowStats: true,
    fmpShowLevels: true,
    fmpShowExternalScores: true,
    fmpShowQuickLinks: true,
    showUserMiniProfile: true,
    preloadUserMiniProfile: false,
    showPersonMiniProfile: true,
    pmpShowBio: true,
    pmpShowProgress: true,
    pmpShowRecent: true,
    pmpShowBest: true,
    umpShowBio: true,
    umpShowStats: true,
    umpShowLocation: true,
    umpShowFavorites: true,
    umpShowRecent: true,
    umpShowLevels: true,
    showTranslate: true,
    translateTargetLocale: "auto",
    translateDisplayMode: "replace",
    translateDescription: true,
    translateReviews: true,
    translateReviewsAuto: false,
    translateComments: true,
    cacheHours: 24,
    cacheFilmMiniProfile: true,
    cacheUserMiniProfile: true,
    cachePersonMiniProfile: true,
    cacheRottenTomatoes: true,
    cacheMetacritic: true,
    cacheTranslations: true
  });
  const TOAST_POSITIONS = Object.freeze([
    "top-right",
    "top-left",
    "top-center",
    "bottom-right",
    "bottom-left",
    "bottom-center"
  ]);
  const FMP_OPEN_MODES = Object.freeze(["hover", "contextmenu"]);
  const TRANSLATE_DISPLAY_MODES = Object.freeze(["replace", "below"]);
  const TRANSLATE_REQUEST_TIMEOUT_MS = 2e4;
  const GOOGLE_TRANSLATE_ORIGIN = "https://translate.googleapis.com";
  const SUPPORTED_LOCALES = Object.freeze([
    "en",
    "ru",
    "es",
    "pt-BR",
    "de",
    "fr",
    "zh-CN"
  ]);
  const LOCALE_NATIVE_NAMES = Object.freeze({
    en: "English",
    ru: "Русский",
    es: "Español",
    "pt-BR": "Português (Brasil)",
    de: "Deutsch",
    fr: "Français",
    "zh-CN": "简体中文"
  });
  const LOCALE_FLAGS = Object.freeze({
    en: "🇬🇧",
    ru: "🇷🇺",
    es: "🇪🇸",
    "pt-BR": "🇧🇷",
    de: "🇩🇪",
    fr: "🇫🇷",
    "zh-CN": "🇨🇳"
  });
  const LOCALE_ALIASES = Object.freeze({
    en: "en",
    ru: "ru",
    es: "es",
    pt: "pt-BR",
    "pt-br": "pt-BR",
    de: "de",
    fr: "fr",
    zh: "zh-CN",
    "zh-cn": "zh-CN",
    "zh-hans": "zh-CN"
  });
  function normalizeSettings(value) {
    const raw = value && typeof value === "object" ? value : {};
    const cacheHours = Number(raw.cacheHours);
    const uiLocale = raw.uiLocale === "auto" || SUPPORTED_LOCALES.includes(raw.uiLocale) ? raw.uiLocale : DEFAULT_SETTINGS.uiLocale;
    const toastPosition = TOAST_POSITIONS.includes(raw.toastPosition) ? raw.toastPosition : DEFAULT_SETTINGS.toastPosition;
    const fmpOpenMode = FMP_OPEN_MODES.includes(raw.fmpOpenMode) ? raw.fmpOpenMode : DEFAULT_SETTINGS.fmpOpenMode;
    const translateTargetLocale = raw.translateTargetLocale === "auto" || SUPPORTED_LOCALES.includes(raw.translateTargetLocale) ? raw.translateTargetLocale : DEFAULT_SETTINGS.translateTargetLocale;
    const translateDisplayMode = TRANSLATE_DISPLAY_MODES.includes(
      raw.translateDisplayMode
    ) ? raw.translateDisplayMode : DEFAULT_SETTINGS.translateDisplayMode;
    return {
      uiLocale,
      toastPosition,
      showRottenTomatoes: raw.showRottenTomatoes !== false,
      showAudienceScore: raw.showAudienceScore !== false,
      showMetacritic: raw.showMetacritic !== false,
      showMetacriticUserScore: raw.showMetacriticUserScore !== false,
      enhanceCast: raw.enhanceCast !== false,
      enhanceCrew: raw.enhanceCrew !== false,
      showFilmMiniProfile: raw.showFilmMiniProfile !== false,
      fmpOpenMode,
      preloadFilmMiniProfile: raw.preloadFilmMiniProfile === true,
      fmpShowCommunityRating: raw.fmpShowCommunityRating !== false,
      fmpShowUserStatus: raw.fmpShowUserStatus !== false,
      fmpShowCast: raw.fmpShowCast !== false,
      fmpShowDirectors: raw.fmpShowDirectors !== false,
      fmpShowGenres: raw.fmpShowGenres !== false,
      fmpShowTagline: raw.fmpShowTagline !== false,
      fmpShowRuntime: raw.fmpShowRuntime !== false,
      fmpShowDescription: raw.fmpShowDescription !== false,
      fmpShowStats: raw.fmpShowStats !== false,
      fmpShowLevels: raw.fmpShowLevels !== false,
      fmpShowExternalScores: raw.fmpShowExternalScores !== false,
      fmpShowQuickLinks: raw.fmpShowQuickLinks !== false,
      showUserMiniProfile: raw.showUserMiniProfile !== false,
      preloadUserMiniProfile: raw.preloadUserMiniProfile === true,
      showPersonMiniProfile: raw.showPersonMiniProfile !== false,
      pmpShowBio: raw.pmpShowBio !== false,
      pmpShowProgress: raw.pmpShowProgress !== false,
      pmpShowRecent: raw.pmpShowRecent !== false,
      pmpShowBest: raw.pmpShowBest !== false,
      umpShowBio: raw.umpShowBio !== false,
      umpShowStats: raw.umpShowStats !== false,
      umpShowLocation: raw.umpShowLocation !== false,
      umpShowFavorites: raw.umpShowFavorites !== false,
      umpShowRecent: raw.umpShowRecent !== false,
      umpShowLevels: raw.umpShowLevels !== false,
      showTranslate: raw.showTranslate !== false,
      translateTargetLocale,
      translateDisplayMode,
      translateDescription: raw.translateDescription !== false,
      translateReviews: raw.translateReviews !== false,
      translateReviewsAuto: raw.translateReviewsAuto === true,
      translateComments: raw.translateComments !== false,
      cacheHours: Number.isFinite(cacheHours) ? Math.max(0, Math.min(CACHE_HOURS_MAX, cacheHours)) : DEFAULT_SETTINGS.cacheHours,
      cacheFilmMiniProfile: raw.cacheFilmMiniProfile !== false,
      cacheUserMiniProfile: raw.cacheUserMiniProfile !== false,
      cachePersonMiniProfile: raw.cachePersonMiniProfile !== false,
      cacheRottenTomatoes: raw.cacheRottenTomatoes !== false,
      cacheMetacritic: raw.cacheMetacritic !== false,
      cacheTranslations: raw.cacheTranslations !== false
    };
  }
  let previewOverride = null;
  function readStoredSettings() {
    try {
      return normalizeSettings(_GM_getValue(SETTINGS_KEY, DEFAULT_SETTINGS));
    } catch (error) {
      console.warn("[Letterboxd Plus] Failed to load settings.", error);
      return normalizeSettings(DEFAULT_SETTINGS);
    }
  }
  function loadStoredSettings() {
    return readStoredSettings();
  }
  function loadSettings() {
    if (previewOverride) return { ...previewOverride };
    return readStoredSettings();
  }
  function previewSettings(value) {
    previewOverride = value ? normalizeSettings(value) : null;
    return previewOverride ? { ...previewOverride } : null;
  }
  function clearPreviewSettings() {
    previewOverride = null;
  }
  function saveSettings(value) {
    previewOverride = null;
    const settings2 = normalizeSettings(value);
    _GM_setValue(SETTINGS_KEY, settings2);
    return settings2;
  }
  const MAX_CONCURRENT_REQUESTS = 3;
  const ALLOWED_IMAGE_HOSTS = /* @__PURE__ */ new Set(["a.ltrbxd.com", "image.tmdb.org"]);
  const BIO_MAX$1 = 180;
  const BASE_CACHE_LIMIT = 40;
  const POSTER_REQUEST_TIMEOUT_MS = 6e3;
  const FILM_SLUG_RE = /^[a-z0-9-]+$/i;
  const NON_PERSON_ROOTS = /* @__PURE__ */ new Set([
    "about",
    "activity",
    "api",
    "apps",
    "film",
    "films",
    "genre",
    "genres",
    "invite",
    "journal",
    "list",
    "lists",
    "members",
    "news",
    "pro",
    "reviews",
    "search",
    "settings",
    "sign-in",
    "sign-up",
    "stories",
    "studio",
    "studios",
    "tag",
    "tags",
    "theme",
    "themes",
    "user",
    "users",
    "welcome",
    "year",
    "years"
  ]);
  const baseSummaryCache = /* @__PURE__ */ new Map();
  const inFlightRequests = /* @__PURE__ */ new Map();
  const requestQueue = [];
  let activeRequestCount = 0;
  function drainQueue() {
    while (activeRequestCount < MAX_CONCURRENT_REQUESTS && requestQueue.length > 0) {
      const { task, resolve, reject } = requestQueue.shift();
      activeRequestCount += 1;
      Promise.resolve().then(task).then(resolve, reject).finally(() => {
        activeRequestCount -= 1;
        drainQueue();
      });
    }
  }
  function enqueue(task) {
    return new Promise((resolve, reject) => {
      requestQueue.push({ task, resolve, reject });
      drainQueue();
    });
  }
  function parsePersonPath(value) {
    try {
      const url = new URL(value, window.location.origin);
      if (url.origin !== window.location.origin) return null;
      const parts = url.pathname.split("/").filter(Boolean);
      if (parts.length !== 2) return null;
      const role = parts[0];
      const slug = parts[1];
      if (NON_PERSON_ROOTS.has(role.toLowerCase()) || !/^[a-z0-9-]+$/i.test(role) || !/^[a-z0-9-]+$/i.test(slug)) {
        return null;
      }
      return { path: `/${role}/${slug}/`, role, slug };
    } catch (e) {
      return null;
    }
  }
  function parseLoadablePath(value) {
    const raw = String(value || "").trim();
    if (raw.endsWith("by/rating/")) {
      const base = raw.slice(0, -"by/rating/".length);
      const parsed = parsePersonPath(base);
      if (!parsed) return null;
      return { ...parsed, path: `${parsed.path}by/rating/` };
    }
    return parsePersonPath(raw);
  }
  async function requestSameOriginText(path, accept = "text/html,application/xhtml+xml", timeoutMs = REQUEST_TIMEOUT_MS) {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(new URL(path, window.location.origin).href, {
        cache: "default",
        credentials: "same-origin",
        headers: { Accept: accept },
        signal: controller.signal
      });
      if (!response.ok) {
        throw new Error(`Letterboxd returned HTTP ${response.status}.`);
      }
      return await response.text();
    } finally {
      window.clearTimeout(timeoutId);
    }
  }
  function loadPersonPageHtml(path) {
    const parsed = parseLoadablePath(path);
    if (!parsed) {
      return Promise.reject(new Error("Invalid Letterboxd person URL."));
    }
    return enqueue(
      () => requestSameOriginText(parsed.path, "text/html,application/xhtml+xml")
    );
  }
  function loadFilmPosterUrl(slug, posterKey = "") {
    const cleanSlug = String(slug || "").trim().toLowerCase();
    if (!FILM_SLUG_RE.test(cleanSlug)) return Promise.resolve("");
    const key = String(posterKey || "").trim();
    const query = key ? `?k=${encodeURIComponent(key)}` : "";
    const path = `/film/${encodeURIComponent(cleanSlug)}/poster/std/150/${query}`;
    return enqueue(
      () => requestSameOriginText(path, "application/json", POSTER_REQUEST_TIMEOUT_MS)
    ).then((text) => {
      let data;
      try {
        data = JSON.parse(text);
      } catch (e) {
        return "";
      }
      return allowedPosterUrl(data == null ? void 0 : data.url) || allowedPosterUrl(data == null ? void 0 : data.url2x) || "";
    }).catch(() => "");
  }
  function textOf$3(el) {
    return ((el == null ? void 0 : el.textContent) || "").replace(/\s+/g, " ").trim();
  }
  function truncateText$2(value, max) {
    const text = String(value || "").replace(/\s+/g, " ").trim();
    if (!text) return "";
    if (text.length <= max) return text;
    return `${text.slice(0, max - 1).trimEnd()}…`;
  }
  function pickFromSrcset$3(srcset) {
    const raw = String(srcset || "").trim();
    if (!raw) return "";
    let best = "";
    let bestW = -1;
    for (const part of raw.split(",")) {
      const bits = part.trim().split(/\s+/);
      const url = bits[0] || "";
      if (!url) continue;
      const descriptor = bits[1] || "";
      const widthMatch = descriptor.match(/^(\d+)w$/i);
      const width = widthMatch ? Number(widthMatch[1]) : 0;
      if (width >= bestW) {
        bestW = width;
        best = url;
      } else if (!best) {
        best = url;
      }
    }
    return best;
  }
  function parsePortraitUrl(doc) {
    var _a;
    const rawUrl = ((_a = doc.querySelector(".js-tmdb-person[data-image]")) == null ? void 0 : _a.getAttribute("data-image")) || "";
    if (!rawUrl) return "";
    try {
      const url = new URL(rawUrl, window.location.origin);
      if (url.protocol !== "https:" || !ALLOWED_IMAGE_HOSTS.has(url.hostname.toLowerCase())) {
        return "";
      }
      return url.href;
    } catch (e) {
      return "";
    }
  }
  function parseName(doc, parsed, nameHint) {
    var _a;
    const heading = textOf$3(doc.querySelector("h1.contextual-title .name"));
    if (heading) return heading;
    const contributor = String(
      ((_a = doc.querySelector("[data-contributor-name]")) == null ? void 0 : _a.getAttribute("data-contributor-name")) || ""
    ).trim();
    if (contributor) return contributor;
    const hint = String(nameHint || "").trim();
    if (hint) return hint;
    return parsed.slug.replace(/-/g, " ");
  }
  function parseBio$1(doc) {
    const root = doc.querySelector(
      ".sidebar .js-tmdb-bio:not(.condensed), .sidebar .js-tmdb-bio.condenseable"
    ) || doc.querySelector(".sidebar .js-tmdb-bio") || doc.querySelector(".bio");
    if (!root) return "";
    const paras = root.querySelectorAll("p");
    const chunks = [];
    if (paras.length) {
      for (const para of paras) {
        const clone = para.cloneNode(true);
        clone.querySelectorAll(".condense_control").forEach((el) => el.remove());
        const text = textOf$3(clone);
        if (text) chunks.push(text);
      }
    } else {
      const clone = root.cloneNode(true);
      clone.querySelectorAll(".condense_control").forEach((el) => el.remove());
      const text = textOf$3(clone);
      if (text) chunks.push(text);
    }
    return truncateText$2(chunks.join(" "), BIO_MAX$1);
  }
  function parseWatched(doc) {
    const panel2 = doc.querySelector(
      "section.progress-panel[data-count][data-total]"
    );
    if (!panel2) return null;
    const count = Number(panel2.getAttribute("data-count"));
    const total = Number(panel2.getAttribute("data-total"));
    if (!Number.isFinite(count) || !Number.isFinite(total) || total <= 0 || count < 0) {
      return null;
    }
    const totalInt = Math.floor(total);
    return {
      count: Math.min(Math.floor(count), totalInt),
      total: totalInt
    };
  }
  function isUsablePosterSrc$2(raw) {
    const value = String(raw || "").trim();
    if (!value || value.startsWith("data:")) return false;
    if (/empty-poster/i.test(value)) return false;
    return true;
  }
  function allowedPosterUrl(raw) {
    if (!isUsablePosterSrc$2(raw)) return "";
    try {
      const url = new URL(raw, window.location.origin);
      if (url.protocol !== "https:") return "";
      if (!ALLOWED_IMAGE_HOSTS.has(url.hostname.toLowerCase())) return "";
      return url.href;
    } catch (e) {
      return "";
    }
  }
  function parseFilmPosterUrl(root) {
    const img = root.querySelector("img.image") || root.querySelector("img");
    if (!img) return "";
    const candidates = [
      img.getAttribute("src"),
      pickFromSrcset$3(img.getAttribute("srcset")),
      img.getAttribute("data-src"),
      pickFromSrcset$3(img.getAttribute("data-srcset"))
    ];
    for (const candidate of candidates) {
      const url = allowedPosterUrl(candidate);
      if (url) return url;
    }
    return "";
  }
  function parseFilmPosterKey(root) {
    const rawPath = root.getAttribute("data-resolvable-poster-path") || "";
    if (rawPath) {
      try {
        const data = JSON.parse(rawPath);
        const key = String((data == null ? void 0 : data.cacheBustingKey) || "").trim();
        if (key) return key;
      } catch (e) {
      }
    }
    return String(root.getAttribute("data-cache-busting-key") || "").trim();
  }
  function parseFilmLink(raw, slug) {
    const fallback = `/film/${encodeURIComponent(slug)}/`;
    try {
      const url = new URL(raw || fallback, window.location.origin);
      if (url.origin === window.location.origin && /^\/film\/[^/]+\/?$/.test(url.pathname)) {
        return url.pathname.endsWith("/") ? url.pathname : `${url.pathname}/`;
      }
    } catch (e) {
    }
    return fallback;
  }
  function parsePersonFilms(doc, limit = Infinity) {
    if (!doc) return [];
    const out = [];
    const seen = /* @__PURE__ */ new Set();
    for (const item of doc.querySelectorAll("li.griditem")) {
      if (out.length >= limit) break;
      const root = item.querySelector(
        '.react-component[data-component-class="LazyPoster"][data-item-slug], [data-component-class="LazyPoster"][data-item-slug], [data-item-slug]'
      ) || null;
      if (!root) continue;
      const slug = String(root.getAttribute("data-item-slug") || "").trim().toLowerCase();
      if (!slug || seen.has(slug)) continue;
      const rawName = root.getAttribute("data-item-full-display-name") || root.getAttribute("data-item-name") || textOf$3(item.querySelector(".frame-title")) || "";
      const yearMatch = rawName.match(/\((\d{4})\)\s*$/);
      const year = yearMatch ? Number(yearMatch[1]) : null;
      const title = String(rawName).replace(/\s*\(\d{4}\)\s*$/, "").replace(/\s+/g, " ").trim() || slug.replace(/-/g, " ");
      const posterUrl = parseFilmPosterUrl(root);
      const link = parseFilmLink(
        root.getAttribute("data-item-link") || root.getAttribute("data-target-link") || "",
        slug
      );
      seen.add(slug);
      out.push({
        slug,
        title,
        year,
        posterUrl,
        link,
        posterKey: parseFilmPosterKey(root)
      });
    }
    return out;
  }
  function parsePersonBaseDoc(doc, personPath, nameHint = "") {
    if (!(doc == null ? void 0 : doc.querySelector)) return null;
    const parsed = parsePersonPath(personPath);
    if (!parsed) return null;
    if (!doc.querySelector(
      "h1.contextual-title, .poster-grid, .contributor-image, section.progress-panel, .sidebar .js-tmdb-bio"
    )) {
      return null;
    }
    const films = parsePersonFilms(doc);
    const watched = parseWatched(doc);
    return {
      path: parsed.path,
      role: parsed.role,
      slug: parsed.slug,
      name: parseName(doc, parsed, nameHint),
      portraitUrl: parsePortraitUrl(doc),
      bio: parseBio$1(doc),
      watched,
      totalFilms: Math.max((watched == null ? void 0 : watched.total) || 0, films.length),
      films
    };
  }
  function rememberBaseSummary(path, summary) {
    if (baseSummaryCache.has(path)) baseSummaryCache.delete(path);
    baseSummaryCache.set(path, summary);
    while (baseSummaryCache.size > BASE_CACHE_LIMIT) {
      const oldest = baseSummaryCache.keys().next().value;
      baseSummaryCache.delete(oldest);
    }
  }
  function loadPersonBaseSummary(value) {
    const parsed = parsePersonPath(value);
    if (!parsed) return Promise.resolve(null);
    const cached = baseSummaryCache.get(parsed.path);
    if (cached) {
      rememberBaseSummary(parsed.path, cached);
      return Promise.resolve(cached);
    }
    if (inFlightRequests.has(parsed.path)) {
      return inFlightRequests.get(parsed.path);
    }
    const task = (async () => {
      const html = await loadPersonPageHtml(parsed.path);
      const doc = new DOMParser().parseFromString(html, "text/html");
      const summary = parsePersonBaseDoc(doc, parsed.path);
      if (!summary) return null;
      rememberBaseSummary(parsed.path, summary);
      return summary;
    })().catch((error) => {
      console.warn("[Letterboxd Plus] Failed to load person page.", {
        person: parsed.path,
        error
      });
      return null;
    }).finally(() => {
      inFlightRequests.delete(parsed.path);
    });
    inFlightRequests.set(parsed.path, task);
    return task;
  }
  function getLetterboxdPersonPortrait(value) {
    const parsed = parsePersonPath(value);
    if (!parsed) {
      console.warn(
        "[Letterboxd Plus] Invalid person portrait request.",
        new Error("Invalid Letterboxd person URL.")
      );
      return Promise.resolve(null);
    }
    return loadPersonBaseSummary(parsed.path).then(
      (summary) => (summary == null ? void 0 : summary.portraitUrl) || null
    );
  }
  const en = {
    menuSettings: "Letterboxd Plus settings",
    openSettingsTitle: "Open Letterboxd Plus settings",
    settingsTitle: "Settings",
    closeSettings: "Close settings",
    settingsSections: "Settings sections",
    tabGeneral: "General",
    tabFilm: "Film",
    tabUserCard: "User card",
    tabTranslate: "Translation",
    tabCache: "Cache",
    tabAbout: "About",
    generalGroupLanguage: "Language",
    generalGroupLanguageHint: "Language of Plus menus, settings, and notifications.",
    generalGroupNotifications: "Notifications",
    generalGroupNotificationsHint: "Where Letterboxd Plus toasts appear on the page.",
    uiLanguage: "Interface language",
    uiLanguageHint: "Auto follows your browser language. English is used as fallback.",
    uiLanguageAuto: "Auto (browser language)",
    toastPosition: "Toast position",
    toastPositionHint: "Where notifications appear on the page.",
    toastPositionTopRight: "Top right",
    toastPositionTopLeft: "Top left",
    toastPositionTopCenter: "Top center",
    toastPositionBottomRight: "Bottom right",
    toastPositionBottomLeft: "Bottom left",
    toastPositionBottomCenter: "Bottom center",
    cacheDuration: "Cache duration",
    cacheHint: "Use 0 to fetch a fresh rating on every page load.",
    hours: "hours",
    cacheGroupUsage: "Storage",
    cacheDescription: "Cached film cards, external ratings, and translations make repeat visits faster and reduce network requests.",
    cacheGroupDuration: "Retention",
    cacheGroupSources: "What to cache",
    cacheGroupSourcesHint: "Turn caching off for a source to always fetch it live. Clearing removes stored entries only.",
    cacheGroupClear: "Clear cache",
    cacheFilled: "{percent}% filled",
    cacheUsed: "{used} of {limit}",
    cacheActive: "{count} active ratings",
    cacheExpired: "{count} expired entries",
    cacheActiveLabel: "Active",
    cacheExpiredLabel: "Expired",
    cacheSoftLimitHint: "The meter uses a conservative advisory budget. Your userscript manager may allow more storage.",
    clearCache: "Clear all cache",
    cacheClearHint: "Removes every cached film card, rating, and translation. Your settings will be kept.",
    cacheCleared: "{count} cache entries removed.",
    cacheAlreadyEmpty: "The cache is already empty.",
    cacheEntityFilmTitle: "Film mini-cards",
    cacheEntityFilmDesc: "Parsed Letterboxd film pages used by hover mini-cards.",
    cacheEntityUserTitle: "User mini-cards",
    cacheEntityUserDesc: "Parsed Letterboxd profile pages used by member hover mini-cards.",
    cacheEntityRtTitle: "Rotten Tomatoes",
    cacheEntityRtDesc: "Tomatometer and audience scores from Rotten Tomatoes.",
    cacheEntityMcTitle: "Metacritic",
    cacheEntityMcDesc: "Metascore and user scores from Metacritic.",
    cacheEntityGtxTitle: "Translations",
    cacheEntityGtxDesc: "Cached Google Translate results for synopses and reviews.",
    cacheEntityStats: "{active} active · {expired} expired · {size}",
    cacheEntriesEmpty: "No entries cached yet.",
    cacheEntriesShow: "Show entries ({count})",
    cacheEntriesHide: "Hide entries",
    cacheFilmMiniProfile: "Cache film mini-cards",
    cacheFilmMiniProfileHint: "Save parsed film pages for faster hover cards.",
    cacheUserMiniProfile: "Cache user mini-cards",
    cacheUserMiniProfileHint: "Save parsed member profiles for faster hover cards.",
    cacheRottenTomatoes: "Cache Rotten Tomatoes",
    cacheRottenTomatoesHint: "Save RT scores between visits.",
    cacheMetacritic: "Cache Metacritic",
    cacheMetacriticHint: "Save Metacritic scores between visits.",
    cacheTranslations: "Cache translations",
    cacheTranslationsHint: "Save Google Translate results for synopses and reviews.",
    cacheClearFilm: "Clear films",
    cacheClearUser: "Clear users",
    cacheClearRt: "Clear RT",
    cacheClearMc: "Clear MC",
    cacheClearGtx: "Clear translations",
    translateGroupMain: "Translation",
    translateGroupMainHint: "Translate film synopses, reviews, and comments with Google Translate.",
    translateGroupTargets: "What to translate",
    translateGroupTargetsHint: "Choose which page blocks get a Translate button.",
    showTranslate: "Enable translation",
    showTranslateHint: "Show Translate buttons on film synopses (pages and mini-cards), reviews, and comments (Google Translate).",
    translateTargetLocale: "Target language",
    translateTargetLocaleHint: "Language to translate into. “Same as interface” follows Settings → General → Interface language.",
    translateAsUi: "Same as interface",
    translateDisplayMode: "Display mode",
    translateDisplayModeHint: "How translated text is shown after you press Translate.",
    translateModeReplace: "Replace text (toggle original)",
    translateModeBelow: "Show translation below original",
    translateDescription: "Translate film synopsis",
    translateDescriptionHint: "Button under the synopsis on film pages and in film mini-cards.",
    translateReviews: "Translate reviews",
    translateReviewsHint: "Button on review cards and on standalone review pages.",
    translateReviewsAuto: "Auto-translate reviews",
    translateReviewsAutoHint: "When a review scrolls into view, translate it automatically. Off by default.",
    translateComments: "Translate comments",
    translateCommentsHint: "Button under each comment on review pages.",
    translateButton: "Translate",
    translateShowOriginal: "Show original",
    translateHide: "Hide translation",
    translateLoading: "Translating…",
    translateError: "Could not translate",
    translateResultLabel: "Translation",
    filmSectionPage: "Film page",
    filmSectionCard: "Film card",
    filmGroupScores: "External scores",
    filmGroupScoresHint: "Show Rotten Tomatoes and Metacritic beside Letterboxd ratings on film pages.",
    filmGroupCast: "Cast & crew",
    filmGroupCastHint: "Enrich the Cast and Crew sections with portraits and a clearer layout.",
    cardGroupBehavior: "Behavior",
    cardGroupBehaviorHint: "How and when film mini-cards open from posters in lists and browse.",
    cardGroupContent: "Card content",
    cardGroupContentHint: "Choose which Letterboxd film details appear inside each film mini-card.",
    cardGroupExtras: "Extras",
    cardGroupExtrasHint: "Optional external scores and shortcuts under the main film card content.",
    userCardGroupBehavior: "Behavior",
    userCardGroupBehaviorHint: "How and when user mini-cards open from avatars and display names.",
    userCardGroupContent: "Card content",
    userCardGroupContentHint: "Choose which profile details appear inside each user mini-card.",
    rottenTomatoes: "Rotten Tomatoes",
    rottenTomatoesHint: "Show the Tomatometer beside Letterboxd ratings.",
    popcornmeter: "Popcornmeter",
    popcornmeterHint: "Include the audience score beneath the critic score. Requires Rotten Tomatoes.",
    metacritic: "Metacritic",
    metacriticHint: "Show Metascore beside Letterboxd ratings.",
    metascore: "Metascore",
    metacriticUserScore: "User Score",
    metacriticUserScoreHint: "Include the Metacritic user score beneath Metascore. Requires Metacritic.",
    enhancedCast: "Enhanced cast",
    enhancedCastHint: "Show actor portraits, names, and roles in the Cast section.",
    enhancedCrew: "Enhanced crew",
    enhancedCrewHint: "Show portraits and names for everyone listed in the Crew section.",
    showAllCast: "Show all cast",
    showLessCast: "Show less cast",
    showFilmMiniProfile: "Film mini-cards",
    showFilmMiniProfileHint: "Show a mini-card with ratings for posters in lists, browse, and similar films.",
    showUserMiniProfile: "User mini-cards",
    showUserMiniProfileHint: "Show a mini-card with profile details when hovering member avatars and display names.",
    fmpOpenMode: "Open mode",
    fmpOpenModeHint: "Hover opens on mouse rest. Right-click opens on context menu and closes when you click outside the card. Applies to film, user, and cast & crew mini-cards.",
    fmpOpenModeHover: "On hover",
    fmpOpenModeContextMenu: "On right-click",
    preloadFilmMiniProfile: "Preload film mini-cards",
    preloadFilmMiniProfileHint: "Warm film data for posters near the viewport. Uses more network in the background.",
    preloadUserMiniProfile: "Preload user mini-cards",
    preloadUserMiniProfileHint: "Warm profile data for member links near the viewport. Uses more network in the background.",
    fmpShowCommunityRating: "Community rating",
    fmpShowCommunityRatingHint: "Show the Letterboxd average rating and number of ratings.",
    fmpShowUserStatus: "My status",
    fmpShowUserStatusHint: "Show your rating, watched, liked, and watchlist state when available.",
    fmpShowCast: "Cast",
    fmpShowCastHint: "Show the first four billed actors and their roles.",
    fmpShowDirectors: "Directors",
    fmpShowDirectorsHint: "Show director names with links to their Letterboxd pages.",
    fmpShowGenres: "Genres",
    fmpShowGenresHint: "Show genre chips from the film page.",
    fmpShowTagline: "Tagline",
    fmpShowTaglineHint: "Show the film tagline when Letterboxd provides one.",
    fmpShowRuntime: "Runtime",
    fmpShowRuntimeHint: "Show runtime next to the release year.",
    fmpShowDescription: "Synopsis",
    fmpShowDescriptionHint: "Show a short truncated synopsis.",
    fmpShowStats: "Community stats",
    fmpShowStatsHint: "Show watches, list appearances, likes, and Top 500 rank.",
    fmpShowLevels: "Rating levels",
    fmpShowLevelsHint: "Style the film mini-card (border, glow, poster ring) by Letterboxd community rating.",
    fmpShowExternalScores: "External scores",
    fmpShowExternalScoresHint: "Show Rotten Tomatoes and Metacritic critic and audience scores under the Letterboxd rating.",
    fmpShowQuickLinks: "Quick links",
    fmpShowQuickLinksHint: "Show a shortcut to your film activity when available.",
    umpShowBio: "Bio",
    umpShowBioHint: "Show a short truncated profile bio when available.",
    umpShowStats: "Profile stats",
    umpShowStatsHint: "Show films, this year, lists, following, and followers counts.",
    umpShowLocation: "Location",
    umpShowLocationHint: "Show profile location metadata when present.",
    umpShowFavorites: "Favorite films",
    umpShowFavoritesHint: "Show up to four favorite films from the profile.",
    umpShowRecent: "Recent activity",
    umpShowRecentHint: "Show up to four recent logged films with ratings when available.",
    umpShowLevels: "Watch levels",
    umpShowLevelsHint: "Style the card and show a rank progress bar based on films watched.",
    miniFilmRating: "Letterboxd rating",
    miniFilmMyRating: "Your rating",
    miniFilmRatingCount: "{count} ratings",
    miniFilmWatched: "Watched",
    miniFilmLiked: "Liked",
    miniFilmInWatchlist: "Watchlist",
    miniFilmCast: "Cast",
    miniFilmWatches: "Watches",
    miniFilmLists: "Lists",
    miniFilmLikes: "Likes",
    miniFilmStats: "Community stats",
    miniFilmWatchesCount: "{count} watches",
    miniFilmListsCount: "{count} lists",
    miniFilmLikesCount: "{count} likes",
    miniFilmTopRankTitle: "№ {rank} in the Letterboxd Top 500",
    miniFilmRuntimeMins: "{mins}m",
    miniFilmRuntimeHours: "{hours}h",
    miniFilmRuntimeFull: "{hours}h {mins}m",
    miniFilmQuickOpen: "Film page",
    miniFilmQuickActivity: "Your activity",
    miniFilmOpen: "Open film",
    miniFilmLoading: "Loading film…",
    miniFilmError: "Could not load film",
    fmpLevelSection: "Rating level",
    fmpLevelLabel: "Lv. {level}",
    fmpLevelProgress: "{current} / {next}",
    fmpLevelToNext: "{count} to {name}",
    fmpLevelMax: "Max level",
    fmpLevelPoor: "Poor",
    fmpLevelWeak: "Weak",
    fmpLevelFair: "Fair",
    fmpLevelMixed: "Mixed",
    fmpLevelSolid: "Solid",
    fmpLevelBronze: "Bronze",
    fmpLevelSilver: "Silver",
    fmpLevelGold: "Gold",
    fmpLevelPlatinum: "Platinum",
    fmpLevelSapphire: "Sapphire",
    fmpLevelRuby: "Ruby",
    fmpLevelEmerald: "Emerald",
    fmpLevelDiamond: "Diamond",
    fmpLevelMaster: "Master",
    fmpLevelLegend: "Legend",
    fmpLevelHallOfFame: "Hall of Fame",
    miniUserPatron: "Patron",
    miniUserFavorites: "Favorite films",
    miniUserRecent: "Recent activity",
    miniUserStats: "Profile stats",
    miniUserStatFilms: "Films",
    miniUserStatThisYear: "This year",
    miniUserStatLists: "Lists",
    miniUserStatFollowing: "Following",
    miniUserStatFollowers: "Followers",
    miniUserFilmsCount: "{count} films",
    miniUserThisYearCount: "{count} this year",
    miniUserListsCount: "{count} lists",
    miniUserFollowingCount: "{count} following",
    miniUserFollowersCount: "{count} followers",
    miniUserOpen: "Open profile",
    miniUserLoading: "Loading profile…",
    miniUserError: "Could not load profile",
    umpLevelSection: "Watch level",
    umpLevelLabel: "Lv. {level}",
    umpLevelProgress: "{current} / {next}",
    umpLevelToNext: "{count} to {name}",
    umpLevelMax: "Max level",
    umpLevelNewcomer: "Newcomer",
    umpLevelExplorer: "Explorer",
    umpLevelRegular: "Regular",
    umpLevelEnthusiast: "Enthusiast",
    umpLevelBronze: "Bronze",
    umpLevelSilver: "Silver",
    umpLevelGold: "Gold",
    umpLevelPlatinum: "Platinum",
    umpLevelSapphire: "Sapphire",
    umpLevelRuby: "Ruby",
    umpLevelEmerald: "Emerald",
    umpLevelDiamond: "Diamond",
    umpLevelMaster: "Master",
    umpLevelLegend: "Legend",
    umpLevelHallOfFame: "Hall of Fame",
    aboutGroupScript: "Letterboxd Plus",
    aboutDescription: "Letterboxd Plus adds useful film context without changing the way Letterboxd feels.",
    viewSource: "View source on GitHub ↗",
    aboutLicense: "MIT License",
    aboutRepository: "GitHub repository",
    aboutRepositoryHint: "Source code, releases, and issue tracker",
    aboutAuthor: "Author",
    cancel: "Cancel",
    resetDefaults: "Reset",
    resetConfirmTitle: "Reset all settings?",
    resetConfirmMessage: "This sets every Letterboxd Plus option in this panel back to its default value. Press Save to keep the reset. Your cache is kept.",
    resetConfirmAction: "Reset settings",
    saveReload: "Save",
    settingsSavedTitle: "Settings saved",
    settingsSavedMessage: "Your preferences were applied.",
    settingsResetTitle: "Settings reset",
    settingsResetMessage: "All options restored to defaults.",
    cacheClearedTitle: "Cache cleared",
    dismissToast: "Dismiss",
    certifiedFresh: "Certified Fresh",
    tomatometer: "Tomatometer",
    criticReviews: "{count} reviews",
    audienceRatings: "{count} ratings",
    userRatings: "{count} user ratings",
    averageRating: "Average rating",
    averageRatingScore: "Combined score",
    averageRatingCount: "{count} ratings included",
    noCount: "No count available",
    notRated: "Not rated yet",
    ratingNotFound: "Rating not found on Rotten Tomatoes.",
    ratingUnavailable: "Rotten Tomatoes is temporarily unavailable. Reload to try again.",
    metacriticRatingNotFound: "Rating not found on Metacritic.",
    metacriticRatingUnavailable: "Metacritic is temporarily unavailable. Reload to try again.",
    previewLive: "Live preview",
    previewLiveHint: "Changes are shown on the page as you edit. Save to keep them.",
    previewEmpty: "Everything in this group is turned off.",
    previewHidden: "Hidden in settings",
    previewFilmPageTitle: "Film page preview",
    previewFilmCardTitle: "Film mini-card preview",
    previewUserCardTitle: "User mini-card preview",
    previewTranslateTitle: "Translation preview",
    previewStatus: "Previewing changes",
    previewStatusHint: "Changes are applied to the page but not saved yet. Close or Cancel to discard them.",
    previewSpotlightHint: "Hover or focus a setting to highlight its block on the page.",
    searchSettings: "Search settings",
    searchClear: "Clear search",
    searchEmptyTitle: "No settings found",
    searchEmptyHint: "Try another word or check a different tab.",
    resizeSettings: "Resize settings panel",
    aboutWhatItDoes: "What it does",
    aboutPrivacyTitle: "Privacy",
    aboutPrivacyDesc: "Settings stay in your userscript manager. Film pages, profiles, and translations are fetched only from the public sources needed for scores and cards — no accounts, credentials, or tracking.",
    aboutDetails: "Details",
    aboutVersion: "Version",
    filmSectionPersonCard: "Cast & crew card",
    previewPersonCardTitle: "Cast & crew card preview",
    personCardGroupBehavior: "Behavior",
    personCardGroupBehaviorHint: "How and when cast and crew mini-cards open.",
    personCardGroupContent: "Card content",
    personCardGroupContentHint: "Choose which person details appear inside each cast and crew mini-card.",
    showPersonMiniProfile: "Cast & crew mini-cards",
    showPersonMiniProfileHint: "Show a mini-card with bio, watch progress, recent films, and best-rated films when hovering cast and crew cards.",
    pmpShowBio: "Bio",
    pmpShowBioHint: "Show a short truncated biography from the person page when available.",
    pmpShowProgress: "Watched progress",
    pmpShowProgressHint: "Show how many of this person’s films you have watched.",
    pmpShowRecent: "Recent films",
    pmpShowRecentHint: "Show up to four newest credits from the person’s filmography.",
    pmpShowBest: "Best rated films",
    pmpShowBestHint: "Show up to four titles from the person’s highest-rated filmography.",
    miniPersonWatched: "Watched {count} of {total}",
    miniPersonRecent: "Recent films",
    miniPersonBest: "Best rated",
    miniPersonOpen: "Open person page",
    miniPersonLoading: "Loading person…",
    miniPersonError: "Could not load person",
    cacheEntityPersonTitle: "Cast & crew cards",
    cacheEntityPersonDesc: "Parsed Letterboxd person pages used by cast and crew hover mini-cards.",
    cachePersonMiniProfile: "Cache cast & crew mini-cards",
    cachePersonMiniProfileHint: "Save parsed person pages for faster cast and crew hover cards.",
    cacheClearPerson: "Clear people"
  };
  const ru = {
    menuSettings: "Настройки Letterboxd Plus",
    openSettingsTitle: "Открыть настройки Letterboxd Plus",
    settingsTitle: "Настройки",
    closeSettings: "Закрыть настройки",
    settingsSections: "Разделы настроек",
    tabGeneral: "Общие",
    tabFilm: "Фильм",
    tabUserCard: "Карточка пользователя",
    tabTranslate: "Перевод",
    tabCache: "Кэш",
    tabAbout: "О проекте",
    generalGroupLanguage: "Язык",
    generalGroupLanguageHint: "Язык меню Plus, настроек и уведомлений.",
    generalGroupNotifications: "Уведомления",
    generalGroupNotificationsHint: "Где на странице появляются тосты Letterboxd Plus.",
    uiLanguage: "Язык интерфейса",
    uiLanguageHint: "Автоматически используется язык браузера. Если он не поддерживается — английский.",
    uiLanguageAuto: "Авто (язык браузера)",
    toastPosition: "Положение тостов",
    toastPositionHint: "Где на странице появляются уведомления.",
    toastPositionTopRight: "Справа сверху",
    toastPositionTopLeft: "Слева сверху",
    toastPositionTopCenter: "По центру сверху",
    toastPositionBottomRight: "Справа снизу",
    toastPositionBottomLeft: "Слева снизу",
    toastPositionBottomCenter: "По центру снизу",
    cacheDuration: "Срок хранения кэша",
    cacheHint: "Укажите 0, чтобы загружать свежий рейтинг при каждом открытии страницы.",
    hours: "часов",
    cacheGroupUsage: "Хранилище",
    cacheDescription: "Кэш мини-карточек, внешних рейтингов и переводов ускоряет повторные открытия и сокращает сетевые запросы.",
    cacheGroupDuration: "Срок хранения",
    cacheGroupSources: "Что кэшировать",
    cacheGroupSourcesHint: "Отключите кэш источника, чтобы всегда загружать данные заново. Очистка удаляет только сохранённые записи.",
    cacheGroupClear: "Очистка кэша",
    cacheFilled: "Заполнено на {percent}%",
    cacheUsed: "{used} из {limit}",
    cacheActive: "Актуальных рейтингов: {count}",
    cacheExpired: "Устаревших записей: {count}",
    cacheActiveLabel: "Актуальные",
    cacheExpiredLabel: "Устаревшие",
    cacheSoftLimitHint: "Шкала использует рекомендуемый безопасный лимит. Менеджер userscript может разрешать больше места.",
    clearCache: "Очистить весь кэш",
    cacheClearHint: "Удаляет все кэшированные мини-карточки, рейтинги и переводы. Настройки останутся без изменений.",
    cacheCleared: "Удалено записей кэша: {count}.",
    cacheAlreadyEmpty: "Кэш уже пуст.",
    cacheEntityFilmTitle: "Мини-карточки фильмов",
    cacheEntityFilmDesc: "Разобранные страницы Letterboxd для мини-карточек при наведении.",
    cacheEntityUserTitle: "Мини-карточки пользователей",
    cacheEntityUserDesc: "Разобранные страницы профилей Letterboxd для мини-карточек участников.",
    cacheEntityRtTitle: "Rotten Tomatoes",
    cacheEntityRtDesc: "Tomatometer и оценки зрителей с Rotten Tomatoes.",
    cacheEntityMcTitle: "Metacritic",
    cacheEntityMcDesc: "Metascore и пользовательские оценки с Metacritic.",
    cacheEntityGtxTitle: "Переводы",
    cacheEntityGtxDesc: "Кэш результатов Google Translate для синопсисов и обзоров.",
    cacheEntityStats: "{active} актуальных · {expired} устаревших · {size}",
    cacheEntriesEmpty: "Пока нет сохранённых записей.",
    cacheEntriesShow: "Показать записи ({count})",
    cacheEntriesHide: "Скрыть записи",
    cacheFilmMiniProfile: "Кэшировать мини-карточки",
    cacheFilmMiniProfileHint: "Сохранять разобранные страницы фильмов для быстрых мини-карточек.",
    cacheUserMiniProfile: "Кэшировать карточки пользователей",
    cacheUserMiniProfileHint: "Сохранять разобранные профили для быстрых мини-карточек.",
    cacheRottenTomatoes: "Кэшировать Rotten Tomatoes",
    cacheRottenTomatoesHint: "Сохранять оценки RT между визитами.",
    cacheMetacritic: "Кэшировать Metacritic",
    cacheMetacriticHint: "Сохранять оценки Metacritic между визитами.",
    cacheTranslations: "Кэшировать переводы",
    cacheTranslationsHint: "Сохранять результаты Google Translate для синопсисов и обзоров.",
    cacheClearFilm: "Очистить фильмы",
    cacheClearUser: "Очистить пользователей",
    cacheClearRt: "Очистить RT",
    cacheClearMc: "Очистить MC",
    cacheClearGtx: "Очистить переводы",
    translateGroupMain: "Перевод",
    translateGroupMainHint: "Перевод синопсисов, обзоров и комментариев через Google Translate.",
    translateGroupTargets: "Что переводить",
    translateGroupTargetsHint: "Выберите блоки страницы с кнопкой «Перевести».",
    showTranslate: "Включить перевод",
    showTranslateHint: "Показывать кнопки «Перевести» у синопсиса (страница и мини-карточка), обзоров и комментариев (Google Translate).",
    translateTargetLocale: "Целевой язык",
    translateTargetLocaleHint: "Язык перевода. «Как интерфейс» следует настройке Общие → Язык интерфейса.",
    translateAsUi: "Как интерфейс",
    translateDisplayMode: "Режим отображения",
    translateDisplayModeHint: "Как показывать перевод после нажатия «Перевести».",
    translateModeReplace: "Заменить текст (переключение с оригиналом)",
    translateModeBelow: "Показать перевод под оригиналом",
    translateDescription: "Переводить синопсис фильма",
    translateDescriptionHint: "Кнопка под синопсисом на странице фильма и в мини-карточке.",
    translateReviews: "Переводить обзоры",
    translateReviewsHint: "Кнопка на карточках обзоров и на отдельных страницах обзоров.",
    translateReviewsAuto: "Автоперевод обзоров",
    translateReviewsAutoHint: "Когда обзор появляется в зоне видимости, переводить его автоматически. По умолчанию выкл.",
    translateComments: "Переводить комментарии",
    translateCommentsHint: "Кнопка под каждым комментарием на странице обзора.",
    translateButton: "Перевести",
    translateShowOriginal: "Показать оригинал",
    translateHide: "Скрыть перевод",
    translateLoading: "Перевод…",
    translateError: "Не удалось перевести",
    translateResultLabel: "Перевод",
    filmSectionPage: "Страница фильма",
    filmSectionCard: "Карточка фильма",
    filmGroupScores: "Внешние оценки",
    filmGroupScoresHint: "Показывать Rotten Tomatoes и Metacritic рядом с рейтингами Letterboxd на страницах фильмов.",
    filmGroupCast: "Актёры и команда",
    filmGroupCastHint: "Расширить разделы актёров и съёмочной группы портретами и более наглядной вёрсткой.",
    cardGroupBehavior: "Поведение",
    cardGroupBehaviorHint: "Как и когда открываются мини-карточки фильмов с постеров в списках и каталоге.",
    cardGroupContent: "Содержимое карточки",
    cardGroupContentHint: "Какие сведения о фильме показывать внутри мини-карточки.",
    cardGroupExtras: "Дополнительно",
    cardGroupExtrasHint: "Опциональные внешние оценки и ярлыки под основным содержимым карточки фильма.",
    userCardGroupBehavior: "Поведение",
    userCardGroupBehaviorHint: "Как и когда открываются мини-карточки пользователей с аватаров и имён.",
    userCardGroupContent: "Содержимое карточки",
    userCardGroupContentHint: "Какие сведения профиля показывать внутри мини-карточки участника.",
    rottenTomatoes: "Rotten Tomatoes",
    rottenTomatoesHint: "Показывать Tomatometer рядом с рейтингами Letterboxd.",
    popcornmeter: "Popcornmeter",
    popcornmeterHint: "Показывать зрительский рейтинг под оценкой критиков. Нужен Rotten Tomatoes.",
    metacritic: "Metacritic",
    metacriticHint: "Показывать Metascore рядом с рейтингами Letterboxd.",
    metascore: "Metascore",
    metacriticUserScore: "User Score",
    metacriticUserScoreHint: "Показывать пользовательскую оценку под Metascore. Нужен Metacritic.",
    enhancedCast: "Расширенный актёрский состав",
    enhancedCastHint: "Показывать портреты, имена и роли актёров в разделе актёров.",
    enhancedCrew: "Расширенная съёмочная группа",
    enhancedCrewHint: "Показывать портреты и имена всех участников в разделе Crew.",
    showAllCast: "Показать всех актёров",
    showLessCast: "Свернуть список актёров",
    showFilmMiniProfile: "Мини-карточки фильмов",
    showFilmMiniProfileHint: "Показывать мини-карточку с рейтингами для постеров в списках, каталоге и похожих фильмах.",
    showUserMiniProfile: "Мини-карточки пользователей",
    showUserMiniProfileHint: "Показывать мини-карточку профиля при наведении на аватар или имя участника.",
    fmpOpenMode: "Режим появления",
    fmpOpenModeHint: "При наведении — как раньше. По правой кнопке — открывается по ПКМ и закрывается кликом вне карточки. Действует для карточек фильмов, пользователей, каста и команды.",
    fmpOpenModeHover: "При наведении",
    fmpOpenModeContextMenu: "По правой кнопке мыши",
    preloadFilmMiniProfile: "Предзагрузка карточек фильмов",
    preloadFilmMiniProfileHint: "Заранее подгружать данные для постеров рядом с экраном. Использует больше сети в фоне.",
    preloadUserMiniProfile: "Предзагрузка карточек пользователей",
    preloadUserMiniProfileHint: "Заранее подгружать профили для ссылок рядом с экраном. Использует больше сети в фоне.",
    fmpShowCommunityRating: "Рейтинг сообщества",
    fmpShowCommunityRatingHint: "Показывать средний рейтинг Letterboxd и число оценок.",
    fmpShowUserStatus: "Мой статус",
    fmpShowUserStatusHint: "Показывать вашу оценку, просмотр, лайк и watchlist, если доступны.",
    fmpShowCast: "Актёры",
    fmpShowCastHint: "Показывать первых четырёх актёров и их роли.",
    fmpShowDirectors: "Режиссёры",
    fmpShowDirectorsHint: "Показывать режиссёров со ссылками на их страницы.",
    fmpShowGenres: "Жанры",
    fmpShowGenresHint: "Показывать жанры со страницы фильма.",
    fmpShowTagline: "Слоган",
    fmpShowTaglineHint: "Показывать слоган фильма, если он есть.",
    fmpShowRuntime: "Хронометраж",
    fmpShowRuntimeHint: "Показывать длительность рядом с годом выхода.",
    fmpShowDescription: "Синопсис",
    fmpShowDescriptionHint: "Показывать краткий синопсис.",
    fmpShowStats: "Статистика сообщества",
    fmpShowStatsHint: "Показывать просмотры, списки, лайки и место в Top 500.",
    fmpShowLevels: "Уровни рейтинга",
    fmpShowLevelsHint: "Стилизовать мини-карточку фильма (рамка, свечение, кольцо постера) по рейтингу сообщества Letterboxd.",
    fmpShowExternalScores: "Внешние оценки",
    fmpShowExternalScoresHint: "Показывать оценки критиков и зрителей Rotten Tomatoes и Metacritic под рейтингом Letterboxd.",
    fmpShowQuickLinks: "Быстрые ссылки",
    fmpShowQuickLinksHint: "Показывать ярлык на вашу активность по фильму, если доступна.",
    umpShowBio: "Биография",
    umpShowBioHint: "Показывать краткую биографию профиля, если есть.",
    umpShowStats: "Статистика профиля",
    umpShowStatsHint: "Показывать фильмы, этот год, списки, подписки и подписчиков.",
    umpShowLocation: "Местоположение",
    umpShowLocationHint: "Показывать локацию из метаданных профиля, если указана.",
    umpShowFavorites: "Любимые фильмы",
    umpShowFavoritesHint: "Показывать до четырёх любимых фильмов из профиля.",
    umpShowRecent: "Недавняя активность",
    umpShowRecentHint: "Показывать до четырёх недавних фильмов с оценками, если они есть.",
    umpShowLevels: "Уровни просмотров",
    umpShowLevelsHint: "Стилизовать карточку и показывать прогресс ранга по числу просмотренных фильмов.",
    miniFilmRating: "Рейтинг Letterboxd",
    miniFilmMyRating: "Ваша оценка",
    miniFilmRatingCount: "{count} оценок",
    miniFilmWatched: "Просмотрено",
    miniFilmLiked: "Лайк",
    miniFilmInWatchlist: "Watchlist",
    miniFilmCast: "Актёры",
    miniFilmWatches: "Просмотры",
    miniFilmLists: "Списки",
    miniFilmLikes: "Лайки",
    miniFilmStats: "Статистика сообщества",
    miniFilmWatchesCount: "{count} просмотров",
    miniFilmListsCount: "{count} списков",
    miniFilmLikesCount: "{count} лайков",
    miniFilmTopRankTitle: "№ {rank} в Letterboxd Top 500",
    miniFilmRuntimeMins: "{mins}м",
    miniFilmRuntimeHours: "{hours}ч",
    miniFilmRuntimeFull: "{hours}ч {mins}м",
    miniFilmQuickOpen: "Страница фильма",
    miniFilmQuickActivity: "Ваша активность",
    miniFilmOpen: "Открыть фильм",
    miniFilmLoading: "Загрузка фильма…",
    miniFilmError: "Не удалось загрузить фильм",
    fmpLevelSection: "Уровень рейтинга",
    fmpLevelLabel: "Ур. {level}",
    fmpLevelProgress: "{current} / {next}",
    fmpLevelToNext: "{count} до «{name}»",
    fmpLevelMax: "Макс. уровень",
    fmpLevelPoor: "Слабый",
    fmpLevelWeak: "Невысокий",
    fmpLevelFair: "Средний",
    fmpLevelMixed: "Смешанный",
    fmpLevelSolid: "Крепкий",
    fmpLevelBronze: "Бронза",
    fmpLevelSilver: "Серебро",
    fmpLevelGold: "Золото",
    fmpLevelPlatinum: "Платина",
    fmpLevelSapphire: "Сапфир",
    fmpLevelRuby: "Рубин",
    fmpLevelEmerald: "Изумруд",
    fmpLevelDiamond: "Алмаз",
    fmpLevelMaster: "Мастер",
    fmpLevelLegend: "Легенда",
    fmpLevelHallOfFame: "Зал славы",
    miniUserPatron: "Patron",
    miniUserFavorites: "Любимые фильмы",
    miniUserRecent: "Недавняя активность",
    miniUserStats: "Статистика профиля",
    miniUserStatFilms: "Фильмы",
    miniUserStatThisYear: "В этом году",
    miniUserStatLists: "Списки",
    miniUserStatFollowing: "Подписки",
    miniUserStatFollowers: "Подписчики",
    miniUserFilmsCount: "{count} фильмов",
    miniUserThisYearCount: "{count} в этом году",
    miniUserListsCount: "{count} списков",
    miniUserFollowingCount: "{count} подписок",
    miniUserFollowersCount: "{count} подписчиков",
    miniUserOpen: "Открыть профиль",
    miniUserLoading: "Загрузка профиля…",
    miniUserError: "Не удалось загрузить профиль",
    umpLevelSection: "Уровень просмотров",
    umpLevelLabel: "Ур. {level}",
    umpLevelProgress: "{current} / {next}",
    umpLevelToNext: "{count} до «{name}»",
    umpLevelMax: "Макс. уровень",
    umpLevelNewcomer: "Новичок",
    umpLevelExplorer: "Исследователь",
    umpLevelRegular: "Завсегдатай",
    umpLevelEnthusiast: "Энтузиаст",
    umpLevelBronze: "Бронза",
    umpLevelSilver: "Серебро",
    umpLevelGold: "Золото",
    umpLevelPlatinum: "Платина",
    umpLevelSapphire: "Сапфир",
    umpLevelRuby: "Рубин",
    umpLevelEmerald: "Изумруд",
    umpLevelDiamond: "Алмаз",
    umpLevelMaster: "Мастер",
    umpLevelLegend: "Легенда",
    umpLevelHallOfFame: "Зал славы",
    aboutGroupScript: "Letterboxd Plus",
    aboutDescription: "Letterboxd Plus добавляет полезные сведения о фильмах, сохраняя привычный интерфейс Letterboxd.",
    viewSource: "Исходный код на GitHub ↗",
    aboutLicense: "Лицензия MIT",
    aboutRepository: "Репозиторий GitHub",
    aboutRepositoryHint: "Исходный код, релизы и сообщения об ошибках",
    aboutAuthor: "Автор",
    cancel: "Отмена",
    resetDefaults: "Сбросить",
    resetConfirmTitle: "Сбросить все настройки?",
    resetConfirmMessage: "Все параметры Letterboxd Plus на этой панели вернутся к значениям по умолчанию. Нажмите «Сохранить», чтобы закрепить сброс. Кэш сохранится.",
    resetConfirmAction: "Сбросить настройки",
    saveReload: "Сохранить",
    settingsSavedTitle: "Настройки сохранены",
    settingsSavedMessage: "Ваши предпочтения применены.",
    settingsResetTitle: "Настройки сброшены",
    settingsResetMessage: "Все параметры возвращены к значениям по умолчанию.",
    cacheClearedTitle: "Кэш очищен",
    dismissToast: "Закрыть",
    certifiedFresh: "Сертифицировано Fresh",
    tomatometer: "Tomatometer",
    criticReviews: "{count} рецензий",
    audienceRatings: "{count} оценок",
    userRatings: "{count} пользовательских оценок",
    averageRating: "Средний рейтинг",
    averageRatingScore: "Итоговая оценка",
    averageRatingCount: "Учтено оценок: {count}",
    noCount: "Количество недоступно",
    notRated: "Оценки пока нет",
    ratingNotFound: "Рейтинг на Rotten Tomatoes не найден.",
    ratingUnavailable: "Rotten Tomatoes временно недоступен. Перезагрузите страницу, чтобы повторить попытку.",
    metacriticRatingNotFound: "Рейтинг на Metacritic не найден.",
    metacriticRatingUnavailable: "Metacritic временно недоступен. Перезагрузите страницу, чтобы повторить попытку.",
    previewLive: "Живой предпросмотр",
    previewLiveHint: "Изменения сразу видны на странице. Нажмите «Сохранить», чтобы их закрепить.",
    previewEmpty: "Все пункты этой группы выключены.",
    previewHidden: "Скрыто в настройках",
    previewFilmPageTitle: "Предпросмотр страницы фильма",
    previewFilmCardTitle: "Предпросмотр мини-карточки фильма",
    previewUserCardTitle: "Предпросмотр мини-карточки пользователя",
    previewTranslateTitle: "Предпросмотр перевода",
    previewStatus: "Предпросмотр изменений",
    previewStatusHint: "Изменения показаны на странице, но ещё не сохранены. Закройте панель или нажмите «Отмена», чтобы их отменить.",
    previewSpotlightHint: "Наведите или сфокусируйтесь на настройке, чтобы подсветить её блок на странице.",
    searchSettings: "Поиск по настройкам",
    searchClear: "Очистить поиск",
    searchEmptyTitle: "Ничего не найдено",
    searchEmptyHint: "Попробуйте другое слово или проверьте другую вкладку.",
    resizeSettings: "Изменить ширину панели настроек",
    aboutWhatItDoes: "Что умеет",
    aboutPrivacyTitle: "Конфиденциальность",
    aboutPrivacyDesc: "Настройки хранятся в вашем менеджере скриптов. Страницы фильмов, профили и переводы запрашиваются только из публичных источников, необходимых для оценок и карточек, — без аккаунтов, учётных данных и отслеживания.",
    aboutDetails: "Сведения",
    aboutVersion: "Версия",
    filmSectionPersonCard: "Карточка каста и команды",
    previewPersonCardTitle: "Превью карточки каста и команды",
    personCardGroupBehavior: "Поведение",
    personCardGroupBehaviorHint: "Как и когда открываются мини-карточки каста и команды.",
    personCardGroupContent: "Содержимое карточки",
    personCardGroupContentHint: "Какие данные о человеке показывать в мини-карточке каста и команды.",
    showPersonMiniProfile: "Мини-карточки каста и команды",
    showPersonMiniProfileHint: "Показывать мини-карточку с биографией, прогрессом просмотров, новыми и лучшими фильмами при наведении на карточки каста и команды.",
    pmpShowBio: "Биография",
    pmpShowBioHint: "Показывать краткую обрезанную биографию со страницы персоны, если она есть.",
    pmpShowProgress: "Просмотрено",
    pmpShowProgressHint: "Показывать, сколько фильмов этого человека вы посмотрели.",
    pmpShowRecent: "Новые фильмы",
    pmpShowRecentHint: "Показывать до четырёх самых новых работ из фильмографии.",
    pmpShowBest: "Лучшие фильмы",
    pmpShowBestHint: "Показывать до четырёх фильмов с наибольшим рейтингом из фильмографии.",
    miniPersonWatched: "Просмотрено {count} из {total}",
    miniPersonRecent: "Новые фильмы",
    miniPersonBest: "Лучшие",
    miniPersonOpen: "Открыть страницу персоны",
    miniPersonLoading: "Загрузка персоны…",
    miniPersonError: "Не удалось загрузить персону",
    cacheEntityPersonTitle: "Карточки каста и команды",
    cacheEntityPersonDesc: "Разобранные страницы персон Letterboxd для мини-карточек каста и команды.",
    cachePersonMiniProfile: "Кэшировать карточки каста и команды",
    cachePersonMiniProfileHint: "Сохранять разобранные страницы персон для быстрых мини-карточек каста и команды.",
    cacheClearPerson: "Очистить персон"
  };
  const es = {
    menuSettings: "Ajustes de Letterboxd Plus",
    openSettingsTitle: "Abrir los ajustes de Letterboxd Plus",
    settingsTitle: "Ajustes",
    closeSettings: "Cerrar ajustes",
    settingsSections: "Secciones de ajustes",
    tabGeneral: "General",
    tabFilm: "Película",
    tabUserCard: "Tarjeta de usuario",
    tabTranslate: "Traducción",
    tabCache: "Caché",
    tabAbout: "Acerca de",
    generalGroupLanguage: "Idioma",
    generalGroupLanguageHint: "Idioma de los menús de Plus, ajustes y notificaciones.",
    generalGroupNotifications: "Notificaciones",
    generalGroupNotificationsHint: "Dónde aparecen los avisos de Letterboxd Plus en la página.",
    uiLanguage: "Idioma de la interfaz",
    uiLanguageHint: "Auto usa el idioma del navegador. El inglés se utiliza como alternativa.",
    uiLanguageAuto: "Auto (idioma del navegador)",
    toastPosition: "Posición de avisos",
    toastPositionHint: "Dónde aparecen las notificaciones en la página.",
    toastPositionTopRight: "Arriba a la derecha",
    toastPositionTopLeft: "Arriba a la izquierda",
    toastPositionTopCenter: "Arriba al centro",
    toastPositionBottomRight: "Abajo a la derecha",
    toastPositionBottomLeft: "Abajo a la izquierda",
    toastPositionBottomCenter: "Abajo al centro",
    cacheDuration: "Duración de la caché",
    cacheHint: "Usa 0 para obtener una valoración nueva en cada carga.",
    hours: "horas",
    cacheGroupUsage: "Almacenamiento",
    cacheDescription: "Las mini tarjetas, valoraciones y traducciones en caché aceleran las visitas repetidas y reducen las solicitudes de red.",
    cacheGroupDuration: "Retención",
    cacheGroupSources: "Qué cachear",
    cacheGroupSourcesHint: "Desactiva la caché de una fuente para cargarla siempre en vivo. Vaciar solo elimina entradas guardadas.",
    cacheGroupClear: "Vaciar caché",
    cacheFilled: "{percent}% ocupado",
    cacheUsed: "{used} de {limit}",
    cacheActive: "{count} valoraciones activas",
    cacheExpired: "{count} entradas caducadas",
    cacheActiveLabel: "Activas",
    cacheExpiredLabel: "Caducadas",
    cacheSoftLimitHint: "El medidor usa un límite recomendado conservador. Tu gestor puede permitir más espacio.",
    clearCache: "Vaciar toda la caché",
    cacheClearHint: "Elimina todas las mini tarjetas, valoraciones y traducciones en caché. Mantiene tus ajustes.",
    cacheCleared: "Se eliminaron {count} entradas de caché.",
    cacheAlreadyEmpty: "La caché ya está vacía.",
    cacheEntityFilmTitle: "Mini tarjetas de películas",
    cacheEntityFilmDesc: "Páginas de Letterboxd analizadas para las mini tarjetas al pasar el cursor.",
    cacheEntityUserDesc: "Páginas de perfil de Letterboxd analizadas para mini tarjetas de miembros.",
    cacheEntityUserTitle: "Mini tarjetas de usuarios",
    cacheEntityRtTitle: "Rotten Tomatoes",
    cacheEntityRtDesc: "Tomatometer y valoraciones de audiencia de Rotten Tomatoes.",
    cacheEntityMcTitle: "Metacritic",
    cacheEntityMcDesc: "Metascore y puntuaciones de usuarios de Metacritic.",
    cacheEntityGtxTitle: "Traducciones",
    cacheEntityGtxDesc: "Resultados de Google Translate en caché para sinopsis y reseñas.",
    cacheEntityStats: "{active} activas · {expired} caducadas · {size}",
    cacheEntriesEmpty: "Aún no hay entradas en caché.",
    cacheEntriesShow: "Mostrar entradas ({count})",
    cacheEntriesHide: "Ocultar entradas",
    cacheFilmMiniProfile: "Cachear mini tarjetas",
    cacheFilmMiniProfileHint: "Guardar páginas de películas analizadas para mini tarjetas más rápidas.",
    cacheUserMiniProfileHint: "Guardar perfiles analizados para mini tarjetas más rápidas.",
    cacheUserMiniProfile: "Cachear mini tarjetas de usuarios",
    cacheRottenTomatoes: "Cachear Rotten Tomatoes",
    cacheRottenTomatoesHint: "Guardar puntuaciones de RT entre visitas.",
    cacheMetacritic: "Cachear Metacritic",
    cacheMetacriticHint: "Guardar puntuaciones de Metacritic entre visitas.",
    cacheTranslations: "Cachear traducciones",
    cacheTranslationsHint: "Guardar resultados de Google Translate para sinopsis y reseñas.",
    cacheClearFilm: "Vaciar películas",
    cacheClearUser: "Vaciar usuarios",
    cacheClearRt: "Vaciar RT",
    cacheClearMc: "Vaciar MC",
    cacheClearGtx: "Vaciar traducciones",
    translateGroupMain: "Traducción",
    translateGroupMainHint: "Traduce sinopsis, reseñas y comentarios con Google Translate.",
    translateGroupTargets: "Qué traducir",
    translateGroupTargetsHint: "Elige qué bloques de la página muestran el botón Traducir.",
    showTranslate: "Activar traducción",
    showTranslateHint: "Muestra botones Traducir en sinopsis (páginas y minitarjetas), reseñas y comentarios (Google Translate).",
    translateTargetLocale: "Idioma de destino",
    translateTargetLocaleHint: "Idioma al que traducir. «Igual que la interfaz» sigue Ajustes → General → Idioma de la interfaz.",
    translateAsUi: "Igual que la interfaz",
    translateDisplayMode: "Modo de visualización",
    translateDisplayModeHint: "Cómo se muestra el texto traducido tras pulsar Traducir.",
    translateModeReplace: "Reemplazar texto (alternar original)",
    translateModeBelow: "Mostrar traducción debajo del original",
    translateDescription: "Traducir sinopsis",
    translateDescriptionHint: "Botón bajo la sinopsis en páginas de películas y en minitarjetas.",
    translateReviews: "Traducir reseñas",
    translateReviewsHint: "Botón en tarjetas de reseña y en páginas de reseña individuales.",
    translateReviewsAuto: "Traducir reseñas automáticamente",
    translateReviewsAutoHint: "Cuando una reseña entra en vista, traducirla automáticamente. Desactivado por defecto.",
    translateComments: "Traducir comentarios",
    translateCommentsHint: "Botón bajo cada comentario en páginas de reseña.",
    translateButton: "Traducir",
    translateShowOriginal: "Mostrar original",
    translateHide: "Ocultar traducción",
    translateLoading: "Traduciendo…",
    translateError: "No se pudo traducir",
    translateResultLabel: "Traducción",
    filmSectionPage: "Página de película",
    filmSectionCard: "Tarjeta de película",
    filmGroupScores: "Puntuaciones externas",
    filmGroupScoresHint: "Muestra Rotten Tomatoes y Metacritic junto a las valoraciones de Letterboxd en páginas de películas.",
    filmGroupCast: "Reparto y equipo",
    filmGroupCastHint: "Enriquece las secciones de reparto y equipo con retratos y un diseño más claro.",
    cardGroupBehavior: "Comportamiento",
    cardGroupBehaviorHint: "Cómo y cuándo se abren las mini tarjetas de películas desde pósters en listas y catálogo.",
    cardGroupContent: "Contenido de la tarjeta",
    cardGroupContentHint: "Elige qué detalles de la película aparecen en cada mini tarjeta.",
    cardGroupExtras: "Extras",
    cardGroupExtrasHint: "Puntuaciones externas y accesos opcionales bajo el contenido principal de la tarjeta de película.",
    userCardGroupBehavior: "Comportamiento",
    userCardGroupBehaviorHint: "Cómo y cuándo se abren las mini tarjetas de usuario desde avatares y nombres.",
    userCardGroupContent: "Contenido de la tarjeta",
    userCardGroupContentHint: "Elige qué detalles del perfil aparecen en cada mini tarjeta de usuario.",
    rottenTomatoes: "Rotten Tomatoes",
    rottenTomatoesHint: "Muestra Tomatometer junto a las valoraciones de Letterboxd.",
    popcornmeter: "Popcornmeter",
    popcornmeterHint: "Incluye la valoración del público bajo la de la crítica. Requiere Rotten Tomatoes.",
    metacritic: "Metacritic",
    metacriticHint: "Muestra Metascore junto a las valoraciones de Letterboxd.",
    metascore: "Metascore",
    metacriticUserScore: "Puntuación de usuarios",
    metacriticUserScoreHint: "Incluye la puntuación de usuarios bajo Metascore. Requiere Metacritic.",
    enhancedCast: "Reparto ampliado",
    enhancedCastHint: "Muestra retratos, nombres y papeles en la sección de reparto.",
    enhancedCrew: "Equipo ampliado",
    enhancedCrewHint: "Muestra retratos y nombres de todos en la sección de equipo.",
    showAllCast: "Mostrar todo el reparto",
    showLessCast: "Mostrar menos reparto",
    showFilmMiniProfile: "Mini tarjetas de películas",
    showFilmMiniProfileHint: "Muestra una mini tarjeta con valoraciones para pósters en listas, catálogo y películas similares.",
    showUserMiniProfileHint: "Muestra una mini tarjeta con datos del perfil al pasar el cursor sobre avatares y nombres.",
    showUserMiniProfile: "Mini tarjetas de usuarios",
    fmpOpenMode: "Modo de apertura",
    fmpOpenModeHint: "Al pasar el cursor se abre al reposar el ratón. Clic derecho abre el menú contextual y se cierra al hacer clic fuera. Aplica a mini tarjetas de películas, usuarios y reparto y equipo.",
    fmpOpenModeHover: "Al pasar el cursor",
    fmpOpenModeContextMenu: "Con clic derecho",
    preloadFilmMiniProfile: "Precargar mini tarjetas de películas",
    preloadFilmMiniProfileHint: "Precarga datos de películas para pósters cerca del viewport. Usa más red en segundo plano.",
    preloadUserMiniProfileHint: "Precarga datos de perfil para enlaces de miembros cerca del viewport. Usa más red en segundo plano.",
    preloadUserMiniProfile: "Precargar mini tarjetas de usuarios",
    fmpShowCommunityRating: "Valoración de la comunidad",
    fmpShowCommunityRatingHint: "Muestra la media de Letterboxd y el número de valoraciones.",
    fmpShowUserStatus: "Mi estado",
    fmpShowUserStatusHint: "Muestra tu valoración, visto, me gusta y watchlist cuando estén disponibles.",
    fmpShowCast: "Reparto",
    fmpShowCastHint: "Muestra los cuatro primeros actores y sus papeles.",
    fmpShowDirectors: "Directores",
    fmpShowDirectorsHint: "Muestra los directores con enlaces a sus páginas.",
    fmpShowGenres: "Géneros",
    fmpShowGenresHint: "Muestra los géneros de la página de la película.",
    fmpShowTagline: "Eslogan",
    fmpShowTaglineHint: "Muestra el eslogan de la película si Letterboxd lo ofrece.",
    fmpShowRuntime: "Duración",
    fmpShowRuntimeHint: "Muestra la duración junto al año de estreno.",
    fmpShowDescription: "Sinopsis",
    fmpShowDescriptionHint: "Muestra una sinopsis breve truncada.",
    fmpShowStats: "Estadísticas de la comunidad",
    fmpShowStatsHint: "Muestra vistas, apariciones en listas, me gusta y el Top 500.",
    fmpShowLevels: "Niveles de valoración",
    fmpShowLevelsHint: "Estilizar la mini tarjeta de película (borde, brillo, anillo del póster) según la valoración de la comunidad de Letterboxd.",
    fmpShowExternalScores: "Puntuaciones externas",
    fmpShowExternalScoresHint: "Muestra las notas de críticos y audiencia de Rotten Tomatoes y Metacritic bajo la valoración de Letterboxd.",
    fmpShowQuickLinks: "Enlaces rápidos",
    fmpShowQuickLinksHint: "Muestra accesos a la página de la película y tu actividad.",
    umpShowLocationHint: "Mostrar la ubicación del perfil cuando esté presente.",
    umpShowLocation: "Ubicación",
    umpShowStatsHint: "Mostrar películas, este año, listas, siguiendo y seguidores.",
    umpShowStats: "Estadísticas del perfil",
    umpShowBioHint: "Mostrar una biografía breve truncada cuando esté disponible.",
    umpShowBio: "Biografía",
    umpShowFavorites: "Películas favoritas",
    umpShowFavoritesHint: "Mostrar hasta cuatro películas favoritas del perfil.",
    umpShowRecent: "Actividad reciente",
    umpShowRecentHint: "Mostrar hasta cuatro películas recientes con valoraciones si están disponibles.",
    umpShowLevels: "Niveles de visionado",
    umpShowLevelsHint: "Estilizar la tarjeta y mostrar una barra de progreso de rango según las películas vistas.",
    miniFilmRating: "Valoración de Letterboxd",
    miniFilmMyRating: "Tu valoración",
    miniFilmRatingCount: "{count} valoraciones",
    miniFilmWatched: "Vista",
    miniFilmLiked: "Me gusta",
    miniFilmInWatchlist: "Watchlist",
    miniFilmCast: "Reparto",
    miniFilmWatches: "Vistas",
    miniFilmLists: "Listas",
    miniFilmLikes: "Me gusta",
    miniFilmStats: "Estadísticas de la comunidad",
    miniFilmWatchesCount: "{count} vistas",
    miniFilmListsCount: "{count} listas",
    miniFilmLikesCount: "{count} me gusta",
    miniFilmTopRankTitle: "N.º {rank} en el Top 500 de Letterboxd",
    miniFilmRuntimeMins: "{mins}m",
    miniFilmRuntimeHours: "{hours}h",
    miniFilmRuntimeFull: "{hours}h {mins}m",
    miniFilmQuickOpen: "Página de la película",
    miniFilmQuickActivity: "Tu actividad",
    miniFilmOpen: "Abrir película",
    miniFilmLoading: "Cargando película…",
    miniFilmError: "No se pudo cargar la película",
    fmpLevelSection: "Nivel de valoración",
    fmpLevelLabel: "Nv. {level}",
    fmpLevelProgress: "{current} / {next}",
    fmpLevelToNext: "{count} para {name}",
    fmpLevelMax: "Nivel máximo",
    fmpLevelPoor: "Pobre",
    fmpLevelWeak: "Flojo",
    fmpLevelFair: "Aceptable",
    fmpLevelMixed: "Mixto",
    fmpLevelSolid: "Sólido",
    fmpLevelBronze: "Bronce",
    fmpLevelSilver: "Plata",
    fmpLevelGold: "Oro",
    fmpLevelPlatinum: "Platino",
    fmpLevelSapphire: "Zafiro",
    fmpLevelRuby: "Rubí",
    fmpLevelEmerald: "Esmeralda",
    fmpLevelDiamond: "Diamante",
    fmpLevelMaster: "Maestro",
    fmpLevelLegend: "Leyenda",
    fmpLevelHallOfFame: "Salón de la fama",
    miniUserError: "No se pudo cargar el perfil",
    miniUserLoading: "Cargando perfil…",
    miniUserOpen: "Abrir perfil",
    miniUserFollowersCount: "{count} seguidores",
    miniUserFollowingCount: "{count} siguiendo",
    miniUserListsCount: "{count} listas",
    miniUserThisYearCount: "{count} este año",
    miniUserFilmsCount: "{count} películas",
    miniUserStatFollowers: "Seguidores",
    miniUserStatFollowing: "Siguiendo",
    miniUserStatLists: "Listas",
    miniUserStatThisYear: "Este año",
    miniUserStatFilms: "Películas",
    miniUserStats: "Estadísticas del perfil",
    miniUserPatron: "Patron",
    miniUserFavorites: "Películas favoritas",
    miniUserRecent: "Actividad reciente",
    umpLevelSection: "Nivel de visionado",
    umpLevelLabel: "Nv. {level}",
    umpLevelProgress: "{current} / {next}",
    umpLevelToNext: "{count} para {name}",
    umpLevelMax: "Nivel máximo",
    umpLevelNewcomer: "Novato",
    umpLevelExplorer: "Explorador",
    umpLevelRegular: "Habitual",
    umpLevelEnthusiast: "Entusiasta",
    umpLevelBronze: "Bronce",
    umpLevelSilver: "Plata",
    umpLevelGold: "Oro",
    umpLevelPlatinum: "Platino",
    umpLevelSapphire: "Zafiro",
    umpLevelRuby: "Rubí",
    umpLevelEmerald: "Esmeralda",
    umpLevelDiamond: "Diamante",
    umpLevelMaster: "Maestro",
    umpLevelLegend: "Leyenda",
    umpLevelHallOfFame: "Salón de la fama",
    aboutGroupScript: "Letterboxd Plus",
    aboutDescription: "Letterboxd Plus añade contexto útil sin cambiar la esencia de Letterboxd.",
    viewSource: "Ver código en GitHub ↗",
    aboutLicense: "Licencia MIT",
    aboutRepository: "Repositorio de GitHub",
    aboutRepositoryHint: "Código fuente, versiones e incidencias",
    aboutAuthor: "Autor",
    cancel: "Cancelar",
    resetDefaults: "Restablecer",
    resetConfirmTitle: "¿Restablecer todos los ajustes?",
    resetConfirmMessage: "Todas las opciones de Letterboxd Plus en este panel volverán a su valor predeterminado. Pulsa Guardar para conservar el restablecimiento. La caché se mantiene.",
    resetConfirmAction: "Restablecer ajustes",
    saveReload: "Guardar",
    settingsSavedTitle: "Ajustes guardados",
    settingsSavedMessage: "Tus preferencias se aplicaron.",
    settingsResetTitle: "Ajustes restablecidos",
    settingsResetMessage: "Todas las opciones volvieron a los valores predeterminados.",
    cacheClearedTitle: "Caché vaciada",
    dismissToast: "Cerrar",
    certifiedFresh: "Certified Fresh",
    tomatometer: "Tomatometer",
    criticReviews: "{count} reseñas",
    audienceRatings: "{count} valoraciones",
    userRatings: "{count} valoraciones de usuarios",
    averageRating: "Valoración media",
    averageRatingScore: "Puntuación combinada",
    averageRatingCount: "{count} valoraciones incluidas",
    noCount: "Cantidad no disponible",
    notRated: "Aún sin valoración",
    ratingNotFound: "No se encontró la valoración en Rotten Tomatoes.",
    ratingUnavailable: "Rotten Tomatoes no está disponible temporalmente. Recarga para intentarlo de nuevo.",
    metacriticRatingNotFound: "No se encontró la valoración en Metacritic.",
    metacriticRatingUnavailable: "Metacritic no está disponible temporalmente. Recarga para intentarlo de nuevo.",
    previewLive: "Vista previa en vivo",
    previewLiveHint: "Los cambios se muestran en la página al instante. Guarda para conservarlos.",
    previewEmpty: "Todo lo de este grupo está desactivado.",
    previewHidden: "Oculto en los ajustes",
    previewFilmPageTitle: "Vista previa de la página de película",
    previewFilmCardTitle: "Vista previa de la minitarjeta de película",
    previewUserCardTitle: "Vista previa de la minitarjeta de usuario",
    previewTranslateTitle: "Vista previa de la traducción",
    previewStatus: "Viendo cambios sin guardar",
    previewStatusHint: "Los cambios se muestran en la página pero aún no se han guardado. Cierra o pulsa Cancelar para descartarlos.",
    previewSpotlightHint: "Pasa el cursor o enfoca un ajuste para resaltar su bloque en la página.",
    searchSettings: "Buscar ajustes",
    searchClear: "Borrar búsqueda",
    searchEmptyTitle: "No se encontraron ajustes",
    searchEmptyHint: "Prueba con otra palabra o revisa otra pestaña.",
    resizeSettings: "Cambiar el ancho del panel de ajustes",
    aboutWhatItDoes: "Qué hace",
    aboutPrivacyTitle: "Privacidad",
    aboutPrivacyDesc: "Los ajustes permanecen en tu gestor de userscripts. Las páginas de películas, los perfiles y las traducciones se obtienen solo de las fuentes públicas necesarias para las puntuaciones y tarjetas, sin cuentas, credenciales ni rastreo.",
    aboutDetails: "Detalles",
    aboutVersion: "Versión",
    filmSectionPersonCard: "Tarjeta de reparto y equipo",
    previewPersonCardTitle: "Vista previa de la tarjeta de reparto y equipo",
    personCardGroupBehavior: "Comportamiento",
    personCardGroupBehaviorHint: "Cómo y cuándo se abren las mini tarjetas de reparto y equipo.",
    personCardGroupContent: "Contenido de la tarjeta",
    personCardGroupContentHint: "Elige qué datos de la persona aparecen en cada mini tarjeta de reparto y equipo.",
    showPersonMiniProfile: "Mini tarjetas de reparto y equipo",
    showPersonMiniProfileHint: "Muestra una mini tarjeta con biografía, progreso de visionado, películas recientes y mejor valoradas al pasar el cursor por las tarjetas de reparto y equipo.",
    pmpShowBio: "Biografía",
    pmpShowBioHint: "Muestra una biografía breve recortada de la página de la persona cuando esté disponible.",
    pmpShowProgress: "Progreso de visionado",
    pmpShowProgressHint: "Muestra cuántas películas de esta persona has visto.",
    pmpShowRecent: "Películas recientes",
    pmpShowRecentHint: "Muestra hasta cuatro créditos más recientes de la filmografía de la persona.",
    pmpShowBest: "Películas mejor valoradas",
    pmpShowBestHint: "Muestra hasta cuatro títulos de la filmografía mejor valorada de la persona.",
    miniPersonWatched: "Vistas {count} de {total}",
    miniPersonRecent: "Películas recientes",
    miniPersonBest: "Mejor valoradas",
    miniPersonOpen: "Abrir página de la persona",
    miniPersonLoading: "Cargando persona…",
    miniPersonError: "No se pudo cargar la persona",
    cacheEntityPersonTitle: "Tarjetas de reparto y equipo",
    cacheEntityPersonDesc: "Páginas de personas de Letterboxd analizadas para las mini tarjetas de reparto y equipo.",
    cachePersonMiniProfile: "Cachear mini tarjetas de reparto y equipo",
    cachePersonMiniProfileHint: "Guardar páginas de personas analizadas para mini tarjetas más rápidas.",
    cacheClearPerson: "Vaciar personas"
  };
  const ptBR = {
    menuSettings: "Configurações do Letterboxd Plus",
    openSettingsTitle: "Abrir configurações do Letterboxd Plus",
    settingsTitle: "Configurações",
    closeSettings: "Fechar configurações",
    settingsSections: "Seções de configurações",
    tabGeneral: "Geral",
    tabFilm: "Filme",
    tabUserCard: "Cartão do usuário",
    tabTranslate: "Tradução",
    tabCache: "Cache",
    tabAbout: "Sobre",
    generalGroupLanguage: "Idioma",
    generalGroupLanguageHint: "Idioma dos menus do Plus, configurações e notificações.",
    generalGroupNotifications: "Notificações",
    generalGroupNotificationsHint: "Onde os avisos do Letterboxd Plus aparecem na página.",
    uiLanguage: "Idioma da interface",
    uiLanguageHint: "Automático segue o idioma do navegador. Inglês é usado como alternativa.",
    uiLanguageAuto: "Automático (idioma do navegador)",
    toastPosition: "Posição dos avisos",
    toastPositionHint: "Onde as notificações aparecem na página.",
    toastPositionTopRight: "Superior direito",
    toastPositionTopLeft: "Superior esquerdo",
    toastPositionTopCenter: "Superior centro",
    toastPositionBottomRight: "Inferior direito",
    toastPositionBottomLeft: "Inferior esquerdo",
    toastPositionBottomCenter: "Inferior centro",
    cacheDuration: "Duração do cache",
    cacheHint: "Use 0 para buscar uma avaliação nova a cada carregamento.",
    hours: "horas",
    cacheGroupUsage: "Armazenamento",
    cacheDescription: "Mini cartões, avaliações e traduções em cache aceleram visitas repetidas e reduzem solicitações de rede.",
    cacheGroupDuration: "Retenção",
    cacheGroupSources: "O que colocar em cache",
    cacheGroupSourcesHint: "Desative o cache de uma fonte para sempre buscá-la ao vivo. Limpar remove apenas entradas armazenadas.",
    cacheGroupClear: "Limpar cache",
    cacheFilled: "{percent}% ocupado",
    cacheUsed: "{used} de {limit}",
    cacheActive: "{count} avaliações ativas",
    cacheExpired: "{count} entradas expiradas",
    cacheActiveLabel: "Ativas",
    cacheExpiredLabel: "Expiradas",
    cacheSoftLimitHint: "O medidor usa um limite recomendado conservador. Seu gerenciador pode permitir mais espaço.",
    clearCache: "Limpar todo o cache",
    cacheClearHint: "Remove todos os mini cartões, avaliações e traduções em cache. Suas configurações serão mantidas.",
    cacheCleared: "{count} entradas de cache removidas.",
    cacheAlreadyEmpty: "O cache já está vazio.",
    cacheEntityFilmTitle: "Mini cartões de filmes",
    cacheEntityFilmDesc: "Páginas do Letterboxd analisadas para mini cartões ao passar o mouse.",
    cacheEntityUserDesc: "Páginas de perfil do Letterboxd analisadas para mini cartões de membros.",
    cacheEntityUserTitle: "Mini cartões de usuários",
    cacheEntityRtTitle: "Rotten Tomatoes",
    cacheEntityRtDesc: "Tomatometer e avaliações do público do Rotten Tomatoes.",
    cacheEntityMcTitle: "Metacritic",
    cacheEntityMcDesc: "Metascore e notas de usuários do Metacritic.",
    cacheEntityGtxTitle: "Traduções",
    cacheEntityGtxDesc: "Resultados do Google Translate em cache para sinopses e críticas.",
    cacheEntityStats: "{active} ativas · {expired} expiradas · {size}",
    cacheEntriesEmpty: "Nenhuma entrada em cache ainda.",
    cacheEntriesShow: "Mostrar entradas ({count})",
    cacheEntriesHide: "Ocultar entradas",
    cacheFilmMiniProfile: "Cachear mini cartões",
    cacheFilmMiniProfileHint: "Salvar páginas de filmes analisadas para mini cartões mais rápidos.",
    cacheUserMiniProfileHint: "Salvar perfis analisados para mini cartões mais rápidos.",
    cacheUserMiniProfile: "Cachear mini cartões de usuários",
    cacheRottenTomatoes: "Cachear Rotten Tomatoes",
    cacheRottenTomatoesHint: "Salvar notas do RT entre visitas.",
    cacheMetacritic: "Cachear Metacritic",
    cacheMetacriticHint: "Salvar notas do Metacritic entre visitas.",
    cacheTranslations: "Cachear traduções",
    cacheTranslationsHint: "Salvar resultados do Google Translate para sinopses e críticas.",
    cacheClearFilm: "Limpar filmes",
    cacheClearUser: "Limpar usuários",
    cacheClearRt: "Limpar RT",
    cacheClearMc: "Limpar MC",
    cacheClearGtx: "Limpar traduções",
    translateGroupMain: "Tradução",
    translateGroupMainHint: "Traduzir sinopses, críticas e comentários com o Google Translate.",
    translateGroupTargets: "O que traduzir",
    translateGroupTargetsHint: "Escolha quais blocos da página mostram o botão Traduzir.",
    showTranslate: "Ativar tradução",
    showTranslateHint: "Mostrar botões Traduzir em sinopses (páginas e mini-cards), críticas e comentários (Google Translate).",
    translateTargetLocale: "Idioma de destino",
    translateTargetLocaleHint: "Idioma para o qual traduzir. “Igual à interface” segue Configurações → Geral → Idioma da interface.",
    translateAsUi: "Igual à interface",
    translateDisplayMode: "Modo de exibição",
    translateDisplayModeHint: "Como o texto traduzido é mostrado após pressionar Traduzir.",
    translateModeReplace: "Substituir texto (alternar original)",
    translateModeBelow: "Mostrar tradução abaixo do original",
    translateDescription: "Traduzir sinopse do filme",
    translateDescriptionHint: "Botão abaixo da sinopse nas páginas de filmes e nos mini-cards.",
    translateReviews: "Traduzir críticas",
    translateReviewsHint: "Botão em cartões de crítica e em páginas de crítica individuais.",
    translateReviewsAuto: "Traduzir críticas automaticamente",
    translateReviewsAutoHint: "Quando uma crítica entra na tela, traduzi-la automaticamente. Desativado por padrão.",
    translateComments: "Traduzir comentários",
    translateCommentsHint: "Botão abaixo de cada comentário nas páginas de crítica.",
    translateButton: "Traduzir",
    translateShowOriginal: "Mostrar original",
    translateHide: "Ocultar tradução",
    translateLoading: "Traduzindo…",
    translateError: "Não foi possível traduzir",
    translateResultLabel: "Tradução",
    filmSectionPage: "Página do filme",
    filmSectionCard: "Cartão do filme",
    filmGroupScores: "Notas externas",
    filmGroupScoresHint: "Mostra Rotten Tomatoes e Metacritic ao lado das avaliações do Letterboxd nas páginas de filmes.",
    filmGroupCast: "Elenco e equipe",
    filmGroupCastHint: "Enriquece as seções de elenco e equipe com retratos e um layout mais claro.",
    cardGroupBehavior: "Comportamento",
    cardGroupBehaviorHint: "Como e quando os mini cartões de filmes abrem a partir de pôsteres em listas e no catálogo.",
    cardGroupContent: "Conteúdo do cartão",
    cardGroupContentHint: "Escolha quais detalhes do filme aparecem em cada mini cartão.",
    cardGroupExtras: "Extras",
    cardGroupExtrasHint: "Pontuações externas e atalhos opcionais sob o conteúdo principal do cartão de filme.",
    userCardGroupBehavior: "Comportamento",
    userCardGroupBehaviorHint: "Como e quando os mini cartões de usuários abrem a partir de avatares e nomes.",
    userCardGroupContent: "Conteúdo do cartão",
    userCardGroupContentHint: "Escolha quais detalhes do perfil aparecem em cada mini cartão de usuário.",
    rottenTomatoes: "Rotten Tomatoes",
    rottenTomatoesHint: "Mostra o Tomatometer ao lado das avaliações do Letterboxd.",
    popcornmeter: "Popcornmeter",
    popcornmeterHint: "Inclui a nota do público abaixo da nota da crítica. Requer Rotten Tomatoes.",
    metacritic: "Metacritic",
    metacriticHint: "Mostra o Metascore ao lado das avaliações do Letterboxd.",
    metascore: "Metascore",
    metacriticUserScore: "Nota dos usuários",
    metacriticUserScoreHint: "Inclui a nota dos usuários abaixo do Metascore. Requer Metacritic.",
    enhancedCast: "Elenco ampliado",
    enhancedCastHint: "Mostra retratos, nomes e papéis na seção de elenco.",
    enhancedCrew: "Equipe ampliada",
    enhancedCrewHint: "Mostra retratos e nomes de todos na seção de equipe.",
    showAllCast: "Mostrar todo o elenco",
    showLessCast: "Mostrar menos elenco",
    showFilmMiniProfile: "Mini cartões de filmes",
    showFilmMiniProfileHint: "Mostra um mini cartão com avaliações para pôsteres em listas, catálogo e filmes semelhantes.",
    showUserMiniProfileHint: "Mostra um mini cartão com dados do perfil ao passar o mouse sobre avatares e nomes.",
    showUserMiniProfile: "Mini cartões de usuários",
    fmpOpenMode: "Modo de abertura",
    fmpOpenModeHint: "Hover abre ao pausar o mouse. Clique com o botão direito abre no menu de contexto e fecha ao clicar fora. Vale para mini cartões de filmes, usuários, elenco e equipe.",
    fmpOpenModeHover: "Ao passar o mouse",
    fmpOpenModeContextMenu: "Com o botão direito",
    preloadFilmMiniProfile: "Pré-carregar mini cartões de filmes",
    preloadFilmMiniProfileHint: "Pré-carrega dados de filmes para pôsteres perto da tela. Usa mais rede em segundo plano.",
    preloadUserMiniProfileHint: "Pré-carrega dados de perfil para links de membros perto da tela. Usa mais rede em segundo plano.",
    preloadUserMiniProfile: "Pré-carregar mini cartões de usuários",
    fmpShowCommunityRating: "Avaliação da comunidade",
    fmpShowCommunityRatingHint: "Mostra a média do Letterboxd e o número de avaliações.",
    fmpShowUserStatus: "Meu status",
    fmpShowUserStatusHint: "Mostra sua nota, assistido, curtido e watchlist quando disponíveis.",
    fmpShowCast: "Elenco",
    fmpShowCastHint: "Mostra os quatro primeiros atores e seus papéis.",
    fmpShowDirectors: "Diretores",
    fmpShowDirectorsHint: "Mostra diretores com links para suas páginas.",
    fmpShowGenres: "Gêneros",
    fmpShowGenresHint: "Mostra chips de gênero da página do filme.",
    fmpShowTagline: "Slogan",
    fmpShowTaglineHint: "Mostra o slogan do filme quando o Letterboxd fornecer.",
    fmpShowRuntime: "Duração",
    fmpShowRuntimeHint: "Mostra a duração ao lado do ano de lançamento.",
    fmpShowDescription: "Sinopse",
    fmpShowDescriptionHint: "Mostra uma sinopse curta truncada.",
    fmpShowStats: "Estatísticas da comunidade",
    fmpShowStatsHint: "Mostra visualizações, listas, curtidas e o Top 500.",
    fmpShowLevels: "Níveis de avaliação",
    fmpShowLevelsHint: "Estilizar o mini cartão do filme (borda, brilho, anel do pôster) com base na avaliação da comunidade do Letterboxd.",
    fmpShowExternalScores: "Notas externas",
    fmpShowExternalScoresHint: "Mostra notas de críticos e do público do Rotten Tomatoes e Metacritic abaixo da avaliação do Letterboxd.",
    fmpShowQuickLinks: "Links rápidos",
    fmpShowQuickLinksHint: "Mostra atalhos para a página do filme e sua atividade.",
    umpShowLocationHint: "Mostrar a localização do perfil quando presente.",
    umpShowLocation: "Localização",
    umpShowStatsHint: "Mostrar filmes, este ano, listas, seguindo e seguidores.",
    umpShowStats: "Estatísticas do perfil",
    umpShowBioHint: "Mostrar uma bio curta truncada quando disponível.",
    umpShowBio: "Bio",
    umpShowFavorites: "Filmes favoritos",
    umpShowFavoritesHint: "Mostrar até quatro filmes favoritos do perfil.",
    umpShowRecent: "Atividade recente",
    umpShowRecentHint: "Mostrar até quatro filmes recentes com avaliações quando disponíveis.",
    umpShowLevels: "Níveis de visualização",
    umpShowLevelsHint: "Estilizar o cartão e mostrar uma barra de progresso de rank com base nos filmes assistidos.",
    miniFilmRating: "Avaliação do Letterboxd",
    miniFilmMyRating: "Sua avaliação",
    miniFilmRatingCount: "{count} avaliações",
    miniFilmWatched: "Assistido",
    miniFilmLiked: "Curtido",
    miniFilmInWatchlist: "Watchlist",
    miniFilmCast: "Elenco",
    miniFilmWatches: "Visualizações",
    miniFilmLists: "Listas",
    miniFilmLikes: "Curtidas",
    miniFilmStats: "Estatísticas da comunidade",
    miniFilmWatchesCount: "{count} visualizações",
    miniFilmListsCount: "{count} listas",
    miniFilmLikesCount: "{count} curtidas",
    miniFilmTopRankTitle: "Nº {rank} no Top 500 do Letterboxd",
    miniFilmRuntimeMins: "{mins}min",
    miniFilmRuntimeHours: "{hours}h",
    miniFilmRuntimeFull: "{hours}h {mins}min",
    miniFilmQuickOpen: "Página do filme",
    miniFilmQuickActivity: "Sua atividade",
    miniFilmOpen: "Abrir filme",
    miniFilmLoading: "Carregando filme…",
    miniFilmError: "Não foi possível carregar o filme",
    fmpLevelSection: "Nível de avaliação",
    fmpLevelLabel: "Nv. {level}",
    fmpLevelProgress: "{current} / {next}",
    fmpLevelToNext: "{count} para {name}",
    fmpLevelMax: "Nível máximo",
    fmpLevelPoor: "Fraco",
    fmpLevelWeak: "Baixo",
    fmpLevelFair: "Razoável",
    fmpLevelMixed: "Misto",
    fmpLevelSolid: "Sólido",
    fmpLevelBronze: "Bronze",
    fmpLevelSilver: "Prata",
    fmpLevelGold: "Ouro",
    fmpLevelPlatinum: "Platina",
    fmpLevelSapphire: "Safira",
    fmpLevelRuby: "Rubi",
    fmpLevelEmerald: "Esmeralda",
    fmpLevelDiamond: "Diamante",
    fmpLevelMaster: "Mestre",
    fmpLevelLegend: "Lenda",
    fmpLevelHallOfFame: "Hall da fama",
    miniUserError: "Não foi possível carregar o perfil",
    miniUserLoading: "Carregando perfil…",
    miniUserOpen: "Abrir perfil",
    miniUserFollowersCount: "{count} seguidores",
    miniUserFollowingCount: "{count} seguindo",
    miniUserListsCount: "{count} listas",
    miniUserThisYearCount: "{count} este ano",
    miniUserFilmsCount: "{count} filmes",
    miniUserStatFollowers: "Seguidores",
    miniUserStatFollowing: "Seguindo",
    miniUserStatLists: "Listas",
    miniUserStatThisYear: "Este ano",
    miniUserStatFilms: "Filmes",
    miniUserStats: "Estatísticas do perfil",
    miniUserPatron: "Patron",
    miniUserFavorites: "Filmes favoritos",
    miniUserRecent: "Atividade recente",
    umpLevelSection: "Nível de visualização",
    umpLevelLabel: "Nv. {level}",
    umpLevelProgress: "{current} / {next}",
    umpLevelToNext: "{count} para {name}",
    umpLevelMax: "Nível máximo",
    umpLevelNewcomer: "Iniciante",
    umpLevelExplorer: "Explorador",
    umpLevelRegular: "Regular",
    umpLevelEnthusiast: "Entusiasta",
    umpLevelBronze: "Bronze",
    umpLevelSilver: "Prata",
    umpLevelGold: "Ouro",
    umpLevelPlatinum: "Platina",
    umpLevelSapphire: "Safira",
    umpLevelRuby: "Rubi",
    umpLevelEmerald: "Esmeralda",
    umpLevelDiamond: "Diamante",
    umpLevelMaster: "Mestre",
    umpLevelLegend: "Lenda",
    umpLevelHallOfFame: "Hall da fama",
    aboutGroupScript: "Letterboxd Plus",
    aboutDescription: "Letterboxd Plus adiciona contexto útil sem mudar a experiência do Letterboxd.",
    viewSource: "Ver código no GitHub ↗",
    aboutLicense: "Licença MIT",
    aboutRepository: "Repositório no GitHub",
    aboutRepositoryHint: "Código-fonte, versões e relatos de problemas",
    aboutAuthor: "Autor",
    cancel: "Cancelar",
    resetDefaults: "Redefinir",
    resetConfirmTitle: "Redefinir todas as configurações?",
    resetConfirmMessage: "Todas as opções do Letterboxd Plus neste painel voltarão ao valor padrão. Pressione Salvar para manter a redefinição. O cache é mantido.",
    resetConfirmAction: "Redefinir configurações",
    saveReload: "Salvar",
    settingsSavedTitle: "Configurações salvas",
    settingsSavedMessage: "Suas preferências foram aplicadas.",
    settingsResetTitle: "Configurações redefinidas",
    settingsResetMessage: "Todas as opções voltaram aos valores padrão.",
    cacheClearedTitle: "Cache limpo",
    dismissToast: "Dispensar",
    certifiedFresh: "Certified Fresh",
    tomatometer: "Tomatometer",
    criticReviews: "{count} críticas",
    audienceRatings: "{count} avaliações",
    userRatings: "{count} avaliações de usuários",
    averageRating: "Avaliação média",
    averageRatingScore: "Nota combinada",
    averageRatingCount: "{count} avaliações incluídas",
    noCount: "Contagem indisponível",
    notRated: "Ainda sem avaliação",
    ratingNotFound: "Avaliação não encontrada no Rotten Tomatoes.",
    ratingUnavailable: "Rotten Tomatoes está temporariamente indisponível. Recarregue para tentar novamente.",
    metacriticRatingNotFound: "Avaliação não encontrada no Metacritic.",
    metacriticRatingUnavailable: "Metacritic está temporariamente indisponível. Recarregue para tentar novamente.",
    previewLive: "Pré-visualização ao vivo",
    previewLiveHint: "As mudanças aparecem na página na hora. Salve para mantê-las.",
    previewEmpty: "Tudo neste grupo está desativado.",
    previewHidden: "Oculto nas configurações",
    previewFilmPageTitle: "Prévia da página do filme",
    previewFilmCardTitle: "Prévia do minicartão de filme",
    previewUserCardTitle: "Prévia do minicartão de usuário",
    previewTranslateTitle: "Prévia da tradução",
    previewStatus: "Visualizando alterações",
    previewStatusHint: "As alterações aparecem na página, mas ainda não foram salvas. Feche ou cancele para descartá-las.",
    previewSpotlightHint: "Passe o cursor ou foque um ajuste para destacar o bloco dele na página.",
    searchSettings: "Pesquisar configurações",
    searchClear: "Limpar pesquisa",
    searchEmptyTitle: "Nenhuma configuração encontrada",
    searchEmptyHint: "Tente outra palavra ou verifique outra aba.",
    resizeSettings: "Redimensionar painel de configurações",
    aboutWhatItDoes: "O que ele faz",
    aboutPrivacyTitle: "Privacidade",
    aboutPrivacyDesc: "As configurações ficam no seu gerenciador de userscripts. Páginas de filmes, perfis e traduções são buscados apenas em fontes públicas necessárias para notas e cartões — sem contas, credenciais ou rastreamento.",
    aboutDetails: "Detalhes",
    aboutVersion: "Versão",
    filmSectionPersonCard: "Cartão de elenco e equipe",
    previewPersonCardTitle: "Prévia do cartão de elenco e equipe",
    personCardGroupBehavior: "Comportamento",
    personCardGroupBehaviorHint: "Como e quando as mini cartas de elenco e equipe abrem.",
    personCardGroupContent: "Conteúdo do cartão",
    personCardGroupContentHint: "Escolha quais detalhes da pessoa aparecem em cada mini carta de elenco e equipe.",
    showPersonMiniProfile: "Mini cartas de elenco e equipe",
    showPersonMiniProfileHint: "Mostrar uma mini carta com biografia, progresso de visualização, filmes recentes e mais bem avaliados ao passar o mouse sobre os cartões de elenco e equipe.",
    pmpShowBio: "Biografia",
    pmpShowBioHint: "Mostrar uma biografia curta truncada da página da pessoa quando disponível.",
    pmpShowProgress: "Progresso de visualização",
    pmpShowProgressHint: "Mostrar quantos filmes dessa pessoa você já assistiu.",
    pmpShowRecent: "Filmes recentes",
    pmpShowRecentHint: "Mostrar até quatro créditos mais recentes da filmografia da pessoa.",
    pmpShowBest: "Filmes mais bem avaliados",
    pmpShowBestHint: "Mostrar até quatro títulos da filmografia mais bem avaliada da pessoa.",
    miniPersonWatched: "Assistidos {count} de {total}",
    miniPersonRecent: "Filmes recentes",
    miniPersonBest: "Mais bem avaliados",
    miniPersonOpen: "Abrir página da pessoa",
    miniPersonLoading: "Carregando pessoa…",
    miniPersonError: "Não foi possível carregar a pessoa",
    cacheEntityPersonTitle: "Cartões de elenco e equipe",
    cacheEntityPersonDesc: "Páginas de pessoas do Letterboxd analisadas usadas pelas mini cartas de elenco e equipe.",
    cachePersonMiniProfile: "Cachear mini cartas de elenco e equipe",
    cachePersonMiniProfileHint: "Salvar páginas de pessoas analisadas para mini cartas mais rápidas.",
    cacheClearPerson: "Limpar pessoas"
  };
  const de = {
    menuSettings: "Letterboxd-Plus-Einstellungen",
    openSettingsTitle: "Letterboxd-Plus-Einstellungen öffnen",
    settingsTitle: "Einstellungen",
    closeSettings: "Einstellungen schließen",
    settingsSections: "Einstellungsbereiche",
    tabGeneral: "Allgemein",
    tabFilm: "Film",
    tabUserCard: "Benutzerkarte",
    tabTranslate: "Übersetzung",
    tabCache: "Cache",
    tabAbout: "Über",
    generalGroupLanguage: "Sprache",
    generalGroupLanguageHint: "Sprache der Plus-Menüs, Einstellungen und Benachrichtigungen.",
    generalGroupNotifications: "Benachrichtigungen",
    generalGroupNotificationsHint: "Wo Letterboxd-Plus-Toasts auf der Seite erscheinen.",
    uiLanguage: "Oberflächensprache",
    uiLanguageHint: "Automatisch übernimmt die Browsersprache. Englisch dient als Fallback.",
    uiLanguageAuto: "Automatisch (Browsersprache)",
    toastPosition: "Toast-Position",
    toastPositionHint: "Wo Benachrichtigungen auf der Seite erscheinen.",
    toastPositionTopRight: "Oben rechts",
    toastPositionTopLeft: "Oben links",
    toastPositionTopCenter: "Oben mittig",
    toastPositionBottomRight: "Unten rechts",
    toastPositionBottomLeft: "Unten links",
    toastPositionBottomCenter: "Unten mittig",
    cacheDuration: "Cache-Dauer",
    cacheHint: "Mit 0 wird die Bewertung bei jedem Laden neu abgerufen.",
    hours: "Stunden",
    cacheGroupUsage: "Speicher",
    cacheDescription: "Gecachte Filmkarten, Bewertungen und Übersetzungen beschleunigen wiederholte Besuche und reduzieren Netzwerkanfragen.",
    cacheGroupDuration: "Aufbewahrung",
    cacheGroupSources: "Was gecacht wird",
    cacheGroupSourcesHint: "Caching für eine Quelle ausschalten, um sie immer live zu laden. Leeren entfernt nur gespeicherte Einträge.",
    cacheGroupClear: "Cache leeren",
    cacheFilled: "{percent}% belegt",
    cacheUsed: "{used} von {limit}",
    cacheActive: "{count} aktive Bewertungen",
    cacheExpired: "{count} abgelaufene Einträge",
    cacheActiveLabel: "Aktiv",
    cacheExpiredLabel: "Abgelaufen",
    cacheSoftLimitHint: "Die Anzeige nutzt ein konservatives Richtbudget. Der Userscript-Manager kann mehr Speicher erlauben.",
    clearCache: "Gesamten Cache leeren",
    cacheClearHint: "Entfernt alle gecachten Filmkarten, Bewertungen und Übersetzungen. Einstellungen bleiben erhalten.",
    cacheCleared: "{count} Cache-Einträge entfernt.",
    cacheAlreadyEmpty: "Der Cache ist bereits leer.",
    cacheEntityFilmTitle: "Film-Minikarten",
    cacheEntityFilmDesc: "Geparste Letterboxd-Filmseiten für Hover-Minikarten.",
    cacheEntityUserDesc: "Geparste Letterboxd-Profilseiten für Mitglieder-Hover-Karten.",
    cacheEntityUserTitle: "Benutzer-Minikarten",
    cacheEntityRtTitle: "Rotten Tomatoes",
    cacheEntityRtDesc: "Tomatometer und Zuschauerwertungen von Rotten Tomatoes.",
    cacheEntityMcTitle: "Metacritic",
    cacheEntityMcDesc: "Metascore und Nutzerwertungen von Metacritic.",
    cacheEntityGtxTitle: "Übersetzungen",
    cacheEntityGtxDesc: "Gecachte Google-Translate-Ergebnisse für Synopsen und Reviews.",
    cacheEntityStats: "{active} aktiv · {expired} abgelaufen · {size}",
    cacheEntriesEmpty: "Noch keine Cache-Einträge.",
    cacheEntriesShow: "Einträge anzeigen ({count})",
    cacheEntriesHide: "Einträge ausblenden",
    cacheFilmMiniProfile: "Film-Minikarten cachen",
    cacheFilmMiniProfileHint: "Geparste Filmseiten für schnellere Hover-Karten speichern.",
    cacheUserMiniProfileHint: "Geparste Profile für schnellere Hover-Karten speichern.",
    cacheUserMiniProfile: "Benutzer-Minikarten cachen",
    cacheRottenTomatoes: "Rotten Tomatoes cachen",
    cacheRottenTomatoesHint: "RT-Wertungen zwischen Besuchen speichern.",
    cacheMetacritic: "Metacritic cachen",
    cacheMetacriticHint: "Metacritic-Wertungen zwischen Besuchen speichern.",
    cacheTranslations: "Übersetzungen cachen",
    cacheTranslationsHint: "Google-Translate-Ergebnisse für Synopsen und Reviews speichern.",
    cacheClearFilm: "Filme leeren",
    cacheClearUser: "Benutzer leeren",
    cacheClearRt: "RT leeren",
    cacheClearMc: "MC leeren",
    cacheClearGtx: "Übersetzungen leeren",
    translateGroupMain: "Übersetzung",
    translateGroupMainHint: "Film-Synopsen, Reviews und Kommentare mit Google Translate übersetzen.",
    translateGroupTargets: "Was übersetzt wird",
    translateGroupTargetsHint: "Wähle, welche Seitenblöcke eine Übersetzen-Schaltfläche erhalten.",
    showTranslate: "Übersetzung aktivieren",
    showTranslateHint: "Übersetzen-Schaltflächen bei Synopsen (Seiten und Mini-Karten), Reviews und Kommentaren anzeigen (Google Translate).",
    translateTargetLocale: "Zielsprache",
    translateTargetLocaleHint: "Sprache der Übersetzung. „Wie Oberfläche“ folgt Einstellungen → Allgemein → Oberflächensprache.",
    translateAsUi: "Wie Oberfläche",
    translateDisplayMode: "Anzeigemodus",
    translateDisplayModeHint: "Wie übersetzter Text nach dem Klick auf Übersetzen gezeigt wird.",
    translateModeReplace: "Text ersetzen (Original umschalten)",
    translateModeBelow: "Übersetzung unter dem Original zeigen",
    translateDescription: "Filmsynopsis übersetzen",
    translateDescriptionHint: "Schaltfläche unter der Synopsis auf Filmseiten und in Mini-Karten.",
    translateReviews: "Reviews übersetzen",
    translateReviewsHint: "Schaltfläche auf Review-Karten und einzelnen Review-Seiten.",
    translateReviewsAuto: "Reviews automatisch übersetzen",
    translateReviewsAutoHint: "Wenn ein Review in den sichtbaren Bereich scrollt, automatisch übersetzen. Standardmäßig aus.",
    translateComments: "Kommentare übersetzen",
    translateCommentsHint: "Schaltfläche unter jedem Kommentar auf Review-Seiten.",
    translateButton: "Übersetzen",
    translateShowOriginal: "Original anzeigen",
    translateHide: "Übersetzung ausblenden",
    translateLoading: "Übersetze…",
    translateError: "Übersetzung fehlgeschlagen",
    translateResultLabel: "Übersetzung",
    filmSectionPage: "Filmseite",
    filmSectionCard: "Filmkarte",
    filmGroupScores: "Externe Wertungen",
    filmGroupScoresHint: "Rotten Tomatoes und Metacritic neben Letterboxd-Wertungen auf Filmseiten anzeigen.",
    filmGroupCast: "Besetzung & Stab",
    filmGroupCastHint: "Besetzung und Stab mit Porträts und klarerem Layout anreichern.",
    cardGroupBehavior: "Verhalten",
    cardGroupBehaviorHint: "Wie und wann Film-Minikarten von Postern in Listen und im Katalog geöffnet werden.",
    cardGroupContent: "Karteninhalt",
    cardGroupContentHint: "Welche Filmdetails in jeder Film-Minikarte erscheinen.",
    cardGroupExtras: "Extras",
    cardGroupExtrasHint: "Optionale externe Wertungen und Shortcuts unter dem Film-Karteninhalt.",
    userCardGroupBehavior: "Verhalten",
    userCardGroupBehaviorHint: "Wie und wann Benutzer-Minikarten von Avataren und Anzeigenamen geöffnet werden.",
    userCardGroupContent: "Karteninhalt",
    userCardGroupContentHint: "Welche Profildetails in jeder Benutzer-Minikarte erscheinen.",
    rottenTomatoes: "Rotten Tomatoes",
    rottenTomatoesHint: "Tomatometer neben den Letterboxd-Bewertungen anzeigen.",
    popcornmeter: "Popcornmeter",
    popcornmeterHint: "Publikumswertung unter der Kritikerwertung anzeigen. Erfordert Rotten Tomatoes.",
    metacritic: "Metacritic",
    metacriticHint: "Metascore neben den Letterboxd-Bewertungen anzeigen.",
    metascore: "Metascore",
    metacriticUserScore: "Nutzerwertung",
    metacriticUserScoreHint: "Nutzerwertung unter dem Metascore anzeigen. Erfordert Metacritic.",
    enhancedCast: "Erweiterte Besetzung",
    enhancedCastHint: "Zeigt Porträts, Namen und Rollen im Besetzungsbereich.",
    enhancedCrew: "Erweiterter Stab",
    enhancedCrewHint: "Zeigt Porträts und Namen aller Einträge im Stab-Bereich.",
    showAllCast: "Gesamte Besetzung anzeigen",
    showLessCast: "Weniger Besetzung anzeigen",
    showFilmMiniProfile: "Film-Minikarten",
    showFilmMiniProfileHint: "Zeigt eine Minikarte mit Wertungen für Poster in Listen, im Katalog und bei ähnlichen Filmen.",
    showUserMiniProfileHint: "Zeigt eine Minikarte mit Profildetails beim Hover über Avatare und Anzeigenamen.",
    showUserMiniProfile: "Benutzer-Minikarten",
    fmpOpenMode: "Öffnungsmodus",
    fmpOpenModeHint: "Hover öffnet bei Mausruhe. Rechtsklick öffnet über das Kontextmenü und schließt beim Klick außerhalb. Gilt für Film-, Benutzer- sowie Besetzungs- und Crew-Minikarten.",
    fmpOpenModeHover: "Bei Hover",
    fmpOpenModeContextMenu: "Bei Rechtsklick",
    preloadFilmMiniProfile: "Film-Minikarten vorladen",
    preloadFilmMiniProfileHint: "Lädt Filmdaten für Poster nahe dem Viewport vor. Nutzt mehr Netzwerk im Hintergrund.",
    preloadUserMiniProfileHint: "Lädt Profildaten für Mitgliederlinks nahe dem Viewport vor. Nutzt mehr Netzwerk im Hintergrund.",
    preloadUserMiniProfile: "Benutzer-Minikarten vorladen",
    fmpShowCommunityRating: "Community-Bewertung",
    fmpShowCommunityRatingHint: "Zeigt den Letterboxd-Durchschnitt und die Anzahl der Bewertungen.",
    fmpShowUserStatus: "Mein Status",
    fmpShowUserStatusHint: "Zeigt deine Bewertung sowie gesehen, geliked und Watchlist, wenn verfügbar.",
    fmpShowCast: "Besetzung",
    fmpShowCastHint: "Zeigt die ersten vier Schauspieler und ihre Rollen.",
    fmpShowDirectors: "Regisseure",
    fmpShowDirectorsHint: "Zeigt Regisseure mit Links zu ihren Seiten.",
    fmpShowGenres: "Genres",
    fmpShowGenresHint: "Zeigt Genre-Chips von der Filmseite.",
    fmpShowTagline: "Tagline",
    fmpShowTaglineHint: "Zeigt die Tagline, wenn Letterboxd eine bereitstellt.",
    fmpShowRuntime: "Laufzeit",
    fmpShowRuntimeHint: "Zeigt die Laufzeit neben dem Erscheinungsjahr.",
    fmpShowDescription: "Synopsis",
    fmpShowDescriptionHint: "Zeigt eine kurze gekürzte Synopsis.",
    fmpShowStats: "Community-Statistiken",
    fmpShowStatsHint: "Zeigt Views, Listen, Likes und den Top-500-Rang.",
    fmpShowLevels: "Bewertungs-Level",
    fmpShowLevelsHint: "Film-Minikarte anhand der Letterboxd-Community-Bewertung stylen (Rahmen, Glow, Poster-Ring).",
    fmpShowExternalScores: "Externe Wertungen",
    fmpShowExternalScoresHint: "Zeigt Rotten-Tomatoes- und Metacritic-Kritik- und Zuschauerwertungen unter der Letterboxd-Bewertung.",
    fmpShowQuickLinks: "Schnelllinks",
    fmpShowQuickLinksHint: "Zeigt Verknüpfungen zur Filmseite und deiner Aktivität.",
    umpShowLocationHint: "Profilort anzeigen, falls vorhanden.",
    umpShowLocation: "Ort",
    umpShowStatsHint: "Filme, dieses Jahr, Listen, Following und Follower anzeigen.",
    umpShowStats: "Profilstatistik",
    umpShowBioHint: "Kurze, gekürzte Profil-Bio anzeigen, falls vorhanden.",
    umpShowBio: "Bio",
    umpShowFavorites: "Lieblingsfilme",
    umpShowFavoritesHint: "Bis zu vier Lieblingsfilme aus dem Profil anzeigen.",
    umpShowRecent: "Letzte Aktivität",
    umpShowRecentHint: "Bis zu vier kürzlich geloggte Filme mit Bewertungen anzeigen, falls vorhanden.",
    umpShowLevels: "Watch-Level",
    umpShowLevelsHint: "Karte stylen und einen Rang-Fortschrittsbalken anhand gesehener Filme anzeigen.",
    miniFilmRating: "Letterboxd-Bewertung",
    miniFilmMyRating: "Deine Bewertung",
    miniFilmRatingCount: "{count} Bewertungen",
    miniFilmWatched: "Gesehen",
    miniFilmLiked: "Geliked",
    miniFilmInWatchlist: "Watchlist",
    miniFilmCast: "Besetzung",
    miniFilmWatches: "Views",
    miniFilmLists: "Listen",
    miniFilmLikes: "Likes",
    miniFilmStats: "Community-Statistiken",
    miniFilmWatchesCount: "{count} Views",
    miniFilmListsCount: "{count} Listen",
    miniFilmLikesCount: "{count} Likes",
    miniFilmTopRankTitle: "Nr. {rank} in den Letterboxd Top 500",
    miniFilmRuntimeMins: "{mins} Min.",
    miniFilmRuntimeHours: "{hours} Std.",
    miniFilmRuntimeFull: "{hours} Std. {mins} Min.",
    miniFilmQuickOpen: "Filmseite",
    miniFilmQuickActivity: "Deine Aktivität",
    miniFilmOpen: "Film öffnen",
    miniFilmLoading: "Film wird geladen…",
    miniFilmError: "Film konnte nicht geladen werden",
    fmpLevelSection: "Bewertungs-Level",
    fmpLevelLabel: "Lv. {level}",
    fmpLevelProgress: "{current} / {next}",
    fmpLevelToNext: "{count} bis {name}",
    fmpLevelMax: "Maximalstufe",
    fmpLevelPoor: "Schwach",
    fmpLevelWeak: "Mäßig",
    fmpLevelFair: "Durchschnitt",
    fmpLevelMixed: "Gemischt",
    fmpLevelSolid: "Solide",
    fmpLevelBronze: "Bronze",
    fmpLevelSilver: "Silber",
    fmpLevelGold: "Gold",
    fmpLevelPlatinum: "Platin",
    fmpLevelSapphire: "Saphir",
    fmpLevelRuby: "Rubin",
    fmpLevelEmerald: "Smaragd",
    fmpLevelDiamond: "Diamant",
    fmpLevelMaster: "Meister",
    fmpLevelLegend: "Legende",
    fmpLevelHallOfFame: "Ruhmeshalle",
    miniUserError: "Profil konnte nicht geladen werden",
    miniUserLoading: "Profil wird geladen…",
    miniUserOpen: "Profil öffnen",
    miniUserFollowersCount: "{count} Follower",
    miniUserFollowingCount: "{count} Following",
    miniUserListsCount: "{count} Listen",
    miniUserThisYearCount: "{count} dieses Jahr",
    miniUserFilmsCount: "{count} Filme",
    miniUserStatFollowers: "Follower",
    miniUserStatFollowing: "Following",
    miniUserStatLists: "Listen",
    miniUserStatThisYear: "Dieses Jahr",
    miniUserStatFilms: "Filme",
    miniUserStats: "Profilstatistik",
    miniUserPatron: "Patron",
    miniUserFavorites: "Lieblingsfilme",
    miniUserRecent: "Letzte Aktivität",
    umpLevelSection: "Watch-Level",
    umpLevelLabel: "Lv. {level}",
    umpLevelProgress: "{current} / {next}",
    umpLevelToNext: "{count} bis {name}",
    umpLevelMax: "Maximalstufe",
    umpLevelNewcomer: "Neuling",
    umpLevelExplorer: "Entdecker",
    umpLevelRegular: "Stammgast",
    umpLevelEnthusiast: "Enthusiast",
    umpLevelBronze: "Bronze",
    umpLevelSilver: "Silber",
    umpLevelGold: "Gold",
    umpLevelPlatinum: "Platin",
    umpLevelSapphire: "Saphir",
    umpLevelRuby: "Rubin",
    umpLevelEmerald: "Smaragd",
    umpLevelDiamond: "Diamant",
    umpLevelMaster: "Meister",
    umpLevelLegend: "Legende",
    umpLevelHallOfFame: "Ruhmeshalle",
    aboutGroupScript: "Letterboxd Plus",
    aboutDescription: "Letterboxd Plus ergänzt nützliche Filminformationen, ohne Letterboxd zu verfremden.",
    viewSource: "Quellcode auf GitHub ↗",
    aboutLicense: "MIT-Lizenz",
    aboutRepository: "GitHub-Repository",
    aboutRepositoryHint: "Quellcode, Releases und Fehlermeldungen",
    aboutAuthor: "Autor",
    cancel: "Abbrechen",
    resetDefaults: "Zurücksetzen",
    resetConfirmTitle: "Alle Einstellungen zurücksetzen?",
    resetConfirmMessage: "Alle Letterboxd-Plus-Optionen in diesem Bereich werden auf den Standardwert zurückgesetzt. Speichern, um das Zurücksetzen zu übernehmen. Der Cache bleibt erhalten.",
    resetConfirmAction: "Einstellungen zurücksetzen",
    saveReload: "Speichern",
    settingsSavedTitle: "Einstellungen gespeichert",
    settingsSavedMessage: "Deine Einstellungen wurden übernommen.",
    settingsResetTitle: "Einstellungen zurückgesetzt",
    settingsResetMessage: "Alle Optionen wurden auf die Standardwerte zurückgesetzt.",
    cacheClearedTitle: "Cache geleert",
    dismissToast: "Schließen",
    certifiedFresh: "Certified Fresh",
    tomatometer: "Tomatometer",
    criticReviews: "{count} Kritiken",
    audienceRatings: "{count} Bewertungen",
    userRatings: "{count} Nutzerbewertungen",
    averageRating: "Durchschnittsbewertung",
    averageRatingScore: "Gesamtwertung",
    averageRatingCount: "{count} Wertungen berücksichtigt",
    noCount: "Anzahl nicht verfügbar",
    notRated: "Noch nicht bewertet",
    ratingNotFound: "Keine Bewertung auf Rotten Tomatoes gefunden.",
    ratingUnavailable: "Rotten Tomatoes ist vorübergehend nicht verfügbar. Bitte neu laden.",
    metacriticRatingNotFound: "Keine Bewertung auf Metacritic gefunden.",
    metacriticRatingUnavailable: "Metacritic ist vorübergehend nicht verfügbar. Bitte neu laden.",
    previewLive: "Live-Vorschau",
    previewLiveHint: "Änderungen werden sofort auf der Seite angezeigt. Speichern, um sie zu behalten.",
    previewEmpty: "Alle Einträge dieser Gruppe sind ausgeschaltet.",
    previewHidden: "In den Einstellungen ausgeblendet",
    previewFilmPageTitle: "Vorschau der Filmseite",
    previewFilmCardTitle: "Vorschau der Film-Minikarte",
    previewUserCardTitle: "Vorschau der Benutzer-Minikarte",
    previewTranslateTitle: "Übersetzungsvorschau",
    previewStatus: "Vorschau der Änderungen",
    previewStatusHint: "Änderungen werden auf der Seite angezeigt, sind aber noch nicht gespeichert. Schließen oder Abbrechen verwirft sie.",
    previewSpotlightHint: "Fahre über eine Einstellung oder fokussiere sie, um ihren Block auf der Seite hervorzuheben.",
    searchSettings: "Einstellungen durchsuchen",
    searchClear: "Suche leeren",
    searchEmptyTitle: "Keine Einstellungen gefunden",
    searchEmptyHint: "Versuche ein anderes Wort oder prüfe einen anderen Tab.",
    resizeSettings: "Breite des Einstellungsbereichs ändern",
    aboutWhatItDoes: "Was es macht",
    aboutPrivacyTitle: "Datenschutz",
    aboutPrivacyDesc: "Einstellungen bleiben in deinem Userscript-Manager. Filmseiten, Profile und Übersetzungen werden nur von den öffentlichen Quellen geladen, die für Bewertungen und Karten nötig sind – ohne Konten, Zugangsdaten oder Tracking.",
    aboutDetails: "Details",
    aboutVersion: "Version",
    filmSectionPersonCard: "Besetzungs- & Crew-Karte",
    previewPersonCardTitle: "Vorschau der Besetzungs- & Crew-Karte",
    personCardGroupBehavior: "Verhalten",
    personCardGroupBehaviorHint: "Wie und wann Mini-Karten für Besetzung und Crew geöffnet werden.",
    personCardGroupContent: "Karteninhalt",
    personCardGroupContentHint: "Wähle, welche Personendetails in jeder Mini-Karte für Besetzung und Crew erscheinen.",
    showPersonMiniProfile: "Mini-Karten für Besetzung und Crew",
    showPersonMiniProfileHint: "Zeigt beim Überfahren von Besetzungs- und Crew-Karten eine Mini-Karte mit Bio, Sehfortschritt, neuesten Filmen und bestbewerteten Filmen.",
    pmpShowBio: "Biografie",
    pmpShowBioHint: "Zeigt eine kurze gekürzte Biografie von der Personenseite, wenn verfügbar.",
    pmpShowProgress: "Sehfortschritt",
    pmpShowProgressHint: "Zeigt, wie viele Filme dieser Person du gesehen hast.",
    pmpShowRecent: "Neuere Filme",
    pmpShowRecentHint: "Zeigt bis zu vier neueste Credits aus der Filmografie der Person.",
    pmpShowBest: "Bestbewertete Filme",
    pmpShowBestHint: "Zeigt bis zu vier Titel aus der am besten bewerteten Filmografie der Person.",
    miniPersonWatched: "{count} von {total} gesehen",
    miniPersonRecent: "Neuere Filme",
    miniPersonBest: "Bestbewertet",
    miniPersonOpen: "Personenseite öffnen",
    miniPersonLoading: "Person wird geladen…",
    miniPersonError: "Person konnte nicht geladen werden",
    cacheEntityPersonTitle: "Besetzungs- & Crew-Karten",
    cacheEntityPersonDesc: "Geparste Letterboxd-Personenseiten für Hover-Mini-Karten von Besetzung und Crew.",
    cachePersonMiniProfile: "Mini-Karten für Besetzung und Crew cachen",
    cachePersonMiniProfileHint: "Geparste Personenseiten für schnellere Besetzungs- und Crew-Karten speichern.",
    cacheClearPerson: "Personen leeren"
  };
  const fr = {
    menuSettings: "Paramètres de Letterboxd Plus",
    openSettingsTitle: "Ouvrir les paramètres de Letterboxd Plus",
    settingsTitle: "Paramètres",
    closeSettings: "Fermer les paramètres",
    settingsSections: "Sections des paramètres",
    tabGeneral: "Général",
    tabFilm: "Film",
    tabUserCard: "Carte utilisateur",
    tabTranslate: "Traduction",
    tabCache: "Cache",
    tabAbout: "À propos",
    generalGroupLanguage: "Langue",
    generalGroupLanguageHint: "Langue des menus Plus, des paramètres et des notifications.",
    generalGroupNotifications: "Notifications",
    generalGroupNotificationsHint: "Où les toasts Letterboxd Plus apparaissent sur la page.",
    uiLanguage: "Langue de l'interface",
    uiLanguageHint: "Auto suit la langue du navigateur. L'anglais est utilisé par défaut.",
    uiLanguageAuto: "Auto (langue du navigateur)",
    toastPosition: "Position des notifications",
    toastPositionHint: "Où les notifications apparaissent sur la page.",
    toastPositionTopRight: "En haut à droite",
    toastPositionTopLeft: "En haut à gauche",
    toastPositionTopCenter: "En haut au centre",
    toastPositionBottomRight: "En bas à droite",
    toastPositionBottomLeft: "En bas à gauche",
    toastPositionBottomCenter: "En bas au centre",
    cacheDuration: "Durée du cache",
    cacheHint: "Utilisez 0 pour récupérer une note à chaque chargement.",
    hours: "heures",
    cacheGroupUsage: "Stockage",
    cacheDescription: "Les mini-cartes, notes et traductions en cache accélèrent les visites répétées et réduisent les requêtes réseau.",
    cacheGroupDuration: "Conservation",
    cacheGroupSources: "Éléments à mettre en cache",
    cacheGroupSourcesHint: "Désactivez le cache d'une source pour toujours la charger en direct. Vider supprime uniquement les entrées stockées.",
    cacheGroupClear: "Vider le cache",
    cacheFilled: "{percent}% utilisé",
    cacheUsed: "{used} sur {limit}",
    cacheActive: "{count} notes actives",
    cacheExpired: "{count} entrées expirées",
    cacheActiveLabel: "Actives",
    cacheExpiredLabel: "Expirées",
    cacheSoftLimitHint: "La jauge utilise un budget indicatif prudent. Votre gestionnaire peut autoriser plus de stockage.",
    clearCache: "Vider tout le cache",
    cacheClearHint: "Supprime toutes les mini-cartes, notes et traductions en cache. Vos paramètres sont conservés.",
    cacheCleared: "{count} entrées de cache supprimées.",
    cacheAlreadyEmpty: "Le cache est déjà vide.",
    cacheEntityFilmTitle: "Mini-cartes films",
    cacheEntityFilmDesc: "Pages Letterboxd analysées pour les mini-cartes au survol.",
    cacheEntityUserTitle: "Mini-cartes utilisateurs",
    cacheEntityUserDesc: "Pages de profil Letterboxd analysées pour les mini-cartes membres.",
    cacheEntityRtTitle: "Rotten Tomatoes",
    cacheEntityRtDesc: "Tomatometer et notes spectateurs de Rotten Tomatoes.",
    cacheEntityMcTitle: "Metacritic",
    cacheEntityMcDesc: "Metascore et notes utilisateurs de Metacritic.",
    cacheEntityGtxTitle: "Traductions",
    cacheEntityGtxDesc: "Résultats Google Translate en cache pour synopsis et critiques.",
    cacheEntityStats: "{active} actives · {expired} expirées · {size}",
    cacheEntriesEmpty: "Aucune entrée en cache pour le moment.",
    cacheEntriesShow: "Afficher les entrées ({count})",
    cacheEntriesHide: "Masquer les entrées",
    cacheFilmMiniProfile: "Mettre en cache les mini-cartes",
    cacheFilmMiniProfileHint: "Enregistrer les pages films analysées pour des mini-cartes plus rapides.",
    cacheUserMiniProfile: "Mettre en cache les mini-cartes utilisateurs",
    cacheUserMiniProfileHint: "Enregistrer les profils analysés pour des mini-cartes plus rapides.",
    cacheRottenTomatoes: "Mettre en cache Rotten Tomatoes",
    cacheRottenTomatoesHint: "Enregistrer les notes RT entre les visites.",
    cacheMetacritic: "Mettre en cache Metacritic",
    cacheMetacriticHint: "Enregistrer les notes Metacritic entre les visites.",
    cacheTranslations: "Mettre en cache les traductions",
    cacheTranslationsHint: "Enregistrer les résultats Google Translate pour synopsis et critiques.",
    cacheClearFilm: "Vider films",
    cacheClearUser: "Vider utilisateurs",
    cacheClearRt: "Vider RT",
    cacheClearMc: "Vider MC",
    cacheClearGtx: "Vider traductions",
    translateGroupMain: "Traduction",
    translateGroupMainHint: "Traduire synopsis, critiques et commentaires avec Google Translate.",
    translateGroupTargets: "Éléments à traduire",
    translateGroupTargetsHint: "Choisissez quels blocs de page affichent le bouton Traduire.",
    showTranslate: "Activer la traduction",
    showTranslateHint: "Afficher les boutons Traduire sur les synopsis (pages et mini-cartes), critiques et commentaires (Google Translate).",
    translateTargetLocale: "Langue cible",
    translateTargetLocaleHint: "Langue de traduction. « Comme l'interface » suit Paramètres → Général → Langue de l'interface.",
    translateAsUi: "Comme l'interface",
    translateDisplayMode: "Mode d'affichage",
    translateDisplayModeHint: "Comment le texte traduit s'affiche après un clic sur Traduire.",
    translateModeReplace: "Remplacer le texte (basculer l'original)",
    translateModeBelow: "Afficher la traduction sous l'original",
    translateDescription: "Traduire le synopsis",
    translateDescriptionHint: "Bouton sous le synopsis sur les pages de films et dans les mini-cartes.",
    translateReviews: "Traduire les critiques",
    translateReviewsHint: "Bouton sur les cartes de critique et sur les pages de critique individuelles.",
    translateReviewsAuto: "Traduire automatiquement les critiques",
    translateReviewsAutoHint: "Lorsqu'une critique entre dans la vue, la traduire automatiquement. Désactivé par défaut.",
    translateComments: "Traduire les commentaires",
    translateCommentsHint: "Bouton sous chaque commentaire sur les pages de critique.",
    translateButton: "Traduire",
    translateShowOriginal: "Afficher l'original",
    translateHide: "Masquer la traduction",
    translateLoading: "Traduction…",
    translateError: "Impossible de traduire",
    translateResultLabel: "Traduction",
    filmSectionPage: "Page du film",
    filmSectionCard: "Carte du film",
    filmGroupScores: "Notes externes",
    filmGroupScoresHint: "Afficher Rotten Tomatoes et Metacritic à côté des notes Letterboxd sur les pages de films.",
    filmGroupCast: "Distribution et équipe",
    filmGroupCastHint: "Enrichir les sections distribution et équipe avec des portraits et une mise en page plus claire.",
    cardGroupBehavior: "Comportement",
    cardGroupBehaviorHint: "Comment et quand les mini-cartes films s'ouvrent depuis les affiches dans les listes et le catalogue.",
    cardGroupContent: "Contenu de la carte",
    cardGroupContentHint: "Choisissez quels détails du film apparaissent dans chaque mini-carte.",
    cardGroupExtras: "Extras",
    cardGroupExtrasHint: "Notes externes optionnelles et raccourcis sous le contenu principal de la carte film.",
    userCardGroupBehavior: "Comportement",
    userCardGroupBehaviorHint: "Comment et quand les mini-cartes utilisateurs s'ouvrent depuis les avatars et les noms.",
    userCardGroupContent: "Contenu de la carte",
    userCardGroupContentHint: "Choisissez quels détails du profil apparaissent dans chaque mini-carte utilisateur.",
    rottenTomatoes: "Rotten Tomatoes",
    rottenTomatoesHint: "Afficher le Tomatometer avec les notes Letterboxd.",
    popcornmeter: "Popcornmeter",
    popcornmeterHint: "Inclure la note du public sous celle des critiques. Nécessite Rotten Tomatoes.",
    metacritic: "Metacritic",
    metacriticHint: "Afficher le Metascore avec les notes Letterboxd.",
    metascore: "Metascore",
    metacriticUserScore: "Note des utilisateurs",
    metacriticUserScoreHint: "Inclure la note des utilisateurs sous le Metascore. Nécessite Metacritic.",
    enhancedCast: "Distribution enrichie",
    enhancedCastHint: "Affiche portraits, noms et rôles dans la distribution.",
    enhancedCrew: "Équipe enrichie",
    enhancedCrewHint: "Affiche portraits et noms de tous dans la section équipe.",
    showAllCast: "Afficher toute la distribution",
    showLessCast: "Afficher moins de distribution",
    showFilmMiniProfile: "Mini-cartes de films",
    showFilmMiniProfileHint: "Affiche une mini-carte avec notes pour les affiches dans les listes, le catalogue et les films similaires.",
    showUserMiniProfile: "Mini-cartes utilisateurs",
    showUserMiniProfileHint: "Affiche une mini-carte avec les infos du profil au survol des avatars et des noms.",
    fmpOpenMode: "Mode d’ouverture",
    fmpOpenModeHint: "Le survol ouvre après un temps d’arrêt. Le clic droit ouvre via le menu contextuel et ferme en cliquant à l’extérieur. S’applique aux mini-cartes films, membres, distribution et équipe.",
    fmpOpenModeHover: "Au survol",
    fmpOpenModeContextMenu: "Au clic droit",
    preloadFilmMiniProfile: "Précharger les mini-cartes films",
    preloadFilmMiniProfileHint: "Précharge les données des films pour les affiches proches de l’écran. Utilise plus de réseau en arrière-plan.",
    preloadUserMiniProfile: "Précharger les mini-cartes utilisateurs",
    preloadUserMiniProfileHint: "Précharge les profils pour les liens membres proches de l’écran. Utilise plus de réseau en arrière-plan.",
    fmpShowCommunityRating: "Note de la communauté",
    fmpShowCommunityRatingHint: "Affiche la moyenne Letterboxd et le nombre de notes.",
    fmpShowUserStatus: "Mon statut",
    fmpShowUserStatusHint: "Affiche votre note, vu, aimé et watchlist lorsque c’est disponible.",
    fmpShowCast: "Distribution",
    fmpShowCastHint: "Affiche les quatre premiers acteurs et leurs rôles.",
    fmpShowDirectors: "Réalisateurs",
    fmpShowDirectorsHint: "Affiche les réalisateurs avec liens vers leurs pages.",
    fmpShowGenres: "Genres",
    fmpShowGenresHint: "Affiche les genres de la page du film.",
    fmpShowTagline: "Accroche",
    fmpShowTaglineHint: "Affiche l’accroche du film si Letterboxd en propose une.",
    fmpShowRuntime: "Durée",
    fmpShowRuntimeHint: "Affiche la durée à côté de l’année de sortie.",
    fmpShowDescription: "Synopsis",
    fmpShowDescriptionHint: "Affiche un synopsis court tronqué.",
    fmpShowStats: "Stats de la communauté",
    fmpShowStatsHint: "Affiche les vues, listes, j’aime et le classement Top 500.",
    fmpShowLevels: "Niveaux de note",
    fmpShowLevelsHint: "Styliser la mini-carte film (bordure, lueur, anneau d’affiche) selon la note communauté Letterboxd.",
    fmpShowExternalScores: "Notes externes",
    fmpShowExternalScoresHint: "Affiche les notes critiques et spectateurs Rotten Tomatoes et Metacritic sous la note Letterboxd.",
    fmpShowQuickLinks: "Liens rapides",
    fmpShowQuickLinksHint: "Affiche des raccourcis vers la page du film et votre activité.",
    umpShowBio: "Bio",
    umpShowBioHint: "Afficher une bio courte tronquée si disponible.",
    umpShowStats: "Stats du profil",
    umpShowStatsHint: "Afficher films, cette année, listes, abonnements et abonnés.",
    umpShowLocation: "Lieu",
    umpShowLocationHint: "Afficher le lieu du profil s’il est présent.",
    umpShowFavorites: "Films favoris",
    umpShowFavoritesHint: "Afficher jusqu’à quatre films favoris du profil.",
    umpShowRecent: "Activité récente",
    umpShowRecentHint: "Afficher jusqu’à quatre films récents avec notes si disponibles.",
    umpShowLevels: "Niveaux de visionnage",
    umpShowLevelsHint: "Styliser la carte et afficher une barre de progression de rang selon les films vus.",
    miniFilmRating: "Note Letterboxd",
    miniFilmMyRating: "Votre note",
    miniFilmRatingCount: "{count} notes",
    miniFilmWatched: "Vu",
    miniFilmLiked: "Aimé",
    miniFilmInWatchlist: "Watchlist",
    miniFilmCast: "Distribution",
    miniFilmWatches: "Vues",
    miniFilmLists: "Listes",
    miniFilmLikes: "J’aime",
    miniFilmStats: "Stats de la communauté",
    miniFilmWatchesCount: "{count} vues",
    miniFilmListsCount: "{count} listes",
    miniFilmLikesCount: "{count} j’aime",
    miniFilmTopRankTitle: "Nº {rank} dans le Top 500 Letterboxd",
    miniFilmRuntimeMins: "{mins} min",
    miniFilmRuntimeHours: "{hours} h",
    miniFilmRuntimeFull: "{hours} h {mins} min",
    miniFilmQuickOpen: "Page du film",
    miniFilmQuickActivity: "Votre activité",
    miniFilmOpen: "Ouvrir le film",
    miniFilmLoading: "Chargement du film…",
    miniFilmError: "Impossible de charger le film",
    fmpLevelSection: "Niveau de note",
    fmpLevelLabel: "Niv. {level}",
    fmpLevelProgress: "{current} / {next}",
    fmpLevelToNext: "{count} jusqu’à {name}",
    fmpLevelMax: "Niveau max",
    fmpLevelPoor: "Faible",
    fmpLevelWeak: "Modeste",
    fmpLevelFair: "Correct",
    fmpLevelMixed: "Mitigé",
    fmpLevelSolid: "Solide",
    fmpLevelBronze: "Bronze",
    fmpLevelSilver: "Argent",
    fmpLevelGold: "Or",
    fmpLevelPlatinum: "Platine",
    fmpLevelSapphire: "Saphir",
    fmpLevelRuby: "Rubis",
    fmpLevelEmerald: "Émeraude",
    fmpLevelDiamond: "Diamant",
    fmpLevelMaster: "Maître",
    fmpLevelLegend: "Légende",
    fmpLevelHallOfFame: "Panthéon",
    miniUserPatron: "Patron",
    miniUserFavorites: "Films favoris",
    miniUserRecent: "Activité récente",
    miniUserStats: "Stats du profil",
    miniUserStatFilms: "Films",
    miniUserStatThisYear: "Cette année",
    miniUserStatLists: "Listes",
    miniUserStatFollowing: "Abonnements",
    miniUserStatFollowers: "Abonnés",
    miniUserFilmsCount: "{count} films",
    miniUserThisYearCount: "{count} cette année",
    miniUserListsCount: "{count} listes",
    miniUserFollowingCount: "{count} abonnements",
    miniUserFollowersCount: "{count} abonnés",
    miniUserOpen: "Ouvrir le profil",
    miniUserLoading: "Chargement du profil…",
    miniUserError: "Impossible de charger le profil",
    umpLevelSection: "Niveau de visionnage",
    umpLevelLabel: "Niv. {level}",
    umpLevelProgress: "{current} / {next}",
    umpLevelToNext: "{count} jusqu’à {name}",
    umpLevelMax: "Niveau max",
    umpLevelNewcomer: "Débutant",
    umpLevelExplorer: "Explorateur",
    umpLevelRegular: "Habitué",
    umpLevelEnthusiast: "Passionné",
    umpLevelBronze: "Bronze",
    umpLevelSilver: "Argent",
    umpLevelGold: "Or",
    umpLevelPlatinum: "Platine",
    umpLevelSapphire: "Saphir",
    umpLevelRuby: "Rubis",
    umpLevelEmerald: "Émeraude",
    umpLevelDiamond: "Diamant",
    umpLevelMaster: "Maître",
    umpLevelLegend: "Légende",
    umpLevelHallOfFame: "Panthéon",
    aboutGroupScript: "Letterboxd Plus",
    aboutDescription: "Letterboxd Plus ajoute un contexte utile sans changer l'expérience Letterboxd.",
    viewSource: "Voir le code sur GitHub ↗",
    aboutLicense: "Licence MIT",
    aboutRepository: "Dépôt GitHub",
    aboutRepositoryHint: "Code source, versions et suivi des problèmes",
    aboutAuthor: "Auteur",
    cancel: "Annuler",
    resetDefaults: "Réinitialiser",
    resetConfirmTitle: "Réinitialiser tous les paramètres ?",
    resetConfirmMessage: "Toutes les options de Letterboxd Plus de ce panneau seront restaurées par défaut. Cliquez sur Enregistrer pour conserver cette réinitialisation. Le cache est conservé.",
    resetConfirmAction: "Réinitialiser les paramètres",
    saveReload: "Enregistrer",
    settingsSavedTitle: "Paramètres enregistrés",
    settingsSavedMessage: "Vos préférences ont été appliquées.",
    settingsResetTitle: "Paramètres réinitialisés",
    settingsResetMessage: "Toutes les options ont été restaurées par défaut.",
    cacheClearedTitle: "Cache vidé",
    dismissToast: "Fermer",
    certifiedFresh: "Certified Fresh",
    tomatometer: "Tomatometer",
    criticReviews: "{count} critiques",
    audienceRatings: "{count} notes",
    userRatings: "{count} notes utilisateurs",
    averageRating: "Note moyenne",
    averageRatingScore: "Note combinée",
    averageRatingCount: "{count} notes prises en compte",
    noCount: "Nombre indisponible",
    notRated: "Pas encore noté",
    ratingNotFound: "Note introuvable sur Rotten Tomatoes.",
    ratingUnavailable: "Rotten Tomatoes est temporairement indisponible. Rechargez pour réessayer.",
    metacriticRatingNotFound: "Note introuvable sur Metacritic.",
    metacriticRatingUnavailable: "Metacritic est temporairement indisponible. Rechargez pour réessayer.",
    previewLive: "Aperçu en direct",
    previewLiveHint: "Les modifications s’affichent immédiatement sur la page. Enregistrez pour les conserver.",
    previewEmpty: "Tout est désactivé dans ce groupe.",
    previewHidden: "Masqué dans les paramètres",
    previewFilmPageTitle: "Aperçu de la page film",
    previewFilmCardTitle: "Aperçu de la mini-carte film",
    previewUserCardTitle: "Aperçu de la mini-carte membre",
    previewTranslateTitle: "Aperçu de la traduction",
    previewStatus: "Aperçu des modifications",
    previewStatusHint: "Les modifications sont affichées sur la page mais pas encore enregistrées. Fermez ou annulez pour les abandonner.",
    previewSpotlightHint: "Survolez ou focalisez un réglage pour mettre en évidence son bloc sur la page.",
    searchSettings: "Rechercher dans les paramètres",
    searchClear: "Effacer la recherche",
    searchEmptyTitle: "Aucun paramètre trouvé",
    searchEmptyHint: "Essayez un autre mot ou vérifiez un autre onglet.",
    resizeSettings: "Redimensionner le panneau des paramètres",
    aboutWhatItDoes: "Ce qu’il fait",
    aboutPrivacyTitle: "Confidentialité",
    aboutPrivacyDesc: "Les paramètres restent dans votre gestionnaire de userscripts. Les pages film, profils et traductions proviennent uniquement des sources publiques nécessaires aux notes et aux cartes — sans compte, identifiants ni suivi.",
    aboutDetails: "Détails",
    aboutVersion: "Version",
    filmSectionPersonCard: "Carte distribution et équipe",
    previewPersonCardTitle: "Aperçu de la carte distribution et équipe",
    personCardGroupBehavior: "Comportement",
    personCardGroupBehaviorHint: "Comment et quand les mini-cartes de distribution et d’équipe s’ouvrent.",
    personCardGroupContent: "Contenu de la carte",
    personCardGroupContentHint: "Choisissez les détails de la personne affichés dans chaque mini-carte de distribution et d’équipe.",
    showPersonMiniProfile: "Mini-cartes distribution et équipe",
    showPersonMiniProfileHint: "Afficher une mini-carte avec bio, progression de visionnage, films récents et mieux notés au survol des cartes de distribution et d’équipe.",
    pmpShowBio: "Biographie",
    pmpShowBioHint: "Afficher une courte biographie tronquée de la page de la personne lorsqu’elle est disponible.",
    pmpShowProgress: "Progression de visionnage",
    pmpShowProgressHint: "Afficher combien de films de cette personne vous avez vus.",
    pmpShowRecent: "Films récents",
    pmpShowRecentHint: "Afficher jusqu’à quatre crédits les plus récents de la filmographie de la personne.",
    pmpShowBest: "Films les mieux notés",
    pmpShowBestHint: "Afficher jusqu’à quatre titres de la filmographie la mieux notée de la personne.",
    miniPersonWatched: "{count} sur {total} vus",
    miniPersonRecent: "Films récents",
    miniPersonBest: "Mieux notés",
    miniPersonOpen: "Ouvrir la page de la personne",
    miniPersonLoading: "Chargement de la personne…",
    miniPersonError: "Impossible de charger la personne",
    cacheEntityPersonTitle: "Cartes distribution et équipe",
    cacheEntityPersonDesc: "Pages de personnes Letterboxd analysées pour les mini-cartes au survol de la distribution et de l’équipe.",
    cachePersonMiniProfile: "Mettre en cache les mini-cartes distribution et équipe",
    cachePersonMiniProfileHint: "Enregistrer les pages de personnes analysées pour des mini-cartes plus rapides.",
    cacheClearPerson: "Vider personnes"
  };
  const zhCN = {
    menuSettings: "Letterboxd Plus 设置",
    openSettingsTitle: "打开 Letterboxd Plus 设置",
    settingsTitle: "设置",
    closeSettings: "关闭设置",
    settingsSections: "设置分区",
    tabGeneral: "常规",
    tabFilm: "影片",
    tabUserCard: "用户卡片",
    tabTranslate: "翻译",
    tabCache: "缓存",
    tabAbout: "关于",
    generalGroupLanguage: "语言",
    generalGroupLanguageHint: "Plus 菜单、设置和通知的语言。",
    generalGroupNotifications: "通知",
    generalGroupNotificationsHint: "Letterboxd Plus 提示在页面上的显示位置。",
    uiLanguage: "界面语言",
    uiLanguageHint: "自动模式跟随浏览器语言；不支持时回退到英语。",
    uiLanguageAuto: "自动（浏览器语言）",
    toastPosition: "通知位置",
    toastPositionHint: "通知在页面上的显示位置。",
    toastPositionTopRight: "右上角",
    toastPositionTopLeft: "左上角",
    toastPositionTopCenter: "顶部居中",
    toastPositionBottomRight: "右下角",
    toastPositionBottomLeft: "左下角",
    toastPositionBottomCenter: "底部居中",
    cacheDuration: "缓存时长",
    cacheHint: "设为 0 可在每次加载页面时获取最新评分。",
    hours: "小时",
    cacheGroupUsage: "存储",
    cacheDescription: "缓存的迷你卡片、外部评分和翻译可加快重复访问，并减少网络请求。",
    cacheGroupDuration: "保留时长",
    cacheGroupSources: "缓存内容",
    cacheGroupSourcesHint: "关闭某来源的缓存将始终实时获取；清除只会删除已存条目。",
    cacheGroupClear: "清除缓存",
    cacheFilled: "已使用 {percent}%",
    cacheUsed: "{used} / {limit}",
    cacheActive: "{count} 条有效评分",
    cacheExpired: "{count} 条过期记录",
    cacheActiveLabel: "有效",
    cacheExpiredLabel: "过期",
    cacheSoftLimitHint: "该仪表使用保守的建议容量；userscript 管理器可能允许更多空间。",
    clearCache: "清除全部缓存",
    cacheClearHint: "删除所有已缓存的迷你卡片、评分和翻译，不会更改设置。",
    cacheCleared: "已删除 {count} 条缓存记录。",
    cacheAlreadyEmpty: "缓存已经为空。",
    cacheEntityFilmTitle: "影片迷你卡片",
    cacheEntityFilmDesc: "用于悬停迷你卡片的已解析 Letterboxd 影片页。",
    cacheEntityUserTitle: "用户迷你卡片",
    cacheEntityUserDesc: "用于悬停迷你卡片的已解析 Letterboxd 个人主页。",
    cacheEntityRtTitle: "Rotten Tomatoes",
    cacheEntityRtDesc: "来自 Rotten Tomatoes 的 Tomatometer 与观众评分。",
    cacheEntityMcTitle: "Metacritic",
    cacheEntityMcDesc: "来自 Metacritic 的 Metascore 与用户评分。",
    cacheEntityGtxTitle: "翻译",
    cacheEntityGtxDesc: "缓存的 Google 翻译结果（简介与影评）。",
    cacheEntityStats: "{active} 有效 · {expired} 过期 · {size}",
    cacheEntriesEmpty: "尚无缓存条目。",
    cacheEntriesShow: "显示条目（{count}）",
    cacheEntriesHide: "隐藏条目",
    cacheFilmMiniProfile: "缓存迷你卡片",
    cacheFilmMiniProfileHint: "保存已解析的影片页以加快悬停卡片。",
    cacheUserMiniProfile: "缓存用户迷你卡片",
    cacheUserMiniProfileHint: "保存已解析的个人主页以加快悬停卡片。",
    cacheRottenTomatoes: "缓存 Rotten Tomatoes",
    cacheRottenTomatoesHint: "在访问之间保存 RT 评分。",
    cacheMetacritic: "缓存 Metacritic",
    cacheMetacriticHint: "在访问之间保存 Metacritic 评分。",
    cacheTranslations: "缓存翻译",
    cacheTranslationsHint: "保存简介与影评的 Google 翻译结果。",
    cacheClearFilm: "清除影片",
    cacheClearUser: "清除用户",
    cacheClearRt: "清除 RT",
    cacheClearMc: "清除 MC",
    cacheClearGtx: "清除翻译",
    translateGroupMain: "翻译",
    translateGroupMainHint: "使用 Google 翻译翻译影片简介、影评与评论。",
    translateGroupTargets: "翻译范围",
    translateGroupTargetsHint: "选择哪些页面区块显示“翻译”按钮。",
    showTranslate: "启用翻译",
    showTranslateHint: "在影片简介（页面与迷你卡片）、影评与评论上显示“翻译”按钮（Google 翻译）。",
    translateTargetLocale: "目标语言",
    translateTargetLocaleHint: "要翻译成的语言。“与界面相同”跟随 设置 → 常规 → 界面语言。",
    translateAsUi: "与界面相同",
    translateDisplayMode: "显示方式",
    translateDisplayModeHint: "按下“翻译”后如何显示译文。",
    translateModeReplace: "替换原文（可切换回原文）",
    translateModeBelow: "在原文下方显示译文",
    translateDescription: "翻译影片简介",
    translateDescriptionHint: "影片页与迷你卡片简介下方的按钮。",
    translateReviews: "翻译影评",
    translateReviewsHint: "影评卡片与独立影评页上的按钮。",
    translateReviewsAuto: "自动翻译影评",
    translateReviewsAutoHint: "影评滚入可视区域时自动翻译。默认关闭。",
    translateComments: "翻译评论",
    translateCommentsHint: "影评页每条评论下方的按钮。",
    translateButton: "翻译",
    translateShowOriginal: "显示原文",
    translateHide: "隐藏译文",
    translateLoading: "翻译中…",
    translateError: "无法翻译",
    translateResultLabel: "译文",
    filmSectionPage: "影片页面",
    filmSectionCard: "影片卡片",
    filmGroupScores: "外部评分",
    filmGroupScoresHint: "在影片页的 Letterboxd 评分旁显示 Rotten Tomatoes 与 Metacritic。",
    filmGroupCast: "演职员",
    filmGroupCastHint: "为演员表与幕后团队区块增加肖像和更清晰的布局。",
    cardGroupBehavior: "行为",
    cardGroupBehaviorHint: "列表与浏览中海报如何、何时打开影片迷你卡片。",
    cardGroupContent: "卡片内容",
    cardGroupContentHint: "选择每张影片迷你卡片显示哪些详情。",
    cardGroupExtras: "附加项",
    cardGroupExtrasHint: "影片卡片主内容下方的可选外部评分与快捷入口。",
    userCardGroupBehavior: "行为",
    userCardGroupBehaviorHint: "头像与显示名称上的用户迷你卡片如何及何时打开。",
    userCardGroupContent: "卡片内容",
    userCardGroupContentHint: "选择每张用户迷你卡片显示哪些资料。",
    rottenTomatoes: "Rotten Tomatoes",
    rottenTomatoesHint: "在 Letterboxd 评分旁显示 Tomatometer。",
    popcornmeter: "Popcornmeter",
    popcornmeterHint: "在影评人评分下显示观众评分。需要启用 Rotten Tomatoes。",
    metacritic: "Metacritic",
    metacriticHint: "在 Letterboxd 评分旁显示 Metascore。",
    metascore: "Metascore",
    metacriticUserScore: "用户评分",
    metacriticUserScoreHint: "在 Metascore 下显示用户评分。需要启用 Metacritic。",
    enhancedCast: "增强演职员表",
    enhancedCastHint: "在演员表中显示演员头像、姓名和角色。",
    enhancedCrew: "增强幕后团队",
    enhancedCrewHint: "在幕后团队区块中显示所有成员的头像和姓名。",
    showAllCast: "显示全部演员",
    showLessCast: "收起演员列表",
    showFilmMiniProfile: "影片迷你卡片",
    showFilmMiniProfileHint: "在列表、浏览页和相似影片的海报上显示带评分的迷你卡片。",
    showUserMiniProfile: "用户迷你卡片",
    showUserMiniProfileHint: "悬停头像或显示名称时显示带资料的迷你卡片。",
    fmpOpenMode: "出现方式",
    fmpOpenModeHint: "鼠标停留时悬停打开。右键点击通过上下文菜单打开，点击卡片外关闭。适用于影片、用户和演职员迷你卡片。",
    fmpOpenModeHover: "悬停时",
    fmpOpenModeContextMenu: "右键点击",
    preloadFilmMiniProfile: "预加载影片迷你卡片",
    preloadFilmMiniProfileHint: "为靠近视口的海报预加载影片数据。会在后台使用更多网络。",
    preloadUserMiniProfile: "预加载用户迷你卡片",
    preloadUserMiniProfileHint: "为靠近视口的成员链接预加载资料。会在后台使用更多网络。",
    fmpShowCommunityRating: "社区评分",
    fmpShowCommunityRatingHint: "显示 Letterboxd 平均分和评分人数。",
    fmpShowUserStatus: "我的状态",
    fmpShowUserStatusHint: "在可用时显示你的评分、已看、喜欢和想看状态。",
    fmpShowCast: "演员",
    fmpShowCastHint: "显示前四位演员及其角色。",
    fmpShowDirectors: "导演",
    fmpShowDirectorsHint: "显示导演姓名并链接到其页面。",
    fmpShowGenres: "类型",
    fmpShowGenresHint: "显示影片页上的类型标签。",
    fmpShowTagline: "标语",
    fmpShowTaglineHint: "在 Letterboxd 提供时显示影片标语。",
    fmpShowRuntime: "片长",
    fmpShowRuntimeHint: "在上映年份旁显示片长。",
    fmpShowDescription: "剧情简介",
    fmpShowDescriptionHint: "显示截断后的简短剧情简介。",
    fmpShowStats: "社区统计",
    fmpShowStatsHint: "显示观看数、列表数、喜欢数以及 Top 500 排名。",
    fmpShowLevels: "评分等级",
    fmpShowLevelsHint: "根据 Letterboxd 社区评分为迷你卡片添加样式（边框、光晕、海报描边）。",
    fmpShowExternalScores: "外部评分",
    fmpShowExternalScoresHint: "在 Letterboxd 评分下方显示 Rotten Tomatoes 和 Metacritic 的影评人与观众分数。",
    fmpShowQuickLinks: "快捷链接",
    fmpShowQuickLinksHint: "显示到影片页和你的活动的快捷入口。",
    umpShowBio: "简介",
    umpShowBioHint: "在有简介时显示截断后的个人简介。",
    umpShowStats: "资料统计",
    umpShowStatsHint: "显示影片、本年、片单、关注与粉丝数量。",
    umpShowLocation: "地区",
    umpShowLocationHint: "在有地区信息时显示。",
    umpShowFavorites: "喜爱影片",
    umpShowFavoritesHint: "显示个人资料中最多四部喜爱影片。",
    umpShowRecent: "最近动态",
    umpShowRecentHint: "显示最多四部最近记录的影片及评分（如有）。",
    umpShowLevels: "观影等级",
    umpShowLevelsHint: "根据已看电影数量为卡片添加样式并显示等级进度条。",
    miniFilmRating: "Letterboxd 评分",
    miniFilmMyRating: "你的评分",
    miniFilmRatingCount: "{count} 次评分",
    miniFilmWatched: "已看",
    miniFilmLiked: "喜欢",
    miniFilmInWatchlist: "想看",
    miniFilmCast: "演员",
    miniFilmWatches: "观看",
    miniFilmLists: "列表",
    miniFilmLikes: "喜欢",
    miniFilmStats: "社区统计",
    miniFilmWatchesCount: "{count} 次观看",
    miniFilmListsCount: "{count} 个列表",
    miniFilmLikesCount: "{count} 次喜欢",
    miniFilmTopRankTitle: "Letterboxd Top 500 第 {rank} 名",
    miniFilmRuntimeMins: "{mins} 分钟",
    miniFilmRuntimeHours: "{hours} 小时",
    miniFilmRuntimeFull: "{hours} 小时 {mins} 分钟",
    miniFilmQuickOpen: "影片页面",
    miniFilmQuickActivity: "你的活动",
    miniFilmOpen: "打开影片",
    miniFilmLoading: "正在加载影片…",
    miniFilmError: "无法加载影片",
    fmpLevelSection: "评分等级",
    fmpLevelLabel: "Lv. {level}",
    fmpLevelProgress: "{current} / {next}",
    fmpLevelToNext: "距{name}还差 {count}",
    fmpLevelMax: "已满级",
    fmpLevelPoor: "不佳",
    fmpLevelWeak: "偏弱",
    fmpLevelFair: "一般",
    fmpLevelMixed: "两极",
    fmpLevelSolid: "扎实",
    fmpLevelBronze: "青铜",
    fmpLevelSilver: "白银",
    fmpLevelGold: "黄金",
    fmpLevelPlatinum: "铂金",
    fmpLevelSapphire: "蓝宝石",
    fmpLevelRuby: "红宝石",
    fmpLevelEmerald: "翡翠",
    fmpLevelDiamond: "钻石",
    fmpLevelMaster: "大师",
    fmpLevelLegend: "传奇",
    fmpLevelHallOfFame: "名人堂",
    miniUserPatron: "Patron",
    miniUserFavorites: "喜爱影片",
    miniUserRecent: "最近动态",
    miniUserStats: "资料统计",
    miniUserStatFilms: "影片",
    miniUserStatThisYear: "本年",
    miniUserStatLists: "片单",
    miniUserStatFollowing: "关注",
    miniUserStatFollowers: "粉丝",
    miniUserFilmsCount: "{count} 部影片",
    miniUserThisYearCount: "本年 {count}",
    miniUserListsCount: "{count} 个片单",
    miniUserFollowingCount: "{count} 关注",
    miniUserFollowersCount: "{count} 粉丝",
    miniUserOpen: "打开主页",
    miniUserLoading: "正在加载主页…",
    miniUserError: "无法加载主页",
    umpLevelSection: "观影等级",
    umpLevelLabel: "Lv. {level}",
    umpLevelProgress: "{current} / {next}",
    umpLevelToNext: "距{name}还差 {count}",
    umpLevelMax: "已满级",
    umpLevelNewcomer: "新手",
    umpLevelExplorer: "探索者",
    umpLevelRegular: "常客",
    umpLevelEnthusiast: "爱好者",
    umpLevelBronze: "青铜",
    umpLevelSilver: "白银",
    umpLevelGold: "黄金",
    umpLevelPlatinum: "铂金",
    umpLevelSapphire: "蓝宝石",
    umpLevelRuby: "红宝石",
    umpLevelEmerald: "翡翠",
    umpLevelDiamond: "钻石",
    umpLevelMaster: "大师",
    umpLevelLegend: "传奇",
    umpLevelHallOfFame: "名人堂",
    aboutGroupScript: "Letterboxd Plus",
    aboutDescription: "Letterboxd Plus 在不改变网站体验的前提下补充实用影片信息。",
    viewSource: "在 GitHub 查看源代码 ↗",
    aboutLicense: "MIT 许可证",
    aboutRepository: "GitHub 仓库",
    aboutRepositoryHint: "源代码、版本发布和问题跟踪",
    aboutAuthor: "作者",
    cancel: "取消",
    resetDefaults: "重置",
    resetConfirmTitle: "重置所有设置？",
    resetConfirmMessage: "此面板中的所有 Letterboxd Plus 选项都将恢复为默认值。点击保存以确认重置。缓存会保留。",
    resetConfirmAction: "重置设置",
    saveReload: "保存",
    settingsSavedTitle: "设置已保存",
    settingsSavedMessage: "你的偏好设置已生效。",
    settingsResetTitle: "设置已重置",
    settingsResetMessage: "所有选项已恢复为默认值。",
    cacheClearedTitle: "缓存已清除",
    dismissToast: "关闭",
    certifiedFresh: "新鲜认证",
    tomatometer: "Tomatometer",
    criticReviews: "{count} 条影评",
    audienceRatings: "{count} 条评分",
    userRatings: "{count} 条用户评分",
    averageRating: "平均评分",
    averageRatingScore: "综合评分",
    averageRatingCount: "已计入 {count} 项评分",
    noCount: "暂无数量",
    notRated: "暂无评分",
    ratingNotFound: "未在 Rotten Tomatoes 找到评分。",
    ratingUnavailable: "Rotten Tomatoes 暂时不可用，请重新加载后重试。",
    metacriticRatingNotFound: "未在 Metacritic 找到评分。",
    metacriticRatingUnavailable: "Metacritic 暂时不可用，请重新加载后重试。",
    previewLive: "实时预览",
    previewLiveHint: "更改会立即显示在页面上，保存后才会保留。",
    previewEmpty: "此分组中的项目均已关闭。",
    previewHidden: "已在设置中隐藏",
    previewFilmPageTitle: "影片页面预览",
    previewFilmCardTitle: "影片迷你卡片预览",
    previewUserCardTitle: "用户迷你卡片预览",
    previewTranslateTitle: "翻译预览",
    previewStatus: "正在预览更改",
    previewStatusHint: "更改已显示在页面上但尚未保存。关闭或取消即可放弃。",
    previewSpotlightHint: "将鼠标悬停或聚焦到设置上，即可高亮它控制的页面区域。",
    searchSettings: "搜索设置",
    searchClear: "清除搜索",
    searchEmptyTitle: "未找到设置",
    searchEmptyHint: "试试其他关键词，或查看其他标签页。",
    resizeSettings: "调整设置面板宽度",
    aboutWhatItDoes: "功能",
    aboutPrivacyTitle: "隐私",
    aboutPrivacyDesc: "设置保存在你的用户脚本管理器中。影片页面、个人资料和翻译仅从显示评分和卡片所需的公开来源获取，不使用账号、凭据或跟踪。",
    aboutDetails: "详细信息",
    aboutVersion: "版本",
    filmSectionPersonCard: "演职员卡片",
    previewPersonCardTitle: "演职员卡片预览",
    personCardGroupBehavior: "行为",
    personCardGroupBehaviorHint: "演职员迷你卡片何时以及如何打开。",
    personCardGroupContent: "卡片内容",
    personCardGroupContentHint: "选择每张演职员迷你卡片中显示哪些人物信息。",
    showPersonMiniProfile: "演职员迷你卡片",
    showPersonMiniProfileHint: "悬停演职员卡片时显示迷你卡片，包含简介、观看进度、最新影片和评分最高影片。",
    pmpShowBio: "简介",
    pmpShowBioHint: "可用时显示人物页面中的简短截断简介。",
    pmpShowProgress: "观看进度",
    pmpShowProgressHint: "显示你已观看该人物的多少部影片。",
    pmpShowRecent: "最新影片",
    pmpShowRecentHint: "显示该人物作品年表中最多四部最新作品。",
    pmpShowBest: "评分最高影片",
    pmpShowBestHint: "显示该人物评分最高作品年表中最多四部影片。",
    miniPersonWatched: "已看 {count} / {total}",
    miniPersonRecent: "最新影片",
    miniPersonBest: "评分最高",
    miniPersonOpen: "打开人物页面",
    miniPersonLoading: "正在加载人物…",
    miniPersonError: "无法加载人物",
    cacheEntityPersonTitle: "演职员卡片",
    cacheEntityPersonDesc: "演职员悬停迷你卡片使用的已解析 Letterboxd 人物页。",
    cachePersonMiniProfile: "缓存演职员迷你卡片",
    cachePersonMiniProfileHint: "保存已解析的人物页以加快演职员悬停卡片。",
    cacheClearPerson: "清除人物"
  };
  const TRANSLATIONS = Object.freeze({
    en,
    ru,
    es,
    "pt-BR": ptBR,
    de,
    fr,
    "zh-CN": zhCN
  });
  let activeLocale = "en";
  function matchLocale(language) {
    const normalized = String(language || "").trim().toLowerCase();
    return LOCALE_ALIASES[normalized] || LOCALE_ALIASES[normalized.split("-")[0]] || null;
  }
  function detectBrowserLocale() {
    var _a;
    const languages = ((_a = navigator.languages) == null ? void 0 : _a.length) ? navigator.languages : [navigator.language];
    for (const language of languages) {
      const locale = matchLocale(language);
      if (locale) return locale;
    }
    return "en";
  }
  function configureLocale(preference = "auto") {
    activeLocale = preference === "auto" ? detectBrowserLocale() : matchLocale(preference) || "en";
    return activeLocale;
  }
  function getActiveLocale() {
    return activeLocale;
  }
  function formatNumber(value) {
    return new Intl.NumberFormat(activeLocale).format(value);
  }
  function t(key, params = {}) {
    var _a, _b, _c;
    const template = (_c = (_b = (_a = TRANSLATIONS[activeLocale]) == null ? void 0 : _a[key]) != null ? _b : TRANSLATIONS.en[key]) != null ? _c : key;
    return Object.entries(params).reduce(
      (value, [name, replacement]) => value.split(`{${name}}`).join(String(replacement)),
      template
    );
  }
  const CARD_CLASS$1 = "lbp-cast-card";
  const ENHANCED_LIST_CLASS$1 = "lbp-cast-list--enhanced";
  const EXPANDED_LIST_CLASS = "lbp-cast-list--expanded";
  const LESS_BUTTON_CLASS = "lbp-cast-show-less";
  const CAST_LIST_ID_PREFIX = "lbp-cast-list-";
  const PORTRAIT_ROOT_MARGIN$1 = "240px 0px";
  const VISIBLE_CAST_COUNT = 10;
  const observedCards$1 = /* @__PURE__ */ new Set();
  const castTriggers = /* @__PURE__ */ new Map();
  const castLists = /* @__PURE__ */ new Map();
  let castListId = 0;
  let portraitObserver$1 = null;
  function loadPortrait$1(card) {
    if (card.dataset.lbpPortraitState !== "idle") return;
    card.dataset.lbpPortraitState = "loading";
    void getLetterboxdPersonPortrait(card.href).then((portraitUrl) => {
      if (!card.isConnected) return;
      const portrait = card.querySelector(".lbp-cast-card__portrait");
      if (!portrait || !portraitUrl) {
        card.dataset.lbpPortraitState = "empty";
        return;
      }
      const image = document.createElement("img");
      image.alt = "";
      image.decoding = "async";
      image.loading = "lazy";
      image.referrerPolicy = "no-referrer";
      image.addEventListener(
        "load",
        () => {
          if (card.isConnected) card.dataset.lbpPortraitState = "loaded";
        },
        { once: true }
      );
      image.addEventListener(
        "error",
        () => {
          image.remove();
          if (card.isConnected) card.dataset.lbpPortraitState = "empty";
        },
        { once: true }
      );
      portrait.appendChild(image);
      image.src = portraitUrl;
    });
  }
  function getPortraitObserver$1() {
    if (portraitObserver$1) return portraitObserver$1;
    portraitObserver$1 = new IntersectionObserver(
      (entries, observer) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.unobserve(entry.target);
          observedCards$1.delete(entry.target);
          loadPortrait$1(entry.target);
        }
      },
      { rootMargin: PORTRAIT_ROOT_MARGIN$1 }
    );
    return portraitObserver$1;
  }
  function observeCard$1(card) {
    if (typeof IntersectionObserver !== "function") {
      loadPortrait$1(card);
      return;
    }
    if (observedCards$1.has(card)) return;
    observedCards$1.add(card);
    getPortraitObserver$1().observe(card);
  }
  function actorPath(anchor) {
    try {
      const url = new URL(anchor.href, window.location.origin);
      return url.origin === window.location.origin && url.pathname.startsWith("/actor/") ? url.pathname : "";
    } catch (e) {
      return "";
    }
  }
  function enhanceCard$1(anchor) {
    var _a;
    if (anchor.classList.contains(CARD_CLASS$1) || !actorPath(anchor)) return;
    const name = anchor.textContent.trim();
    if (!name) return;
    const portrait = document.createElement("span");
    portrait.className = "lbp-cast-card__portrait";
    portrait.setAttribute("aria-hidden", "true");
    const copy = document.createElement("span");
    copy.className = "lbp-cast-card__copy";
    const actorName = document.createElement("strong");
    actorName.textContent = name;
    copy.appendChild(actorName);
    const role = (_a = anchor.dataset.originalTitle) == null ? void 0 : _a.trim();
    if (role) {
      const roleLabel = document.createElement("small");
      roleLabel.textContent = role;
      copy.appendChild(roleLabel);
    }
    anchor.dataset.lbpCastName = name;
    anchor.dataset.lbpPortraitState = "idle";
    anchor.classList.add(CARD_CLASS$1);
    anchor.replaceChildren(portrait, copy);
    observeCard$1(anchor);
  }
  function getCastListState(list) {
    let state2 = castLists.get(list);
    if (!state2) {
      state2 = { trigger: null, lessButton: null, onLessClick: null };
      castLists.set(list, state2);
    }
    return state2;
  }
  function ensureCastListId(list) {
    if (!list.id) list.id = `${CAST_LIST_ID_PREFIX}${++castListId}`;
    return list.id;
  }
  function setLessButtonVisible(state2, visible) {
    if (!state2.lessButton) return;
    state2.lessButton.hidden = !visible;
    state2.lessButton.setAttribute("aria-expanded", String(visible));
  }
  function ensureLessButton(list, state2) {
    var _a;
    if ((_a = state2.lessButton) == null ? void 0 : _a.isConnected) {
      state2.lessButton.textContent = t("showLessCast");
      return state2.lessButton;
    }
    const button = document.createElement("button");
    button.type = "button";
    button.className = `text-slug ${LESS_BUTTON_CLASS}`;
    button.textContent = t("showLessCast");
    button.hidden = true;
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-controls", ensureCastListId(list));
    const onLessClick = () => collapseCast(list, state2);
    button.addEventListener("click", onLessClick);
    list.insertAdjacentElement("afterend", button);
    state2.lessButton = button;
    state2.onLessClick = onLessClick;
    return button;
  }
  function expandCast(list, trigger, state2) {
    list.classList.add(EXPANDED_LIST_CLASS);
    trigger.setAttribute("aria-expanded", "true");
    trigger.hidden = true;
    setLessButtonVisible(state2, true);
  }
  function collapseCast(list, state2) {
    var _a, _b;
    const { trigger } = state2;
    if (!trigger) return;
    const listTop = list.getBoundingClientRect().top;
    list.classList.remove(EXPANDED_LIST_CLASS);
    trigger.hidden = false;
    trigger.setAttribute("aria-expanded", "false");
    setLessButtonVisible(state2, false);
    trigger.focus({ preventScroll: true });
    if (listTop < 0) {
      const reduceMotion = (_b = (_a = window.matchMedia) == null ? void 0 : _a.call(
        window,
        "(prefers-reduced-motion: reduce)"
      )) == null ? void 0 : _b.matches;
      trigger.scrollIntoView({
        block: "center",
        behavior: reduceMotion ? "auto" : "smooth"
      });
    }
  }
  function setupCastTrigger(list, cards) {
    for (const [index, card] of cards.entries()) {
      card.classList.toggle("lbp-cast-card--extra", index >= VISIBLE_CAST_COUNT);
    }
    const state2 = getCastListState(list);
    if (cards.length <= VISIBLE_CAST_COUNT) {
      state2.trigger = null;
      setLessButtonVisible(state2, false);
      return;
    }
    let trigger = list.querySelector(
      ".lbp-cast-show-all, #has-cast-overflow"
    );
    const isCreated = !trigger;
    if (!trigger) {
      trigger = document.createElement("button");
      trigger.type = "button";
      trigger.className = "text-slug lbp-cast-show-all";
      trigger.textContent = t("showAllCast");
      const overflow = list.querySelector("#cast-overflow");
      list.insertBefore(trigger, overflow || null);
    } else {
      trigger.classList.add("lbp-cast-show-all");
    }
    state2.trigger = trigger;
    ensureLessButton(list, state2);
    setLessButtonVisible(state2, list.classList.contains(EXPANDED_LIST_CLASS));
    if (castTriggers.has(trigger)) {
      const triggerState = castTriggers.get(trigger);
      if (triggerState == null ? void 0 : triggerState.isCreated) trigger.textContent = t("showAllCast");
      return;
    }
    const original = {
      ariaExpanded: trigger.getAttribute("aria-expanded"),
      hidden: trigger.hidden,
      role: trigger.getAttribute("role"),
      tabIndex: trigger.getAttribute("tabindex")
    };
    trigger.setAttribute("aria-expanded", "false");
    if (trigger.tagName === "A") {
      trigger.setAttribute("role", "button");
      trigger.tabIndex = 0;
    }
    const onClick = (event) => {
      event.preventDefault();
      event.stopImmediatePropagation();
      expandCast(list, trigger, state2);
    };
    const onKeydown = (event) => {
      if (trigger.tagName !== "A" || !["Enter", " "].includes(event.key)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      expandCast(list, trigger, state2);
    };
    trigger.addEventListener("click", onClick, true);
    trigger.addEventListener("keydown", onKeydown, true);
    castTriggers.set(trigger, {
      isCreated,
      onClick,
      onKeydown,
      original
    });
  }
  function restoreAttribute(element, name, value) {
    if (value == null) element.removeAttribute(name);
    else element.setAttribute(name, value);
  }
  function restoreCastTrigger(trigger, state2) {
    trigger.removeEventListener("click", state2.onClick, true);
    trigger.removeEventListener("keydown", state2.onKeydown, true);
    if (state2.isCreated) {
      trigger.remove();
      return;
    }
    trigger.classList.remove("lbp-cast-show-all");
    trigger.hidden = state2.original.hidden;
    restoreAttribute(trigger, "aria-expanded", state2.original.ariaExpanded);
    restoreAttribute(trigger, "role", state2.original.role);
    restoreAttribute(trigger, "tabindex", state2.original.tabIndex);
  }
  function restoreCard$1(card) {
    portraitObserver$1 == null ? void 0 : portraitObserver$1.unobserve(card);
    observedCards$1.delete(card);
    const name = card.dataset.lbpCastName || card.textContent.trim();
    card.classList.remove(CARD_CLASS$1, "lbp-cast-card--extra");
    delete card.dataset.lbpCastName;
    delete card.dataset.lbpPortraitState;
    card.replaceChildren(document.createTextNode(name));
  }
  function removeLessButton(state2) {
    if (!state2.lessButton) return;
    if (state2.onLessClick) {
      state2.lessButton.removeEventListener("click", state2.onLessClick);
    }
    state2.lessButton.remove();
    state2.lessButton = null;
    state2.onLessClick = null;
  }
  function cleanupDetachedObservers$1() {
    for (const card of observedCards$1) {
      if (!card.isConnected) {
        portraitObserver$1 == null ? void 0 : portraitObserver$1.unobserve(card);
        observedCards$1.delete(card);
      }
    }
    for (const [trigger, state2] of castTriggers) {
      if (!trigger.isConnected) {
        trigger.removeEventListener("click", state2.onClick, true);
        trigger.removeEventListener("keydown", state2.onKeydown, true);
        castTriggers.delete(trigger);
      }
    }
    for (const [list, state2] of castLists) {
      if (!list.isConnected) {
        removeLessButton(state2);
        castLists.delete(list);
      }
    }
  }
  function disableEnhancedCast() {
    for (const card of document.querySelectorAll(`.${CARD_CLASS$1}`)) {
      restoreCard$1(card);
    }
    for (const list of document.querySelectorAll(`.${ENHANCED_LIST_CLASS$1}`)) {
      list.classList.remove(ENHANCED_LIST_CLASS$1, EXPANDED_LIST_CLASS);
      if (list.id.startsWith(CAST_LIST_ID_PREFIX)) list.removeAttribute("id");
    }
    for (const state2 of castLists.values()) {
      removeLessButton(state2);
    }
    castLists.clear();
    for (const [trigger, state2] of castTriggers) {
      restoreCastTrigger(trigger, state2);
    }
    castTriggers.clear();
  }
  function ensureEnhancedCast(settings2) {
    cleanupDetachedObservers$1();
    if (!settings2.enhanceCast) {
      disableEnhancedCast();
      return;
    }
    for (const list of document.querySelectorAll(".cast-list.text-sluglist")) {
      list.classList.add(ENHANCED_LIST_CLASS$1);
      for (const anchor of list.querySelectorAll("a.text-slug[href]")) {
        enhanceCard$1(anchor);
      }
      setupCastTrigger(list, [...list.querySelectorAll(`.${CARD_CLASS$1}`)]);
    }
  }
  const CARD_CLASS = "lbp-crew-card";
  const ENHANCED_LIST_CLASS = "lbp-crew-list--enhanced";
  const PORTRAIT_ROOT_MARGIN = "240px 0px";
  const observedCards = /* @__PURE__ */ new Set();
  let portraitObserver = null;
  function loadPortrait(card) {
    if (card.dataset.lbpPortraitState !== "idle") return;
    card.dataset.lbpPortraitState = "loading";
    void getLetterboxdPersonPortrait(card.href).then((portraitUrl) => {
      if (!card.isConnected) return;
      const portrait = card.querySelector(".lbp-crew-card__portrait");
      if (!portrait || !portraitUrl) {
        card.dataset.lbpPortraitState = "empty";
        return;
      }
      const image = document.createElement("img");
      image.alt = "";
      image.decoding = "async";
      image.loading = "lazy";
      image.referrerPolicy = "no-referrer";
      image.addEventListener(
        "load",
        () => {
          if (card.isConnected) card.dataset.lbpPortraitState = "loaded";
        },
        { once: true }
      );
      image.addEventListener(
        "error",
        () => {
          image.remove();
          if (card.isConnected) card.dataset.lbpPortraitState = "empty";
        },
        { once: true }
      );
      portrait.appendChild(image);
      image.src = portraitUrl;
    });
  }
  function getPortraitObserver() {
    if (portraitObserver) return portraitObserver;
    portraitObserver = new IntersectionObserver(
      (entries, observer) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.unobserve(entry.target);
          observedCards.delete(entry.target);
          loadPortrait(entry.target);
        }
      },
      { rootMargin: PORTRAIT_ROOT_MARGIN }
    );
    return portraitObserver;
  }
  function observeCard(card) {
    if (typeof IntersectionObserver !== "function") {
      loadPortrait(card);
      return;
    }
    if (observedCards.has(card)) return;
    observedCards.add(card);
    getPortraitObserver().observe(card);
  }
  function crewPersonPath(anchor) {
    try {
      const url = new URL(anchor.href, window.location.origin);
      const parts = url.pathname.split("/").filter(Boolean);
      return url.origin === window.location.origin && parts.length === 2 && parts[0].toLowerCase() !== "actor" ? url.pathname : "";
    } catch (e) {
      return "";
    }
  }
  function enhanceCard(anchor) {
    if (anchor.classList.contains(CARD_CLASS) || !crewPersonPath(anchor)) return;
    const name = anchor.textContent.trim();
    if (!name) return;
    const portrait = document.createElement("span");
    portrait.className = "lbp-crew-card__portrait";
    portrait.setAttribute("aria-hidden", "true");
    const copy = document.createElement("span");
    copy.className = "lbp-crew-card__copy";
    const personName = document.createElement("strong");
    personName.textContent = name;
    copy.appendChild(personName);
    anchor.dataset.lbpCrewName = name;
    anchor.dataset.lbpPortraitState = "idle";
    anchor.classList.add(CARD_CLASS);
    anchor.replaceChildren(portrait, copy);
    observeCard(anchor);
  }
  function restoreCard(card) {
    portraitObserver == null ? void 0 : portraitObserver.unobserve(card);
    observedCards.delete(card);
    const name = card.dataset.lbpCrewName || card.textContent.trim();
    card.classList.remove(CARD_CLASS);
    delete card.dataset.lbpCrewName;
    delete card.dataset.lbpPortraitState;
    card.replaceChildren(document.createTextNode(name));
  }
  function cleanupDetachedObservers() {
    for (const card of observedCards) {
      if (!card.isConnected) {
        portraitObserver == null ? void 0 : portraitObserver.unobserve(card);
        observedCards.delete(card);
      }
    }
  }
  function disableEnhancedCrew() {
    for (const card of document.querySelectorAll(`.${CARD_CLASS}`)) {
      restoreCard(card);
    }
    for (const list of document.querySelectorAll(`.${ENHANCED_LIST_CLASS}`)) {
      list.classList.remove(ENHANCED_LIST_CLASS);
    }
  }
  function ensureEnhancedCrew(settings2) {
    cleanupDetachedObservers();
    if (!settings2.enhanceCrew) {
      disableEnhancedCrew();
      return;
    }
    for (const list of document.querySelectorAll(
      "#tab-panel-crew .text-sluglist"
    )) {
      list.classList.add(ENHANCED_LIST_CLASS);
      for (const anchor of list.querySelectorAll("a.text-slug[href]")) {
        enhanceCard(anchor);
      }
    }
  }
  const CACHE_TYPES = Object.freeze([
    "film",
    "user",
    "person",
    "rt",
    "metacritic",
    "gtx"
  ]);
  function storageKey(key) {
    return `${CACHE_PREFIX}${key}`;
  }
  function cacheKeys() {
    try {
      return _GM_listValues().filter((key) => key.startsWith(CACHE_PREFIX));
    } catch (error) {
      console.warn("[Letterboxd Plus] Failed to list cache entries.", error);
      return [];
    }
  }
  function entryBytes(key, entry) {
    try {
      return new TextEncoder().encode(JSON.stringify({ [key]: entry })).byteLength;
    } catch (e) {
      return 0;
    }
  }
  function logicalKeyFromStorage(storageKeyValue) {
    return String(storageKeyValue || "").startsWith(CACHE_PREFIX) ? storageKeyValue.slice(CACHE_PREFIX.length) : String(storageKeyValue || "");
  }
  function classifyCacheKey(logicalKey) {
    const key = String(logicalKey || "");
    if (key.startsWith("film:mini:v2:")) return "film";
    if (key.startsWith("user:mini:v1:")) return "user";
    if (key.startsWith("person:mini:v1:") || key.startsWith("person:mini:v2:")) {
      return "person";
    }
    if (key.startsWith("rt:")) return "rt";
    if (key.startsWith("metacritic:")) return "metacritic";
    if (key.startsWith("gtx:")) return "gtx";
    return null;
  }
  function emptyTypeStats() {
    return {
      count: 0,
      bytes: 0,
      expiredCount: 0,
      expiredBytes: 0,
      activeCount: 0,
      activeBytes: 0
    };
  }
  function filmTitleMap(entries) {
    var _a, _b, _c, _d;
    const byTmdb = /* @__PURE__ */ new Map();
    const bySlug = /* @__PURE__ */ new Map();
    for (const entry of entries) {
      if (entry.type !== "film") continue;
      const title = String(((_a = entry.value) == null ? void 0 : _a.title) || "").trim();
      if (!title) continue;
      const year = ((_b = entry.value) == null ? void 0 : _b.year) ? ` (${entry.value.year})` : "";
      const label = `${title}${year}`;
      if ((_c = entry.value) == null ? void 0 : _c.tmdbId) byTmdb.set(String(entry.value.tmdbId), label);
      if ((_d = entry.value) == null ? void 0 : _d.slug) bySlug.set(String(entry.value.slug).toLowerCase(), label);
    }
    return { byTmdb, bySlug };
  }
  function labelForEntry(type, logicalKey, value, titles) {
    if (type === "film") {
      const title = String((value == null ? void 0 : value.title) || "").trim();
      if (title) {
        return (value == null ? void 0 : value.year) ? `${title} (${value.year})` : title;
      }
      const slug = logicalKey.replace(/^film:mini:v2:/, "");
      return slug || logicalKey;
    }
    if (type === "user") {
      const displayName = String((value == null ? void 0 : value.displayName) || "").trim();
      const username = String((value == null ? void 0 : value.username) || "").trim() || logicalKey.replace(/^user:mini:v1:/, "");
      if (displayName && username && displayName.toLowerCase() !== username) {
        return `${displayName} (@${username})`;
      }
      return displayName || username || logicalKey;
    }
    if (type === "person") {
      const name = String((value == null ? void 0 : value.name) || "").trim();
      return name || logicalKey.replace(/^person:mini:v\d+:/, "");
    }
    const idMatch = logicalKey.match(/^(?:rt|metacritic):tmdb:(\d+)$/i);
    if (idMatch) {
      return titles.byTmdb.get(idMatch[1]) || `TMDB ${idMatch[1]}`;
    }
    const slugMatch = logicalKey.match(/^(?:rt|metacritic):slug:(.+)$/i);
    if (slugMatch) {
      const slug = slugMatch[1].toLowerCase();
      return titles.bySlug.get(slug) || slug;
    }
    const gtxMatch = logicalKey.match(/^gtx:([a-z]{2}):(.+)$/i);
    if (gtxMatch) {
      return `${gtxMatch[1].toUpperCase()} · ${gtxMatch[2]}`;
    }
    return logicalKey;
  }
  function readCache(key, maxAgeMs) {
    if (maxAgeMs <= 0) return null;
    const keyInStorage = storageKey(key);
    try {
      const cached = _GM_getValue(keyInStorage, null);
      if (!cached) return null;
      if (Date.now() - Number(cached.savedAt || 0) > maxAgeMs) {
        _GM_deleteValue(keyInStorage);
        return null;
      }
      return cached.value || null;
    } catch (e) {
      return null;
    }
  }
  function writeCache(key, value) {
    try {
      _GM_setValue(storageKey(key), { savedAt: Date.now(), value });
    } catch (error) {
      console.warn("[Letterboxd Plus] Failed to cache external rating.", error);
    }
  }
  function listCacheEntries(cacheHours) {
    const maxAgeMs = Math.max(0, Number(cacheHours) || 0) * 60 * 60 * 1e3;
    const now = Date.now();
    const raw = [];
    for (const fullKey of cacheKeys()) {
      try {
        const entry = _GM_getValue(fullKey, null);
        if (!entry) continue;
        const logicalKey = logicalKeyFromStorage(fullKey);
        const type = classifyCacheKey(logicalKey);
        if (!type) continue;
        const bytes = entryBytes(fullKey, entry);
        const savedAt = Number(entry.savedAt || 0);
        const expired = maxAgeMs <= 0 || now - savedAt > maxAgeMs;
        raw.push({
          storageKey: fullKey,
          logicalKey,
          type,
          savedAt,
          expired,
          bytes,
          value: entry.value || null
        });
      } catch (error) {
        console.warn("[Letterboxd Plus] Failed to inspect cache entry.", {
          key: fullKey,
          error
        });
      }
    }
    const titles = filmTitleMap(raw);
    return raw.map((entry) => ({
      ...entry,
      label: labelForEntry(entry.type, entry.logicalKey, entry.value, titles)
    })).sort((a, b) => {
      if (a.type !== b.type) {
        return CACHE_TYPES.indexOf(a.type) - CACHE_TYPES.indexOf(b.type);
      }
      return b.savedAt - a.savedAt;
    });
  }
  function getCacheStatsByType(cacheHours) {
    const entries = listCacheEntries(cacheHours);
    const byType = {
      film: emptyTypeStats(),
      user: emptyTypeStats(),
      person: emptyTypeStats(),
      rt: emptyTypeStats(),
      metacritic: emptyTypeStats(),
      gtx: emptyTypeStats()
    };
    for (const entry of entries) {
      const bucket = byType[entry.type];
      if (!bucket) continue;
      bucket.count += 1;
      bucket.bytes += entry.bytes;
      if (entry.expired) {
        bucket.expiredCount += 1;
        bucket.expiredBytes += entry.bytes;
      } else {
        bucket.activeCount += 1;
        bucket.activeBytes += entry.bytes;
      }
    }
    let usedBytes = 0;
    let activeCount = 0;
    let expiredCount = 0;
    for (const type of CACHE_TYPES) {
      usedBytes += byType[type].bytes;
      activeCount += byType[type].activeCount;
      expiredCount += byType[type].expiredCount;
    }
    return {
      byType,
      entries,
      activeCount,
      expiredCount,
      totalCount: entries.length,
      usedBytes,
      limitBytes: CACHE_SOFT_LIMIT_BYTES,
      fillPercent: Math.min(
        100,
        Math.round(usedBytes / CACHE_SOFT_LIMIT_BYTES * 100)
      )
    };
  }
  function clearCacheByType(type) {
    const target = String(type || "");
    if (!CACHE_TYPES.includes(target)) return 0;
    let removed = 0;
    for (const fullKey of cacheKeys()) {
      const logicalKey = logicalKeyFromStorage(fullKey);
      if (classifyCacheKey(logicalKey) !== target) continue;
      try {
        _GM_deleteValue(fullKey);
        removed += 1;
      } catch (error) {
        console.warn("[Letterboxd Plus] Failed to delete cache entry.", {
          key: fullKey,
          error
        });
      }
    }
    return removed;
  }
  function clearCache() {
    const keys = cacheKeys();
    for (const key of keys) {
      try {
        _GM_deleteValue(key);
      } catch (error) {
        console.warn("[Letterboxd Plus] Failed to delete cache entry.", {
          key,
          error
        });
      }
    }
    return keys.length;
  }
  function formatCacheBytes(value) {
    const bytes = Math.max(0, Number(value) || 0);
    if (bytes < 1024) return `${Math.round(bytes)} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }
  function formatCacheAge(savedAt, now = Date.now()) {
    const ageMs = Math.max(0, now - Number(savedAt || 0));
    const mins = Math.floor(ageMs / 6e4);
    if (mins < 1) return "<1m";
    if (mins < 60) return `${mins}m`;
    const hours = Math.floor(mins / 60);
    if (hours < 48) return `${hours}h`;
    return `${Math.floor(hours / 24)}d`;
  }
  const DESC_MAX = 180;
  const TAGLINE_MAX = 120;
  const DIRECTORS_MAX = 4;
  const GENRES_MAX = 8;
  const CAST_MAX = 4;
  const USER_STATE_TTL_MS = 5 * 60 * 1e3;
  const inFlight$2 = /* @__PURE__ */ new Map();
  const userStateCache = /* @__PURE__ */ new Map();
  const userStateInFlight = /* @__PURE__ */ new Map();
  function filmMiniCacheKey(slug) {
    return `film:mini:v2:${String(slug || "").trim().toLowerCase()}`;
  }
  function peekCachedFilmMiniProfile(slug, cacheHours) {
    const key = String(slug || "").trim().toLowerCase();
    if (!key) return null;
    const cached = readCache(
      filmMiniCacheKey(key),
      Math.max(0, Number(cacheHours) || 0) * 60 * 60 * 1e3
    );
    return (cached == null ? void 0 : cached.slug) ? cached : null;
  }
  function peekCachedUserState(slug) {
    const key = String(slug || "").trim().toLowerCase();
    if (!key) return null;
    const entry = userStateCache.get(key);
    if (!entry) return null;
    if (Date.now() - entry.at > USER_STATE_TTL_MS) {
      userStateCache.delete(key);
      return null;
    }
    return entry.user;
  }
  function rememberUserState(slug, user) {
    const key = String(slug || "").trim().toLowerCase();
    if (!key || !user) return;
    userStateCache.set(key, { at: Date.now(), user });
  }
  function textOf$2(el) {
    return ((el == null ? void 0 : el.textContent) || "").replace(/\s+/g, " ").trim();
  }
  function absUrl$1(url, base = window.location.origin) {
    const raw = String(url || "").trim();
    if (!raw || raw.startsWith("data:")) return "";
    try {
      return new URL(raw, base).href;
    } catch (e) {
      return "";
    }
  }
  function truncateText$1(value, max = DESC_MAX) {
    const text = String(value || "").replace(/\s+/g, " ").trim();
    if (!text) return "";
    if (text.length <= max) return text;
    return `${text.slice(0, max - 1).trimEnd()}…`;
  }
  function parseCompactCount$1(raw) {
    const text = String(raw || "").replace(/&nbsp;/gi, " ").replace(/\s+/g, " ").trim();
    if (!text) return null;
    const match = text.replace(/,/g, "").match(/([\d.]+)\s*([KMB])?/i);
    if (!match) return null;
    const base = Number(match[1]);
    if (!Number.isFinite(base)) return null;
    const suffix = (match[2] || "").toUpperCase();
    const mult = suffix === "B" ? 1e9 : suffix === "M" ? 1e6 : suffix === "K" ? 1e3 : 1;
    return Math.round(base * mult);
  }
  function readJsonLd(doc) {
    var _a;
    for (const script of doc.querySelectorAll(
      'script[type="application/ld+json"]'
    )) {
      try {
        const raw = (_a = script.textContent) == null ? void 0 : _a.replace(/^\s*\/\*\s*<!\[CDATA\[\s*/, "").replace(/\s*\]\]>\s*\*\/\s*$/, "").replace(/^\s*\*\/\s*/, "").trim();
        if (!raw) continue;
        const data = JSON.parse(raw);
        if ((data == null ? void 0 : data["@type"]) === "Movie") return data;
        if (Array.isArray(data)) {
          const movie = data.find((item) => (item == null ? void 0 : item["@type"]) === "Movie");
          if (movie) return movie;
        }
      } catch (e) {
      }
    }
    return null;
  }
  function parseTitle(doc, jsonLd) {
    var _a, _b;
    const masthead = textOf$2(
      doc.querySelector(
        "section.production-masthead h1.headline-1 .name, section.production-masthead h1.headline-1"
      )
    ).replace(/\s+\(\d{4}\)\s*$/, "");
    if (masthead) return masthead;
    const fromMeta = ((_b = (_a = doc.querySelector('meta[name="production:name"]')) == null ? void 0 : _a.content) == null ? void 0 : _b.trim()) || "";
    if (fromMeta) return fromMeta;
    if (jsonLd == null ? void 0 : jsonLd.name) return String(jsonLd.name).trim();
    return "";
  }
  function parseYear(doc, jsonLd) {
    var _a;
    const releaseYear = textOf$2(
      doc.querySelector(
        'section.production-masthead .releasedate a[href*="/films/year/"]'
      )
    );
    if (/^(19|20)\d{2}$/.test(releaseYear)) return releaseYear;
    const titleAndYear = ((_a = doc.querySelector('meta[name="production:name-and-year"]')) == null ? void 0 : _a.content) || "";
    const yearMatch = titleAndYear.match(/\((\d{4})\)\s*$/);
    if (yearMatch) return yearMatch[1];
    if ((jsonLd == null ? void 0 : jsonLd.datePublished) || (jsonLd == null ? void 0 : jsonLd.dateCreated)) {
      const match = String(
        jsonLd.datePublished || jsonLd.dateCreated
      ).match(/\b(19|20)\d{2}\b/);
      if (match) return match[0];
    }
    return "";
  }
  function parsePosterUrl(doc, jsonLd) {
    var _a;
    const posterImg = doc.querySelector("#js-poster-col img.image[src]") || doc.querySelector(".poster.film-poster img[src]");
    const src = (posterImg == null ? void 0 : posterImg.getAttribute("src")) || (posterImg == null ? void 0 : posterImg.getAttribute("data-src")) || "";
    if (src && !/empty-poster/i.test(src)) return absUrl$1(src);
    if (jsonLd == null ? void 0 : jsonLd.image) {
      const image = Array.isArray(jsonLd.image) ? jsonLd.image[0] : jsonLd.image;
      const href = absUrl$1(typeof image === "string" ? image : (image == null ? void 0 : image.url) || "");
      if (href) return href;
    }
    return absUrl$1(
      ((_a = doc.querySelector('meta[property="og:image"]')) == null ? void 0 : _a.getAttribute("content")) || ""
    );
  }
  function clampRating(value) {
    const n = Number(value);
    if (!Number.isFinite(n) || n <= 0) return null;
    return Math.max(0, Math.min(5, Math.round(n * 100) / 100));
  }
  function communityRatingRoot(doc) {
    return doc.querySelector(
      "aside.sidebar section.ratings-histogram-chart:not(.ratings-extras)"
    ) || doc.querySelector(
      "aside.sidebar section.ratings-histogram-chart:not(.imdb-ratings):not(.tomato-ratings):not(.cinemascore)"
    ) || doc.querySelector("aside.sidebar section.ratings-histogram-chart");
  }
  function parseRatingFromHistogram(doc) {
    const root = communityRatingRoot(doc);
    const el = (root == null ? void 0 : root.querySelector("a.averagerating")) || doc.querySelector("a.averagerating");
    if (!el) return { rating: null, ratingCount: null };
    const tip = el.getAttribute("data-original-title") || el.getAttribute("title") || "";
    const tipMatch = tip.match(
      /(?:weighted\s+)?average\s+of\s+([\d.]+)\s+based\s+on\s+([\d,.\s]+)\s*ratings/i
    );
    let rating = tipMatch ? Number(tipMatch[1]) : null;
    let ratingCount = tipMatch ? Number(String(tipMatch[2]).replace(/[,\s]/g, "")) : null;
    if (!Number.isFinite(rating) || rating <= 0) {
      const textMatch = textOf$2(el).match(/([\d]+(?:[.,]\d+)?)/);
      if (textMatch) {
        rating = Number(String(textMatch[1]).replace(",", "."));
      }
    }
    return {
      rating: clampRating(rating),
      ratingCount: Number.isFinite(ratingCount) && ratingCount > 0 ? Math.round(ratingCount) : null
    };
  }
  function parseRatingFromMeta(doc) {
    var _a;
    const twitter = ((_a = doc.querySelector('meta[name="twitter:data2"]')) == null ? void 0 : _a.getAttribute("content")) || "";
    const match = twitter.match(/([\d.]+)\s*out\s*of\s*5/i);
    return clampRating(match ? match[1] : null);
  }
  function parseRating$1(doc, jsonLd) {
    var _a;
    const fromHistogram = parseRatingFromHistogram(doc).rating;
    if (fromHistogram != null) return fromHistogram;
    const fromMeta = parseRatingFromMeta(doc);
    if (fromMeta != null) return fromMeta;
    return clampRating((_a = jsonLd == null ? void 0 : jsonLd.aggregateRating) == null ? void 0 : _a.ratingValue);
  }
  function parseRatingCount(doc, jsonLd) {
    var _a;
    const fromHistogram = parseRatingFromHistogram(doc).ratingCount;
    if (fromHistogram != null) return fromHistogram;
    const value = Number((_a = jsonLd == null ? void 0 : jsonLd.aggregateRating) == null ? void 0 : _a.ratingCount);
    if (Number.isFinite(value) && value > 0) return Math.round(value);
    return null;
  }
  function parseRuntimeMins(jsonLd) {
    const duration = String((jsonLd == null ? void 0 : jsonLd.duration) || "").trim();
    if (!duration) return null;
    const match = duration.match(
      /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/i
    );
    if (!match) return null;
    const hours = Number(match[1] || 0);
    const mins = Number(match[2] || 0);
    const secs = Number(match[3] || 0);
    const total = hours * 60 + mins + (secs >= 30 ? 1 : 0);
    return total > 0 ? total : null;
  }
  function parseTagline(doc) {
    const el = doc.querySelector(
      ".production-synopsis h4.tagline, h4.tagline"
    );
    return truncateText$1(textOf$2(el), TAGLINE_MAX);
  }
  function parseDirectors(doc, jsonLd) {
    var _a;
    const out = [];
    const seen = /* @__PURE__ */ new Set();
    const push = (name, href = "") => {
      const label = String(name || "").replace(/\s+/g, " ").trim();
      if (!label) return;
      const key = label.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      out.push({ name: label, href: absUrl$1(href) || href || "" });
    };
    for (const anchor of doc.querySelectorAll(
      'section.production-masthead .contributorlist a[href*="/director/"], .production-masthead .contributorlist a[href*="/director/"]'
    )) {
      push(textOf$2(anchor), anchor.getAttribute("href") || "");
      if (out.length >= DIRECTORS_MAX) return out;
    }
    if (out.length) return out;
    if (Array.isArray(jsonLd == null ? void 0 : jsonLd.director)) {
      for (const director of jsonLd.director) {
        push(director == null ? void 0 : director.name, (director == null ? void 0 : director.sameAs) || "");
        if (out.length >= DIRECTORS_MAX) return out;
      }
    } else if ((_a = jsonLd == null ? void 0 : jsonLd.director) == null ? void 0 : _a.name) {
      push(jsonLd.director.name, jsonLd.director.sameAs || "");
    }
    return out;
  }
  function parseGenres(doc, jsonLd) {
    const out = [];
    const seen = /* @__PURE__ */ new Set();
    const push = (label) => {
      const name = String(label || "").replace(/\s+/g, " ").trim();
      if (!name) return;
      const key = name.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      out.push(name);
    };
    const root = doc.querySelector("#tab-panel-genres .text-sluglist") || doc.querySelector("#tab-panel-genres");
    if (root) {
      for (const anchor of root.querySelectorAll('a[href*="/films/genre/"]')) {
        push(textOf$2(anchor));
        if (out.length >= GENRES_MAX) return out;
      }
    }
    if (out.length) return out;
    const genres = Array.isArray(jsonLd == null ? void 0 : jsonLd.genre) ? jsonLd.genre : (jsonLd == null ? void 0 : jsonLd.genre) ? [jsonLd.genre] : [];
    for (const genre of genres) {
      push(genre);
      if (out.length >= GENRES_MAX) break;
    }
    return out;
  }
  function parseCast(doc, jsonLd) {
    const out = [];
    const seen = /* @__PURE__ */ new Set();
    const push = (name, href = "", role = "") => {
      const label = String(name || "").replace(/\s+/g, " ").trim();
      if (!label) return;
      const key = label.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      out.push({
        name: label,
        href: absUrl$1(href) || href || "",
        role: String(role || "").replace(/\s+/g, " ").trim()
      });
    };
    const roots = [
      doc.querySelector("#tab-panel-cast .cast-list"),
      doc.querySelector("#tab-panel-cast .text-sluglist"),
      doc.querySelector("#cast-overflow"),
      doc.querySelector("#tab-panel-cast")
    ].filter(Boolean);
    for (const root of roots) {
      for (const anchor of root.querySelectorAll('a.text-slug[href*="/actor/"], a[href*="/actor/"]')) {
        const name = anchor.getAttribute("data-lbp-cast-name") || textOf$2(anchor.querySelector("strong")) || textOf$2(anchor);
        const role = anchor.getAttribute("data-original-title") || anchor.getAttribute("title") || textOf$2(anchor.querySelector("small")) || "";
        push(name, anchor.getAttribute("href") || "", role);
        if (out.length >= CAST_MAX) return out;
      }
    }
    if (out.length) return out;
    const actors = Array.isArray(jsonLd == null ? void 0 : jsonLd.actor) ? jsonLd.actor : (jsonLd == null ? void 0 : jsonLd.actor) ? [jsonLd.actor] : [];
    for (const actor of actors) {
      push(actor == null ? void 0 : actor.name, (actor == null ? void 0 : actor.sameAs) || "", "");
      if (out.length >= CAST_MAX) break;
    }
    return out;
  }
  function parseDescription(doc, jsonLd) {
    var _a, _b;
    const truncate = doc.querySelector(".truncate[data-truncate] p, .truncate p");
    const fromDom = truncateText$1(textOf$2(truncate));
    if (fromDom) return fromDom;
    const fromMeta = ((_a = doc.querySelector('meta[name="description"]')) == null ? void 0 : _a.getAttribute("content")) || ((_b = doc.querySelector('meta[property="og:description"]')) == null ? void 0 : _b.getAttribute("content")) || "";
    const metaText = truncateText$1(fromMeta);
    if (metaText) return metaText;
    return truncateText$1((jsonLd == null ? void 0 : jsonLd.description) || "");
  }
  function parseStatValue(el) {
    var _a;
    if (!el) return null;
    return parseCompactCount$1(el.getAttribute("aria-label")) || parseCompactCount$1(
      (_a = el.querySelector("a.tooltip")) == null ? void 0 : _a.getAttribute("data-original-title")
    ) || parseCompactCount$1(textOf$2(el.querySelector(".label"))) || null;
  }
  function parseStatHref(el) {
    var _a;
    const href = ((_a = el == null ? void 0 : el.querySelector("a[href]")) == null ? void 0 : _a.getAttribute("href")) || "";
    return href ? absUrl$1(href) : "";
  }
  function parseStats$1(doc) {
    const list = doc.querySelector("#js-poster-col .production-statistic-list") || doc.querySelector(".production-statistic-list");
    const scope = list || doc;
    const watchesEl = scope.querySelector(".production-statistic.-watches");
    const listsEl = scope.querySelector(".production-statistic.-lists");
    const likesEl = scope.querySelector(".production-statistic.-likes");
    const topFilmsEl = scope.querySelector(".production-statistic.-topFilms");
    const watches = parseStatValue(watchesEl);
    const lists = parseStatValue(listsEl);
    const likes = parseStatValue(likesEl);
    const topRank = parseCompactCount$1(textOf$2(topFilmsEl == null ? void 0 : topFilmsEl.querySelector(".label"))) || parseStatValue(topFilmsEl);
    if (watches == null && lists == null && likes == null && topRank == null) {
      return null;
    }
    return {
      watches,
      lists,
      likes,
      topRank,
      watchesUrl: parseStatHref(watchesEl),
      listsUrl: parseStatHref(listsEl),
      likesUrl: parseStatHref(likesEl),
      topFilmsUrl: parseStatHref(topFilmsEl)
    };
  }
  function parseUserRating(root) {
    if (!root) return null;
    const selected = root.querySelectorAll(
      '[data-component-class="InstantRatingInput"] label[data-state="selected"], [data-component-class="InstantRatingInput"] [class*="star-trigger"][data-state="selected"]'
    );
    let maxStars = 0;
    for (const label of selected) {
      const aria = label.getAttribute("aria-label") || "";
      const ariaMatch = aria.match(/([\d.]+)\s*Stars?/i);
      if (ariaMatch) {
        const stars = Number(ariaMatch[1]);
        if (Number.isFinite(stars) && stars > maxStars) maxStars = stars;
        continue;
      }
      const forId = label.getAttribute("for");
      let input = null;
      if (forId) {
        try {
          input = root.querySelector(`#${CSS.escape(forId)}`);
        } catch (e) {
          input = null;
        }
      }
      if (!input) input = label.previousElementSibling;
      const half = Number(input == null ? void 0 : input.value);
      if (Number.isFinite(half) && half > 0) {
        const stars = half / 2;
        if (stars > maxStars) maxStars = stars;
      }
    }
    if (maxStars > 0) return maxStars;
    const checked = root.querySelector(
      '[data-component-class="InstantRatingInput"] input[type="radio"]:checked'
    );
    const checkedHalf = Number(checked == null ? void 0 : checked.value);
    if (Number.isFinite(checkedHalf) && checkedHalf > 0) {
      return checkedHalf / 2;
    }
    return null;
  }
  function findUserActionsRoot(doc) {
    return doc.querySelector(
      "#userpanel.actions-panel, #userpanel, ul.js-actions-panel, .js-actions-panel, .actions-panel"
    ) || doc;
  }
  function hasUserActionSignals(root) {
    return Boolean(
      root.querySelector(
        '[data-component-class="WatchLink"], [data-component-class="LikeComponent"], [data-component-class="InstantRatingInput"], [data-component-class="Watchlist"], [data-component-class="MemberActivity"]'
      )
    );
  }
  function parseUserStateFromDoc(doc, slugHint = "") {
    var _a, _b, _c, _d;
    if (!doc) return null;
    const root = findUserActionsRoot(doc);
    if (!hasUserActionSignals(root) && root === doc) {
      if (!hasUserActionSignals(doc)) return null;
    }
    const searchRoot = hasUserActionSignals(root) ? root : doc;
    const watchEl = searchRoot.querySelector(
      '[data-component-class="WatchLink"][data-is-watched]'
    ) || searchRoot.querySelector('[data-component-class="WatchLink"]');
    const likeEl = searchRoot.querySelector(
      '[data-component-class="LikeComponent"][data-is-liked]'
    ) || searchRoot.querySelector('[data-component-class="LikeComponent"]');
    const watchedAttr = watchEl == null ? void 0 : watchEl.getAttribute("data-is-watched");
    const likedAttr = likeEl == null ? void 0 : likeEl.getAttribute("data-is-liked");
    const watchOn = Boolean(
      searchRoot.querySelector(".action.-watch.-on, .watch-link .action.-on")
    );
    const likeOn = Boolean(
      searchRoot.querySelector(".action.-like.-on, .like-link .action.-on")
    );
    const hasWatchSignal = watchedAttr === "true" || watchedAttr === "false" || watchOn;
    const hasLikeSignal = likedAttr === "true" || likedAttr === "false" || likeOn;
    const watchedState = !hasWatchSignal ? null : watchedAttr === "false" ? false : watchedAttr === "true" ? true : watchOn;
    const likedState = !hasLikeSignal ? null : likedAttr === "false" ? false : likedAttr === "true" ? true : likeOn;
    const addWatchlist = searchRoot.querySelector(
      ".add-to-watchlist, a.action.-watchlist.add-to-watchlist"
    );
    const removeWatchlist = searchRoot.querySelector(
      ".remove-from-watchlist, a.action.-watchlist.remove-from-watchlist, .action.-watchlist.-on"
    );
    let inWatchlist = null;
    if (removeWatchlist) inWatchlist = true;
    else if (addWatchlist) inWatchlist = false;
    const activityEl = searchRoot.querySelector(
      '[data-component-class="MemberActivity"]'
    );
    const activity = (activityEl == null ? void 0 : activityEl.getAttribute("data-members-activity-page-url")) || "";
    const username = (activityEl == null ? void 0 : activityEl.getAttribute("data-member-username")) || "";
    const rating = parseUserRating(searchRoot);
    const slug = String(slugHint || "").trim().toLowerCase() || ((_d = (_c = (((_a = doc.querySelector('link[rel="canonical"]')) == null ? void 0 : _a.getAttribute("href")) || ((_b = doc.querySelector('meta[property="og:url"]')) == null ? void 0 : _b.getAttribute("content")) || "").match(/\/film\/([^/?#]+)/i)) == null ? void 0 : _c[1]) == null ? void 0 : _d.toLowerCase()) || "";
    if (!hasWatchSignal && !hasLikeSignal && rating == null && inWatchlist == null && !activity) {
      return null;
    }
    return {
      watched: watchedState,
      liked: likedState,
      inWatchlist,
      rating,
      activityUrl: absUrl$1(activity) || activity || "",
      username: String(username || "").trim(),
      logUrl: slug ? `/film/${encodeURIComponent(slug)}/` : ""
    };
  }
  function normalizeHalfOrStars(value) {
    const n = Number(value);
    if (!Number.isFinite(n) || n <= 0) return null;
    if (n > 5) return Math.max(0.5, Math.min(5, n / 2));
    return Math.max(0.5, Math.min(5, n));
  }
  function parseUserStateFromFilmJson(data, slugHint = "") {
    var _a, _b, _c;
    if (!data || typeof data !== "object") return null;
    const candidates = [
      data.relationship,
      data.memberRelationship,
      data.filmRelationship,
      data.memberFilmRelationship,
      data.viewing,
      data.entry,
      Array.isArray(data.entries) ? data.entries[0] : null,
      Array.isArray(data.viewings) ? data.viewings[0] : null,
      data
    ].filter(Boolean);
    let rating = null;
    let watched = null;
    let liked = null;
    let inWatchlist = null;
    for (const item of candidates) {
      if (rating == null) {
        rating = normalizeHalfOrStars(
          (_c = (_b = (_a = item.rating) != null ? _a : item.memberRating) != null ? _b : item.rate) != null ? _c : item.score
        );
      }
      if (watched == null && typeof item.watched === "boolean") {
        watched = item.watched;
      }
      if (liked == null && typeof item.liked === "boolean") {
        liked = item.liked;
      }
      if (inWatchlist == null && typeof item.inWatchlist === "boolean") {
        inWatchlist = item.inWatchlist;
      }
    }
    if (rating != null && watched == null) watched = true;
    if (rating == null && watched == null && liked == null && inWatchlist == null) {
      return null;
    }
    const slug = String(slugHint || "").trim().toLowerCase();
    return {
      watched,
      liked,
      inWatchlist,
      rating,
      activityUrl: "",
      username: "",
      logUrl: slug ? `/film/${encodeURIComponent(slug)}/` : ""
    };
  }
  function mergeUserStates(primary, secondary) {
    var _a, _b, _c, _d, _e, _f, _g, _h;
    if (!primary && !secondary) return null;
    if (!primary) return secondary;
    if (!secondary) return primary;
    return {
      watched: (_b = (_a = primary.watched) != null ? _a : secondary.watched) != null ? _b : null,
      liked: (_d = (_c = primary.liked) != null ? _c : secondary.liked) != null ? _d : null,
      inWatchlist: (_f = (_e = primary.inWatchlist) != null ? _e : secondary.inWatchlist) != null ? _f : null,
      rating: (_h = (_g = primary.rating) != null ? _g : secondary.rating) != null ? _h : null,
      activityUrl: primary.activityUrl || secondary.activityUrl || "",
      username: primary.username || secondary.username || "",
      logUrl: primary.logUrl || secondary.logUrl || ""
    };
  }
  function userStateNeedsJsonFallback(user) {
    if (!user) return true;
    return user.rating == null;
  }
  function parseTmdbId(doc) {
    var _a, _b;
    const raw = ((_a = doc.body) == null ? void 0 : _a.getAttribute("data-tmdb-id")) || ((_b = doc.querySelector("[data-tmdb-id]")) == null ? void 0 : _b.getAttribute("data-tmdb-id"));
    const id = Number(raw);
    return Number.isFinite(id) && id > 0 ? String(id) : null;
  }
  function resolveSlug(doc, slugHint) {
    var _a, _b, _c;
    const hint = String(slugHint || "").trim().toLowerCase();
    if (hint) return hint;
    const lazySlug = (_a = doc.querySelector("#js-poster-col [data-item-slug], [data-item-slug]")) == null ? void 0 : _a.getAttribute("data-item-slug");
    if (lazySlug) return String(lazySlug).trim().toLowerCase();
    const fromUrl = ((_b = doc.querySelector('meta[property="og:url"]')) == null ? void 0 : _b.getAttribute("content")) || ((_c = doc.querySelector('link[rel="canonical"]')) == null ? void 0 : _c.getAttribute("href")) || "";
    const match = fromUrl.match(/\/film\/([^/?#]+)/i);
    return match ? match[1].toLowerCase() : "";
  }
  function toPublicProfile(profile) {
    if (!profile) return null;
    const { user: _user, ...publicProfile } = profile;
    return publicProfile;
  }
  function parseFilmMiniProfileDoc(doc, slugHint = "") {
    if (!doc) return null;
    const jsonLd = readJsonLd(doc);
    const slug = resolveSlug(doc, slugHint);
    const title = parseTitle(doc, jsonLd) || (slug ? slug.replace(/-/g, " ") : "");
    if (!slug && !title) return null;
    if (!slug) return null;
    const user = parseUserStateFromDoc(doc, slug);
    if (user) rememberUserState(slug, user);
    return {
      slug,
      title,
      year: parseYear(doc, jsonLd),
      posterUrl: parsePosterUrl(doc, jsonLd),
      rating: parseRating$1(doc, jsonLd),
      ratingCount: parseRatingCount(doc, jsonLd),
      runtimeMins: parseRuntimeMins(jsonLd),
      tagline: parseTagline(doc),
      directors: parseDirectors(doc, jsonLd),
      cast: parseCast(doc, jsonLd),
      genres: parseGenres(doc, jsonLd),
      description: parseDescription(doc, jsonLd),
      stats: parseStats$1(doc),
      tmdbId: parseTmdbId(doc),
      filmUrl: `/film/${encodeURIComponent(slug)}/`,
      user: user || null
    };
  }
  function parseFilmMiniProfileHtml(html, slugHint = "") {
    const doc = new DOMParser().parseFromString(String(html || ""), "text/html");
    return parseFilmMiniProfileDoc(doc, slugHint);
  }
  async function requestFilmHtml(slug) {
    const url = new URL(
      `/film/${encodeURIComponent(slug)}/`,
      window.location.origin
    );
    const controller = new AbortController();
    const timeoutId = window.setTimeout(
      () => controller.abort(),
      REQUEST_TIMEOUT_MS
    );
    try {
      const response = await fetch(url.href, {
        cache: "default",
        credentials: "same-origin",
        headers: { Accept: "text/html,application/xhtml+xml" },
        signal: controller.signal
      });
      if (!response.ok) {
        throw new Error(`Letterboxd returned HTTP ${response.status}.`);
      }
      return await response.text();
    } finally {
      window.clearTimeout(timeoutId);
    }
  }
  async function requestFilmJson(slug) {
    const url = new URL(
      `/film/${encodeURIComponent(slug)}/json/`,
      window.location.origin
    );
    const controller = new AbortController();
    const timeoutId = window.setTimeout(
      () => controller.abort(),
      REQUEST_TIMEOUT_MS
    );
    try {
      const response = await fetch(url.href, {
        cache: "no-store",
        credentials: "same-origin",
        headers: { Accept: "application/json, text/javascript, */*;q=0.1" },
        signal: controller.signal
      });
      if (!response.ok) return null;
      const text = await response.text();
      if (!text) return null;
      try {
        return JSON.parse(text);
      } catch (e) {
        return null;
      }
    } catch (e) {
      return null;
    } finally {
      window.clearTimeout(timeoutId);
    }
  }
  async function fetchFilmMiniProfile(slug, cacheHours, { persistCache = true } = {}) {
    const key = String(slug || "").trim().toLowerCase();
    if (!key) return null;
    if (persistCache) {
      const cached = peekCachedFilmMiniProfile(key, cacheHours);
      if (cached) return cached;
    }
    if (inFlight$2.has(key)) return inFlight$2.get(key);
    const task = (async () => {
      const html = await requestFilmHtml(key);
      const profile = parseFilmMiniProfileHtml(html, key);
      if (!profile) return null;
      if (userStateNeedsJsonFallback(profile.user)) {
        const json = await requestFilmJson(key);
        const fromJson = parseUserStateFromFilmJson(json, key);
        const merged = mergeUserStates(profile.user, fromJson);
        if (merged) {
          profile.user = merged;
          rememberUserState(key, merged);
        }
      }
      const publicProfile = toPublicProfile(profile);
      if (persistCache) writeCache(filmMiniCacheKey(key), publicProfile);
      return publicProfile;
    })().catch((error) => {
      console.warn("[Letterboxd Plus] Failed to load film mini-profile.", {
        slug: key,
        error
      });
      return null;
    }).finally(() => {
      inFlight$2.delete(key);
    });
    inFlight$2.set(key, task);
    return task;
  }
  async function fetchFilmUserState(slug) {
    const key = String(slug || "").trim().toLowerCase();
    if (!key) return null;
    const cached = peekCachedUserState(key);
    if (cached && !userStateNeedsJsonFallback(cached)) return cached;
    if (inFlight$2.has(key)) {
      await inFlight$2.get(key);
      const fromProfile = peekCachedUserState(key);
      if (fromProfile && !userStateNeedsJsonFallback(fromProfile)) {
        return fromProfile;
      }
    }
    if (userStateInFlight.has(key)) return userStateInFlight.get(key);
    const task = (async () => {
      let fromHtml = cached || null;
      if (!fromHtml) {
        try {
          const html = await requestFilmHtml(key);
          const doc = new DOMParser().parseFromString(
            String(html || ""),
            "text/html"
          );
          fromHtml = parseUserStateFromDoc(doc, key);
        } catch (error) {
          console.warn("[Letterboxd Plus] Failed to parse film user HTML.", {
            slug: key,
            error
          });
        }
      }
      let fromJson = null;
      if (userStateNeedsJsonFallback(fromHtml)) {
        const json = await requestFilmJson(key);
        fromJson = parseUserStateFromFilmJson(json, key);
      }
      const user = mergeUserStates(fromHtml, fromJson);
      if (user) rememberUserState(key, user);
      return user;
    })().catch((error) => {
      console.warn("[Letterboxd Plus] Failed to load film user state.", {
        slug: key,
        error
      });
      return null;
    }).finally(() => {
      userStateInFlight.delete(key);
    });
    userStateInFlight.set(key, task);
    return task;
  }
  async function ensureFilmUserState(slug, { force = false } = {}) {
    const key = String(slug || "").trim().toLowerCase();
    if (!key) return null;
    if (force) {
      userStateCache.delete(key);
      return fetchFilmUserState(key);
    }
    const cached = peekCachedUserState(key);
    if (cached && !userStateNeedsJsonFallback(cached)) return cached;
    if (inFlight$2.has(key)) {
      await inFlight$2.get(key);
      const fromShared = peekCachedUserState(key);
      if (fromShared && !userStateNeedsJsonFallback(fromShared)) {
        return fromShared;
      }
    }
    return fetchFilmUserState(key);
  }
  function debounce(fn, waitMs) {
    let timer = 0;
    return (...args) => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => fn(...args), waitMs);
    };
  }
  const HOVER_ATTR$2 = "data-lbp-fmp-hover";
  const MARK_ATTR$2 = "data-lbp-fmp";
  const PRELOAD_ATTR$1 = "data-lbp-fmp-preload";
  const POPOVER_ID$2 = "lbp-film-mini-profile";
  const PAGE_POSTER_SELECTOR = '.react-component[data-component-class="LazyPoster"][data-item-slug], .film-poster';
  const UMP_POSTER_SELECTOR = "a.lbp-ump__poster:not(.is-skeleton)";
  const PMP_POSTER_SELECTOR = "a.lbp-pmp__poster:not(.is-skeleton)";
  const POSTER_SELECTOR$1 = `${PAGE_POSTER_SELECTOR}, ${UMP_POSTER_SELECTOR}, ${PMP_POSTER_SELECTOR}`;
  const FMP_SKIP = `#${POPOVER_ID$2}, .lbp-fmp, .lbp-settings-dock, #lbp-person-mini-profile, .lbp-pmp`;
  const UMP_POPOVER_SELECTOR = "#lbp-user-mini-profile, .lbp-ump";
  const PMP_POPOVER_SELECTOR = "#lbp-person-mini-profile, .lbp-pmp";
  function normalizeTitle(value) {
    return String(value || "").normalize("NFKD").replace(/[^\p{L}\p{N}]+/gu, " ").trim().toLowerCase();
  }
  const MOVIE_TYPE_ID = 2;
  const MAX_YEAR_DIFFERENCE = 1;
  function requestJson(url) {
    return new Promise((resolve, reject) => {
      _GM_xmlhttpRequest({
        method: "GET",
        url,
        timeout: REQUEST_TIMEOUT_MS,
        headers: {
          Accept: "application/json",
          Referer: `${METACRITIC_ORIGIN}/`
        },
        onload: (response) => {
          if (response.status < 200 || response.status >= 300) {
            reject(new Error(`Metacritic returned HTTP ${response.status}.`));
            return;
          }
          try {
            resolve(JSON.parse(response.responseText));
          } catch (e) {
            reject(new Error("Metacritic returned invalid JSON."));
          }
        },
        onerror: () => reject(new Error("Metacritic request failed.")),
        ontimeout: () => reject(new Error("Metacritic request timed out."))
      });
    });
  }
  function componentData(response, name) {
    var _a, _b;
    return (_b = (_a = response == null ? void 0 : response.components) == null ? void 0 : _a.find(
      (component) => {
        var _a2;
        return ((_a2 = component == null ? void 0 : component.meta) == null ? void 0 : _a2.componentName) === name;
      }
    )) == null ? void 0 : _b.data;
  }
  function findMovie(searchResponse, title, year) {
    var _a;
    const items = (_a = componentData(searchResponse, "search")) == null ? void 0 : _a.items;
    if (!Array.isArray(items)) return null;
    const expectedTitle = normalizeTitle(title);
    const candidates = items.filter(
      (item) => (item == null ? void 0 : item.typeId) === MOVIE_TYPE_ID && normalizeTitle(item.title) === expectedTitle && typeof item.slug === "string" && /^[a-z0-9][a-z0-9-]*$/.test(item.slug)
    ).map((item) => ({
      ...item,
      yearDifference: Number.isFinite(year) ? Math.abs(Number(item.premiereYear) - year) : 0
    })).filter(
      (item) => !Number.isFinite(year) || Number.isFinite(Number(item.premiereYear)) && item.yearDifference <= MAX_YEAR_DIFFERENCE
    ).sort((left, right) => left.yearDifference - right.yearDifference);
    return candidates[0] || null;
  }
  function parseScore(item) {
    const score2 = item == null ? void 0 : item.score;
    const numericScore = score2 === null || score2 === void 0 || score2 === "" ? null : Number(score2);
    return {
      score: Number.isFinite(numericScore) ? numericScore : null,
      count: Math.max(0, Number(item == null ? void 0 : item.reviewCount) || 0)
    };
  }
  function parseRating(detailResponse, movie) {
    var _a, _b, _c;
    const product = (_a = componentData(detailResponse, "product")) == null ? void 0 : _a.item;
    if (!product || product.slug !== movie.slug) return null;
    const critics = parseScore(
      (_b = componentData(detailResponse, "critic-score-summary")) == null ? void 0 : _b.item
    );
    const users = parseScore(
      (_c = componentData(detailResponse, "user-score-summary")) == null ? void 0 : _c.item
    );
    return {
      url: `${METACRITIC_ORIGIN}/movie/${movie.slug}/`,
      criticsScore: critics.score,
      criticsCount: critics.count,
      userScore: users.score,
      userCount: users.count
    };
  }
  async function getMetacriticRating({
    cacheHours,
    cacheEnabled = true,
    key,
    title,
    year
  }) {
    const cacheKey = `metacritic:${key}`;
    const persist = cacheEnabled !== false;
    if (persist) {
      const cached = readCache(cacheKey, cacheHours * 60 * 60 * 1e3);
      if (cached) return cached;
    }
    const searchUrl = `${METACRITIC_API_ORIGIN}/composer/metacritic/pages/search/${encodeURIComponent(title)}/web?mcoTypeId=${MOVIE_TYPE_ID}`;
    const searchResponse = await requestJson(searchUrl);
    const movie = findMovie(searchResponse, title, year);
    if (!movie) return null;
    const detailUrl = `${METACRITIC_API_ORIGIN}/composer/metacritic/pages/movies/${movie.slug}/web`;
    const detailResponse = await requestJson(detailUrl);
    const rating = parseRating(detailResponse, movie);
    if (rating && persist) writeCache(cacheKey, rating);
    return rating;
  }
  function requestText(url) {
    return new Promise((resolve, reject) => {
      _GM_xmlhttpRequest({
        method: "GET",
        url,
        timeout: REQUEST_TIMEOUT_MS,
        headers: {
          Accept: "text/html,application/xhtml+xml"
        },
        onload: (response) => {
          if (response.status >= 200 && response.status < 300) {
            resolve(response.responseText);
            return;
          }
          reject(new Error(`Rotten Tomatoes returned HTTP ${response.status}.`));
        },
        onerror: () => reject(new Error("Rotten Tomatoes request failed.")),
        ontimeout: () => reject(new Error("Rotten Tomatoes request timed out."))
      });
    });
  }
  function readCandidate(row) {
    var _a;
    const anchor = row.matches("a[href]") ? row : row.querySelector("a[href]");
    const title = row.getAttribute("title") || row.getAttribute("name") || ((_a = row.querySelector('[data-qa*="title"], [slot="title"]')) == null ? void 0 : _a.textContent) || (anchor == null ? void 0 : anchor.textContent) || "";
    const href = row.getAttribute("url") || (anchor == null ? void 0 : anchor.getAttribute("href")) || "";
    const year = Number(row.getAttribute("release-year"));
    return {
      row,
      title: title.trim(),
      normalizedTitle: normalizeTitle(title),
      year: Number.isFinite(year) ? year : null,
      href
    };
  }
  function findMovieUrl(html, title, year) {
    const document2 = new DOMParser().parseFromString(html, "text/html");
    const rows = [
      ...document2.querySelectorAll(
        'search-page-media-row, [tomatometer-score][release-year], [release-year] a[href*="/m/"]'
      )
    ];
    const candidates = rows.map((row) => readCandidate(row.closest("[release-year]") || row));
    const expectedTitle = normalizeTitle(title);
    const exact = candidates.find(
      (candidate) => candidate.year === year && candidate.normalizedTitle === expectedTitle
    );
    const sameYear = candidates.find((candidate) => candidate.year === year);
    const sameTitle = candidates.find(
      (candidate) => candidate.normalizedTitle === expectedTitle
    );
    const match = exact || sameYear || sameTitle || candidates[0];
    if (!(match == null ? void 0 : match.href)) return null;
    const movieUrl = new URL(match.href, ROTTEN_TOMATOES_ORIGIN);
    return movieUrl.origin === ROTTEN_TOMATOES_ORIGIN ? movieUrl.href : null;
  }
  function readScore(scoreGroup) {
    var _a;
    const raw = (_a = scoreGroup == null ? void 0 : scoreGroup.score) != null ? _a : scoreGroup == null ? void 0 : scoreGroup.scorePercent;
    if (raw == null || raw === "") return null;
    const value = Number(String(raw).replace("%", "").trim());
    return Number.isFinite(value) ? value : null;
  }
  function readCount(scoreGroup) {
    const direct = Number(
      (scoreGroup == null ? void 0 : scoreGroup.reviewCount) || (scoreGroup == null ? void 0 : scoreGroup.ratingCount) || 0
    );
    if (Number.isFinite(direct) && direct > 0) return direct;
    const banded = String((scoreGroup == null ? void 0 : scoreGroup.bandedRatingCount) || "").match(/[\d,]+/);
    return banded ? Number(banded[0].replace(/,/g, "")) || 0 : 0;
  }
  function parseScorecard(html, url) {
    var _a;
    const document2 = new DOMParser().parseFromString(html, "text/html");
    const raw = (_a = document2.querySelector("#media-scorecard-json")) == null ? void 0 : _a.textContent;
    if (!raw) return null;
    const scorecard = JSON.parse(raw);
    const critics = scorecard.criticsScore || {};
    const audience = scorecard.audienceScore || {};
    return {
      url,
      criticsScore: readScore(critics),
      audienceScore: readScore(audience),
      isCertifiedFresh: critics.certified === true,
      criticsCount: readCount(critics),
      audienceCount: readCount(audience)
    };
  }
  async function getRottenTomatoesRating({
    cacheHours,
    cacheEnabled = true,
    key,
    title,
    year
  }) {
    const cacheKey = `rt:${key}`;
    const persist = cacheEnabled !== false;
    if (persist) {
      const cached = readCache(cacheKey, cacheHours * 60 * 60 * 1e3);
      if (cached) return cached;
    }
    const query = encodeURIComponent(`${title} ${year || ""}`.trim());
    const searchHtml = await requestText(
      `${ROTTEN_TOMATOES_ORIGIN}/search?search=${query}`
    );
    const movieUrl = findMovieUrl(searchHtml, title, year);
    if (!movieUrl) return null;
    const movieHtml = await requestText(movieUrl);
    const rating = parseScorecard(movieHtml, movieUrl);
    if (rating && persist) writeCache(cacheKey, rating);
    return rating;
  }
  const DEFAULT_SETTINGS_FALLBACK$2 = {
    showFilmMiniProfile: true,
    fmpOpenMode: "hover",
    preloadFilmMiniProfile: false,
    showRottenTomatoes: true,
    showMetacritic: true,
    fmpShowCommunityRating: true,
    fmpShowUserStatus: true,
    fmpShowCast: true,
    fmpShowDirectors: true,
    fmpShowGenres: true,
    fmpShowTagline: true,
    fmpShowRuntime: true,
    fmpShowDescription: true,
    fmpShowStats: true,
    fmpShowLevels: true,
    fmpShowExternalScores: true,
    fmpShowQuickLinks: true,
    cacheHours: 24
  };
  const state$3 = {
    settingsRef: null,
    bound: false,
    openTimer: 0,
    closeTimer: 0,
    leaveTimer: 0,
    leaveHandler: null,
    activePoster: null,
    activeSlug: "",
    popoverEl: null,
    fetchSeq: 0,
    inFlightFetches: 0,
    fetchQueue: [],
    preloadObserver: null,
    preloadQueued: /* @__PURE__ */ new Set(),
    profileFetches: /* @__PURE__ */ new Map(),
    enrichFetches: /* @__PURE__ */ new Map(),
    userStateFetches: /* @__PURE__ */ new Map()
  };
  function currentSettings$2() {
    return state$3.settingsRef || DEFAULT_SETTINGS_FALLBACK$2;
  }
  function setSettingsRef$2(settings2) {
    state$3.settingsRef = settings2 || currentSettings$2();
  }
  function enqueueFetch$1(fn) {
    return new Promise((resolve) => {
      const run = async () => {
        state$3.inFlightFetches += 1;
        try {
          resolve(await fn());
        } finally {
          state$3.inFlightFetches -= 1;
          const next = state$3.fetchQueue.shift();
          if (next) next();
        }
      };
      if (state$3.inFlightFetches < FILM_FETCH_CONCURRENCY) run();
      else state$3.fetchQueue.push(run);
    });
  }
  function ensureProfileFetch$1(slug) {
    const key = String(slug || "").trim().toLowerCase();
    if (!key) return Promise.resolve(null);
    const settings2 = currentSettings$2();
    const persistCache = settings2.cacheFilmMiniProfile !== false;
    if (persistCache) {
      const cached = peekCachedFilmMiniProfile(key, settings2.cacheHours);
      if (cached) return Promise.resolve(cached);
    }
    let pending = state$3.profileFetches.get(key);
    if (pending) return pending;
    pending = enqueueFetch$1(
      () => fetchFilmMiniProfile(key, settings2.cacheHours, { persistCache })
    ).finally(() => {
      state$3.profileFetches.delete(key);
    });
    state$3.profileFetches.set(key, pending);
    return pending;
  }
  function ensureUserStateFetch(slug) {
    const key = String(slug || "").trim().toLowerCase();
    if (!key) return Promise.resolve(null);
    if (currentSettings$2().fmpShowUserStatus === false) {
      return Promise.resolve(null);
    }
    const cached = peekCachedUserState(key);
    if ((cached == null ? void 0 : cached.rating) != null) return Promise.resolve(cached);
    let pending = state$3.userStateFetches.get(key);
    if (pending) return pending;
    pending = (async () => {
      const profilePending = state$3.profileFetches.get(key);
      if (profilePending) {
        await profilePending;
        const fromShared = peekCachedUserState(key);
        if ((fromShared == null ? void 0 : fromShared.rating) != null) return fromShared;
        if (fromShared && fromShared.watched != null) return fromShared;
      } else if (!peekCachedFilmMiniProfile(key, currentSettings$2().cacheHours)) {
        await ensureProfileFetch$1(key);
        const fromProfile = peekCachedUserState(key);
        if ((fromProfile == null ? void 0 : fromProfile.rating) != null) return fromProfile;
        if (fromProfile && fromProfile.watched != null) return fromProfile;
      }
      return enqueueFetch$1(() => ensureFilmUserState(key));
    })().finally(() => {
      state$3.userStateFetches.delete(key);
    });
    state$3.userStateFetches.set(key, pending);
    return pending;
  }
  function ensureScoreEnrich({ slug, title, year, tmdbId }) {
    const settings2 = currentSettings$2();
    if (settings2.fmpShowExternalScores === false) {
      return Promise.resolve({ rt: null, mc: null });
    }
    const wantsRt = settings2.showRottenTomatoes !== false;
    const wantsMc = settings2.showMetacritic !== false;
    if (!wantsRt && !wantsMc) {
      return Promise.resolve({ rt: null, mc: null });
    }
    const mapKey = String(slug || "").trim().toLowerCase();
    if (!mapKey) return Promise.resolve({ rt: null, mc: null });
    let pending = state$3.enrichFetches.get(mapKey);
    if (pending) return pending;
    pending = (async () => {
      const filmTitle = String(title || "").trim();
      if (!filmTitle) return { rt: null, mc: null };
      const key = tmdbId ? `tmdb:${tmdbId}` : `slug:${mapKey}`;
      const payload = {
        cacheHours: settings2.cacheHours,
        key,
        title: filmTitle,
        year: Number.isFinite(year) ? year : year ? Number(year) : null
      };
      const [rt, mc] = await Promise.all([
        wantsRt ? getRottenTomatoesRating({
          ...payload,
          cacheEnabled: settings2.cacheRottenTomatoes !== false
        }).catch(() => null) : Promise.resolve(null),
        wantsMc ? getMetacriticRating({
          ...payload,
          cacheEnabled: settings2.cacheMetacritic !== false
        }).catch(() => null) : Promise.resolve(null)
      ]);
      return { rt, mc };
    })().finally(() => {
      state$3.enrichFetches.delete(mapKey);
    });
    state$3.enrichFetches.set(mapKey, pending);
    return pending;
  }
  let onPopoverLeave$2 = null;
  let onPopoverEnter$1 = null;
  function setPopoverLeaveHandler$2(handler) {
    onPopoverLeave$2 = handler;
  }
  function setPopoverEnterHandler$1(handler) {
    onPopoverEnter$1 = handler;
  }
  function activePosterParent() {
    var _a, _b, _c;
    if (!((_a = state$3.popoverEl) == null ? void 0 : _a.classList.contains("is-open"))) return "";
    const poster = state$3.activePoster;
    if (!poster || !document.contains(poster)) return "";
    if ((_b = poster.closest) == null ? void 0 : _b.call(poster, "#lbp-user-mini-profile, .lbp-ump")) return "user";
    if ((_c = poster.closest) == null ? void 0 : _c.call(poster, "#lbp-person-mini-profile, .lbp-pmp")) return "person";
    return "";
  }
  function isOpenFromUserCard() {
    return activePosterParent() === "user";
  }
  function isOpenFromPersonCard() {
    return activePosterParent() === "person";
  }
  function ensurePopover$2() {
    if (state$3.popoverEl && document.body.contains(state$3.popoverEl)) {
      return state$3.popoverEl;
    }
    state$3.popoverEl = document.createElement("div");
    state$3.popoverEl.id = POPOVER_ID$2;
    state$3.popoverEl.className = "lbp-fmp";
    state$3.popoverEl.setAttribute("role", "dialog");
    state$3.popoverEl.setAttribute("aria-hidden", "true");
    state$3.popoverEl.addEventListener("pointerenter", () => {
      window.clearTimeout(state$3.closeTimer);
      onPopoverEnter$1 == null ? void 0 : onPopoverEnter$1();
    });
    state$3.popoverEl.addEventListener("pointerleave", () => {
      onPopoverLeave$2 == null ? void 0 : onPopoverLeave$2();
    });
    state$3.popoverEl.addEventListener("lbp:fmp-content", () => {
      if (state$3.activePoster) positionPopover$2(state$3.activePoster);
    });
    document.body.appendChild(state$3.popoverEl);
    return state$3.popoverEl;
  }
  function finishHidePopover$2() {
    var _a, _b;
    window.clearTimeout(state$3.leaveTimer);
    if (state$3.popoverEl && state$3.leaveHandler) {
      state$3.popoverEl.removeEventListener("transitionend", state$3.leaveHandler);
      state$3.leaveHandler = null;
    }
    if (!state$3.popoverEl) return;
    state$3.popoverEl.classList.remove("is-open", "is-leaving", "is-loading", "is-ready");
    state$3.popoverEl.classList.remove("lbp-fmp--nested");
    state$3.popoverEl.setAttribute("aria-hidden", "true");
    state$3.popoverEl.innerHTML = "";
    (_b = (_a = state$3.activePoster) == null ? void 0 : _a.removeAttribute) == null ? void 0 : _b.call(_a, HOVER_ATTR$2);
    state$3.activePoster = null;
    state$3.activeSlug = "";
  }
  function hidePopover$2({ immediate = false } = {}) {
    if (!state$3.popoverEl) return;
    window.clearTimeout(state$3.leaveTimer);
    if (state$3.leaveHandler) {
      state$3.popoverEl.removeEventListener("transitionend", state$3.leaveHandler);
      state$3.leaveHandler = null;
    }
    const wasOpen = state$3.popoverEl.classList.contains("is-open");
    if (immediate || !wasOpen) {
      finishHidePopover$2();
      return;
    }
    state$3.popoverEl.classList.add("is-leaving");
    state$3.popoverEl.classList.remove("is-open", "is-loading", "is-ready");
    state$3.popoverEl.setAttribute("aria-hidden", "true");
    state$3.leaveHandler = (event) => {
      if (event.target !== state$3.popoverEl) return;
      if (event.propertyName !== "opacity" && event.propertyName !== "transform") {
        return;
      }
      finishHidePopover$2();
    };
    state$3.popoverEl.addEventListener("transitionend", state$3.leaveHandler);
    state$3.leaveTimer = window.setTimeout(finishHidePopover$2, FILM_LEAVE_MS);
  }
  function openPopover$2(el) {
    window.clearTimeout(state$3.leaveTimer);
    if (state$3.leaveHandler) {
      el.removeEventListener("transitionend", state$3.leaveHandler);
      state$3.leaveHandler = null;
    }
    el.classList.remove("is-leaving");
    if (!el.classList.contains("is-open")) {
      void el.offsetWidth;
    }
    el.classList.add("is-open");
    el.setAttribute("aria-hidden", "false");
    requestAnimationFrame(() => {
      el.classList.add("is-ready");
    });
  }
  function positionPopover$2(anchor) {
    const el = ensurePopover$2();
    const rect = anchor.getBoundingClientRect();
    const pad = 10;
    const cardW = el.offsetWidth || 312;
    const cardH = el.offsetHeight || 420;
    let left = rect.right + pad;
    let top = rect.top + rect.height / 2 - cardH / 2;
    if (left + cardW > window.innerWidth - 12) {
      left = rect.left - cardW - pad;
    }
    if (left < 12) {
      left = Math.max(
        12,
        Math.min(
          window.innerWidth - cardW - 12,
          rect.left + rect.width / 2 - cardW / 2
        )
      );
      top = rect.bottom + pad;
      if (top + cardH > window.innerHeight - 12) {
        top = rect.top - cardH - pad;
      }
    }
    top = Math.max(12, Math.min(window.innerHeight - cardH - 12, top));
    el.style.left = `${Math.round(left)}px`;
    el.style.top = `${Math.round(top)}px`;
  }
  function umpPosterRoot(el) {
    var _a, _b;
    if (!el) return null;
    if ((_a = el.matches) == null ? void 0 : _a.call(el, UMP_POSTER_SELECTOR)) return el;
    return ((_b = el.closest) == null ? void 0 : _b.call(el, UMP_POSTER_SELECTOR)) || null;
  }
  function pmpPosterRoot(el) {
    var _a, _b;
    if (!el) return null;
    if ((_a = el.matches) == null ? void 0 : _a.call(el, PMP_POSTER_SELECTOR)) return el;
    return ((_b = el.closest) == null ? void 0 : _b.call(el, PMP_POSTER_SELECTOR)) || null;
  }
  function parsePosterSlug(poster) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j;
    const roots = [
      poster,
      (_a = poster.closest) == null ? void 0 : _a.call(poster, '.react-component[data-component-class="LazyPoster"]'),
      (_b = poster.closest) == null ? void 0 : _b.call(poster, "[data-item-slug], [data-film-slug], [data-item-link]"),
      (_c = poster.querySelector) == null ? void 0 : _c.call(poster, "[data-item-slug], [data-film-slug], [data-item-link]"),
      umpPosterRoot(poster),
      pmpPosterRoot(poster)
    ].filter(Boolean);
    for (const root of roots) {
      const slug = ((_d = root.getAttribute) == null ? void 0 : _d.call(root, "data-item-slug")) || ((_e = root.getAttribute) == null ? void 0 : _e.call(root, "data-film-slug")) || "";
      if (slug) return slug.trim().toLowerCase();
      const link = ((_f = root.getAttribute) == null ? void 0 : _f.call(root, "data-item-link")) || ((_g = root.getAttribute) == null ? void 0 : _g.call(root, "data-target-link")) || "";
      const fromLink = link.match(/\/film\/([^/?#]+)/i);
      if (fromLink) return fromLink[1].toLowerCase();
    }
    const anchor = ((_h = poster.closest) == null ? void 0 : _h.call(poster, 'a[href*="/film/"]')) || ((_i = poster.querySelector) == null ? void 0 : _i.call(poster, 'a[href*="/film/"]'));
    const href = ((_j = anchor == null ? void 0 : anchor.getAttribute) == null ? void 0 : _j.call(anchor, "href")) || "";
    const match = href.match(/\/film\/([^/?#]+)/i);
    return match ? match[1].toLowerCase() : "";
  }
  function parsePosterTitle(poster, slug) {
    var _a, _b, _c, _d, _e, _f;
    const roots = [
      poster,
      (_a = poster.closest) == null ? void 0 : _a.call(poster, '.react-component[data-component-class="LazyPoster"]'),
      (_b = poster.querySelector) == null ? void 0 : _b.call(poster, "[data-item-name], [data-item-full-display-name]"),
      umpPosterRoot(poster),
      pmpPosterRoot(poster)
    ].filter(Boolean);
    for (const root of roots) {
      const name = ((_c = root.getAttribute) == null ? void 0 : _c.call(root, "data-item-full-display-name")) || ((_d = root.getAttribute) == null ? void 0 : _d.call(root, "data-item-name")) || ((_e = root.getAttribute) == null ? void 0 : _e.call(root, "title")) || "";
      if (name) return name.replace(/\s+\(\d{4}\)\s*$/, "").trim() || name.trim();
    }
    const img = (_f = poster.querySelector) == null ? void 0 : _f.call(poster, "img[alt]");
    if (img == null ? void 0 : img.alt) {
      return img.alt.replace(/\s+\(\d{4}\)\s*$/, "").trim() || img.alt.trim();
    }
    return slug ? slug.replace(/-/g, " ") : "";
  }
  function parsePosterYear(poster) {
    var _a, _b, _c, _d, _e;
    const roots = [
      poster,
      (_a = poster.closest) == null ? void 0 : _a.call(poster, '.react-component[data-component-class="LazyPoster"]'),
      (_b = poster.querySelector) == null ? void 0 : _b.call(poster, "[data-item-name], [data-item-full-display-name]"),
      umpPosterRoot(poster),
      pmpPosterRoot(poster)
    ].filter(Boolean);
    for (const root of roots) {
      const name = ((_c = root.getAttribute) == null ? void 0 : _c.call(root, "data-item-full-display-name")) || ((_d = root.getAttribute) == null ? void 0 : _d.call(root, "data-item-name")) || ((_e = root.getAttribute) == null ? void 0 : _e.call(root, "title")) || "";
      const match = name.match(/\((\d{4})\)\s*$/);
      if (match) return Number(match[1]);
    }
    return null;
  }
  function pickFromSrcset$2(srcset) {
    const raw = String(srcset || "").trim();
    if (!raw) return "";
    let best = "";
    let bestW = -1;
    for (const part of raw.split(",")) {
      const bits = part.trim().split(/\s+/);
      const url = bits[0] || "";
      if (!url) continue;
      const descriptor = bits[1] || "";
      const widthMatch = descriptor.match(/^(\d+)w$/i);
      const width = widthMatch ? Number(widthMatch[1]) : 0;
      if (width >= bestW) {
        bestW = width;
        best = url;
      } else if (!best) {
        best = url;
      }
    }
    return best;
  }
  function isUsablePosterSrc$1(src) {
    const value = String(src || "").trim();
    if (!value) return false;
    if (/empty-poster/i.test(value)) return false;
    return true;
  }
  function posterImgUrl(poster) {
    var _a, _b, _c, _d, _e, _f;
    const roots = posterRoots(poster);
    for (const root of roots) {
      const img = ((_a = root.querySelector) == null ? void 0 : _a.call(root, "img.image")) || ((_b = root.querySelector) == null ? void 0 : _b.call(root, "img"));
      if (!img) continue;
      const candidates = [
        img.currentSrc,
        (_c = img.getAttribute) == null ? void 0 : _c.call(img, "src"),
        (_d = img.getAttribute) == null ? void 0 : _d.call(img, "data-src"),
        pickFromSrcset$2((_e = img.getAttribute) == null ? void 0 : _e.call(img, "srcset")),
        pickFromSrcset$2((_f = img.getAttribute) == null ? void 0 : _f.call(img, "data-srcset"))
      ];
      for (const candidate of candidates) {
        if (isUsablePosterSrc$1(candidate)) return String(candidate).trim();
      }
    }
    return "";
  }
  function readBoolAttr(el, name) {
    if (!(el == null ? void 0 : el.getAttribute)) return null;
    const raw = el.getAttribute(name);
    if (raw == null) return null;
    const value = String(raw).trim().toLowerCase();
    if (value === "true" || value === "1") return true;
    if (value === "false" || value === "0") return false;
    return null;
  }
  function posterRoots(poster) {
    var _a, _b, _c, _d;
    const lazy = (_a = poster.closest) == null ? void 0 : _a.call(
      poster,
      '.react-component[data-component-class="LazyPoster"]'
    );
    const filmPoster = ((_b = poster.matches) == null ? void 0 : _b.call(poster, ".poster.film-poster, .film-poster")) ? poster : ((_c = poster.querySelector) == null ? void 0 : _c.call(poster, ".poster.film-poster, .film-poster")) || ((_d = poster.closest) == null ? void 0 : _d.call(poster, ".poster.film-poster, .film-poster"));
    const ump = umpPosterRoot(poster);
    const pmp = pmpPosterRoot(poster);
    return [...new Set([poster, lazy, filmPoster, ump, pmp].filter(Boolean))];
  }
  function parsePosterLiked(root) {
    var _a, _b, _c, _d, _e, _f;
    const likedAttr = (_a = readBoolAttr(root, "data-liked")) != null ? _a : readBoolAttr(root, "data-is-liked");
    if (likedAttr != null) return likedAttr;
    if ((_b = root.querySelector) == null ? void 0 : _b.call(
      root,
      ".icon-liked, .like-link.icon-liked, .like-link.-on, .has-icon.icon-liked"
    )) {
      return true;
    }
    const metadataLoaded = Boolean(
      ((_c = root.hasAttribute) == null ? void 0 : _c.call(root, "data-watched")) || ((_d = root.hasAttribute) == null ? void 0 : _d.call(root, "data-in-watchlist")) || ((_e = root.querySelector) == null ? void 0 : _e.call(root, "[data-watched], [data-in-watchlist]"))
    );
    if (metadataLoaded && ((_f = root.querySelector) == null ? void 0 : _f.call(
      root,
      ".like-link.icon-like, .has-icon.icon-like, .like-link-target .like-link"
    ))) {
      return false;
    }
    return null;
  }
  function parsePosterWatched(root) {
    var _a;
    const watchedAttr = readBoolAttr(root, "data-watched");
    if (watchedAttr != null) return watchedAttr;
    if ((_a = root.querySelector) == null ? void 0 : _a.call(
      root,
      ".icon-watched, .watch-link .icon-watched, .has-icon.icon-watched"
    )) {
      return true;
    }
    return null;
  }
  function parsePosterWatchlist(root) {
    var _a;
    const attr = readBoolAttr(root, "data-in-watchlist");
    if (attr != null) return attr;
    if ((_a = root.querySelector) == null ? void 0 : _a.call(
      root,
      ".icon-watchlist.-on, .watchlist-link.-on, .has-icon.icon-watchlist.-on"
    )) {
      return true;
    }
    return null;
  }
  function parsePosterRating(root) {
    var _a;
    const rated = (_a = root.querySelector) == null ? void 0 : _a.call(
      root,
      '.rating[class*="rated-"], .poster-viewingdata .rating[class*="rated-"], [class*="rated-"]'
    );
    const className = (rated == null ? void 0 : rated.className) || "";
    const match = String(className).match(/\brated-(\d+)\b/);
    if (!match) return null;
    const half = Number(match[1]);
    if (!Number.isFinite(half) || half <= 0) return null;
    return Math.max(0.5, Math.min(5, half / 2));
  }
  function parsePosterUserHints(poster) {
    const roots = posterRoots(poster);
    let watched = null;
    let liked = null;
    let inWatchlist = null;
    let rating = null;
    for (const root of roots) {
      if (watched == null) watched = parsePosterWatched(root);
      if (liked == null) liked = parsePosterLiked(root);
      if (inWatchlist == null) inWatchlist = parsePosterWatchlist(root);
      if (rating == null) rating = parsePosterRating(root);
    }
    if (watched == null && liked == null && inWatchlist == null && rating == null) {
      return null;
    }
    return { watched, liked, inWatchlist, rating };
  }
  function clearPosterMark(poster) {
    if (!(poster == null ? void 0 : poster.removeAttribute)) return;
    poster.removeAttribute(MARK_ATTR$2);
    poster.removeAttribute(HOVER_ATTR$2);
    poster.removeAttribute(PRELOAD_ATTR$1);
  }
  function isEligiblePoster(poster) {
    var _a, _b;
    if (!poster || poster.nodeType !== 1) return false;
    const pmp = pmpPosterRoot(poster);
    if (poster.closest(FMP_SKIP) && !pmp) return false;
    const ump = umpPosterRoot(poster);
    if (!ump && !pmp && poster.closest(FILM_POSTER_SKIP_ANCESTOR)) return false;
    if (!((_a = poster.matches) == null ? void 0 : _a.call(poster, POSTER_SELECTOR$1)) && !((_b = poster.classList) == null ? void 0 : _b.contains("film-poster"))) {
      return false;
    }
    return Boolean(parsePosterSlug(poster));
  }
  function markPoster(poster) {
    if (!isEligiblePoster(poster)) {
      clearPosterMark(poster);
      return null;
    }
    const slug = parsePosterSlug(poster);
    if (!slug) {
      clearPosterMark(poster);
      return null;
    }
    poster.setAttribute(MARK_ATTR$2, "1");
    return {
      poster,
      slug,
      title: parsePosterTitle(poster, slug),
      year: parsePosterYear(poster),
      posterHint: posterImgUrl(poster),
      userHint: parsePosterUserHints(poster)
    };
  }
  function clearAllPosterMarks() {
    state$3.profileFetches.clear();
    state$3.userStateFetches.clear();
    document.querySelectorAll(`[${MARK_ATTR$2}], [${HOVER_ATTR$2}], [${PRELOAD_ATTR$1}]`).forEach((el) => clearPosterMark(el));
  }
  function stopFilmPreload() {
    var _a;
    (_a = state$3.preloadObserver) == null ? void 0 : _a.disconnect();
    state$3.preloadObserver = null;
  }
  function preloadSlug(slug) {
    const key = String(slug || "").trim().toLowerCase();
    if (!key) return;
    const settings2 = currentSettings$2();
    if (peekCachedFilmMiniProfile(key, settings2.cacheHours) || state$3.preloadQueued.has(key)) {
      return;
    }
    state$3.preloadQueued.add(key);
    ensureProfileFetch$1(key);
  }
  function ensurePreloadObserver$1() {
    if (state$3.preloadObserver) return state$3.preloadObserver;
    state$3.preloadObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const poster = entry.target;
          state$3.preloadObserver.unobserve(poster);
          const slug = parsePosterSlug(poster);
          if (!slug) continue;
          preloadSlug(slug);
        }
      },
      { rootMargin: FILM_PRELOAD_ROOT_MARGIN, threshold: 0.01 }
    );
    return state$3.preloadObserver;
  }
  function scheduleFilmPreload() {
    const settings2 = currentSettings$2();
    if (settings2.showFilmMiniProfile === false || settings2.preloadFilmMiniProfile !== true) {
      stopFilmPreload();
      return;
    }
    const obs = ensurePreloadObserver$1();
    document.querySelectorAll(`[${MARK_ATTR$2}]`).forEach((poster) => {
      if (poster.getAttribute(PRELOAD_ATTR$1) === "1") return;
      const slug = parsePosterSlug(poster);
      if (!slug) return;
      if (peekCachedFilmMiniProfile(slug, settings2.cacheHours)) {
        poster.setAttribute(PRELOAD_ATTR$1, "1");
        return;
      }
      poster.setAttribute(PRELOAD_ATTR$1, "1");
      obs.observe(poster);
    });
  }
  function escapeHtml(str) {
    return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function escapeAttr(str) {
    return escapeHtml(str);
  }
  const FMP_LEVELS = Object.freeze([
    { id: "poor", tier: "poor", min: 0 },
    { id: "weak", tier: "weak", min: 1.5 },
    { id: "fair", tier: "fair", min: 2 },
    { id: "mixed", tier: "mixed", min: 2.5 },
    { id: "solid", tier: "solid", min: 3 },
    { id: "bronze", tier: "bronze", min: 3.2 },
    { id: "silver", tier: "silver", min: 3.5 },
    { id: "gold", tier: "gold", min: 3.7 },
    { id: "platinum", tier: "platinum", min: 3.9 },
    { id: "sapphire", tier: "sapphire", min: 4 },
    { id: "ruby", tier: "ruby", min: 4.15 },
    { id: "emerald", tier: "emerald", min: 4.3 },
    { id: "diamond", tier: "diamond", min: 4.4 },
    { id: "master", tier: "master", min: 4.5 },
    { id: "legend", tier: "legend", min: 4.6 },
    { id: "hallOfFame", tier: "hallOfFame", min: 4.7 }
  ]);
  function resolveFilmLevel(rating) {
    const n = Number(rating);
    if (!Number.isFinite(n) || n <= 0) return null;
    let index = 0;
    for (let i = FMP_LEVELS.length - 1; i >= 0; i -= 1) {
      if (n >= FMP_LEVELS[i].min) {
        index = i;
        break;
      }
    }
    const current = FMP_LEVELS[index];
    return {
      id: current.id,
      tier: current.tier,
      index,
      level: index + 1
    };
  }
  function filmUrlForSlug$1(slug) {
    return `/film/${encodeURIComponent(slug)}/`;
  }
  function skelBone$2(extraClass = "") {
    return `<span class="lbp-fmp__bone ${extraClass}" aria-hidden="true"></span>`;
  }
  function formatRuntime(mins) {
    const total = Number(mins);
    if (!Number.isFinite(total) || total <= 0) return "";
    const hours = Math.floor(total / 60);
    const rem = total % 60;
    if (hours <= 0) return t("miniFilmRuntimeMins", { mins: rem });
    if (rem <= 0) return t("miniFilmRuntimeHours", { hours });
    return t("miniFilmRuntimeFull", { hours, mins: rem });
  }
  function formatStars$1(value) {
    const n = Number(value);
    if (!Number.isFinite(n) || n <= 0) return "";
    const rounded = Math.round(n * 10) / 10;
    const label = Number.isInteger(rounded) || Math.abs(rounded * 2 - Math.round(rounded * 2)) < 1e-9 ? String(rounded) : rounded.toFixed(1);
    return `${label}★`;
  }
  function wantsExternalScores(settings2 = currentSettings$2()) {
    if (settings2.fmpShowExternalScores === false) return false;
    const wantsRt = settings2.showRottenTomatoes !== false;
    const wantsMc = settings2.showMetacritic !== false;
    return wantsRt || wantsMc;
  }
  const RT_FAVICON = `${ROTTEN_TOMATOES_ORIGIN}/assets/pizza-pie/images/favicon.ico`;
  const MC_FAVICON = `${METACRITIC_ORIGIN}/favicon.ico`;
  function formatMcUserScore(score2) {
    const n = Number(score2);
    if (!Number.isFinite(n)) return "";
    return n.toFixed(1);
  }
  function extScoreHtml({ href, icon, title, values }) {
    if (!values.length) return "";
    const valuesHtml = values.map(
      (value, index) => `<span class="lbp-fmp__ext-score-value${index > 0 ? " lbp-fmp__ext-score-value--sec" : ""}">${escapeHtml(value)}</span>`
    ).join("");
    return `
    <a class="lbp-fmp__ext-score" href="${escapeAttr(href)}" target="_blank" rel="noopener noreferrer" title="${escapeAttr(title)}">
      <img class="lbp-fmp__ext-score-icon" src="${escapeAttr(icon)}" alt="" width="14" height="14" loading="lazy" decoding="async" referrerpolicy="no-referrer">
      ${valuesHtml}
    </a>
  `;
  }
  function extScoreSkeleton(withSecondary) {
    const values = withSecondary ? `${skelBone$2("lbp-fmp__bone--ext-val")}${skelBone$2("lbp-fmp__bone--ext-val lbp-fmp__bone--ext-val-sec")}` : skelBone$2("lbp-fmp__bone--ext-val");
    return `<span class="lbp-fmp__ext-score is-skeleton" aria-hidden="true">${skelBone$2("lbp-fmp__bone--ext-icon")}${values}</span>`;
  }
  function renderHeaderScores(ctx) {
    const settings2 = currentSettings$2();
    if (!wantsExternalScores(settings2)) return "";
    const wantsRt = settings2.showRottenTomatoes !== false;
    const wantsMc = settings2.showMetacritic !== false;
    const wantsRtAudience = settings2.showAudienceScore !== false;
    const wantsMcUser = settings2.showMetacriticUserScore !== false;
    if (ctx.loadingScores && !ctx.rt && !ctx.mc) {
      const bones = [];
      if (wantsRt) {
        bones.push(extScoreSkeleton(wantsRtAudience));
      }
      if (wantsMc) {
        bones.push(extScoreSkeleton(wantsMcUser));
      }
      return `<div class="lbp-fmp__ext-scores" aria-busy="true">${bones.join("")}</div>`;
    }
    const bits = [];
    if (wantsRt && ctx.rt) {
      const values = [];
      const titleParts = [];
      if (ctx.rt.criticsScore != null) {
        values.push(`${ctx.rt.criticsScore}%`);
        titleParts.push(
          `${ctx.rt.isCertifiedFresh ? t("certifiedFresh") : t("tomatometer")} ${ctx.rt.criticsScore}%`
        );
      }
      if (wantsRtAudience && ctx.rt.audienceScore != null) {
        values.push(`${ctx.rt.audienceScore}%`);
        titleParts.push(`${t("popcornmeter")} ${ctx.rt.audienceScore}%`);
      }
      bits.push(
        extScoreHtml({
          href: ctx.rt.url || ROTTEN_TOMATOES_ORIGIN,
          icon: RT_FAVICON,
          title: titleParts.join(" · ") || t("rottenTomatoes"),
          values
        })
      );
    }
    if (wantsMc && ctx.mc) {
      const values = [];
      const titleParts = [];
      if (ctx.mc.criticsScore != null) {
        values.push(String(ctx.mc.criticsScore));
        titleParts.push(`${t("metascore")} ${ctx.mc.criticsScore}`);
      }
      if (wantsMcUser && ctx.mc.userScore != null) {
        const user = formatMcUserScore(ctx.mc.userScore);
        if (user) {
          values.push(user);
          titleParts.push(`${t("metacriticUserScore")} ${user}`);
        }
      }
      bits.push(
        extScoreHtml({
          href: ctx.mc.url || METACRITIC_ORIGIN,
          icon: MC_FAVICON,
          title: titleParts.join(" · ") || t("metacritic"),
          values
        })
      );
    }
    const html = bits.filter(Boolean).join("");
    if (!html) return "";
    return `<div class="lbp-fmp__ext-scores">${html}</div>`;
  }
  function renderHero$2(ctx) {
    var _a;
    const settings2 = currentSettings$2();
    const profile = ctx.profile;
    const loading = Boolean(ctx.loadingProfile && !profile);
    const posterUrl = ctx.posterHint || (profile == null ? void 0 : profile.posterUrl) || "";
    const filmUrl = (profile == null ? void 0 : profile.filmUrl) || filmUrlForSlug$1(ctx.slug);
    const img = posterUrl ? `<img src="${escapeAttr(posterUrl)}" alt="" loading="lazy" decoding="async">` : loading ? skelBone$2("lbp-fmp__bone--cover") : `<span class="lbp-fmp__cover-ph"></span>`;
    const title = (profile == null ? void 0 : profile.title) || (!loading ? ctx.titleHint : "") || "";
    const titleHtml = loading ? `<div class="lbp-fmp__title lbp-fmp__title--skel" aria-hidden="true">
        ${skelBone$2("lbp-fmp__bone--title")}
        ${skelBone$2("lbp-fmp__bone--title-2")}
      </div>` : title ? `<a class="lbp-fmp__title" href="${escapeAttr(filmUrl)}">${escapeHtml(title)}</a>` : `<a class="lbp-fmp__title" href="${escapeAttr(filmUrl)}">${escapeHtml(ctx.slug)}</a>`;
    const year = (profile == null ? void 0 : profile.year) || (!loading ? ctx.yearHint : "") || "";
    const yearHtml = loading ? `<span class="lbp-fmp__year" aria-hidden="true">${skelBone$2("lbp-fmp__bone--year")}</span>` : year ? `<span class="lbp-fmp__year">${escapeHtml(String(year))}</span>` : "";
    const runtimeLabel = !loading && settings2.fmpShowRuntime !== false && (profile == null ? void 0 : profile.runtimeMins) ? formatRuntime(profile.runtimeMins) : "";
    const runtimeHtml = loading && settings2.fmpShowRuntime !== false ? `<span class="lbp-fmp__runtime" aria-hidden="true">${skelBone$2("lbp-fmp__bone--runtime")}</span>` : runtimeLabel ? `<span class="lbp-fmp__runtime">${yearHtml ? '<span class="lbp-fmp__sep" aria-hidden="true">·</span>' : ""}${escapeHtml(runtimeLabel)}</span>` : "";
    const rating = !loading && settings2.fmpShowCommunityRating !== false ? profile == null ? void 0 : profile.rating : null;
    const ratingTitle = rating != null && (profile == null ? void 0 : profile.ratingCount) != null ? `${t("miniFilmRating")} · ${t("miniFilmRatingCount", {
    count: formatNumber(profile.ratingCount)
  })}` : t("miniFilmRating");
    const ratingHtml = loading && settings2.fmpShowCommunityRating !== false ? `<span class="lbp-fmp__rating" aria-hidden="true">${skelBone$2("lbp-fmp__bone--rating")}</span>` : rating != null ? `<span class="lbp-fmp__rating" title="${escapeAttr(ratingTitle)}">${escapeHtml(formatStars$1(rating))}</span>` : "";
    const myRating = settings2.fmpShowUserStatus !== false && ((_a = ctx.user) == null ? void 0 : _a.rating) != null ? Number(ctx.user.rating) : null;
    const myRatingHtml = myRating != null && myRating > 0 ? `<span class="lbp-fmp__user-rating" title="${escapeAttr(t("miniFilmMyRating"))}">${escapeHtml(formatStars$1(myRating))}</span>` : "";
    const headerScores = renderHeaderScores(ctx);
    const ratingsHtml = ratingHtml || myRatingHtml ? `<div class="lbp-fmp__ratings">${ratingHtml}${myRatingHtml}</div>` : "";
    const subHtml = yearHtml || runtimeHtml || ratingsHtml ? `<div class="lbp-fmp__sub">${yearHtml}${runtimeHtml}${ratingsHtml}</div>` : "";
    return `
    <div class="lbp-fmp__hero">
      <a class="lbp-fmp__cover-link" href="${escapeAttr(filmUrl)}">
        <div class="lbp-fmp__cover">${img}</div>
      </a>
      <div class="lbp-fmp__hero-meta">
        ${titleHtml}
        ${subHtml}
        ${headerScores}
      </div>
    </div>
  `;
  }
  function renderUserStatus(ctx) {
    const settings2 = currentSettings$2();
    if (settings2.fmpShowUserStatus === false) return "";
    const user = ctx.user;
    if (!user && ctx.loadingUser) {
      return `
      <div class="lbp-fmp__section lbp-fmp__user lbp-fmp__skel-row" aria-hidden="true">
        ${skelBone$2("lbp-fmp__bone--chip")}
        ${skelBone$2("lbp-fmp__bone--chip")}
        ${skelBone$2("lbp-fmp__bone--chip")}
      </div>
    `;
    }
    if (!user) return "";
    const bits = [];
    if (user.watched) {
      bits.push(
        `<span class="lbp-fmp__badge lbp-fmp__badge--watched">${escapeHtml(t("miniFilmWatched"))}</span>`
      );
    }
    if (user.liked) {
      bits.push(
        `<span class="lbp-fmp__badge lbp-fmp__badge--liked">${escapeHtml(t("miniFilmLiked"))}</span>`
      );
    }
    if (user.inWatchlist === true) {
      bits.push(
        `<span class="lbp-fmp__badge lbp-fmp__badge--watchlist">${escapeHtml(t("miniFilmInWatchlist"))}</span>`
      );
    }
    if (!bits.length) return "";
    return `<div class="lbp-fmp__section lbp-fmp__user">${bits.join("")}</div>`;
  }
  function renderCast(ctx) {
    const settings2 = currentSettings$2();
    if (settings2.fmpShowCast === false) return "";
    const profile = ctx.profile;
    if (!profile && ctx.loadingProfile) {
      return `
      <div class="lbp-fmp__section lbp-fmp__cast" aria-hidden="true">
        <div class="lbp-fmp__section-label">${skelBone$2("lbp-fmp__bone--label")}</div>
        ${skelBone$2("lbp-fmp__bone--line")}
        ${skelBone$2("lbp-fmp__bone--line")}
        ${skelBone$2("lbp-fmp__bone--line lbp-fmp__bone--line-short")}
      </div>
    `;
    }
    const cast = (profile == null ? void 0 : profile.cast) || [];
    if (!cast.length) return "";
    const items = cast.map((person) => {
      const name = person.href ? `<a class="lbp-fmp__cast-name" href="${escapeAttr(person.href)}">${escapeHtml(person.name)}</a>` : `<span class="lbp-fmp__cast-name">${escapeHtml(person.name)}</span>`;
      const role = person.role ? `<span class="lbp-fmp__cast-role">${escapeHtml(person.role)}</span>` : "";
      return `<li class="lbp-fmp__cast-item">${name}${role}</li>`;
    }).join("");
    return `
    <div class="lbp-fmp__section lbp-fmp__cast">
      <div class="lbp-fmp__section-label">${escapeHtml(t("miniFilmCast"))}</div>
      <ul class="lbp-fmp__cast-list">${items}</ul>
    </div>
  `;
  }
  function renderMeta(ctx) {
    const settings2 = currentSettings$2();
    const showDirectors = settings2.fmpShowDirectors !== false;
    const showGenres = settings2.fmpShowGenres !== false;
    if (!showDirectors && !showGenres) return "";
    const profile = ctx.profile;
    if (!profile && ctx.loadingProfile) {
      return `
      <div class="lbp-fmp__section" aria-hidden="true">
        ${showDirectors ? skelBone$2("lbp-fmp__bone--line") : ""}
        ${showGenres ? `<div class="lbp-fmp__chips lbp-fmp__skel-row">
          ${skelBone$2("lbp-fmp__bone--chip")}
          ${skelBone$2("lbp-fmp__bone--chip")}
          ${skelBone$2("lbp-fmp__bone--chip")}
        </div>` : ""}
      </div>
    `;
    }
    if (!profile) return "";
    const directors = showDirectors ? (profile.directors || []).map((director) => {
      if (director.href) {
        return `<a class="lbp-fmp__director" href="${escapeAttr(director.href)}">${escapeHtml(director.name)}</a>`;
      }
      return `<span class="lbp-fmp__director">${escapeHtml(director.name)}</span>`;
    }).join('<span class="lbp-fmp__sep"> · </span>') : "";
    const chips = showGenres ? (profile.genres || []).map((genre) => `<span class="lbp-fmp__chip">${escapeHtml(genre)}</span>`).join("") : "";
    if (!directors && !chips) return "";
    return `
    <div class="lbp-fmp__section">
      ${directors ? `<div class="lbp-fmp__directors">${directors}</div>` : ""}
      ${chips ? `<div class="lbp-fmp__chips">${chips}</div>` : ""}
    </div>
  `;
  }
  function renderTagline(ctx) {
    var _a;
    const settings2 = currentSettings$2();
    if (settings2.fmpShowTagline === false) return "";
    const tagline = (_a = ctx.profile) == null ? void 0 : _a.tagline;
    if (!tagline && ctx.loadingProfile) {
      return `
      <div class="lbp-fmp__section" aria-hidden="true">
        ${skelBone$2("lbp-fmp__bone--desc-short")}
      </div>
    `;
    }
    if (!tagline) return "";
    return `<p class="lbp-fmp__tagline">${escapeHtml(tagline)}</p>`;
  }
  function formatCompactCount$1(value) {
    const n = Number(value);
    if (!Number.isFinite(n) || n < 0) return "";
    if (n >= 1e6) {
      const scaled = n / 1e6;
      const rounded = scaled >= 10 ? Math.round(scaled) : Math.round(scaled * 10) / 10;
      return `${rounded}M`;
    }
    if (n >= 1e3) {
      const scaled = n / 1e3;
      const rounded = scaled >= 10 ? Math.round(scaled) : Math.round(scaled * 10) / 10;
      return `${rounded}K`;
    }
    return formatNumber(n);
  }
  const STAT_ICONS = {
    watches: `<svg xmlns="http://www.w3.org/2000/svg" role="presentation" class="lbp-fmp__stat-icon" width="16" height="11" viewBox="0 0 16 11" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M8.009 1c4.046 0 7.51 3.873 7.945 4.378l.04.048L16 5.6S12.324 10 7.991 10C3.945 10 .481 6.127.046 5.622L0 5.568V5.4S3.676 1 8.009 1ZM8 2.625a2.875 2.875 0 1 0 0 5.75 2.875 2.875 0 0 0 0-5.75ZM8 4.25a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5Z"></path></svg>`,
    lists: `<svg xmlns="http://www.w3.org/2000/svg" role="presentation" class="lbp-fmp__stat-icon" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M10 .75v2.5a.75.75 0 0 1-.75.75h-2.5A.75.75 0 0 1 6 3.25V.75A.75.75 0 0 1 6.75 0h2.5a.75.75 0 0 1 .75.75ZM6.75 6h2.5a.75.75 0 0 1 .75.75v2.5a.75.75 0 0 1-.75.75h-2.5A.75.75 0 0 1 6 9.25v-2.5A.75.75 0 0 1 6.75 6ZM4 .75v2.5a.75.75 0 0 1-.75.75H.75A.75.75 0 0 1 0 3.25V.75A.75.75 0 0 1 .75 0h2.5A.75.75 0 0 1 4 .75ZM.75 6h2.5a.75.75 0 0 1 .75.75v2.5a.75.75 0 0 1-.75.75H.75A.75.75 0 0 1 0 9.25v-2.5A.75.75 0 0 1 .75 6Z"></path></svg>`,
    likes: `<svg xmlns="http://www.w3.org/2000/svg" role="presentation" class="lbp-fmp__stat-icon" width="12" height="11" viewBox="0 0 12 11" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M6 2.25S4.51.5 2.99.5C1.46.5 0 1.23 0 3.37c0 1.52 1.5 2.86 1.5 2.86l3.812 3.617a1 1 0 0 0 1.376 0L10.5 6.23S12 4.89 12 3.37C12 1.23 10.54.5 9.01.5 7.49.5 6 2.25 6 2.25Z"></path></svg>`,
    topFilms: `<svg xmlns="http://www.w3.org/2000/svg" role="presentation" class="lbp-fmp__stat-icon" width="14" height="11" viewBox="0 0 14 11" aria-hidden="true"><path fill="currentColor" d="M0 2.169c0-.252.126-.48.32-.576.194-.097.417-.043.566.135l2.546 3.056c.05.062.12.095.192.091a.248.248 0 0 0 .188-.108l2.535-3.55A.488.488 0 0 1 6.74 1c.151 0 .295.08.394.218l2.547 3.565c.045.064.109.103.178.108a.236.236 0 0 0 .189-.077l3.091-3.248a.452.452 0 0 1 .556-.098c.185.102.304.323.304.567V10H0V2.169Z"></path></svg>`
  };
  function renderStatItem$1({ kind, label, title, href }) {
    const icon = STAT_ICONS[kind] || "";
    const inner = `${icon}<span class="lbp-fmp__stat-label">${escapeHtml(label)}</span>`;
    if (href) {
      return `<a class="lbp-fmp__stat" href="${escapeAttr(href)}" title="${escapeAttr(title)}">${inner}</a>`;
    }
    return `<span class="lbp-fmp__stat" title="${escapeAttr(title)}">${inner}</span>`;
  }
  function renderStats$1(ctx) {
    var _a, _b;
    const settings2 = currentSettings$2();
    if (settings2.fmpShowStats === false) return "";
    const stats = (_a = ctx.profile) == null ? void 0 : _a.stats;
    if (!stats && ctx.loadingProfile) {
      return `
      <div class="lbp-fmp__section lbp-fmp__stats" aria-hidden="true">
        ${skelBone$2("lbp-fmp__bone--chip")}
        ${skelBone$2("lbp-fmp__bone--chip")}
        ${skelBone$2("lbp-fmp__bone--chip")}
      </div>
    `;
    }
    if (!stats) return "";
    const slug = ((_b = ctx.profile) == null ? void 0 : _b.slug) || ctx.slug;
    const filmBase = filmUrlForSlug$1(slug);
    const bits = [];
    if (stats.watches != null) {
      bits.push(
        renderStatItem$1({
          kind: "watches",
          label: formatCompactCount$1(stats.watches),
          title: t("miniFilmWatchesCount", {
            count: formatNumber(stats.watches)
          }),
          href: stats.watchesUrl || `${filmBase}members/`
        })
      );
    }
    if (stats.lists != null) {
      bits.push(
        renderStatItem$1({
          kind: "lists",
          label: formatCompactCount$1(stats.lists),
          title: t("miniFilmListsCount", { count: formatNumber(stats.lists) }),
          href: stats.listsUrl || `${filmBase}lists/by/popular/`
        })
      );
    }
    if (stats.likes != null) {
      bits.push(
        renderStatItem$1({
          kind: "likes",
          label: formatCompactCount$1(stats.likes),
          title: t("miniFilmLikesCount", { count: formatNumber(stats.likes) }),
          href: stats.likesUrl || `${filmBase}likes/`
        })
      );
    }
    if (stats.topRank != null) {
      bits.push(
        renderStatItem$1({
          kind: "topFilms",
          label: formatNumber(stats.topRank),
          title: t("miniFilmTopRankTitle", { rank: formatNumber(stats.topRank) }),
          href: stats.topFilmsUrl || ""
        })
      );
    }
    if (!bits.length) return "";
    return `<div class="lbp-fmp__section lbp-fmp__stats" aria-label="${escapeAttr(t("miniFilmStats"))}">${bits.join("")}</div>`;
  }
  function renderDescription(ctx) {
    var _a;
    const settings2 = currentSettings$2();
    if (settings2.fmpShowDescription === false) return "";
    const desc = (_a = ctx.profile) == null ? void 0 : _a.description;
    if (!desc && ctx.loadingProfile) {
      return `
      <div class="lbp-fmp__section" aria-hidden="true">
        ${skelBone$2("lbp-fmp__bone--desc")}
        ${skelBone$2("lbp-fmp__bone--desc-short")}
      </div>
    `;
    }
    if (!desc) return "";
    return `<p class="lbp-fmp__desc">${escapeHtml(desc)}</p>`;
  }
  function renderQuickLinks(ctx) {
    var _a;
    const settings2 = currentSettings$2();
    if (settings2.fmpShowQuickLinks === false) return "";
    const activityUrl = (_a = ctx.user) == null ? void 0 : _a.activityUrl;
    if (!activityUrl) return "";
    return `
    <div class="lbp-fmp__section lbp-fmp__links lbp-fmp__quick-links">
      <a class="lbp-fmp__link lbp-fmp__link--quick" href="${escapeAttr(activityUrl)}">${escapeHtml(t("miniFilmQuickActivity"))}</a>
    </div>
  `;
  }
  function renderFooter$2(ctx) {
    var _a;
    const filmUrl = ((_a = ctx.profile) == null ? void 0 : _a.filmUrl) || filmUrlForSlug$1(ctx.slug);
    return `
    <footer class="lbp-fmp__footer">
      <a class="button -action lbp-fmp__cta" href="${escapeAttr(filmUrl)}">${escapeHtml(t("miniFilmOpen"))}</a>
    </footer>
  `;
  }
  const BODY_SECTIONS$1 = [
    { id: "hero", render: (ctx) => renderHero$2(ctx) },
    { id: "userStatus", render: (ctx) => renderUserStatus(ctx) },
    { id: "cast", render: (ctx) => renderCast(ctx) },
    { id: "meta", render: (ctx) => renderMeta(ctx) },
    { id: "tagline", render: (ctx) => renderTagline(ctx) },
    { id: "stats", render: (ctx) => renderStats$1(ctx) },
    { id: "description", render: (ctx) => renderDescription(ctx) },
    { id: "quickLinks", render: (ctx) => renderQuickLinks(ctx) }
  ];
  function cardTierClass$1(ctx) {
    var _a;
    const settings2 = currentSettings$2();
    if (settings2.fmpShowLevels === false) return "";
    const level = resolveFilmLevel((_a = ctx.profile) == null ? void 0 : _a.rating);
    return level ? ` lbp-fmp__card--tier-${level.tier}` : "";
  }
  function renderCard$2(ctx) {
    const parts = [];
    for (const section of BODY_SECTIONS$1) {
      const html = section.render(ctx);
      if (html) parts.push(html);
    }
    const loadingClass = ctx.loadingProfile && !ctx.profile ? " is-skeleton-loading" : "";
    return `
    <div class="lbp-fmp__card${loadingClass}${cardTierClass$1(ctx)}">
      <div class="lbp-fmp__body">${parts.join("")}</div>
      ${renderFooter$2(ctx)}
    </div>
  `;
  }
  function renderError$2(slug, titleHint) {
    const filmUrl = filmUrlForSlug$1(slug);
    return `
    <div class="lbp-fmp__card">
      <div class="lbp-fmp__body">
        <div class="lbp-fmp__hero">
          <div class="lbp-fmp__cover"><span class="lbp-fmp__cover-ph"></span></div>
          <div class="lbp-fmp__hero-meta">
            <div class="lbp-fmp__title">${escapeHtml(titleHint || slug)}</div>
          </div>
        </div>
        <div class="lbp-fmp__status">${escapeHtml(t("miniFilmError"))}</div>
      </div>
      <footer class="lbp-fmp__footer">
        <a class="button -action lbp-fmp__cta" href="${escapeAttr(filmUrl)}">${escapeHtml(t("miniFilmOpen"))}</a>
      </footer>
    </div>
  `;
  }
  const GTX_URL = `${GOOGLE_TRANSLATE_ORIGIN}/translate_a/single`;
  const inflight = /* @__PURE__ */ new Map();
  function hashText(s) {
    let h2 = 5381;
    const str = String(s);
    for (let i = 0; i < str.length; i++) {
      h2 = (h2 << 5) + h2 ^ str.charCodeAt(i);
    }
    return (h2 >>> 0).toString(36);
  }
  function joinSegments(data) {
    if (!Array.isArray(data == null ? void 0 : data[0])) return "";
    return data[0].map((seg) => Array.isArray(seg) && typeof seg[0] === "string" ? seg[0] : "").join("");
  }
  function detectedLang(data) {
    var _a, _b;
    const raw = data == null ? void 0 : data[2];
    if (typeof raw === "string" && raw) return raw.toLowerCase().slice(0, 2);
    const nested = (_b = (_a = data == null ? void 0 : data[8]) == null ? void 0 : _a[0]) == null ? void 0 : _b[0];
    if (typeof nested === "string" && nested) return nested.toLowerCase().slice(0, 2);
    return "";
  }
  function requestTranslate(tl, plain) {
    return new Promise((resolve, reject) => {
      _GM_xmlhttpRequest({
        method: "POST",
        url: GTX_URL,
        timeout: TRANSLATE_REQUEST_TIMEOUT_MS,
        headers: {
          Accept: "application/json",
          "Content-Type": "application/x-www-form-urlencoded"
        },
        data: `client=gtx&sl=auto&tl=${encodeURIComponent(tl)}&dt=t&q=${encodeURIComponent(plain)}`,
        onload: (response) => {
          if (response.status < 200 || response.status >= 300) {
            reject(new Error(`Google Translate returned HTTP ${response.status}.`));
            return;
          }
          try {
            resolve(JSON.parse(response.responseText));
          } catch (e) {
            reject(new Error("Google Translate returned invalid JSON."));
          }
        },
        onerror: () => reject(new Error("Google Translate request failed.")),
        ontimeout: () => reject(new Error("Google Translate request timed out."))
      });
    });
  }
  async function translateText(text, targetLang) {
    const plain = String(text || "").trim();
    const tl = String(targetLang || "").trim().toLowerCase().slice(0, 2);
    if (!plain || !tl) return null;
    const settings2 = loadSettings();
    const persist = settings2.cacheTranslations !== false;
    const cacheKey = `gtx:${tl}:${hashText(plain)}`;
    const maxAgeMs = Math.max(0, Number(settings2.cacheHours) || 0) * 60 * 60 * 1e3;
    if (persist) {
      const cached = readCache(cacheKey, maxAgeMs);
      if (cached && typeof cached.text === "string") return cached;
    }
    if (inflight.has(cacheKey)) return inflight.get(cacheKey);
    const task = (async () => {
      const data = await requestTranslate(tl, plain);
      const translated = joinSegments(data).trim();
      if (!translated) return null;
      const payload = {
        text: translated,
        detectedSourceLang: detectedLang(data)
      };
      if (persist && maxAgeMs > 0) writeCache(cacheKey, payload);
      return payload;
    })().catch(() => null);
    inflight.set(cacheKey, task);
    try {
      return await task;
    } finally {
      inflight.delete(cacheKey);
    }
  }
  const BTN_CLASS = "lbp-translate-btn";
  const RESULT_CLASS = "lbp-translate-result";
  const MARK_ATTR$1 = "data-lbp-translate";
  const STATE_ATTR = "data-lbp-translate-state";
  const ORIG_ATTR = "data-lbp-translate-original";
  const AUTO_ATTR = "data-lbp-translate-auto";
  const AUTO_ROOT_MARGIN = "120px 0px";
  const AUTO_CONCURRENCY = 2;
  let clicksBound = false;
  let autoObserver = null;
  let autoActive = 0;
  const autoQueue = [];
  let runtimeSettings = null;
  function settings() {
    return runtimeSettings || {};
  }
  function resolveTranslateTarget$1() {
    const pref = settings().translateTargetLocale || "auto";
    if (pref !== "auto" && SUPPORTED_LOCALES.includes(pref)) return pref;
    return getActiveLocale();
  }
  function displayMode() {
    return settings().translateDisplayMode === "below" ? "below" : "replace";
  }
  function htmlToPlain(html) {
    const div = document.createElement("div");
    div.innerHTML = String(html || "");
    div.querySelectorAll("br").forEach((br) => br.replaceWith("\n"));
    div.querySelectorAll("p, li, blockquote, h1, h2, h3, h4, h5, h6").forEach((el) => {
      el.insertAdjacentText("afterend", "\n\n");
    });
    return (div.textContent || "").replace(/\u00a0/g, " ").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  }
  function plainToHtml(text) {
    const blocks = String(text || "").split(/\n{2,}/).map((block) => escapeHtml(block.trim()).replace(/\r\n|\r|\n/g, "<br>")).filter(Boolean);
    if (!blocks.length) return "";
    if (blocks.length === 1 && !blocks[0].includes("<br>")) return blocks[0];
    return blocks.map((block) => `<p>${block}</p>`).join("");
  }
  function findDescriptionHost() {
    return document.querySelector("section.production-synopsis");
  }
  function findDescriptionTextEl() {
    const host = findDescriptionHost();
    if (!host) return null;
    return host.querySelector(".truncate[data-truncate] p") || host.querySelector(".truncate p") || host.querySelector(".body-text p") || host.querySelector("p");
  }
  function findStandaloneReviewHosts() {
    return [...document.querySelectorAll("section.review.js-review")].filter(
      (section) => !section.closest("article.production-viewing") && !section.closest(".review-tile") && findReviewTextEl(section)
    );
  }
  function findReviewTiles() {
    return [...document.querySelectorAll(".review-tile")].filter(
      (tile) => findReviewTextEl(tile)
    );
  }
  function findReviewCards() {
    return [
      ...document.querySelectorAll("article.production-viewing"),
      ...findReviewTiles(),
      ...findStandaloneReviewHosts()
    ];
  }
  function closestReviewHost(el) {
    if (!(el == null ? void 0 : el.closest)) return null;
    const article = el.closest("article.production-viewing");
    if (article) return article;
    const tile = el.closest(".review-tile");
    if (tile) return tile;
    const section = el.closest("section.review.js-review");
    if (section && !section.closest("article.production-viewing") && !section.closest(".review-tile")) {
      return section;
    }
    return null;
  }
  function findReviewTextEl(card) {
    return card.querySelector(".js-review-body") || card.querySelector('[data-is-translatable="true"]') || card.querySelector(".js-review .body-text");
  }
  function reviewButton(card) {
    var _a;
    return ((_a = card == null ? void 0 : card.querySelector) == null ? void 0 : _a.call(card, `.${BTN_CLASS}[data-lbp-translate-kind="review"]`)) || null;
  }
  function findCommentItems() {
    return document.querySelectorAll("#comments ul.comment-list li.comment");
  }
  function findCommentTextEl(item) {
    return item.querySelector(".comment-body") || item.querySelector(".js-collapsible-text.body-text") || item.querySelector(".js-collapsible-text");
  }
  function removeTranslateUi(scope = document) {
    stopAutoTranslate();
    scope.querySelectorAll(
      ".lbp-translate-desc-slot, .lbp-translate-fmp-desc-slot, .lbp-translate-review-slot, .lbp-translate-comment-slot"
    ).forEach((el) => el.remove());
    scope.querySelectorAll(`.${BTN_CLASS}`).forEach((el) => el.remove());
    scope.querySelectorAll(`.${RESULT_CLASS}`).forEach((el) => el.remove());
    scope.querySelectorAll(".lbp-fmp__desc--expanded").forEach((el) => {
      el.classList.remove("lbp-fmp__desc--expanded");
    });
    scope.querySelectorAll(`[${MARK_ATTR$1}]`).forEach((el) => {
      el.removeAttribute(MARK_ATTR$1);
    });
    scope.querySelectorAll(`[${AUTO_ATTR}]`).forEach((el) => {
      el.removeAttribute(AUTO_ATTR);
    });
    scope.querySelectorAll(`[${ORIG_ATTR}]`).forEach((el) => {
      const orig = el.getAttribute(ORIG_ATTR);
      if (orig != null) el.innerHTML = orig;
      el.removeAttribute(ORIG_ATTR);
      el.removeAttribute(STATE_ATTR);
    });
  }
  function setButtonLabel(btn, kind) {
    if (!btn) return;
    if (kind === "loading") {
      btn.innerHTML = `<span class="lbp-translate-btn__spin" aria-hidden="true"></span><span class="lbp-translate-btn__label">${escapeHtml(t("translateLoading"))}</span>`;
      btn.setAttribute("aria-busy", "true");
      btn.classList.add("is-loading");
      return;
    }
    btn.removeAttribute("aria-busy");
    btn.classList.remove("is-loading");
    let label = t("translateButton");
    if (kind === "original") label = t("translateShowOriginal");
    else if (kind === "hide") label = t("translateHide");
    else if (kind === "error") label = t("translateError");
    btn.innerHTML = `<span class="lbp-translate-btn__label">${escapeHtml(label)}</span>`;
  }
  function makeButton(kind) {
    const btn = document.createElement("button");
    btn.type = "button";
    let sizeClass = ` ${BTN_CLASS}--review`;
    if (kind === "desc") sizeClass = ` ${BTN_CLASS}--desc`;
    else if (kind === "fmp-desc") sizeClass = ` ${BTN_CLASS}--fmp`;
    btn.className = `button -action ${BTN_CLASS}${sizeClass}`;
    btn.setAttribute("data-lbp-translate-kind", kind);
    setButtonLabel(btn, "idle");
    return btn;
  }
  function expandFmpDescription(textEl) {
    var _a;
    (_a = textEl == null ? void 0 : textEl.classList) == null ? void 0 : _a.add("lbp-fmp__desc--expanded");
  }
  function notifyFmpContentChanged(textEl) {
    var _a, _b;
    (_b = (_a = textEl == null ? void 0 : textEl.closest) == null ? void 0 : _a.call(textEl, ".lbp-fmp")) == null ? void 0 : _b.dispatchEvent(new CustomEvent("lbp:fmp-content", { bubbles: true }));
  }
  function clearFmpDescriptionTranslate(scope = document) {
    scope.querySelectorAll(".lbp-translate-fmp-desc-slot").forEach((el) => el.remove());
    scope.querySelectorAll(`.${BTN_CLASS}[data-lbp-translate-kind="fmp-desc"]`).forEach((el) => el.remove());
    scope.querySelectorAll(".lbp-fmp__desc").forEach((textEl) => {
      var _a;
      if (textEl.hasAttribute(ORIG_ATTR)) {
        textEl.innerHTML = textEl.getAttribute(ORIG_ATTR);
        textEl.removeAttribute(ORIG_ATTR);
        textEl.removeAttribute(STATE_ATTR);
      }
      textEl.classList.remove("lbp-fmp__desc--expanded");
      textEl.removeAttribute(MARK_ATTR$1);
      const wrap = textEl.parentElement;
      (_a = wrap == null ? void 0 : wrap.querySelectorAll) == null ? void 0 : _a.call(wrap, `.${RESULT_CLASS}`).forEach((el) => el.remove());
    });
  }
  function ensureFmpDescriptionButton(textEl) {
    if (!textEl || !htmlToPlain(textEl.innerHTML)) return;
    const root = textEl.closest(".lbp-fmp") || textEl.parentElement;
    if (!root) return;
    const existing = root.querySelector(
      `.${BTN_CLASS}[data-lbp-translate-kind="fmp-desc"]`
    );
    if (existing) return;
    textEl.setAttribute(MARK_ATTR$1, "fmp-desc");
    const btn = makeButton("fmp-desc");
    const slot = document.createElement("div");
    slot.className = "lbp-translate-fmp-desc-slot";
    slot.appendChild(btn);
    textEl.insertAdjacentElement("afterend", slot);
  }
  function syncFmpDescriptionButtons(scope = document) {
    if (settings().translateDescription === false) {
      clearFmpDescriptionTranslate(scope);
      return;
    }
    const root = scope.querySelectorAll ? scope : document;
    root.querySelectorAll(".lbp-fmp__desc").forEach((textEl) => {
      ensureFmpDescriptionButton(textEl);
    });
  }
  function ensureDescriptionButton() {
    var _a;
    if (settings().translateDescription === false) {
      document.querySelectorAll(".lbp-translate-desc-slot").forEach((el) => el.remove());
      document.querySelectorAll(`.${BTN_CLASS}[data-lbp-translate-kind="desc"]`).forEach((el) => el.remove());
      const textEl2 = findDescriptionTextEl();
      if (textEl2 == null ? void 0 : textEl2.hasAttribute(ORIG_ATTR)) {
        textEl2.innerHTML = textEl2.getAttribute(ORIG_ATTR);
        textEl2.removeAttribute(ORIG_ATTR);
        textEl2.removeAttribute(STATE_ATTR);
      }
      (_a = findDescriptionHost()) == null ? void 0 : _a.removeAttribute(MARK_ATTR$1);
      const host2 = findDescriptionHost();
      host2 == null ? void 0 : host2.querySelectorAll(`.${RESULT_CLASS}`).forEach((el) => el.remove());
      return;
    }
    const textEl = findDescriptionTextEl();
    const host = findDescriptionHost();
    if (!textEl || !host) return;
    if (!htmlToPlain(textEl.innerHTML)) return;
    host.setAttribute(MARK_ATTR$1, "desc");
    let btn = document.querySelector(`.${BTN_CLASS}[data-lbp-translate-kind="desc"]`);
    if (btn) return;
    btn = makeButton("desc");
    const truncate = host.querySelector(".truncate") || textEl;
    const slot = document.createElement("div");
    slot.className = "lbp-translate-desc-slot";
    slot.appendChild(btn);
    truncate.insertAdjacentElement("afterend", slot);
  }
  function ensureReviewButton(card) {
    const actions = card.querySelector(".review-actions") || card.querySelector(".viewing-actions");
    const existing = card.querySelector(`.${BTN_CLASS}[data-lbp-translate-kind="review"]`);
    if (existing) {
      const slot = existing.closest(".lbp-translate-review-slot") || existing;
      if (actions && slot.parentElement === actions && actions.lastElementChild !== slot) {
        actions.append(slot);
      }
      return;
    }
    const textEl = findReviewTextEl(card);
    if (!textEl || !htmlToPlain(textEl.innerHTML)) return;
    card.setAttribute(MARK_ATTR$1, "review");
    const btn = makeButton("review");
    if (actions) {
      const slot = document.createElement("div");
      slot.className = "lbp-translate-review-slot";
      slot.appendChild(btn);
      actions.append(slot);
      return;
    }
    textEl.insertAdjacentElement("afterend", btn);
  }
  function syncReviewButtons() {
    if (settings().translateReviews === false) {
      document.querySelectorAll(`.${BTN_CLASS}[data-lbp-translate-kind="review"]`).forEach((el) => {
        var _a;
        (_a = el.closest(".lbp-translate-review-slot")) == null ? void 0 : _a.remove();
        el.remove();
      });
      document.querySelectorAll(`[${MARK_ATTR$1}="review"]`).forEach((el) => {
        el.removeAttribute(MARK_ATTR$1);
      });
      return;
    }
    findReviewCards().forEach((card) => ensureReviewButton(card));
  }
  function ensureCommentButton(item) {
    const existing = item.querySelector(`.${BTN_CLASS}[data-lbp-translate-kind="comment"]`);
    if (existing) return;
    const textEl = findCommentTextEl(item);
    if (!textEl || !htmlToPlain(textEl.innerHTML)) return;
    item.setAttribute(MARK_ATTR$1, "comment");
    const btn = makeButton("comment");
    const slot = document.createElement("div");
    slot.className = "lbp-translate-comment-slot";
    slot.appendChild(btn);
    item.appendChild(slot);
  }
  function syncCommentButtons() {
    if (settings().translateComments === false) {
      document.querySelectorAll(`.${BTN_CLASS}[data-lbp-translate-kind="comment"]`).forEach((el) => {
        var _a;
        (_a = el.closest(".lbp-translate-comment-slot")) == null ? void 0 : _a.remove();
        el.remove();
      });
      document.querySelectorAll(`[${MARK_ATTR$1}="comment"]`).forEach((el) => {
        el.removeAttribute(MARK_ATTR$1);
      });
      document.querySelectorAll(`li.comment .${RESULT_CLASS}`).forEach((el) => el.remove());
      return;
    }
    findCommentItems().forEach((item) => ensureCommentButton(item));
  }
  function getTargetForButton(btn) {
    const kind = btn.getAttribute("data-lbp-translate-kind");
    if (kind === "desc") {
      const textEl2 = findDescriptionTextEl();
      return textEl2 ? { textEl: textEl2, host: textEl2.parentElement || textEl2 } : null;
    }
    if (kind === "fmp-desc") {
      const root = btn.closest(".lbp-fmp");
      const textEl2 = root == null ? void 0 : root.querySelector(".lbp-fmp__desc");
      return textEl2 ? { textEl: textEl2, host: textEl2.parentElement || textEl2, isFmpDesc: true } : null;
    }
    if (kind === "comment") {
      const item = btn.closest("li.comment");
      if (!item) return null;
      const textEl2 = findCommentTextEl(item);
      return textEl2 ? { textEl: textEl2, host: textEl2, card: item, isComment: true } : null;
    }
    const card = closestReviewHost(btn);
    if (!card) return null;
    const textEl = findReviewTextEl(card);
    return textEl ? { textEl, host: textEl.parentElement || textEl, card } : null;
  }
  function extractReviewHtml(raw) {
    const trimmed = String(raw || "").trim();
    if (!trimmed) return null;
    if (/<!DOCTYPE|<html[\s>]/i.test(trimmed)) return null;
    if (trimmed.startsWith("{")) {
      try {
        const data = JSON.parse(trimmed);
        const fromJson = typeof data.html === "string" && data.html || typeof data.content === "string" && data.content || typeof data.body === "string" && data.body || "";
        return extractReviewHtml(fromJson);
      } catch (e) {
        return null;
      }
    }
    return trimmed;
  }
  async function loadFullReviewHtml(textEl) {
    var _a;
    const path = (_a = textEl == null ? void 0 : textEl.getAttribute) == null ? void 0 : _a.call(textEl, "data-full-text-url");
    if (!path) return null;
    try {
      const url = new URL(path, location.origin).href;
      const response = await fetch(url, {
        credentials: "same-origin",
        headers: { Accept: "text/html, application/json" }
      });
      if (!response.ok) return null;
      return extractReviewHtml(await response.text());
    } catch (e) {
      return null;
    }
  }
  function expandReviewBody(textEl) {
    if (!textEl) return;
    textEl.classList.remove("js-truncated");
    textEl.style.maxHeight = "none";
    textEl.style.overflow = "visible";
    const wrap = textEl.closest(".js-review") || textEl.closest(".js-collapsible-text") || textEl.parentElement;
    if (wrap) {
      wrap.style.maxHeight = "none";
      wrap.style.overflow = "visible";
    }
  }
  function clearBelowResult(host, textEl) {
    var _a, _b, _c, _d, _e, _f, _g, _h;
    const fmp = ((_a = textEl == null ? void 0 : textEl.closest) == null ? void 0 : _a.call(textEl, ".lbp-fmp")) || ((_b = host == null ? void 0 : host.closest) == null ? void 0 : _b.call(host, ".lbp-fmp"));
    if (fmp) {
      fmp.querySelectorAll(`.${RESULT_CLASS}`).forEach((el) => el.remove());
      return;
    }
    const reviewHost = closestReviewHost(textEl) || closestReviewHost(host);
    if (reviewHost) {
      reviewHost.querySelectorAll(`.${RESULT_CLASS}`).forEach((el) => el.remove());
      return;
    }
    const comment = ((_c = textEl == null ? void 0 : textEl.closest) == null ? void 0 : _c.call(textEl, "li.comment")) || ((_d = host == null ? void 0 : host.closest) == null ? void 0 : _d.call(host, "li.comment"));
    if (comment) {
      comment.querySelectorAll(`.${RESULT_CLASS}`).forEach((el) => el.remove());
      return;
    }
    (_e = host == null ? void 0 : host.querySelectorAll) == null ? void 0 : _e.call(host, `.${RESULT_CLASS}`).forEach((el) => el.remove());
    const synopsis = (_f = textEl == null ? void 0 : textEl.closest) == null ? void 0 : _f.call(textEl, "section.production-synopsis");
    (_g = synopsis == null ? void 0 : synopsis.querySelectorAll) == null ? void 0 : _g.call(synopsis, `.${RESULT_CLASS}`).forEach((el) => el.remove());
    const next = textEl == null ? void 0 : textEl.nextElementSibling;
    if ((_h = next == null ? void 0 : next.classList) == null ? void 0 : _h.contains(RESULT_CLASS)) next.remove();
  }
  function placeBelowResult(textEl, box, isComment) {
    var _a, _b;
    if (isComment) {
      const comment = textEl.closest("li.comment");
      const slot = comment == null ? void 0 : comment.querySelector(".lbp-translate-comment-slot");
      if (slot) {
        slot.insertAdjacentElement("beforebegin", box);
        return;
      }
      const body = textEl.closest(".comment-body") || textEl;
      body.insertAdjacentElement("afterend", box);
      return;
    }
    if (((_a = textEl.classList) == null ? void 0 : _a.contains("lbp-fmp__desc")) || textEl.closest(".lbp-fmp")) {
      const slot = (_b = textEl.parentElement) == null ? void 0 : _b.querySelector(".lbp-translate-fmp-desc-slot");
      if (slot) {
        slot.insertAdjacentElement("beforebegin", box);
        return;
      }
      textEl.insertAdjacentElement("afterend", box);
      return;
    }
    if (textEl.closest("article.production-viewing") || textEl.closest(".review-tile")) {
      const wrap = textEl.closest(".js-review") || textEl;
      wrap.insertAdjacentElement("afterend", box);
      return;
    }
    const bodyWrap = textEl.closest(".body-text") || textEl.closest("div.review") || textEl;
    bodyWrap.insertAdjacentElement("afterend", box);
  }
  function mountBelowResult(textEl, host, translatedHtml, isComment = false) {
    clearBelowResult(host, textEl);
    const box = document.createElement("div");
    box.className = `${RESULT_CLASS} ${RESULT_CLASS}--card`;
    box.innerHTML = `
    <div class="lbp-translate-result__head">${escapeHtml(t("translateResultLabel"))}</div>
    <div class="lbp-translate-result__body">${translatedHtml}</div>
  `;
    const synopsis = textEl.closest("section.production-synopsis");
    if (synopsis) {
      const slot = synopsis.querySelector(".lbp-translate-desc-slot");
      if (slot) slot.insertAdjacentElement("beforebegin", box);
      else textEl.insertAdjacentElement("afterend", box);
    } else {
      placeBelowResult(textEl, box, isComment);
    }
    requestAnimationFrame(() => {
      requestAnimationFrame(() => box.classList.add("is-in"));
    });
    return box;
  }
  async function applyTranslation({
    textEl,
    host,
    card,
    btn,
    isReview,
    isComment = false,
    isFmpDesc = false,
    expand = true
  }) {
    var _a;
    if (!textEl) return "skip";
    if ((btn == null ? void 0 : btn.getAttribute(STATE_ATTR)) === "translated") return "skip";
    if (textEl.hasAttribute(ORIG_ATTR) && displayMode() === "replace") return "skip";
    const resultHost = card || textEl.closest("li.comment") || (isFmpDesc ? textEl.closest(".lbp-fmp") : null);
    if ((isReview || isComment || isFmpDesc) && ((_a = resultHost == null ? void 0 : resultHost.querySelector) == null ? void 0 : _a.call(resultHost, `.${RESULT_CLASS}`))) {
      return "skip";
    }
    let sourceHtml = textEl.hasAttribute(ORIG_ATTR) ? textEl.getAttribute(ORIG_ATTR) : textEl.innerHTML;
    const shouldExpand = expand && (isReview || isComment);
    if (shouldExpand) {
      const fullHtml = await loadFullReviewHtml(textEl);
      if (fullHtml) {
        const fullPlain = htmlToPlain(fullHtml);
        const currentPlain = htmlToPlain(sourceHtml);
        if (fullPlain.length > currentPlain.length) {
          sourceHtml = fullHtml;
          textEl.innerHTML = fullHtml;
        }
      }
      expandReviewBody(textEl);
    }
    const plain = htmlToPlain(sourceHtml);
    if (!plain) return "skip";
    const tl = resolveTranslateTarget$1();
    setButtonLabel(btn, "loading");
    const result = await translateText(plain, tl);
    if (!(result == null ? void 0 : result.text)) {
      setButtonLabel(btn, "error");
      if (btn) setTimeout(() => setButtonLabel(btn, "idle"), 1800);
      return "error";
    }
    const detected = String(result.detectedSourceLang || "").toLowerCase().slice(0, 2);
    const targetShort = String(tl).toLowerCase().slice(0, 2);
    if (detected && detected === targetShort && result.text.trim() === plain) {
      if (btn) btn.style.display = "none";
      setButtonLabel(btn, "idle");
      return "same";
    }
    const translatedHtml = plainToHtml(result.text);
    const mode = displayMode();
    if (isFmpDesc) expandFmpDescription(textEl);
    if (mode === "below") {
      mountBelowResult(textEl, host, translatedHtml, isComment);
      if (btn) {
        btn.setAttribute(STATE_ATTR, "translated");
        setButtonLabel(btn, "hide");
      }
      if (isFmpDesc) notifyFmpContentChanged(textEl);
      return "ok";
    }
    if (!textEl.hasAttribute(ORIG_ATTR)) {
      textEl.setAttribute(ORIG_ATTR, sourceHtml);
    }
    textEl.innerHTML = translatedHtml;
    if (shouldExpand) expandReviewBody(textEl);
    if (btn) {
      btn.setAttribute(STATE_ATTR, "translated");
      setButtonLabel(btn, "original");
    }
    if (isFmpDesc) notifyFmpContentChanged(textEl);
    return "ok";
  }
  async function onTranslateClick(e) {
    var _a, _b;
    const btn = (_b = (_a = e.target) == null ? void 0 : _a.closest) == null ? void 0 : _b.call(_a, `.${BTN_CLASS}`);
    if (!btn || btn.classList.contains("is-loading")) return;
    e.preventDefault();
    e.stopPropagation();
    const target = getTargetForButton(btn);
    if (!target) return;
    const { textEl, host, card, isComment = false, isFmpDesc = false } = target;
    const mode = displayMode();
    const state2 = btn.getAttribute(STATE_ATTR) || "idle";
    const kind = btn.getAttribute("data-lbp-translate-kind");
    const isReview = kind === "review";
    if (mode === "replace" && state2 === "translated") {
      const orig = textEl.getAttribute(ORIG_ATTR);
      if (orig != null) textEl.innerHTML = orig;
      textEl.removeAttribute(ORIG_ATTR);
      btn.removeAttribute(STATE_ATTR);
      setButtonLabel(btn, "idle");
      if (isFmpDesc) {
        textEl.classList.remove("lbp-fmp__desc--expanded");
        notifyFmpContentChanged(textEl);
      }
      return;
    }
    if (mode === "below" && state2 === "translated") {
      clearBelowResult(host, textEl);
      btn.removeAttribute(STATE_ATTR);
      setButtonLabel(btn, "idle");
      if (isFmpDesc) {
        textEl.classList.remove("lbp-fmp__desc--expanded");
        notifyFmpContentChanged(textEl);
      }
      return;
    }
    await applyTranslation({
      textEl,
      host,
      card,
      btn,
      isReview,
      isComment,
      isFmpDesc
    });
  }
  function ensureTranslateClicks() {
    if (clicksBound) return;
    clicksBound = true;
    document.addEventListener("click", onTranslateClick, true);
  }
  function stopAutoTranslate() {
    if (autoObserver) {
      autoObserver.disconnect();
      autoObserver = null;
    }
    autoQueue.length = 0;
    autoActive = 0;
  }
  function pumpAutoQueue() {
    while (autoActive < AUTO_CONCURRENCY && autoQueue.length) {
      const card = autoQueue.shift();
      if (!(card == null ? void 0 : card.isConnected)) continue;
      if (card.getAttribute(AUTO_ATTR) === "done" || card.getAttribute(AUTO_ATTR) === "busy") {
        continue;
      }
      autoActive += 1;
      card.setAttribute(AUTO_ATTR, "busy");
      const textEl = findReviewTextEl(card);
      const btn = reviewButton(card);
      const host = (textEl == null ? void 0 : textEl.parentElement) || textEl;
      Promise.resolve().then(
        () => applyTranslation({
          textEl,
          host,
          card,
          btn,
          isReview: true,
          expand: false
        })
      ).then((status) => {
        if (status === "ok" || status === "same") card.setAttribute(AUTO_ATTR, "done");
        else card.removeAttribute(AUTO_ATTR);
      }).catch(() => {
        card.removeAttribute(AUTO_ATTR);
      }).finally(() => {
        autoActive -= 1;
        pumpAutoQueue();
      });
    }
  }
  function enqueueAutoTranslate(card) {
    if (!card || card.getAttribute(AUTO_ATTR) === "done" || card.getAttribute(AUTO_ATTR) === "busy") {
      return;
    }
    if (autoQueue.includes(card)) return;
    autoQueue.push(card);
    pumpAutoQueue();
  }
  function syncAutoTranslate() {
    const enabled = settings().showTranslate !== false && settings().translateReviews !== false && settings().translateReviewsAuto === true;
    if (!enabled) {
      stopAutoTranslate();
      document.querySelectorAll(`[${AUTO_ATTR}="busy"]`).forEach((el) => {
        el.removeAttribute(AUTO_ATTR);
      });
      return;
    }
    if (!autoObserver) {
      autoObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const card = entry.target;
            autoObserver == null ? void 0 : autoObserver.unobserve(card);
            enqueueAutoTranslate(card);
          }
        },
        { root: null, rootMargin: AUTO_ROOT_MARGIN, threshold: 0.15 }
      );
    }
    findReviewCards().forEach((card) => {
      if (card.getAttribute(AUTO_ATTR) === "done" || card.getAttribute(AUTO_ATTR) === "busy") {
        return;
      }
      const textEl = findReviewTextEl(card);
      if (!textEl || !htmlToPlain(textEl.innerHTML)) return;
      autoObserver.observe(card);
    });
  }
  function syncTranslateUi(nextSettings) {
    if (nextSettings) runtimeSettings = nextSettings;
    ensureTranslateClicks();
    if (settings().showTranslate === false) {
      removeTranslateUi();
      return;
    }
    ensureDescriptionButton();
    syncFmpDescriptionButtons();
    syncReviewButtons();
    syncCommentButtons();
    syncAutoTranslate();
  }
  function syncFilmMiniProfileTranslate(root, nextSettings) {
    if (nextSettings) runtimeSettings = nextSettings;
    ensureTranslateClicks();
    if (!root || settings().showTranslate === false) return;
    syncFmpDescriptionButtons(root);
  }
  const HOVER_ATTR$1 = "data-lbp-ump-hover";
  const MARK_ATTR = "data-lbp-ump";
  const PRELOAD_ATTR = "data-lbp-ump-preload";
  const POPOVER_ID$1 = "lbp-user-mini-profile";
  const UMP_SKIP = `#${POPOVER_ID$1}, .lbp-ump, .lbp-settings-dock, #lbp-film-mini-profile, .lbp-fmp, #lbp-person-mini-profile, .lbp-pmp`;
  const DEFAULT_SETTINGS_FALLBACK$1 = {
    showUserMiniProfile: true,
    fmpOpenMode: "hover",
    preloadUserMiniProfile: false,
    umpShowBio: true,
    umpShowStats: true,
    umpShowLocation: true,
    umpShowFavorites: true,
    umpShowRecent: true,
    umpShowLevels: true,
    cacheHours: 24,
    cacheUserMiniProfile: true
  };
  const state$2 = {
    settingsRef: null,
    bound: false,
    openTimer: 0,
    closeTimer: 0,
    leaveTimer: 0,
    leaveHandler: null,
    activeTarget: null,
    activeUsername: "",
    popoverEl: null,
    fetchSeq: 0,
    inFlightFetches: 0,
    fetchQueue: [],
    preloadObserver: null,
    preloadQueued: /* @__PURE__ */ new Set(),
    profileFetches: /* @__PURE__ */ new Map()
  };
  function currentSettings$1() {
    return state$2.settingsRef || DEFAULT_SETTINGS_FALLBACK$1;
  }
  function setSettingsRef$1(settings2) {
    state$2.settingsRef = settings2 || currentSettings$1();
  }
  let onPopoverLeave$1 = null;
  function setPopoverLeaveHandler$1(handler) {
    onPopoverLeave$1 = handler;
  }
  function cancelCloseTimer$1() {
    window.clearTimeout(state$2.closeTimer);
    window.clearTimeout(state$2.openTimer);
  }
  function requestCloseIfIdle$1() {
    var _a;
    const el = state$2.popoverEl;
    if (!(el == null ? void 0 : el.classList.contains("is-open"))) return;
    if ((_a = el.matches) == null ? void 0 : _a.call(el, ":hover")) {
      cancelCloseTimer$1();
      return;
    }
    onPopoverLeave$1 == null ? void 0 : onPopoverLeave$1();
  }
  function ensurePopover$1() {
    if (state$2.popoverEl && document.body.contains(state$2.popoverEl)) {
      return state$2.popoverEl;
    }
    state$2.popoverEl = document.createElement("div");
    state$2.popoverEl.id = POPOVER_ID$1;
    state$2.popoverEl.className = "lbp-ump";
    state$2.popoverEl.setAttribute("role", "dialog");
    state$2.popoverEl.setAttribute("aria-hidden", "true");
    state$2.popoverEl.addEventListener("pointerenter", () => {
      window.clearTimeout(state$2.closeTimer);
    });
    state$2.popoverEl.addEventListener("pointerleave", (event) => {
      var _a;
      const related = event.relatedTarget;
      const fmp = document.getElementById("lbp-film-mini-profile");
      if (related && ((_a = fmp == null ? void 0 : fmp.contains) == null ? void 0 : _a.call(fmp, related))) {
        window.clearTimeout(state$2.closeTimer);
        return;
      }
      if (isOpenFromUserCard()) {
        window.clearTimeout(state$2.closeTimer);
        return;
      }
      onPopoverLeave$1 == null ? void 0 : onPopoverLeave$1();
    });
    document.body.appendChild(state$2.popoverEl);
    return state$2.popoverEl;
  }
  function finishHidePopover$1() {
    var _a, _b;
    window.clearTimeout(state$2.leaveTimer);
    if (state$2.popoverEl && state$2.leaveHandler) {
      state$2.popoverEl.removeEventListener("transitionend", state$2.leaveHandler);
      state$2.leaveHandler = null;
    }
    if (!state$2.popoverEl) return;
    state$2.popoverEl.classList.remove(
      "is-open",
      "is-leaving",
      "is-loading",
      "is-ready"
    );
    state$2.popoverEl.setAttribute("aria-hidden", "true");
    state$2.popoverEl.innerHTML = "";
    (_b = (_a = state$2.activeTarget) == null ? void 0 : _a.removeAttribute) == null ? void 0 : _b.call(_a, HOVER_ATTR$1);
    state$2.activeTarget = null;
    state$2.activeUsername = "";
  }
  function hidePopover$1({ immediate = false } = {}) {
    if (!state$2.popoverEl) return;
    window.clearTimeout(state$2.leaveTimer);
    if (state$2.leaveHandler) {
      state$2.popoverEl.removeEventListener("transitionend", state$2.leaveHandler);
      state$2.leaveHandler = null;
    }
    const wasOpen = state$2.popoverEl.classList.contains("is-open");
    if (immediate || !wasOpen) {
      finishHidePopover$1();
      return;
    }
    state$2.popoverEl.classList.add("is-leaving");
    state$2.popoverEl.classList.remove("is-open", "is-loading", "is-ready");
    state$2.popoverEl.setAttribute("aria-hidden", "true");
    state$2.leaveHandler = (event) => {
      if (event.target !== state$2.popoverEl) return;
      if (event.propertyName !== "opacity" && event.propertyName !== "transform") {
        return;
      }
      finishHidePopover$1();
    };
    state$2.popoverEl.addEventListener("transitionend", state$2.leaveHandler);
    state$2.leaveTimer = window.setTimeout(finishHidePopover$1, FILM_LEAVE_MS);
  }
  function openPopover$1(el) {
    window.clearTimeout(state$2.leaveTimer);
    if (state$2.leaveHandler) {
      el.removeEventListener("transitionend", state$2.leaveHandler);
      state$2.leaveHandler = null;
    }
    el.classList.remove("is-leaving");
    if (!el.classList.contains("is-open")) {
      void el.offsetWidth;
    }
    el.classList.add("is-open");
    el.setAttribute("aria-hidden", "false");
    requestAnimationFrame(() => {
      el.classList.add("is-ready");
    });
  }
  function positionPopover$1(anchor) {
    const el = ensurePopover$1();
    const rect = anchor.getBoundingClientRect();
    const pad = 10;
    const cardW = el.offsetWidth || 340;
    const cardH = el.offsetHeight || 420;
    let left = rect.right + pad;
    let top = rect.top + rect.height / 2 - cardH / 2;
    if (left + cardW > window.innerWidth - 12) {
      left = rect.left - cardW - pad;
    }
    if (left < 12) {
      left = Math.max(
        12,
        Math.min(
          window.innerWidth - cardW - 12,
          rect.left + rect.width / 2 - cardW / 2
        )
      );
      top = rect.bottom + pad;
      if (top + cardH > window.innerHeight - 12) {
        top = rect.top - cardH - pad;
      }
    }
    top = Math.max(12, Math.min(window.innerHeight - cardH - 12, top));
    el.style.left = `${Math.round(left)}px`;
    el.style.top = `${Math.round(top)}px`;
  }
  const POPOVER_ID = "lbp-person-mini-profile";
  const HOVER_ATTR = "data-lbp-pmp-hover";
  const PMP_SKIP = `#${POPOVER_ID}, .lbp-pmp, .lbp-settings-dock`;
  const TRIGGER_SELECTOR = "a.lbp-cast-card[href], a.lbp-crew-card[href]";
  const DEFAULT_SETTINGS_FALLBACK = {
    showPersonMiniProfile: true,
    fmpOpenMode: "hover",
    pmpShowBio: true,
    pmpShowProgress: true,
    pmpShowRecent: true,
    pmpShowBest: true,
    cacheHours: 24,
    cachePersonMiniProfile: true
  };
  const state$1 = {
    settingsRef: null,
    bound: false,
    openTimer: 0,
    closeTimer: 0,
    leaveTimer: 0,
    leaveHandler: null,
    activeTrigger: null,
    activePath: "",
    popoverEl: null,
    fetchSeq: 0,
    personFetches: /* @__PURE__ */ new Map(),
    openedByKeyboard: false,
    suppressFocusOpenFor: null,
    repainting: false,
    pointerDownInsidePopover: false
  };
  function currentSettings() {
    return state$1.settingsRef || DEFAULT_SETTINGS_FALLBACK;
  }
  function setSettingsRef(settings2) {
    state$1.settingsRef = settings2 || currentSettings();
  }
  let onPopoverLeave = null;
  let onPopoverEnter = null;
  function setPopoverLeaveHandler(handler) {
    onPopoverLeave = handler;
  }
  function setPopoverEnterHandler(handler) {
    onPopoverEnter = handler;
  }
  function cancelCloseTimer() {
    window.clearTimeout(state$1.closeTimer);
    window.clearTimeout(state$1.openTimer);
  }
  function requestCloseIfIdle() {
    var _a;
    const el = state$1.popoverEl;
    if (!(el == null ? void 0 : el.classList.contains("is-open"))) return;
    if (((_a = el.matches) == null ? void 0 : _a.call(el, ":hover")) || el.contains(document.activeElement)) {
      cancelCloseTimer();
      return;
    }
    onPopoverLeave == null ? void 0 : onPopoverLeave();
  }
  function ensurePopover() {
    if (state$1.popoverEl && document.body.contains(state$1.popoverEl)) {
      return state$1.popoverEl;
    }
    state$1.popoverEl = document.createElement("div");
    state$1.popoverEl.id = POPOVER_ID;
    state$1.popoverEl.className = "lbp-pmp";
    state$1.popoverEl.setAttribute("role", "dialog");
    state$1.popoverEl.setAttribute("aria-hidden", "true");
    state$1.popoverEl.addEventListener("pointerenter", () => {
      window.clearTimeout(state$1.closeTimer);
      onPopoverEnter == null ? void 0 : onPopoverEnter();
    });
    state$1.popoverEl.addEventListener("pointerleave", (event) => {
      var _a, _b, _c;
      const related = event.relatedTarget;
      if (related && (state$1.popoverEl.contains(related) || ((_b = (_a = state$1.activeTrigger) == null ? void 0 : _a.contains) == null ? void 0 : _b.call(_a, related)))) {
        return;
      }
      const filmEl = document.getElementById("lbp-film-mini-profile");
      if (isOpenFromPersonCard() || related && ((_c = filmEl == null ? void 0 : filmEl.contains) == null ? void 0 : _c.call(filmEl, related))) {
        window.clearTimeout(state$1.closeTimer);
        return;
      }
      onPopoverLeave == null ? void 0 : onPopoverLeave();
    });
    document.body.appendChild(state$1.popoverEl);
    return state$1.popoverEl;
  }
  function finishHidePopover() {
    var _a, _b;
    window.clearTimeout(state$1.leaveTimer);
    if (state$1.popoverEl && state$1.leaveHandler) {
      state$1.popoverEl.removeEventListener("transitionend", state$1.leaveHandler);
      state$1.leaveHandler = null;
    }
    if (!state$1.popoverEl) return;
    state$1.popoverEl.classList.remove(
      "is-open",
      "is-leaving",
      "is-loading",
      "is-ready"
    );
    state$1.popoverEl.setAttribute("aria-hidden", "true");
    state$1.popoverEl.innerHTML = "";
    (_b = (_a = state$1.activeTrigger) == null ? void 0 : _a.removeAttribute) == null ? void 0 : _b.call(_a, HOVER_ATTR);
    state$1.activeTrigger = null;
    state$1.activePath = "";
    state$1.openedByKeyboard = false;
  }
  function hidePopover({ immediate = false } = {}) {
    if (!state$1.popoverEl) return;
    state$1.fetchSeq += 1;
    state$1.activePath = "";
    window.clearTimeout(state$1.leaveTimer);
    if (state$1.leaveHandler) {
      state$1.popoverEl.removeEventListener("transitionend", state$1.leaveHandler);
      state$1.leaveHandler = null;
    }
    const wasOpen = state$1.popoverEl.classList.contains("is-open");
    if (immediate || !wasOpen) {
      finishHidePopover();
      return;
    }
    state$1.popoverEl.classList.add("is-leaving");
    state$1.popoverEl.classList.remove("is-open", "is-loading", "is-ready");
    state$1.popoverEl.setAttribute("aria-hidden", "true");
    state$1.leaveHandler = (event) => {
      if (event.target !== state$1.popoverEl) return;
      if (event.propertyName !== "opacity" && event.propertyName !== "transform") {
        return;
      }
      finishHidePopover();
    };
    state$1.popoverEl.addEventListener("transitionend", state$1.leaveHandler);
    state$1.leaveTimer = window.setTimeout(finishHidePopover, FILM_LEAVE_MS);
  }
  function openPopover(el) {
    window.clearTimeout(state$1.leaveTimer);
    if (state$1.leaveHandler) {
      el.removeEventListener("transitionend", state$1.leaveHandler);
      state$1.leaveHandler = null;
    }
    el.classList.remove("is-leaving");
    if (!el.classList.contains("is-open")) {
      void el.offsetWidth;
    }
    el.classList.add("is-open");
    el.setAttribute("aria-hidden", "false");
    requestAnimationFrame(() => {
      el.classList.add("is-ready");
    });
  }
  function positionPopover(anchor) {
    const el = ensurePopover();
    const rect = anchor.getBoundingClientRect();
    const pad = 10;
    const cardW = el.offsetWidth || 340;
    const cardH = el.offsetHeight || 420;
    let left = rect.right + pad;
    let top = rect.top + rect.height / 2 - cardH / 2;
    if (left + cardW > window.innerWidth - 12) {
      left = rect.left - cardW - pad;
    }
    if (left < 12) {
      left = Math.max(
        12,
        Math.min(
          window.innerWidth - cardW - 12,
          rect.left + rect.width / 2 - cardW / 2
        )
      );
      top = rect.bottom + pad;
      if (top + cardH > window.innerHeight - 12) {
        top = rect.top - cardH - pad;
      }
    }
    top = Math.max(12, Math.min(window.innerHeight - cardH - 12, top));
    el.style.left = `${Math.round(left)}px`;
    el.style.top = `${Math.round(top)}px`;
  }
  function decoratePosters(root = document) {
    if (currentSettings$2().showFilmMiniProfile === false) {
      clearAllPosterMarks();
      stopFilmPreload();
      return;
    }
    const scope = root.querySelectorAll ? root : document;
    scope.querySelectorAll(POSTER_SELECTOR$1).forEach((poster) => {
      markPoster(poster);
    });
    scheduleFilmPreload();
  }
  const decoratePostersSoon = debounce(() => decoratePosters(), 120);
  function mergeBool(fetched, hint) {
    if (fetched === true || hint === true) return true;
    if (fetched != null) return fetched;
    if (hint != null) return hint;
    return null;
  }
  function mergeUser(hint, fetched) {
    var _a, _b;
    if (!fetched && !hint) return null;
    return {
      watched: mergeBool(fetched == null ? void 0 : fetched.watched, hint == null ? void 0 : hint.watched),
      liked: mergeBool(fetched == null ? void 0 : fetched.liked, hint == null ? void 0 : hint.liked),
      inWatchlist: mergeBool(fetched == null ? void 0 : fetched.inWatchlist, hint == null ? void 0 : hint.inWatchlist),
      rating: (_b = (_a = fetched == null ? void 0 : fetched.rating) != null ? _a : hint == null ? void 0 : hint.rating) != null ? _b : null,
      activityUrl: (fetched == null ? void 0 : fetched.activityUrl) || "",
      username: (fetched == null ? void 0 : fetched.username) || "",
      logUrl: (fetched == null ? void 0 : fetched.logUrl) || ""
    };
  }
  function hasUsefulUserHint(hint) {
    return Boolean(
      hint && (hint.watched != null || hint.liked != null || hint.inWatchlist != null || hint.rating != null)
    );
  }
  async function paintCard$2(poster, ctx, { soft = false } = {}) {
    const el = ensurePopover$2();
    el.classList.toggle("is-loading", Boolean(ctx.loadingProfile && !ctx.profile));
    if (soft) el.classList.remove("is-ready");
    el.innerHTML = renderCard$2(ctx);
    syncFilmMiniProfileTranslate(el, currentSettings$2());
    openPopover$2(el);
    if (soft) {
      void el.offsetWidth;
      requestAnimationFrame(() => {
        el.classList.add("is-ready");
        positionPopover$2(poster);
      });
    } else {
      positionPopover$2(poster);
      requestAnimationFrame(() => positionPopover$2(poster));
    }
  }
  async function showForPoster(poster, { slug, title, year, posterHint, userHint }) {
    var _a, _b;
    const nestedInUserCard = Boolean((_a = poster.closest) == null ? void 0 : _a.call(poster, UMP_POPOVER_SELECTOR));
    const nestedInPersonCard = Boolean((_b = poster.closest) == null ? void 0 : _b.call(poster, PMP_POPOVER_SELECTOR));
    if (nestedInUserCard) {
      cancelCloseTimer$1();
      hidePopover({ immediate: true });
    } else if (nestedInPersonCard) {
      cancelCloseTimer();
      hidePopover$1({ immediate: true });
    } else {
      hidePopover$1({ immediate: true });
      hidePopover({ immediate: true });
    }
    const el = ensurePopover$2();
    el.classList.toggle("lbp-fmp--nested", nestedInUserCard || nestedInPersonCard);
    state$3.activePoster = poster;
    state$3.activeSlug = slug;
    const seq = ++state$3.fetchSeq;
    const settings2 = currentSettings$2();
    const wantsUser = settings2.fmpShowUserStatus !== false;
    let profile = peekCachedFilmMiniProfile(slug, settings2.cacheHours);
    let user = wantsUser ? mergeUser(userHint, peekCachedUserState(slug)) : null;
    let enrichState = { rt: null, mc: null };
    let scoresDone = false;
    let userDone = !wantsUser || Boolean(peekCachedUserState(slug)) || hasUsefulUserHint(userHint);
    const ctx = (extra = {}) => ({
      slug,
      titleHint: title,
      yearHint: year,
      posterHint,
      profile,
      user,
      loadingProfile: !profile,
      loadingUser: wantsUser && !userDone,
      loadingScores: !scoresDone,
      ...enrichState,
      ...extra
    });
    await paintCard$2(poster, ctx());
    const profilePromise = ensureProfileFetch$1(slug);
    const userPromise = wantsUser ? profilePromise.then(() => ensureUserStateFetch(slug)) : Promise.resolve(null);
    const enrichPromise = profilePromise.then(
      (loaded) => ensureScoreEnrich({
        slug,
        title: (loaded == null ? void 0 : loaded.title) || title,
        year: (loaded == null ? void 0 : loaded.year) ? Number(loaded.year) : year,
        tmdbId: (loaded == null ? void 0 : loaded.tmdbId) || null
      })
    );
    const maybeRepaint = async () => {
      if (seq !== state$3.fetchSeq || state$3.activeSlug !== slug) return;
      await paintCard$2(poster, ctx({ loadingProfile: !profile }), { soft: true });
    };
    enrichPromise.then(async (result) => {
      if (seq !== state$3.fetchSeq || state$3.activeSlug !== slug) return;
      enrichState = result;
      scoresDone = true;
      await maybeRepaint();
    });
    userPromise.then(async (fetchedUser) => {
      if (seq !== state$3.fetchSeq || state$3.activeSlug !== slug) return;
      userDone = true;
      user = mergeUser(userHint, fetchedUser);
      await maybeRepaint();
    });
    profile = await profilePromise;
    if (seq !== state$3.fetchSeq || state$3.activeSlug !== slug) return;
    el.classList.remove("is-loading");
    if (!profile) {
      el.classList.remove("is-ready");
      el.innerHTML = renderError$2(slug, title);
      void el.offsetWidth;
      requestAnimationFrame(() => {
        el.classList.add("is-ready");
        positionPopover$2(poster);
      });
      const result = await enrichPromise;
      if (seq !== state$3.fetchSeq || state$3.activeSlug !== slug) return;
      enrichState = result;
      scoresDone = true;
      if ((result == null ? void 0 : result.rt) || (result == null ? void 0 : result.mc)) {
        await paintCard$2(
          poster,
          {
            slug,
            titleHint: title,
            yearHint: year,
            posterHint,
            profile: null,
            user,
            loadingProfile: false,
            loadingUser: false,
            loadingScores: false,
            ...enrichState
          },
          { soft: true }
        );
      }
      return;
    }
    if (wantsUser && !peekCachedUserState(slug)) ;
    else if (wantsUser) {
      user = mergeUser(userHint, peekCachedUserState(slug));
      userDone = true;
    }
    await maybeRepaint();
  }
  function isContextMenuMode$2() {
    return currentSettings$2().fmpOpenMode === "contextmenu";
  }
  function scheduleOpen$2(poster, hit) {
    var _a;
    window.clearTimeout(state$3.closeTimer);
    window.clearTimeout(state$3.openTimer);
    if ((_a = state$3.popoverEl) == null ? void 0 : _a.classList.contains("is-leaving")) {
      state$3.popoverEl.classList.remove("is-leaving");
    }
    state$3.openTimer = window.setTimeout(() => {
      showForPoster(poster, hit);
    }, FILM_HOVER_OPEN_MS);
  }
  function nestedParentOf(poster) {
    var _a, _b;
    if (!poster) return "";
    if ((_a = poster.closest) == null ? void 0 : _a.call(poster, UMP_POPOVER_SELECTOR)) return "user";
    if ((_b = poster.closest) == null ? void 0 : _b.call(poster, PMP_POPOVER_SELECTOR)) return "person";
    return "";
  }
  function scheduleClose$2() {
    if (isContextMenuMode$2()) return;
    window.clearTimeout(state$3.openTimer);
    window.clearTimeout(state$3.closeTimer);
    const nestedParent = nestedParentOf(state$3.activePoster);
    state$3.closeTimer = window.setTimeout(() => {
      hidePopover$2();
      if (nestedParent === "user") requestCloseIfIdle$1();
      else if (nestedParent === "person") requestCloseIfIdle();
    }, FILM_HOVER_CLOSE_MS);
  }
  setPopoverLeaveHandler$2(scheduleClose$2);
  setPopoverEnterHandler$1(() => {
    cancelCloseTimer$1();
    cancelCloseTimer();
  });
  function resolvePoster(target) {
    var _a, _b, _c, _d;
    if (!target || target.nodeType !== 1) return null;
    const pmpPoster = pmpPosterRoot(target);
    if (pmpPoster) {
      if (!isEligiblePoster(pmpPoster)) return null;
      return markPoster(pmpPoster);
    }
    const umpPoster = umpPosterRoot(target);
    if (umpPoster) {
      if (!isEligiblePoster(umpPoster)) return null;
      return markPoster(umpPoster);
    }
    if ((_a = target.closest) == null ? void 0 : _a.call(target, FMP_SKIP)) return null;
    if ((_b = target.closest) == null ? void 0 : _b.call(target, UMP_POPOVER_SELECTOR)) return null;
    if ((_c = target.closest) == null ? void 0 : _c.call(target, PMP_POPOVER_SELECTOR)) return null;
    const poster = (_d = target.closest) == null ? void 0 : _d.call(target, POSTER_SELECTOR$1);
    if (!poster || !isEligiblePoster(poster)) return null;
    return markPoster(poster);
  }
  function warmPoster(hit) {
    if (!peekCachedFilmMiniProfile(hit.slug, currentSettings$2().cacheHours)) {
      ensureProfileFetch$1(hit.slug);
    }
  }
  function onPointerOver$2(event) {
    var _a, _b, _c, _d, _e;
    if (currentSettings$2().showFilmMiniProfile === false) return;
    const hit = resolvePoster(event.target);
    if (!hit) return;
    if ((_b = (_a = hit.poster).closest) == null ? void 0 : _b.call(_a, UMP_POPOVER_SELECTOR)) {
      cancelCloseTimer$1();
    }
    if ((_d = (_c = hit.poster).closest) == null ? void 0 : _d.call(_c, PMP_POPOVER_SELECTOR)) {
      cancelCloseTimer();
    }
    warmPoster(hit);
    if (isContextMenuMode$2()) return;
    if (hit.poster === state$3.activePoster && ((_e = state$3.popoverEl) == null ? void 0 : _e.classList.contains("is-open"))) {
      window.clearTimeout(state$3.closeTimer);
      return;
    }
    hit.poster.setAttribute(HOVER_ATTR$2, "1");
    scheduleOpen$2(hit.poster, hit);
  }
  function onPointerOut$2(event) {
    var _a;
    if (isContextMenuMode$2()) return;
    const hit = resolvePoster(event.target);
    if (!hit) return;
    const related = event.relatedTarget;
    if (related && (hit.poster.contains(related) || ((_a = state$3.popoverEl) == null ? void 0 : _a.contains(related)))) {
      return;
    }
    hit.poster.removeAttribute(HOVER_ATTR$2);
    scheduleClose$2();
  }
  function onContextMenu$2(event) {
    var _a, _b;
    if (currentSettings$2().showFilmMiniProfile === false) return;
    if (!isContextMenuMode$2()) return;
    const hit = resolvePoster(event.target);
    if (!hit) return;
    event.preventDefault();
    event.stopPropagation();
    warmPoster(hit);
    window.clearTimeout(state$3.openTimer);
    window.clearTimeout(state$3.closeTimer);
    if ((_a = state$3.popoverEl) == null ? void 0 : _a.classList.contains("is-leaving")) {
      state$3.popoverEl.classList.remove("is-leaving");
    }
    if (state$3.activePoster && state$3.activePoster !== hit.poster) {
      state$3.activePoster.removeAttribute(HOVER_ATTR$2);
    }
    hit.poster.setAttribute(HOVER_ATTR$2, "1");
    if (hit.poster === state$3.activePoster && ((_b = state$3.popoverEl) == null ? void 0 : _b.classList.contains("is-open"))) {
      return;
    }
    showForPoster(hit.poster, hit);
  }
  function onDocumentPointerDown$2(event) {
    var _a;
    if (!isContextMenuMode$2()) return;
    if (!((_a = state$3.popoverEl) == null ? void 0 : _a.classList.contains("is-open"))) return;
    if (state$3.popoverEl.contains(event.target)) return;
    if (event.button === 2 && resolvePoster(event.target)) return;
    hidePopover$2();
  }
  function onDocumentKeydown$2(event) {
    var _a;
    if (!isContextMenuMode$2()) return;
    if (event.key !== "Escape") return;
    if (!((_a = state$3.popoverEl) == null ? void 0 : _a.classList.contains("is-open"))) return;
    event.preventDefault();
    hidePopover$2();
  }
  function onScrollOrResize$2() {
    var _a;
    if (!((_a = state$3.popoverEl) == null ? void 0 : _a.classList.contains("is-open")) || !state$3.activePoster) {
      return;
    }
    if (!document.contains(state$3.activePoster)) {
      hidePopover$2({ immediate: true });
      return;
    }
    positionPopover$2(state$3.activePoster);
  }
  function bindFilmMiniProfiles() {
    if (currentSettings$2().showFilmMiniProfile === false) {
      hidePopover$2({ immediate: true });
      clearAllPosterMarks();
      stopFilmPreload();
      return;
    }
    if (state$3.bound) return;
    state$3.bound = true;
    document.addEventListener("pointerover", onPointerOver$2, true);
    document.addEventListener("pointerout", onPointerOut$2, true);
    document.addEventListener("contextmenu", onContextMenu$2, true);
    document.addEventListener("pointerdown", onDocumentPointerDown$2, true);
    document.addEventListener("keydown", onDocumentKeydown$2, true);
    window.addEventListener("scroll", onScrollOrResize$2, true);
    window.addEventListener("resize", onScrollOrResize$2);
  }
  function scheduleFilmMiniProfiles(settings2) {
    setSettingsRef$2(settings2 || currentSettings$2());
    bindFilmMiniProfiles();
    decoratePostersSoon();
  }
  const RECENT_LIMIT = 4;
  const TOP_RATED_LIMIT = 4;
  const inFlight$1 = /* @__PURE__ */ new Map();
  function personMiniCacheKey(personPath) {
    const parsed = parsePersonPath(personPath);
    const key = parsed ? `${parsed.role.toLowerCase()}:${parsed.slug.toLowerCase()}` : String(personPath || "").trim().toLowerCase();
    return `person:mini:v2:${key}`;
  }
  function peekCachedPersonMiniProfile(personPath, cacheHours) {
    const parsed = parsePersonPath(personPath);
    if (!parsed) return null;
    const cached = readCache(
      personMiniCacheKey(parsed.path),
      Math.max(0, Number(cacheHours) || 0) * 60 * 60 * 1e3
    );
    if (!cached || typeof cached !== "object") return null;
    if (!cached.path || !Array.isArray(cached.recent)) return null;
    return cached;
  }
  function dedupeFilms(films) {
    const out = [];
    const seen = /* @__PURE__ */ new Set();
    for (const film of Array.isArray(films) ? films : []) {
      const slug = String((film == null ? void 0 : film.slug) || "").trim().toLowerCase();
      if (!slug || seen.has(slug)) continue;
      const year = Number(film.year);
      seen.add(slug);
      out.push({
        ...film,
        slug,
        year: Number.isFinite(year) && year > 0 ? Math.floor(year) : null
      });
    }
    return out;
  }
  function byYearDesc(a, b) {
    const ay = a.film.year == null ? -Infinity : a.film.year;
    const by = b.film.year == null ? -Infinity : b.film.year;
    if (ay !== by) return by - ay;
    return a.index - b.index;
  }
  function deriveRecentFilms(films, currentYear = (/* @__PURE__ */ new Date()).getFullYear(), limit = RECENT_LIMIT) {
    const unique = dedupeFilms(films);
    const indexed = unique.map((film, index) => ({ film, index }));
    const released = indexed.filter(
      ({ film }) => film.year != null && film.year <= currentYear
    );
    const withYear = indexed.filter(({ film }) => film.year != null);
    const pool = released.length ? released : withYear.length ? withYear : indexed;
    return pool.slice().sort(byYearDesc).slice(0, limit).map(({ film }) => film);
  }
  async function resolveFilmPosters(films) {
    const bySlug = /* @__PURE__ */ new Map();
    for (const film of films) {
      if (!(film == null ? void 0 : film.slug)) continue;
      const existing = bySlug.get(film.slug);
      if (!existing) {
        bySlug.set(film.slug, {
          posterUrl: film.posterUrl || "",
          posterKey: film.posterKey || ""
        });
      } else {
        if (!existing.posterUrl && film.posterUrl) {
          existing.posterUrl = film.posterUrl;
        }
        if (!existing.posterKey && film.posterKey) {
          existing.posterKey = film.posterKey;
        }
      }
    }
    const entries = [...bySlug.entries()];
    await Promise.all(
      entries.map(async ([slug, entry]) => {
        if (!entry.posterUrl) {
          entry.posterUrl = await loadFilmPosterUrl(slug, entry.posterKey);
        }
      })
    );
    const resolved = new Map(entries.map(([slug, entry]) => [slug, entry.posterUrl]));
    for (const film of films) {
      if (!film) continue;
      const url = resolved.get(film.slug);
      if (url) film.posterUrl = url;
      delete film.posterKey;
    }
  }
  function parseRatingPageFilms(html) {
    const doc = new DOMParser().parseFromString(String(html || ""), "text/html");
    if (!doc.querySelector(
      "h1.contextual-title, .poster-grid, section.progress-panel, .contributor-image"
    )) {
      throw new Error("Unexpected Letterboxd person rating page.");
    }
    return parsePersonFilms(doc, TOP_RATED_LIMIT);
  }
  async function fetchPersonMiniProfile(personPath, cacheHours, { persistCache = true } = {}) {
    const parsed = parsePersonPath(personPath);
    if (!parsed) return null;
    const path = parsed.path;
    if (persistCache) {
      const cached = peekCachedPersonMiniProfile(path, cacheHours);
      if (cached) return cached;
    }
    if (inFlight$1.has(path)) return inFlight$1.get(path);
    const task = (async () => {
      const base = await loadPersonBaseSummary(path);
      if (!base) return null;
      const recent = deriveRecentFilms(base.films);
      let topRated = null;
      try {
        const html = await loadPersonPageHtml(`${path}by/rating/`);
        topRated = parseRatingPageFilms(html);
      } catch (error) {
        console.warn("[Letterboxd Plus] Failed to load person rating order.", {
          person: path,
          error
        });
        topRated = null;
      }
      await resolveFilmPosters([
        ...recent,
        ...Array.isArray(topRated) ? topRated : []
      ]);
      const profile = {
        path: base.path,
        role: base.role,
        slug: base.slug,
        name: base.name,
        portraitUrl: base.portraitUrl,
        bio: base.bio,
        watched: base.watched,
        totalFilms: base.totalFilms,
        recent,
        topRated
      };
      if (persistCache && topRated !== null) {
        writeCache(personMiniCacheKey(path), profile);
      }
      return profile;
    })().catch((error) => {
      console.warn("[Letterboxd Plus] Failed to load person mini-profile.", {
        person: path,
        error
      });
      return null;
    }).finally(() => {
      inFlight$1.delete(path);
    });
    inFlight$1.set(path, task);
    return task;
  }
  function ensurePersonFetch(personPath) {
    const parsed = parsePersonPath(personPath);
    if (!parsed) return Promise.resolve(null);
    const key = parsed.path;
    const settings2 = currentSettings();
    const persistCache = settings2.cachePersonMiniProfile !== false;
    if (persistCache) {
      const cached = peekCachedPersonMiniProfile(key, settings2.cacheHours);
      if (cached) return Promise.resolve(cached);
    }
    let pending = state$1.personFetches.get(key);
    if (pending) return pending;
    pending = fetchPersonMiniProfile(key, settings2.cacheHours, {
      persistCache
    }).finally(() => {
      state$1.personFetches.delete(key);
    });
    state$1.personFetches.set(key, pending);
    return pending;
  }
  const POSTER_LIMIT = 4;
  function skelBone$1(extraClass = "") {
    return `<span class="lbp-pmp__bone ${extraClass}" aria-hidden="true"></span>`;
  }
  function personPathOf(ctx) {
    var _a;
    return ((_a = ctx.profile) == null ? void 0 : _a.path) || ctx.path || "/";
  }
  function personNameOf(ctx) {
    var _a;
    return ((_a = ctx.profile) == null ? void 0 : _a.name) || ctx.nameHint || "";
  }
  function filmDisplayName(film) {
    const title = String((film == null ? void 0 : film.title) || (film == null ? void 0 : film.slug) || "").trim();
    const year = Number(film == null ? void 0 : film.year);
    return Number.isFinite(year) && year > 0 ? `${title} (${Math.floor(year)})` : title;
  }
  function safeFilmHref(film) {
    const slug = String((film == null ? void 0 : film.slug) || "").trim().toLowerCase();
    const fallback = `/film/${encodeURIComponent(slug)}/`;
    const raw = String((film == null ? void 0 : film.link) || "");
    return /^\/film\/[^/\s?#]+\/$/.test(raw) ? raw : fallback;
  }
  function renderPortrait(ctx) {
    const profile = ctx.profile;
    const loading = Boolean(ctx.loadingProfile && !profile);
    if (profile == null ? void 0 : profile.portraitUrl) {
      return `<span class="lbp-pmp__portrait"><img src="${escapeAttr(profile.portraitUrl)}" alt="" loading="lazy" decoding="async"></span>`;
    }
    if (loading) {
      return `<span class="lbp-pmp__portrait">${skelBone$1("lbp-pmp__bone--portrait")}</span>`;
    }
    return `<span class="lbp-pmp__portrait"><span class="lbp-pmp__portrait-ph" aria-hidden="true"></span></span>`;
  }
  function renderHero$1(ctx) {
    const profile = ctx.profile;
    const loading = Boolean(ctx.loadingProfile && !profile);
    const path = personPathOf(ctx);
    const name = personNameOf(ctx);
    const nameHtml = loading ? `<div class="lbp-pmp__name lbp-pmp__name--skel" aria-hidden="true">
        ${skelBone$1("lbp-pmp__bone--title")}
        ${skelBone$1("lbp-pmp__bone--title-2")}
      </div>` : `<a class="lbp-pmp__name" href="${escapeAttr(path)}">${escapeHtml(name || ctx.nameHint || path)}</a>`;
    return `
    <div class="lbp-pmp__hero">
      <a class="lbp-pmp__portrait-link" href="${escapeAttr(path)}" tabindex="-1">
        ${renderPortrait(ctx)}
      </a>
      <div class="lbp-pmp__hero-meta">${nameHtml}</div>
    </div>
  `;
  }
  function renderBio$1(ctx) {
    if (currentSettings().pmpShowBio === false) return "";
    const profile = ctx.profile;
    const loading = Boolean(ctx.loadingProfile && !profile);
    if (loading) {
      return `
      <div class="lbp-pmp__section" aria-hidden="true">
        ${skelBone$1("lbp-pmp__bone--bio")}
        ${skelBone$1("lbp-pmp__bone--bio-2")}
      </div>
    `;
    }
    const bio = String((profile == null ? void 0 : profile.bio) || "").trim();
    if (!bio) return "";
    return `<p class="lbp-pmp__bio">${escapeHtml(bio)}</p>`;
  }
  function renderProgress(ctx) {
    if (currentSettings().pmpShowProgress === false) return "";
    const profile = ctx.profile;
    const loading = Boolean(ctx.loadingProfile && !profile);
    if (loading) {
      return `
      <section class="lbp-pmp__section lbp-pmp__progress" aria-hidden="true">
        <div class="lbp-pmp__progress-head">
          ${skelBone$1("lbp-pmp__bone--progress-label")}
        </div>
        <div class="lbp-pmp__progress-bar">
          ${skelBone$1("lbp-pmp__bone--progress-fill")}
        </div>
      </section>
    `;
    }
    const watched = profile == null ? void 0 : profile.watched;
    const count = Number(watched == null ? void 0 : watched.count);
    const total = Number(watched == null ? void 0 : watched.total);
    if (!Number.isFinite(count) || !Number.isFinite(total) || total <= 0 || count < 0) {
      return "";
    }
    const safeCount = Math.min(Math.floor(count), Math.floor(total));
    const safeTotal = Math.floor(total);
    const pct = Math.max(
      0,
      Math.min(100, Math.round(safeCount / safeTotal * 100))
    );
    const label = t("miniPersonWatched", {
      count: formatNumber(safeCount),
      total: formatNumber(safeTotal)
    });
    return `
    <section class="lbp-pmp__section lbp-pmp__progress" aria-label="${escapeAttr(label)}">
      <div class="lbp-pmp__progress-head">
        <span class="lbp-pmp__progress-label">${escapeHtml(label)}</span>
        <span class="lbp-pmp__progress-percent">${pct}%</span>
      </div>
      <div
        class="lbp-pmp__progress-bar"
        role="progressbar"
        aria-valuemin="0"
        aria-valuemax="${safeTotal}"
        aria-valuenow="${safeCount}"
        aria-label="${escapeAttr(label)}"
      >
        <span class="lbp-pmp__progress-fill" style="width: ${pct}%"></span>
      </div>
    </section>
  `;
  }
  function renderPosterThumb$1(film) {
    const slug = String((film == null ? void 0 : film.slug) || "").trim().toLowerCase();
    if (!slug) return "";
    const displayName = filmDisplayName(film);
    const href = safeFilmHref(film);
    const img = film.posterUrl ? `<img src="${escapeAttr(film.posterUrl)}" alt="" loading="lazy" decoding="async">` : `<span class="lbp-pmp__poster-ph" aria-hidden="true"></span>`;
    return `
    <a
      class="lbp-pmp__poster"
      href="${escapeAttr(href)}"
      title="${escapeAttr(displayName)}"
      aria-label="${escapeAttr(displayName)}"
      data-item-slug="${escapeAttr(slug)}"
      data-item-full-display-name="${escapeAttr(displayName)}"
    >
      <span class="lbp-pmp__poster-frame">${img}</span>
    </a>
  `;
  }
  function renderPosterSkeleton$1() {
    return `
    <span class="lbp-pmp__poster is-skeleton" aria-hidden="true">
      <span class="lbp-pmp__poster-frame">${skelBone$1("lbp-pmp__bone--poster")}</span>
    </span>
  `;
  }
  function renderPosterSection$1({ title, films, loading, href }) {
    if (loading) {
      const bones = Array.from({ length: POSTER_LIMIT }, renderPosterSkeleton$1).join("");
      return `
      <section class="lbp-pmp__section" aria-hidden="true">
        ${skelBone$1("lbp-pmp__bone--section-title")}
        <div class="lbp-pmp__poster-row">${bones}</div>
      </section>
    `;
    }
    const list = (Array.isArray(films) ? films : []).slice(0, POSTER_LIMIT);
    if (!list.length) return "";
    const heading = href ? `<a class="lbp-pmp__section-title" href="${escapeAttr(href)}">${escapeHtml(title)}</a>` : `<h3 class="lbp-pmp__section-title">${escapeHtml(title)}</h3>`;
    return `
    <section class="lbp-pmp__section" aria-label="${escapeAttr(title)}">
      ${heading}
      <div class="lbp-pmp__poster-row">
        ${list.map(renderPosterThumb$1).join("")}
      </div>
    </section>
  `;
  }
  function renderRecent$1(ctx) {
    if (currentSettings().pmpShowRecent === false) return "";
    const profile = ctx.profile;
    const loading = Boolean(ctx.loadingProfile && !profile);
    const films = (profile == null ? void 0 : profile.recent) || [];
    return renderPosterSection$1({
      title: t("miniPersonRecent"),
      films,
      loading,
      href: personPathOf(ctx)
    });
  }
  function renderBest(ctx) {
    if (currentSettings().pmpShowBest === false) return "";
    const profile = ctx.profile;
    const loading = Boolean(ctx.loadingProfile && !profile);
    const films = Array.isArray(profile == null ? void 0 : profile.topRated) ? profile.topRated : [];
    return renderPosterSection$1({
      title: t("miniPersonBest"),
      films,
      loading,
      href: personPathOf(ctx)
    });
  }
  function renderFooter$1(ctx) {
    const path = personPathOf(ctx);
    return `
    <footer class="lbp-pmp__footer">
      <a class="button -action lbp-pmp__cta" href="${escapeAttr(path)}" data-lbp-pmp-focus="open">${escapeHtml(t("miniPersonOpen"))}</a>
    </footer>
  `;
  }
  function renderCard$1(ctx) {
    const loading = Boolean(ctx.loadingProfile && !ctx.profile);
    const parts = [
      renderHero$1(ctx),
      renderBio$1(ctx),
      renderProgress(ctx),
      renderRecent$1(ctx),
      renderBest(ctx)
    ].filter(Boolean);
    return `
    <div class="lbp-pmp__card${loading ? " is-skeleton-loading" : ""}">
      <div class="lbp-pmp__body">${parts.join("")}</div>
      ${renderFooter$1(ctx)}
    </div>
  `;
  }
  function renderError$1(ctx) {
    const path = personPathOf(ctx);
    const name = String(ctx.nameHint || "").trim() || path;
    return `
    <div class="lbp-pmp__card">
      <div class="lbp-pmp__body">
        <div class="lbp-pmp__hero">
          <a class="lbp-pmp__portrait-link" href="${escapeAttr(path)}" tabindex="-1">
            <span class="lbp-pmp__portrait"><span class="lbp-pmp__portrait-ph" aria-hidden="true"></span></span>
          </a>
          <div class="lbp-pmp__hero-meta">
            <a class="lbp-pmp__name" href="${escapeAttr(path)}">${escapeHtml(name)}</a>
          </div>
        </div>
        <div class="lbp-pmp__status">${escapeHtml(t("miniPersonError"))}</div>
      </div>
      ${renderFooter$1(ctx)}
    </div>
  `;
  }
  function resolveTrigger(target) {
    var _a, _b, _c, _d;
    if (!target || target.nodeType !== 1) return null;
    const el = (
      /** @type {Element} */
      target
    );
    if ((_a = el.closest) == null ? void 0 : _a.call(el, PMP_SKIP)) return null;
    const trigger = (_b = el.closest) == null ? void 0 : _b.call(el, TRIGGER_SELECTOR);
    if (!trigger || ((_c = trigger.closest) == null ? void 0 : _c.call(trigger, PMP_SKIP))) return null;
    const parsed = parsePersonPath(trigger.getAttribute("href") || "");
    if (!parsed) return null;
    const nameHint = String(
      trigger.dataset.lbpCastName || trigger.dataset.lbpCrewName || ((_d = trigger.querySelector("strong")) == null ? void 0 : _d.textContent) || parsed.slug
    ).replace(/\s+/g, " ").trim();
    return {
      trigger,
      ...parsed,
      nameHint: nameHint || parsed.slug
    };
  }
  function peekCachedProfile(personPath, settings2) {
    if (settings2.cachePersonMiniProfile === false) return null;
    return peekCachedPersonMiniProfile(personPath, settings2.cacheHours);
  }
  function capturePopoverFocus(el) {
    var _a;
    const active2 = document.activeElement;
    if (!active2 || !el.contains(active2)) return "";
    return ((_a = active2.getAttribute) == null ? void 0 : _a.call(active2, "data-lbp-pmp-focus")) || "open";
  }
  function restorePopoverFocus(el, key) {
    if (!key) return;
    const target = el.querySelector(`[data-lbp-pmp-focus="${key}"]`) || el.querySelector("[data-lbp-pmp-focus]");
    target == null ? void 0 : target.focus({ preventScroll: true });
  }
  function replacePopoverContent(el, html) {
    const focusKey = capturePopoverFocus(el);
    if (focusKey) state$1.repainting = true;
    el.innerHTML = html;
    if (focusKey) {
      restorePopoverFocus(el, focusKey);
      requestAnimationFrame(() => {
        state$1.repainting = false;
      });
    }
  }
  async function paintCard$1(anchor, ctx, { soft = false } = {}) {
    const el = ensurePopover();
    el.classList.toggle(
      "is-loading",
      Boolean(ctx.loadingProfile && !ctx.profile)
    );
    if (soft) el.classList.remove("is-ready");
    replacePopoverContent(el, renderCard$1(ctx));
    openPopover(el);
    if (soft) {
      void el.offsetWidth;
      requestAnimationFrame(() => {
        el.classList.add("is-ready");
        positionPopover(anchor);
      });
    } else {
      positionPopover(anchor);
      requestAnimationFrame(() => positionPopover(anchor));
    }
  }
  function paintError(anchor, hit) {
    const el = ensurePopover();
    el.classList.remove("is-loading", "is-ready");
    replacePopoverContent(
      el,
      renderError$1({ path: hit.path, nameHint: hit.nameHint })
    );
    openPopover(el);
    void el.offsetWidth;
    requestAnimationFrame(() => {
      el.classList.add("is-ready");
      positionPopover(anchor);
    });
  }
  async function showForTrigger(trigger, hit) {
    if (currentSettings().showPersonMiniProfile === false) return;
    hidePopover$2({ immediate: true });
    hidePopover$1({ immediate: true });
    ensurePopover();
    state$1.activeTrigger = trigger;
    state$1.activePath = hit.path;
    const seq = ++state$1.fetchSeq;
    const settings2 = currentSettings();
    let profile = peekCachedProfile(hit.path, settings2);
    const ctx = (extra = {}) => ({
      trigger,
      path: hit.path,
      nameHint: hit.nameHint,
      profile,
      loadingProfile: !profile,
      ...extra
    });
    await paintCard$1(trigger, ctx());
    if (seq !== state$1.fetchSeq || state$1.activePath !== hit.path) return;
    if (!profile) {
      profile = await ensurePersonFetch(hit.path);
      if (seq !== state$1.fetchSeq || state$1.activePath !== hit.path) return;
      if (!profile) {
        paintError(trigger, hit);
        return;
      }
      await paintCard$1(trigger, ctx({ loadingProfile: false }), { soft: true });
    }
  }
  function isContextMenuMode$1() {
    return currentSettings().fmpOpenMode === "contextmenu";
  }
  function scheduleOpen$1(trigger, hit) {
    var _a;
    window.clearTimeout(state$1.closeTimer);
    window.clearTimeout(state$1.openTimer);
    if ((_a = state$1.popoverEl) == null ? void 0 : _a.classList.contains("is-leaving")) {
      state$1.popoverEl.classList.remove("is-leaving");
    }
    state$1.openTimer = window.setTimeout(() => {
      state$1.openedByKeyboard = false;
      void showForTrigger(trigger, hit);
    }, FILM_HOVER_OPEN_MS);
  }
  function scheduleClose$1() {
    var _a, _b, _c;
    if (isContextMenuMode$1()) return;
    if (state$1.openedByKeyboard && (((_b = (_a = state$1.activeTrigger) == null ? void 0 : _a.contains) == null ? void 0 : _b.call(_a, document.activeElement)) || ((_c = state$1.popoverEl) == null ? void 0 : _c.contains(document.activeElement)))) {
      return;
    }
    window.clearTimeout(state$1.openTimer);
    window.clearTimeout(state$1.closeTimer);
    state$1.closeTimer = window.setTimeout(() => {
      hidePopover();
    }, FILM_HOVER_CLOSE_MS);
  }
  function scheduleFocusClose() {
    window.clearTimeout(state$1.openTimer);
    window.clearTimeout(state$1.closeTimer);
    state$1.closeTimer = window.setTimeout(() => {
      hidePopover();
    }, FILM_HOVER_CLOSE_MS);
  }
  setPopoverLeaveHandler(scheduleClose$1);
  setPopoverEnterHandler(() => {
    window.clearTimeout(state$1.closeTimer);
  });
  function onPointerOver$1(event) {
    var _a, _b, _c;
    if (currentSettings().showPersonMiniProfile === false) return;
    if ((_b = (_a = event.target) == null ? void 0 : _a.closest) == null ? void 0 : _b.call(_a, PMP_SKIP)) return;
    const hit = resolveTrigger(event.target);
    if (!hit) return;
    if (isContextMenuMode$1()) return;
    if (hit.trigger === state$1.activeTrigger && ((_c = state$1.popoverEl) == null ? void 0 : _c.classList.contains("is-open"))) {
      window.clearTimeout(state$1.closeTimer);
      return;
    }
    hit.trigger.setAttribute(HOVER_ATTR, "1");
    scheduleOpen$1(hit.trigger, hit);
  }
  function onPointerOut$1(event) {
    var _a;
    if (isContextMenuMode$1()) return;
    const hit = resolveTrigger(event.target);
    if (!hit) return;
    const related = event.relatedTarget;
    if (related && (hit.trigger.contains(related) || hit.trigger === related || ((_a = state$1.popoverEl) == null ? void 0 : _a.contains(related)))) {
      return;
    }
    hit.trigger.removeAttribute(HOVER_ATTR);
    scheduleClose$1();
  }
  function onContextMenu$1(event) {
    var _a, _b;
    if (currentSettings().showPersonMiniProfile === false) return;
    if (!isContextMenuMode$1()) return;
    const hit = resolveTrigger(event.target);
    if (!hit) return;
    event.preventDefault();
    event.stopPropagation();
    window.clearTimeout(state$1.openTimer);
    window.clearTimeout(state$1.closeTimer);
    if ((_a = state$1.popoverEl) == null ? void 0 : _a.classList.contains("is-leaving")) {
      state$1.popoverEl.classList.remove("is-leaving");
    }
    if (state$1.activeTrigger && state$1.activeTrigger !== hit.trigger) {
      state$1.activeTrigger.removeAttribute(HOVER_ATTR);
    }
    hit.trigger.setAttribute(HOVER_ATTR, "1");
    if (hit.trigger === state$1.activeTrigger && ((_b = state$1.popoverEl) == null ? void 0 : _b.classList.contains("is-open"))) {
      return;
    }
    state$1.openedByKeyboard = false;
    void showForTrigger(hit.trigger, hit);
  }
  function onDocumentPointerDown$1(event) {
    var _a, _b;
    const insidePopover = Boolean((_a = state$1.popoverEl) == null ? void 0 : _a.contains(event.target));
    state$1.pointerDownInsidePopover = insidePopover;
    if (!isContextMenuMode$1()) return;
    if (!((_b = state$1.popoverEl) == null ? void 0 : _b.classList.contains("is-open"))) return;
    if (insidePopover) return;
    if (event.button === 2 && resolveTrigger(event.target)) return;
    hidePopover();
  }
  function clearPointerDownInsidePopover() {
    window.setTimeout(() => {
      state$1.pointerDownInsidePopover = false;
    }, 0);
  }
  function onFocusIn(event) {
    var _a, _b, _c;
    if (currentSettings().showPersonMiniProfile === false) return;
    const target = event.target;
    if (!target || target.nodeType !== 1) return;
    if ((_a = state$1.popoverEl) == null ? void 0 : _a.contains(target)) {
      window.clearTimeout(state$1.closeTimer);
      state$1.openedByKeyboard = true;
      return;
    }
    if ((_b = target.closest) == null ? void 0 : _b.call(target, PMP_SKIP)) return;
    const hit = resolveTrigger(target);
    if (!hit) return;
    if (state$1.suppressFocusOpenFor === hit.trigger) {
      state$1.suppressFocusOpenFor = null;
      return;
    }
    if (hit.trigger === state$1.activeTrigger && ((_c = state$1.popoverEl) == null ? void 0 : _c.classList.contains("is-open"))) {
      window.clearTimeout(state$1.closeTimer);
      return;
    }
    window.clearTimeout(state$1.closeTimer);
    window.clearTimeout(state$1.openTimer);
    state$1.openedByKeyboard = true;
    void showForTrigger(hit.trigger, hit);
  }
  function onFocusOut(event) {
    var _a, _b, _c, _d, _e;
    if (currentSettings().showPersonMiniProfile === false) return;
    if (state$1.repainting) return;
    if (!((_a = state$1.popoverEl) == null ? void 0 : _a.classList.contains("is-open"))) return;
    const trigger = state$1.activeTrigger;
    const target = event.target;
    const focusWasInCard = Boolean(
      trigger && (trigger === target || ((_b = trigger.contains) == null ? void 0 : _b.call(trigger, target))) || ((_c = state$1.popoverEl) == null ? void 0 : _c.contains(target))
    );
    if (!focusWasInCard) return;
    const pointerWasInside = state$1.pointerDownInsidePopover;
    state$1.pointerDownInsidePopover = false;
    if (pointerWasInside) return;
    const related = event.relatedTarget;
    if (related && (((_d = trigger == null ? void 0 : trigger.contains) == null ? void 0 : _d.call(trigger, related)) || trigger === related || ((_e = state$1.popoverEl) == null ? void 0 : _e.contains(related)))) {
      return;
    }
    scheduleFocusClose();
  }
  function focusablesInPopover() {
    if (!state$1.popoverEl) return [];
    return [
      ...state$1.popoverEl.querySelectorAll(
        "a[href], button, input, select, textarea, [tabindex]"
      )
    ].filter(
      (el) => !el.disabled && el.tabIndex >= 0 && el.getClientRects().length > 0
    );
  }
  function moveFocusOutsideTrigger(trigger, direction) {
    if (!(trigger == null ? void 0 : trigger.isConnected)) return;
    const selector = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const items = [...document.querySelectorAll(selector)].filter(
      (el) => {
        var _a;
        return el.tabIndex >= 0 && el.getClientRects().length > 0 && !((_a = state$1.popoverEl) == null ? void 0 : _a.contains(el));
      }
    );
    const index = items.indexOf(trigger);
    if (index < 0) return;
    const next = items[index + direction];
    next == null ? void 0 : next.focus({ preventScroll: true });
  }
  function onDocumentKeydown$1(event) {
    var _a;
    if (currentSettings().showPersonMiniProfile === false) return;
    if (!((_a = state$1.popoverEl) == null ? void 0 : _a.classList.contains("is-open"))) return;
    const key = event.key;
    if (key === "Escape") {
      event.preventDefault();
      const trigger2 = state$1.activeTrigger;
      const shouldRestore = state$1.openedByKeyboard || Boolean(state$1.popoverEl.contains(document.activeElement));
      hidePopover({ immediate: true });
      if (shouldRestore && (trigger2 == null ? void 0 : trigger2.isConnected)) {
        const needsFocus = document.activeElement !== trigger2;
        if (needsFocus) state$1.suppressFocusOpenFor = trigger2;
        trigger2.focus({ preventScroll: true });
      }
      return;
    }
    if (key !== "Tab") return;
    const trigger = state$1.activeTrigger;
    if (!trigger) return;
    const active2 = document.activeElement;
    const insidePopover = state$1.popoverEl.contains(active2);
    if (active2 === trigger || trigger.contains(active2)) {
      if (event.shiftKey) {
        hidePopover({ immediate: true });
        return;
      }
      const links2 = focusablesInPopover();
      if (links2.length) {
        event.preventDefault();
        links2[0].focus({ preventScroll: true });
      }
      return;
    }
    if (!insidePopover) return;
    const links = focusablesInPopover();
    const index = links.indexOf(active2);
    if (index < 0) return;
    if (event.shiftKey && index === 0) {
      event.preventDefault();
      const triggerEl = trigger;
      hidePopover({ immediate: true });
      moveFocusOutsideTrigger(triggerEl, -1);
      return;
    }
    if (!event.shiftKey && index === links.length - 1) {
      event.preventDefault();
      hidePopover({ immediate: true });
      moveFocusOutsideTrigger(trigger, 1);
    }
  }
  function onScrollOrResize$1() {
    var _a;
    if (!((_a = state$1.popoverEl) == null ? void 0 : _a.classList.contains("is-open")) || !state$1.activeTrigger) {
      return;
    }
    if (!document.contains(state$1.activeTrigger)) {
      hidePopover({ immediate: true });
      return;
    }
    positionPopover(state$1.activeTrigger);
  }
  function bindPersonMiniProfiles() {
    if (currentSettings().showPersonMiniProfile === false) {
      window.clearTimeout(state$1.openTimer);
      window.clearTimeout(state$1.closeTimer);
      hidePopover({ immediate: true });
      return;
    }
    if (state$1.bound) return;
    state$1.bound = true;
    document.addEventListener("pointerover", onPointerOver$1, true);
    document.addEventListener("pointerout", onPointerOut$1, true);
    document.addEventListener("contextmenu", onContextMenu$1, true);
    document.addEventListener("pointerdown", onDocumentPointerDown$1, true);
    document.addEventListener("pointerup", clearPointerDownInsidePopover, true);
    document.addEventListener(
      "pointercancel",
      clearPointerDownInsidePopover,
      true
    );
    document.addEventListener("focusin", onFocusIn, true);
    document.addEventListener("focusout", onFocusOut, true);
    document.addEventListener("keydown", onDocumentKeydown$1, true);
    window.addEventListener("scroll", onScrollOrResize$1, true);
    window.addEventListener("resize", onScrollOrResize$1);
  }
  function schedulePersonMiniProfiles(settings2) {
    var _a, _b;
    setSettingsRef(settings2 || currentSettings());
    if (state$1.activeTrigger && (!state$1.activeTrigger.isConnected || !((_b = (_a = state$1.activeTrigger).matches) == null ? void 0 : _b.call(_a, TRIGGER_SELECTOR)))) {
      hidePopover({ immediate: true });
    }
    bindPersonMiniProfiles();
  }
  function getFilmContext() {
    var _a, _b, _c;
    if (!document.body.matches('[data-type="film"][data-tmdb-id]')) return null;
    const title = ((_b = (_a = document.querySelector('meta[name="production:name"]')) == null ? void 0 : _a.content) == null ? void 0 : _b.trim()) || "";
    const titleAndYear = ((_c = document.querySelector('meta[name="production:name-and-year"]')) == null ? void 0 : _c.content) || "";
    const yearMatch = titleAndYear.match(/\((\d{4})\)\s*$/);
    const tmdbId = document.body.dataset.tmdbId;
    if (!title || !tmdbId) return null;
    return {
      key: `tmdb:${tmdbId}`,
      title,
      year: yearMatch ? Number(yearMatch[1]) : null
    };
  }
  const RATINGS_CHANGED_EVENT = "lbp:ratings-changed";
  function skeletonHtml(modifier) {
    return `
    <span class="lbp-rating__score lbp-rating__score--${modifier} lbp-rating__skeleton" aria-hidden="true">
      <span class="lbp-rating__skeleton-value"></span>
      <span class="lbp-rating__skeleton-copy">
        <span></span>
        <span></span>
      </span>
    </span>
  `;
  }
  function createRatingSection$1({
    id,
    title,
    faviconUrl = "",
    skeletonModifiers,
    variant = "source"
  }) {
    var _a;
    const section = document.createElement("section");
    section.id = id;
    section.className = `lbp-rating lbp-rating--${variant} section`;
    section.setAttribute("aria-live", "polite");
    section.setAttribute("aria-busy", "true");
    const faviconHtml = faviconUrl ? `
      <img
        class="lbp-rating__favicon"
        src="${faviconUrl}"
        alt=""
        width="16"
        height="16"
        decoding="async"
        referrerpolicy="no-referrer"
      >` : "";
    section.innerHTML = `
    <header class="lbp-rating__header">
      ${faviconHtml}
      <h2 class="section-heading">${title}</h2>
    </header>
    <div class="lbp-rating__body is-loading">
      ${skeletonModifiers.map(skeletonHtml).join("")}
    </div>
  `;
    (_a = section.querySelector(".lbp-rating__favicon")) == null ? void 0 : _a.addEventListener("error", (event) => event.currentTarget.remove(), {
      once: true
    });
    return section;
  }
  function mountRatingSection(section, sidebar) {
    var _a;
    const histogram = sidebar.querySelector(".ratings-histogram-chart");
    if (!histogram) {
      sidebar.appendChild(section);
      notifyRatingsChanged(section);
      return;
    }
    let insertionPoint = histogram;
    while ((_a = insertionPoint.nextElementSibling) == null ? void 0 : _a.classList.contains("lbp-rating--source")) {
      insertionPoint = insertionPoint.nextElementSibling;
    }
    insertionPoint.insertAdjacentElement("afterend", section);
    notifyRatingsChanged(section);
  }
  function normalizedRatingValue(score2, maxScore) {
    if (score2 == null) return null;
    const numericScore = Number(score2);
    const numericMax = Number(maxScore);
    if (!Number.isFinite(numericScore) || !Number.isFinite(numericMax) || numericMax <= 0 || numericScore < 0 || numericScore > numericMax) {
      return null;
    }
    return numericScore / numericMax * 5;
  }
  function scoreRowHtml({
    displayValue,
    label,
    detail,
    modifier,
    score: score2,
    maxScore,
    tone = ""
  }) {
    const toneClass = tone ? ` lbp-rating__score--${tone}` : "";
    const normalizedValue = normalizedRatingValue(score2, maxScore);
    const ratingAttribute = normalizedValue == null ? "" : ` data-lbp-rating-value="${normalizedValue}"`;
    return `
    <span class="lbp-rating__score lbp-rating__score--${modifier}${toneClass}"${ratingAttribute}>
      <span class="lbp-rating__value">${displayValue}</span>
      <span class="lbp-rating__meta">
        <strong>${label}</strong>
        <small>${detail}</small>
      </span>
    </span>
  `;
  }
  function renderRatingRows(section, url, rows) {
    const body = section.querySelector(".lbp-rating__body");
    if (!body) return;
    section.setAttribute("aria-busy", "false");
    body.className = "lbp-rating__body";
    const link = document.createElement("a");
    link.className = "lbp-rating__link";
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.innerHTML = rows.map(scoreRowHtml).join("");
    body.replaceChildren(link);
    notifyRatingsChanged(section);
  }
  function renderRatingLoading(section, modifiers) {
    const body = section.querySelector(".lbp-rating__body");
    if (!body || body.classList.contains("is-loading")) return;
    section.setAttribute("aria-busy", "true");
    body.className = "lbp-rating__body is-loading";
    body.innerHTML = modifiers.map(skeletonHtml).join("");
  }
  function renderRatingMessage(section, message) {
    const body = section.querySelector(".lbp-rating__body");
    if (!body) return;
    section.setAttribute("aria-busy", "false");
    body.className = "lbp-rating__body is-empty";
    const text = document.createElement("span");
    text.textContent = message;
    body.replaceChildren(text);
    notifyRatingsChanged(section);
  }
  function notifyRatingsChanged(section) {
    section.dispatchEvent(
      new CustomEvent(RATINGS_CHANGED_EVENT, { bubbles: true })
    );
  }
  const RATING_ID$2 = "lbp-rotten-tomatoes";
  function ratingSignature$1(settings2) {
    return [
      getActiveLocale(),
      settings2.showAudienceScore !== false ? "1" : "0",
      Number(settings2.cacheHours) || 0,
      settings2.cacheRottenTomatoes !== false ? "1" : "0"
    ].join("|");
  }
  function createRatingSection(showAudienceScore) {
    return createRatingSection$1({
      id: RATING_ID$2,
      title: t("rottenTomatoes"),
      faviconUrl: `${ROTTEN_TOMATOES_ORIGIN}/assets/pizza-pie/images/favicon.ico`,
      skeletonModifiers: showAudienceScore ? ["critics", "audience"] : ["critics"]
    });
  }
  function ratingRow$1(labelKey, score2, count, modifier) {
    const detail = count ? t(modifier === "critics" ? "criticReviews" : "audienceRatings", {
      count: formatNumber(count)
    }) : t("noCount");
    return {
      displayValue: score2 == null ? "—" : `${score2}%`,
      label: t(labelKey),
      detail: score2 == null ? t("notRated") : detail,
      modifier,
      score: score2,
      maxScore: 100
    };
  }
  function renderRating$1(section, rating, showAudienceScore) {
    if (!rating) {
      renderRatingMessage(section, t("ratingNotFound"));
      return;
    }
    const rows = [
      ratingRow$1(
        rating.isCertifiedFresh ? "certifiedFresh" : "tomatometer",
        rating.criticsScore,
        rating.criticsCount,
        "critics"
      )
    ];
    if (showAudienceScore) {
      rows.push(
        ratingRow$1(
          "popcornmeter",
          rating.audienceScore,
          rating.audienceCount,
          "audience"
        )
      );
    }
    renderRatingRows(section, rating.url, rows);
  }
  async function ensureFilmRating(settings2) {
    const existing = document.getElementById(RATING_ID$2);
    if (!settings2.showRottenTomatoes) {
      existing == null ? void 0 : existing.remove();
      return;
    }
    const signature = ratingSignature$1(settings2);
    if (existing) {
      if (existing.dataset.lbpSettings === signature) return;
      existing.remove();
    }
    const context = getFilmContext();
    const sidebar = document.querySelector("#film-page-wrapper aside.sidebar");
    if (!context || !sidebar) return;
    const section = createRatingSection(settings2.showAudienceScore);
    section.dataset.lbpSettings = signature;
    mountRatingSection(section, sidebar);
    try {
      const rating = await getRottenTomatoesRating({
        ...context,
        cacheHours: settings2.cacheHours,
        cacheEnabled: settings2.cacheRottenTomatoes !== false
      });
      if (section.isConnected) {
        renderRating$1(section, rating, settings2.showAudienceScore);
      }
    } catch (error) {
      console.warn("[Letterboxd Plus] Failed to load Rotten Tomatoes rating.", error);
      if (section.isConnected) {
        renderRatingMessage(section, t("ratingUnavailable"));
      }
    }
  }
  const RATING_ID$1 = "lbp-metacritic";
  function ratingSignature(settings2) {
    return [
      getActiveLocale(),
      settings2.showMetacriticUserScore !== false ? "1" : "0",
      Number(settings2.cacheHours) || 0,
      settings2.cacheMetacritic !== false ? "1" : "0"
    ].join("|");
  }
  function scoreTone(score2, maxScore) {
    if (score2 == null) return "";
    const normalized = score2 / maxScore * 100;
    if (normalized >= 61) return "positive";
    if (normalized >= 40) return "mixed";
    return "negative";
  }
  function formatScore(score2, maxScore) {
    if (score2 == null) return "—";
    return maxScore === 10 ? Number(score2).toFixed(1) : Math.round(score2);
  }
  function ratingRow({
    labelKey,
    score: score2,
    maxScore,
    count,
    countKey,
    modifier
  }) {
    const detail = count ? t(countKey, { count: formatNumber(count) }) : t("noCount");
    return {
      displayValue: formatScore(score2, maxScore),
      label: t(labelKey),
      detail: score2 == null ? t("notRated") : detail,
      modifier,
      score: score2,
      maxScore,
      tone: scoreTone(score2, maxScore)
    };
  }
  function renderRating(section, rating, showUserScore) {
    if (!rating) {
      renderRatingMessage(section, t("metacriticRatingNotFound"));
      return;
    }
    const rows = [
      ratingRow({
        labelKey: "metascore",
        score: rating.criticsScore,
        maxScore: 100,
        count: rating.criticsCount,
        countKey: "criticReviews",
        modifier: "metascore"
      })
    ];
    if (showUserScore) {
      rows.push(
        ratingRow({
          labelKey: "metacriticUserScore",
          score: rating.userScore,
          maxScore: 10,
          count: rating.userCount,
          countKey: "userRatings",
          modifier: "user-score"
        })
      );
    }
    renderRatingRows(section, rating.url, rows);
  }
  async function ensureMetacriticRating(settings2) {
    const existing = document.getElementById(RATING_ID$1);
    if (!settings2.showMetacritic) {
      existing == null ? void 0 : existing.remove();
      return;
    }
    const signature = ratingSignature(settings2);
    if (existing) {
      if (existing.dataset.lbpSettings === signature) return;
      existing.remove();
    }
    const context = getFilmContext();
    const sidebar = document.querySelector("#film-page-wrapper aside.sidebar");
    if (!context || !sidebar) return;
    const section = createRatingSection$1({
      id: RATING_ID$1,
      title: t("metacritic"),
      faviconUrl: `${METACRITIC_ORIGIN}/favicon.ico`,
      skeletonModifiers: settings2.showMetacriticUserScore ? ["metascore", "user-score"] : ["metascore"]
    });
    section.dataset.lbpSettings = signature;
    mountRatingSection(section, sidebar);
    try {
      const rating = await getMetacriticRating({
        ...context,
        cacheHours: settings2.cacheHours,
        cacheEnabled: settings2.cacheMetacritic !== false
      });
      if (section.isConnected) {
        renderRating(section, rating, settings2.showMetacriticUserScore);
      }
    } catch (error) {
      console.warn("[Letterboxd Plus] Failed to load Metacritic rating.", error);
      if (section.isConnected) {
        renderRatingMessage(section, t("metacriticRatingUnavailable"));
      }
    }
  }
  const RATING_ID = "lbp-average-rating";
  const LETTERBOXD_MAX_SCORE = 5;
  let isListeningForRatings = false;
  function parseLetterboxdRating(element) {
    var _a;
    const exactMatch = (_a = element.dataset.originalTitle) == null ? void 0 : _a.match(
      /average\D+([0-5](?:[.,]\d+)?)/i
    );
    const value = (exactMatch == null ? void 0 : exactMatch[1]) || element.textContent.trim();
    const score2 = Number.parseFloat(value.replace(",", "."));
    return Number.isFinite(score2) && score2 >= 0 && score2 <= LETTERBOXD_MAX_SCORE ? score2 : null;
  }
  function collectRatings(sidebar) {
    const ratings = [];
    const letterboxdRating = sidebar.querySelector(
      ".ratings-histogram-chart .averagerating"
    );
    const letterboxdScore = letterboxdRating ? parseLetterboxdRating(letterboxdRating) : null;
    if (letterboxdScore != null) ratings.push(letterboxdScore);
    for (const row of sidebar.querySelectorAll(
      ".lbp-rating--source [data-lbp-rating-value]"
    )) {
      const score2 = Number(row.dataset.lbpRatingValue);
      if (Number.isFinite(score2) && score2 >= 0 && score2 <= LETTERBOXD_MAX_SCORE) {
        ratings.push(score2);
      }
    }
    return ratings;
  }
  function renderAverage(section, ratings) {
    const body = section.querySelector(".lbp-rating__body");
    if (!body) return;
    const average = ratings.reduce((total, rating) => total + rating, 0) / ratings.length;
    const row = document.createElement("span");
    row.className = "lbp-rating__score lbp-rating__score--average";
    const value = document.createElement("span");
    value.className = "lbp-rating__value";
    value.textContent = average.toFixed(1);
    const meta = document.createElement("span");
    meta.className = "lbp-rating__meta";
    const label = document.createElement("strong");
    label.textContent = t("averageRatingScore");
    const detail = document.createElement("small");
    detail.textContent = t("averageRatingCount", { count: ratings.length });
    meta.append(label, detail);
    row.append(value, meta);
    section.setAttribute("aria-busy", "false");
    body.className = "lbp-rating__body";
    body.replaceChildren(row);
  }
  function renderNoRating(section) {
    const body = section.querySelector(".lbp-rating__body");
    if (!body) return;
    const message = document.createElement("span");
    message.textContent = t("notRated");
    section.setAttribute("aria-busy", "false");
    body.className = "lbp-rating__body is-empty";
    body.replaceChildren(message);
  }
  function updateAverageRating() {
    const section = document.getElementById(RATING_ID);
    const sidebar = section == null ? void 0 : section.closest("aside.sidebar");
    if (!section || !sidebar) return;
    if (sidebar.querySelector('.lbp-rating--source[aria-busy="true"]')) {
      renderRatingLoading(section, ["average"]);
      return;
    }
    const ratings = collectRatings(sidebar);
    if (ratings.length === 0) {
      renderNoRating(section);
      return;
    }
    renderAverage(section, ratings);
  }
  function listenForRatingUpdates() {
    if (isListeningForRatings) return;
    document.addEventListener(RATINGS_CHANGED_EVENT, updateAverageRating);
    isListeningForRatings = true;
  }
  function ensureAverageRating() {
    const sidebar = document.querySelector("#film-page-wrapper aside.sidebar");
    const histogram = sidebar == null ? void 0 : sidebar.querySelector(".ratings-histogram-chart");
    const existing = document.getElementById(RATING_ID);
    if (!sidebar || !histogram) {
      existing == null ? void 0 : existing.remove();
      return;
    }
    const locale = getActiveLocale();
    if (existing) {
      if (existing.dataset.lbpLocale !== locale) {
        const heading = existing.querySelector(".section-heading");
        if (heading) heading.textContent = t("averageRating");
        existing.dataset.lbpLocale = locale;
      }
    } else {
      const section = createRatingSection$1({
        id: RATING_ID,
        title: t("averageRating"),
        skeletonModifiers: ["average"],
        variant: "average"
      });
      section.dataset.lbpLocale = locale;
      mountRatingSection(section, sidebar);
    }
    listenForRatingUpdates();
    updateAverageRating();
  }
  const HOST_CLASS = "lbp-toast-host";
  const QUEUE_KEY = "lbp_pending_toasts";
  const MAX_QUEUED = 3;
  const DEFAULT_DURATION = 4500;
  const LEAVE_MS = 200;
  let nextId = 1;
  const activeToasts = /* @__PURE__ */ new Map();
  let escapeBound = false;
  let currentPosition = DEFAULT_SETTINGS.toastPosition;
  function prefersReducedMotion$1() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  function normalizePosition(position) {
    return TOAST_POSITIONS.includes(position) ? position : DEFAULT_SETTINGS.toastPosition;
  }
  function isTopPosition(position) {
    return String(position).startsWith("top-");
  }
  function ensureHost() {
    let host = document.querySelector(`.${HOST_CLASS}`);
    if (!host) {
      host = document.createElement("div");
      host.className = HOST_CLASS;
      host.setAttribute("aria-live", "polite");
      host.setAttribute("aria-relevant", "additions");
      document.body.appendChild(host);
    }
    applyHostPosition(host, currentPosition);
    return host;
  }
  function applyHostPosition(host, position) {
    const next = normalizePosition(position);
    currentPosition = next;
    host.dataset.position = next;
  }
  function configureToastPosition(position) {
    currentPosition = normalizePosition(position);
    const host = document.querySelector(`.${HOST_CLASS}`);
    if (host) applyHostPosition(host, currentPosition);
  }
  function readQueue() {
    try {
      const raw = sessionStorage.getItem(QUEUE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }
  function writeQueue(items) {
    try {
      if (!items.length) {
        sessionStorage.removeItem(QUEUE_KEY);
        return;
      }
      sessionStorage.setItem(QUEUE_KEY, JSON.stringify(items.slice(-MAX_QUEUED)));
    } catch (error) {
      console.warn("[Letterboxd Plus] Failed to persist toast queue.", error);
    }
  }
  function clearTimer(entry) {
    if (entry.timer) {
      window.clearTimeout(entry.timer);
      entry.timer = 0;
    }
  }
  function setProgressPaused(entry, paused) {
    const progress = entry.progressEl;
    if (!progress) return;
    progress.style.animationPlayState = paused ? "paused" : "running";
  }
  function scheduleHide(entry) {
    clearTimer(entry);
    if (!entry.duration || entry.paused) return;
    entry.timer = window.setTimeout(() => {
      dismissToast(entry.id);
    }, entry.remaining);
    entry.startedAt = Date.now();
    setProgressPaused(entry, false);
  }
  function pauseTimer(entry) {
    if (!entry.duration || entry.paused) return;
    entry.paused = true;
    if (entry.timer) {
      entry.remaining = Math.max(0, entry.remaining - (Date.now() - entry.startedAt));
      clearTimer(entry);
    }
    setProgressPaused(entry, true);
  }
  function resumeTimer(entry) {
    if (!entry.duration || !entry.paused) return;
    entry.paused = false;
    scheduleHide(entry);
  }
  function bindEscape() {
    if (escapeBound) return;
    escapeBound = true;
    document.addEventListener(
      "keydown",
      (event) => {
        if (event.key !== "Escape") return;
        if (document.querySelector(".lbp-settings-dock")) return;
        const top = [...activeToasts.keys()].at(-1);
        if (top == null) return;
        event.preventDefault();
        dismissToast(top);
      },
      true
    );
  }
  function removeToastElement(entry) {
    clearTimer(entry);
    activeToasts.delete(entry.id);
    const { el } = entry;
    if (!el.isConnected) return;
    if (prefersReducedMotion$1()) {
      el.remove();
      return;
    }
    el.classList.remove("is-open");
    el.classList.add("is-leaving");
    let settled = false;
    const settle = () => {
      if (settled) return;
      settled = true;
      el.remove();
    };
    el.addEventListener("transitionend", (event) => {
      if (event.target === el && event.propertyName === "opacity") settle();
    });
    window.setTimeout(settle, LEAVE_MS);
  }
  function showToast(options = {}) {
    var _a;
    const title = String((_a = options.title) != null ? _a : "").trim();
    if (!title) return 0;
    const message = options.message == null || options.message === "" ? "" : String(options.message);
    const duration = options.duration === 0 ? 0 : Math.max(0, Number(options.duration) || DEFAULT_DURATION);
    const onClick = typeof options.onClick === "function" ? options.onClick : null;
    const action = options.action && typeof options.action.label === "string" && typeof options.action.onClick === "function" ? options.action : null;
    const id = nextId++;
    const host = ensureHost();
    bindEscape();
    const el = document.createElement("div");
    el.className = "lbp-toast";
    el.dataset.toastId = String(id);
    el.setAttribute("role", "status");
    const body = document.createElement("div");
    body.className = "lbp-toast__body";
    const titleEl = document.createElement("strong");
    titleEl.className = "lbp-toast__title";
    titleEl.textContent = title;
    body.appendChild(titleEl);
    if (message) {
      const messageEl = document.createElement("p");
      messageEl.className = "lbp-toast__message";
      messageEl.textContent = message;
      body.appendChild(messageEl);
    }
    if (action) {
      const actionBtn = document.createElement("button");
      actionBtn.type = "button";
      actionBtn.className = "lbp-toast__action";
      actionBtn.textContent = action.label;
      actionBtn.addEventListener("click", (event) => {
        event.stopPropagation();
        action.onClick();
        dismissToast(id);
      });
      body.appendChild(actionBtn);
    }
    el.appendChild(body);
    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "lbp-toast__close";
    closeBtn.setAttribute("aria-label", t("dismissToast"));
    closeBtn.textContent = "×";
    closeBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      dismissToast(id);
    });
    el.appendChild(closeBtn);
    let progressEl = null;
    if (duration > 0) {
      progressEl = document.createElement("span");
      progressEl.className = "lbp-toast__progress";
      progressEl.setAttribute("aria-hidden", "true");
      progressEl.style.setProperty("--lbp-toast-ms", `${duration}ms`);
      el.appendChild(progressEl);
    }
    if (onClick) {
      el.classList.add("is-clickable");
      el.tabIndex = 0;
      el.setAttribute("role", "button");
      const activate = () => {
        onClick();
        dismissToast(id);
      };
      el.addEventListener("click", (event) => {
        if (event.target.closest(".lbp-toast__close, .lbp-toast__action")) return;
        activate();
      });
      el.addEventListener("keydown", (event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        activate();
      });
    }
    const entry = {
      id,
      el,
      progressEl,
      duration,
      remaining: duration,
      startedAt: 0,
      timer: 0,
      paused: false
    };
    el.addEventListener("mouseenter", () => pauseTimer(entry));
    el.addEventListener("mouseleave", () => resumeTimer(entry));
    el.addEventListener("focusin", () => pauseTimer(entry));
    el.addEventListener("focusout", () => {
      if (!el.contains(document.activeElement)) resumeTimer(entry);
    });
    activeToasts.set(id, entry);
    if (isTopPosition(currentPosition)) {
      host.prepend(el);
    } else {
      host.appendChild(el);
    }
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        el.classList.add("is-open");
        scheduleHide(entry);
      });
    });
    return id;
  }
  function dismissToast(id) {
    const entry = activeToasts.get(id);
    if (!entry) return;
    removeToastElement(entry);
  }
  function flushQueuedToasts() {
    configureToastPosition(loadSettings().toastPosition);
    const queued = readQueue();
    writeQueue([]);
    for (const item of queued) {
      showToast(item);
    }
  }
  const RESERVED_ROOT_SEGMENTS = Object.freeze(
    /* @__PURE__ */ new Set([
      "about",
      "actor",
      "activity",
      "api",
      "apps",
      "crew",
      "film",
      "films",
      "genre",
      "genres",
      "invite",
      "journal",
      "list",
      "lists",
      "members",
      "news",
      "pro",
      "reviews",
      "search",
      "settings",
      "sign-in",
      "sign-up",
      "stories",
      "studio",
      "studios",
      "tag",
      "tags",
      "theme",
      "themes",
      "user",
      "users",
      "welcome",
      "writer",
      "year",
      "years"
    ])
  );
  const USERNAME_RE = /^[a-z0-9](?:[a-z0-9_-]*[a-z0-9])?$/i;
  function normalizeUsername(value) {
    return String(value || "").trim().toLowerCase();
  }
  function isValidUsernameSegment(segment) {
    const key = normalizeUsername(segment);
    if (!key || key.length > 30) return false;
    if (RESERVED_ROOT_SEGMENTS.has(key)) return false;
    return USERNAME_RE.test(key);
  }
  function usernameFromProfileHref(hrefOrPath, base = window.location.origin) {
    const raw = String(hrefOrPath || "").trim();
    if (!raw || raw.startsWith("#") || raw.startsWith("javascript:")) return "";
    try {
      const url = new URL(raw, base);
      if (url.origin !== window.location.origin) return "";
      const parts = url.pathname.split("/").filter(Boolean);
      if (parts.length !== 1) return "";
      return isValidUsernameSegment(parts[0]) ? normalizeUsername(parts[0]) : "";
    } catch (e) {
      return "";
    }
  }
  function usernameFromDataAttrs(el) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _i;
    if (!el || el.nodeType !== 1) return "";
    const candidates = [
      (_a = el.getAttribute) == null ? void 0 : _a.call(el, "data-person"),
      (_b = el.getAttribute) == null ? void 0 : _b.call(el, "data-owner"),
      (_c = el.getAttribute) == null ? void 0 : _c.call(el, "data-username"),
      (_e = (_d = el.closest) == null ? void 0 : _d.call(el, "[data-person]")) == null ? void 0 : _e.getAttribute("data-person"),
      (_g = (_f = el.closest) == null ? void 0 : _f.call(el, "[data-owner]")) == null ? void 0 : _g.getAttribute("data-owner"),
      (_i = (_h = el.closest) == null ? void 0 : _h.call(el, "[data-username]")) == null ? void 0 : _i.getAttribute("data-username")
    ];
    for (const candidate of candidates) {
      const key = normalizeUsername(candidate);
      if (isValidUsernameSegment(key)) return key;
    }
    return "";
  }
  const BIO_MAX = 180;
  const LOCATION_MAX = 80;
  const POSTER_STRIP_LIMIT = 4;
  const POSTER_RESOLVE_TIMEOUT_MS = 8e3;
  const CDN_POSTER_HOSTS = /* @__PURE__ */ new Set(["a.ltrbxd.com", "image.tmdb.org"]);
  const inFlight = /* @__PURE__ */ new Map();
  function userMiniCacheKey(username) {
    return `user:mini:v7:${normalizeUsername(username)}`;
  }
  function peekCachedUserMiniProfile(username, cacheHours) {
    const key = normalizeUsername(username);
    if (!key) return null;
    const cached = readCache(
      userMiniCacheKey(key),
      Math.max(0, Number(cacheHours) || 0) * 60 * 60 * 1e3
    );
    return (cached == null ? void 0 : cached.username) ? cached : null;
  }
  function textOf$1(el) {
    return ((el == null ? void 0 : el.textContent) || "").replace(/\s+/g, " ").trim();
  }
  function absUrl(url, base = window.location.origin) {
    const raw = String(url || "").trim();
    if (!raw || raw.startsWith("data:")) return "";
    try {
      return new URL(raw, base).href;
    } catch (e) {
      return "";
    }
  }
  function truncateText(value, max) {
    const text = String(value || "").replace(/\s+/g, " ").trim();
    if (!text) return "";
    if (text.length <= max) return text;
    return `${text.slice(0, max - 1).trimEnd()}…`;
  }
  function pickFromSrcset$1(srcset) {
    const raw = String(srcset || "").trim();
    if (!raw) return "";
    let best = "";
    let bestW = -1;
    for (const part of raw.split(",")) {
      const bits = part.trim().split(/\s+/);
      const url = bits[0] || "";
      if (!url) continue;
      const descriptor = bits[1] || "";
      const widthMatch = descriptor.match(/^(\d+)w$/i);
      const width = widthMatch ? Number(widthMatch[1]) : 0;
      if (width >= bestW) {
        bestW = width;
        best = url;
      } else if (!best) {
        best = url;
      }
    }
    return best;
  }
  function parseCompactCount(raw) {
    const text = String(raw || "").replace(/&nbsp;/gi, " ").replace(/\s+/g, " ").trim();
    if (!text) return null;
    const match = text.replace(/,/g, "").match(/([\d.]+)\s*([KMB])?/i);
    if (!match) return null;
    const base = Number(match[1]);
    if (!Number.isFinite(base)) return null;
    const suffix = (match[2] || "").toUpperCase();
    const mult = suffix === "B" ? 1e9 : suffix === "M" ? 1e6 : suffix === "K" ? 1e3 : 1;
    return Math.round(base * mult);
  }
  function profileUrlFor(username) {
    return `/${encodeURIComponent(username)}/`;
  }
  function classifyStatHref(href, username) {
    const path = String(href || "");
    const user = encodeURIComponent(username);
    if (path.includes(`/${user}/followers`)) return "followers";
    if (path.includes(`/${user}/following`)) return "following";
    if (path.includes(`/${user}/lists`)) return "lists";
    if (path.includes(`/${user}/diary/for/`)) return "thisYear";
    if (path.includes(`/${user}/films`)) return "films";
    if (/\/followers\/?$/i.test(path)) return "followers";
    if (/\/following\/?$/i.test(path)) return "following";
    if (/\/lists\/?$/i.test(path)) return "lists";
    if (/\/diary\/for\//i.test(path)) return "thisYear";
    if (/\/films\/?$/i.test(path) || /\/films\//i.test(path)) return "films";
    return "";
  }
  function parseAvatarUrl(doc) {
    const large = doc.querySelector("#avatar-large .avatar img") || doc.querySelector("#avatar-large img");
    const small = doc.querySelector(".profile-avatar .avatar img") || doc.querySelector(".profile-avatar img");
    const img = large || small;
    if (!img) return "";
    const candidates = [
      img.getAttribute("src"),
      pickFromSrcset$1(img.getAttribute("srcset")),
      img.getAttribute("data-src"),
      pickFromSrcset$1(img.getAttribute("data-srcset"))
    ];
    for (const candidate of candidates) {
      const url = absUrl(candidate);
      if (url) return url;
    }
    return "";
  }
  function parseDisplayName(doc, username) {
    var _a, _b;
    const label = textOf$1(
      doc.querySelector("h1.person-display-name .displayname .label") || doc.querySelector("h1.person-display-name .displayname") || doc.querySelector("h1 .displayname .label")
    );
    if (label) return label;
    const alt = ((_a = doc.querySelector(".profile-avatar img[alt]")) == null ? void 0 : _a.getAttribute("alt")) || ((_b = doc.querySelector("#avatar-large img[alt]")) == null ? void 0 : _b.getAttribute("alt")) || "";
    return String(alt).trim() || username;
  }
  function parsePatron(doc) {
    return Boolean(
      doc.querySelector(
        "h1.person-display-name .badge.-patron, h1 .badge.-patron"
      )
    );
  }
  function parseBio(doc) {
    const paras = doc.querySelectorAll(
      ".js-bio-content p, .bio.js-bio .js-bio-content p, .bio p"
    );
    const chunks = [];
    for (const p of paras) {
      const text = textOf$1(p);
      if (text) chunks.push(text);
    }
    return truncateText(chunks.join(" "), BIO_MAX);
  }
  function parseLocation(doc) {
    const labels = doc.querySelectorAll(
      ".profile-metadata .metadatum .label, .js-profile-metadata .metadatum .label"
    );
    for (const label of labels) {
      const text = textOf$1(label);
      if (text) return truncateText(text, LOCATION_MAX);
    }
    return "";
  }
  function parseStats(doc, username) {
    const stats = {
      films: null,
      filmsUrl: "",
      thisYear: null,
      thisYearUrl: "",
      lists: null,
      listsUrl: "",
      following: null,
      followingUrl: "",
      followers: null,
      followersUrl: ""
    };
    const root = doc.querySelector(".profile-stats.js-profile-stats") || doc.querySelector(".profile-stats");
    if (!root) return stats;
    for (const anchor of root.querySelectorAll("a[href]")) {
      const href = anchor.getAttribute("href") || "";
      const kind = classifyStatHref(href, username);
      if (!kind) continue;
      const valueEl = anchor.querySelector(".value");
      const count = parseCompactCount(textOf$1(valueEl) || textOf$1(anchor));
      const abs = absUrl(href);
      if (kind === "films" && stats.films == null) {
        stats.films = count;
        stats.filmsUrl = abs || profileUrlFor(username) + "films/";
      } else if (kind === "thisYear" && stats.thisYear == null) {
        stats.thisYear = count;
        stats.thisYearUrl = abs;
      } else if (kind === "lists" && stats.lists == null) {
        stats.lists = count;
        stats.listsUrl = abs || profileUrlFor(username) + "lists/";
      } else if (kind === "following" && stats.following == null) {
        stats.following = count;
        stats.followingUrl = abs || profileUrlFor(username) + "following/";
      } else if (kind === "followers" && stats.followers == null) {
        stats.followers = count;
        stats.followersUrl = abs || profileUrlFor(username) + "followers/";
      }
    }
    return stats;
  }
  function resolveUsername(doc, hint) {
    var _a, _b;
    const fromHeader = ((_a = doc.querySelector("section.profile-header[data-person], .js-profile-header[data-person]")) == null ? void 0 : _a.getAttribute("data-person")) || ((_b = doc.querySelector(".js-follow-button-wrapper[data-username]")) == null ? void 0 : _b.getAttribute("data-username")) || "";
    const candidate = normalizeUsername(fromHeader || hint);
    return isValidUsernameSegment(candidate) ? candidate : "";
  }
  function isUsablePosterSrc(src) {
    const value = String(src || "").trim();
    if (!value) return false;
    if (/empty-poster/i.test(value)) return false;
    if (/\/film\/[^/]+\/image-\d+\/?$/i.test(value)) return false;
    return true;
  }
  function isCdnPosterUrl(url) {
    const href = absUrl(url);
    if (!href || !isUsablePosterSrc(href)) return false;
    try {
      const host = new URL(href).hostname.toLowerCase();
      if (CDN_POSTER_HOSTS.has(host)) return true;
      if (/\.(jpe?g|png|webp|gif)(\?|$)/i.test(href)) return true;
    } catch (e) {
      return false;
    }
    return false;
  }
  function filmUrlForSlug(slug) {
    return `/film/${encodeURIComponent(slug)}/`;
  }
  function slugFromPath(href) {
    const raw = String(href || "").trim();
    if (!raw) return "";
    try {
      const path = new URL(raw, window.location.origin).pathname;
      const match = path.match(/\/film\/([^/]+)\//i);
      return match ? decodeURIComponent(match[1]) : "";
    } catch (e) {
      const match = raw.match(/\/film\/([^/?#]+)/i);
      return match ? decodeURIComponent(match[1]) : "";
    }
  }
  function titleFromItemName(raw, slug) {
    const text = String(raw || "").replace(/\s+/g, " ").trim();
    if (!text) return slug || "";
    const withoutYear = text.replace(/\s*\(\d{4}\)\s*$/, "").trim();
    return withoutYear || text;
  }
  function parseRatedHalfStars(container) {
    if (!(container == null ? void 0 : container.querySelector)) return null;
    const rated = container.querySelector(
      ':scope > .poster-viewingdata .rating[class*="rated-"], .poster-viewingdata .rating[class*="rated-"]'
    ) || null;
    const className = (rated == null ? void 0 : rated.className) || "";
    const match = String(className).match(/\brated-(\d+)\b/);
    if (!match) return null;
    const half = Number(match[1]);
    if (!Number.isFinite(half) || half <= 0) return null;
    return Math.max(0.5, Math.min(5, half / 2));
  }
  function resolveLazyPosterRoot(el) {
    var _a, _b, _c;
    if (!el) return null;
    if ((_a = el.matches) == null ? void 0 : _a.call(
      el,
      '.react-component[data-component-class="LazyPoster"], [data-item-slug]'
    )) {
      return el;
    }
    return ((_b = el.querySelector) == null ? void 0 : _b.call(
      el,
      '.react-component[data-component-class="LazyPoster"][data-item-slug], [data-item-slug]'
    )) || ((_c = el.closest) == null ? void 0 : _c.call(
      el,
      '.react-component[data-component-class="LazyPoster"], [data-item-slug]'
    )) || null;
  }
  function parseJsonAttr(root, name) {
    var _a, _b;
    if (!(root == null ? void 0 : root.getAttribute)) return null;
    const raw = root.getAttribute(name) || ((_b = (_a = root.querySelector) == null ? void 0 : _a.call(root, `[${name}]`)) == null ? void 0 : _b.getAttribute(name)) || "";
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }
  function readPosterCacheKey(root) {
    var _a, _b, _c;
    const fromPath = parseJsonAttr(root, "data-resolvable-poster-path");
    if (fromPath == null ? void 0 : fromPath.cacheBustingKey) return String(fromPath.cacheBustingKey).trim();
    return String(
      ((_a = root == null ? void 0 : root.getAttribute) == null ? void 0 : _a.call(root, "data-cache-busting-key")) || ((_c = (_b = root == null ? void 0 : root.querySelector) == null ? void 0 : _b.call(root, "[data-cache-busting-key]")) == null ? void 0 : _c.getAttribute(
        "data-cache-busting-key"
      )) || ""
    ).trim();
  }
  function readPosterSize(root) {
    var _a, _b, _c, _d, _e, _f;
    const width = Number(
      ((_a = root == null ? void 0 : root.getAttribute) == null ? void 0 : _a.call(root, "data-image-width")) || ((_c = (_b = root == null ? void 0 : root.querySelector) == null ? void 0 : _b.call(root, "[data-image-width]")) == null ? void 0 : _c.getAttribute("data-image-width")) || 150
    );
    const height = Number(
      ((_d = root == null ? void 0 : root.getAttribute) == null ? void 0 : _d.call(root, "data-image-height")) || ((_f = (_e = root == null ? void 0 : root.querySelector) == null ? void 0 : _e.call(root, "[data-image-height]")) == null ? void 0 : _f.getAttribute(
        "data-image-height"
      )) || 225
    );
    return {
      width: Number.isFinite(width) && width > 0 ? width : 150,
      height: Number.isFinite(height) && height > 0 ? height : 225
    };
  }
  function posterImageUrl(root) {
    var _a, _b;
    if (!root) return "";
    const img = ((_a = root.querySelector) == null ? void 0 : _a.call(root, "img.image")) || ((_b = root.querySelector) == null ? void 0 : _b.call(root, "img")) || null;
    if (!img) return "";
    const candidates = [
      img.getAttribute("src"),
      pickFromSrcset$1(img.getAttribute("srcset")),
      img.getAttribute("data-src"),
      pickFromSrcset$1(img.getAttribute("data-srcset"))
    ];
    for (const candidate of candidates) {
      const url = absUrl(candidate);
      if (isCdnPosterUrl(url)) return url;
    }
    return "";
  }
  function viewingContainerFor(item) {
    var _a, _b;
    if (!item) return null;
    if ((_a = item.matches) == null ? void 0 : _a.call(item, ".viewing-poster-container")) return item;
    return ((_b = item.closest) == null ? void 0 : _b.call(item, ".viewing-poster-container")) || null;
  }
  function parsePosterEntry(item, { includeRating = false } = {}) {
    var _a, _b, _c, _d, _e;
    if (!item || ((_a = item.querySelector) == null ? void 0 : _a.call(item, ".poster.-placeholder, .poster.-dummy"))) {
      return null;
    }
    if (((_b = item.classList) == null ? void 0 : _b.contains("-placeholder")) || ((_c = item.classList) == null ? void 0 : _c.contains("-dummy"))) {
      return null;
    }
    const root = resolveLazyPosterRoot(item);
    if (!root) return null;
    const slug = root.getAttribute("data-item-slug") || root.getAttribute("data-film-slug") || slugFromPath(root.getAttribute("data-item-link")) || slugFromPath(root.getAttribute("data-target-link")) || "";
    if (!slug) return null;
    const title = titleFromItemName(
      root.getAttribute("data-item-name") || root.getAttribute("data-item-full-display-name") || ((_e = (_d = root.querySelector) == null ? void 0 : _d.call(root, "img[alt]")) == null ? void 0 : _e.getAttribute("alt")) || "",
      slug
    );
    const itemLink = root.getAttribute("data-item-link") || "";
    const linkSlug = slugFromPath(itemLink);
    const size = readPosterSize(root);
    const entry = {
      slug,
      title,
      filmUrl: filmUrlForSlug(linkSlug || slug),
      posterUrl: posterImageUrl(root),
      posterKey: readPosterCacheKey(root),
      posterWidth: size.width,
      posterHeight: size.height
    };
    if (includeRating) {
      const container = viewingContainerFor(item);
      entry.rating = container ? parseRatedHalfStars(container) : null;
    }
    return entry;
  }
  function collectPosterItems(section, itemSelector, { allowLazyFallback = true } = {}) {
    if (!section) return [];
    const items = section.querySelectorAll(itemSelector);
    if (items.length) return [...items];
    if (!allowLazyFallback) return [];
    return [
      ...section.querySelectorAll(
        '.react-component[data-component-class="LazyPoster"][data-item-slug], [data-item-slug]'
      )
    ];
  }
  function parseFavorites(doc) {
    const section = doc.querySelector("#favourites");
    if (!section) return [];
    const items = collectPosterItems(
      section,
      ".favourite-production-poster-container, li.posteritem, li.griditem"
    );
    const out = [];
    const seen = /* @__PURE__ */ new Set();
    for (const item of items) {
      if (out.length >= POSTER_STRIP_LIMIT) break;
      const entry = parsePosterEntry(item);
      if (!entry || seen.has(entry.slug)) continue;
      seen.add(entry.slug);
      out.push(entry);
    }
    return out;
  }
  function parseRecentActivity(doc) {
    const section = doc.querySelector("#recent-activity");
    if (!section) return [];
    const containers = collectPosterItems(
      section,
      ".viewing-poster-container",
      { allowLazyFallback: false }
    );
    const items = containers.length ? containers : collectPosterItems(section, "li.posteritem, li.griditem", {
      allowLazyFallback: true
    });
    const out = [];
    const seen = /* @__PURE__ */ new Set();
    for (const item of items) {
      if (out.length >= POSTER_STRIP_LIMIT) break;
      const hasViewingContainer = Boolean(viewingContainerFor(item));
      const entry = parsePosterEntry(item, {
        includeRating: hasViewingContainer
      });
      if (!entry || seen.has(entry.slug)) continue;
      seen.add(entry.slug);
      out.push(entry);
    }
    return out;
  }
  function stripPosterResolveMeta(film) {
    if (!film) return;
    delete film.posterKey;
    delete film.posterWidth;
    delete film.posterHeight;
  }
  function profileNeedsPosterEnrichment(profile) {
    if (!profile) return false;
    const strips = [
      ...Array.isArray(profile.favorites) ? profile.favorites : [],
      ...Array.isArray(profile.recent) ? profile.recent : []
    ];
    if (!strips.length) return false;
    return strips.some((film) => (film == null ? void 0 : film.slug) && !isCdnPosterUrl(film.posterUrl));
  }
  function extractCdnFromPosterHtml(html) {
    if (!html) return "";
    const doc = new DOMParser().parseFromString(String(html), "text/html");
    const imgs = doc.querySelectorAll("img.image[src], img[src]");
    for (const img of imgs) {
      const candidates = [
        img.getAttribute("src"),
        pickFromSrcset$1(img.getAttribute("srcset")),
        img.getAttribute("data-src"),
        pickFromSrcset$1(img.getAttribute("data-srcset"))
      ];
      for (const candidate of candidates) {
        const url = absUrl(candidate);
        if (isCdnPosterUrl(url)) return url;
      }
    }
    return "";
  }
  function parseJsonLdImage(doc) {
    for (const script of doc.querySelectorAll(
      'script[type="application/ld+json"]'
    )) {
      const raw = String(script.textContent || "");
      const start = raw.indexOf("{");
      const end = raw.lastIndexOf("}");
      if (start < 0 || end <= start) continue;
      try {
        const data = JSON.parse(raw.slice(start, end + 1));
        const image = Array.isArray(data == null ? void 0 : data.image) ? data.image[0] : data == null ? void 0 : data.image;
        const href = absUrl(typeof image === "string" ? image : (image == null ? void 0 : image.url) || "");
        if (isCdnPosterUrl(href)) return href;
      } catch (e) {
      }
    }
    return "";
  }
  function parsePosterUrlFromFilmDoc(doc) {
    var _a;
    if (!(doc == null ? void 0 : doc.querySelector)) return "";
    const fromImg = posterImageUrl(
      doc.querySelector("#js-poster-col") || doc.querySelector(".poster.film-poster") || doc
    );
    if (fromImg) return fromImg;
    const fromLd = parseJsonLdImage(doc);
    if (fromLd) return fromLd;
    const og = absUrl(
      ((_a = doc.querySelector('meta[property="og:image"]')) == null ? void 0 : _a.getAttribute("content")) || ""
    );
    return isCdnPosterUrl(og) ? og : "";
  }
  async function fetchSameOriginText(path, {
    accept = "text/html,application/xhtml+xml,*/*",
    timeoutMs = POSTER_RESOLVE_TIMEOUT_MS
  } = {}) {
    const url = new URL(path, window.location.origin);
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(url.href, {
        method: "GET",
        cache: "default",
        credentials: "same-origin",
        headers: { Accept: accept },
        signal: controller.signal
      });
      if (!response.ok) return "";
      return await response.text();
    } catch (e) {
      return "";
    } finally {
      window.clearTimeout(timeoutId);
    }
  }
  async function resolvePosterViaAjax(film) {
    const slug = String((film == null ? void 0 : film.slug) || "").trim();
    if (!slug) return "";
    const key = String(film.posterKey || "").trim();
    const qs = key ? `?k=${encodeURIComponent(key)}` : "";
    const width = film.posterWidth || 150;
    const height = film.posterHeight || 225;
    const sizes = [
      `${width}x${height}`,
      "150x225",
      "70x105",
      "100x150"
    ];
    const uniqueSizes = [...new Set(sizes)];
    for (const size of uniqueSizes) {
      const html = await fetchSameOriginText(
        `/ajax/poster/film/${encodeURIComponent(slug)}/std/${size}/${qs}`
      );
      const cdn = extractCdnFromPosterHtml(html);
      if (cdn) return cdn;
    }
    return "";
  }
  async function resolvePosterViaFilmPage(slug) {
    const key = String(slug || "").trim();
    if (!key) return "";
    const html = await fetchSameOriginText(`/film/${encodeURIComponent(key)}/`, {
      accept: "text/html,application/xhtml+xml",
      timeoutMs: REQUEST_TIMEOUT_MS
    });
    if (!html) return "";
    const doc = new DOMParser().parseFromString(html, "text/html");
    return parsePosterUrlFromFilmDoc(doc);
  }
  async function resolvePosterUrl(film) {
    if (isCdnPosterUrl(film == null ? void 0 : film.posterUrl)) return film.posterUrl;
    const viaAjax = await resolvePosterViaAjax(film);
    if (viaAjax) return viaAjax;
    return resolvePosterViaFilmPage(film == null ? void 0 : film.slug);
  }
  function overlayLiveProfilePosters(profile) {
    var _a;
    if (!(profile == null ? void 0 : profile.username) || typeof document === "undefined") return profile;
    const livePerson = ((_a = document.querySelector(
      "section.profile-header[data-person], .js-profile-header[data-person]"
    )) == null ? void 0 : _a.getAttribute("data-person")) || "";
    if (normalizeUsername(livePerson) !== normalizeUsername(profile.username)) {
      return profile;
    }
    const liveFavorites = parseFavorites(document);
    const liveRecent = parseRecentActivity(document);
    if (liveFavorites.some((f) => isCdnPosterUrl(f.posterUrl))) {
      profile.favorites = liveFavorites;
    }
    if (liveRecent.some((f) => isCdnPosterUrl(f.posterUrl))) {
      profile.recent = liveRecent;
    }
    return profile;
  }
  async function enrichPosterUrls(profile) {
    if (!profile) return profile;
    overlayLiveProfilePosters(profile);
    const strips = [
      ...Array.isArray(profile.favorites) ? profile.favorites : [],
      ...Array.isArray(profile.recent) ? profile.recent : []
    ];
    const missing = strips.filter(
      (film) => (film == null ? void 0 : film.slug) && !isCdnPosterUrl(film.posterUrl)
    );
    if (missing.length) {
      await Promise.all(
        missing.map(async (film) => {
          film.posterUrl = await resolvePosterUrl(film) || "";
        })
      );
    }
    for (const film of strips) stripPosterResolveMeta(film);
    return profile;
  }
  function parseUserMiniProfileDoc(doc, usernameHint = "") {
    if (!(doc == null ? void 0 : doc.querySelector)) return null;
    const header = doc.querySelector("section.profile-header") || doc.querySelector(".js-profile-header") || doc.querySelector(".profile-summary");
    if (!header && !doc.querySelector(".profile-stats")) return null;
    const username = resolveUsername(doc, usernameHint);
    if (!username) return null;
    const displayName = parseDisplayName(doc, username);
    const avatarUrl = parseAvatarUrl(doc);
    const stats = parseStats(doc, username);
    return {
      username,
      displayName,
      avatarUrl,
      isPatron: parsePatron(doc),
      bio: parseBio(doc),
      location: parseLocation(doc),
      stats,
      favorites: parseFavorites(doc),
      recent: parseRecentActivity(doc),
      profileUrl: profileUrlFor(username)
    };
  }
  function parseUserMiniProfileHtml(html, usernameHint = "") {
    const doc = new DOMParser().parseFromString(String(html || ""), "text/html");
    return parseUserMiniProfileDoc(doc, usernameHint);
  }
  async function requestProfileHtml(username) {
    const url = new URL(
      `/${encodeURIComponent(username)}/`,
      window.location.origin
    );
    const controller = new AbortController();
    const timeoutId = window.setTimeout(
      () => controller.abort(),
      REQUEST_TIMEOUT_MS
    );
    try {
      const response = await fetch(url.href, {
        cache: "default",
        credentials: "same-origin",
        headers: { Accept: "text/html,application/xhtml+xml" },
        signal: controller.signal
      });
      if (!response.ok) {
        throw new Error(`Letterboxd returned HTTP ${response.status}.`);
      }
      return await response.text();
    } finally {
      window.clearTimeout(timeoutId);
    }
  }
  async function fetchUserMiniProfile(username, cacheHours, { persistCache = true } = {}) {
    const key = normalizeUsername(username);
    if (!isValidUsernameSegment(key)) return null;
    if (persistCache) {
      const cached = peekCachedUserMiniProfile(key, cacheHours);
      if (cached && !profileNeedsPosterEnrichment(cached)) return cached;
    }
    if (inFlight.has(key)) return inFlight.get(key);
    const task = (async () => {
      let profile = persistCache ? peekCachedUserMiniProfile(key, cacheHours) : null;
      if (!profile) {
        const html = await requestProfileHtml(key);
        profile = parseUserMiniProfileHtml(html, key);
      }
      if (!(profile == null ? void 0 : profile.username)) return null;
      await enrichPosterUrls(profile);
      if (persistCache) writeCache(userMiniCacheKey(key), profile);
      return profile;
    })().catch((error) => {
      console.warn("[Letterboxd Plus] Failed to load user mini-profile.", {
        username: key,
        error
      });
      return null;
    }).finally(() => {
      inFlight.delete(key);
    });
    inFlight.set(key, task);
    return task;
  }
  function enqueueFetch(fn) {
    return new Promise((resolve) => {
      const run = async () => {
        state$2.inFlightFetches += 1;
        try {
          resolve(await fn());
        } finally {
          state$2.inFlightFetches -= 1;
          const next = state$2.fetchQueue.shift();
          if (next) next();
        }
      };
      if (state$2.inFlightFetches < USER_FETCH_CONCURRENCY) run();
      else state$2.fetchQueue.push(run);
    });
  }
  function ensureProfileFetch(username) {
    const key = String(username || "").trim().toLowerCase();
    if (!key) return Promise.resolve(null);
    const settings2 = currentSettings$1();
    const persistCache = settings2.cacheUserMiniProfile !== false;
    if (persistCache) {
      const cached = peekCachedUserMiniProfile(key, settings2.cacheHours);
      if (cached) return Promise.resolve(cached);
    }
    let pending = state$2.profileFetches.get(key);
    if (pending) return pending;
    pending = enqueueFetch(
      () => fetchUserMiniProfile(key, settings2.cacheHours, { persistCache })
    ).finally(() => {
      state$2.profileFetches.delete(key);
    });
    state$2.profileFetches.set(key, pending);
    return pending;
  }
  function stopUserPreload() {
    var _a;
    (_a = state$2.preloadObserver) == null ? void 0 : _a.disconnect();
    state$2.preloadObserver = null;
  }
  function resolveMarkedUsername(el) {
    return usernameFromProfileHref(el.getAttribute("href") || "") || usernameFromDataAttrs(el);
  }
  function preloadUsername(username) {
    const key = String(username || "").trim().toLowerCase();
    if (!key) return;
    const settings2 = currentSettings$1();
    if (peekCachedUserMiniProfile(key, settings2.cacheHours) || state$2.preloadQueued.has(key)) {
      return;
    }
    state$2.preloadQueued.add(key);
    ensureProfileFetch(key);
  }
  function ensurePreloadObserver() {
    if (state$2.preloadObserver) return state$2.preloadObserver;
    state$2.preloadObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target;
          state$2.preloadObserver.unobserve(el);
          const username = resolveMarkedUsername(el);
          if (!username) continue;
          preloadUsername(username);
        }
      },
      { rootMargin: USER_PRELOAD_ROOT_MARGIN, threshold: 0.01 }
    );
    return state$2.preloadObserver;
  }
  function scheduleUserPreload() {
    const settings2 = currentSettings$1();
    if (settings2.showUserMiniProfile === false || settings2.preloadUserMiniProfile !== true) {
      stopUserPreload();
      return;
    }
    const obs = ensurePreloadObserver();
    document.querySelectorAll(`[${MARK_ATTR}]`).forEach((el) => {
      if (el.getAttribute(PRELOAD_ATTR) === "1") return;
      const username = resolveMarkedUsername(el);
      if (!username) return;
      if (peekCachedUserMiniProfile(username, settings2.cacheHours)) {
        el.setAttribute(PRELOAD_ATTR, "1");
        return;
      }
      el.setAttribute(PRELOAD_ATTR, "1");
      obs.observe(el);
    });
  }
  const UMP_LEVELS = Object.freeze([
    { id: "newcomer", tier: "newcomer", min: 0 },
    { id: "explorer", tier: "explorer", min: 10 },
    { id: "regular", tier: "regular", min: 25 },
    { id: "enthusiast", tier: "enthusiast", min: 50 },
    { id: "bronze", tier: "bronze", min: 100 },
    { id: "silver", tier: "silver", min: 250 },
    { id: "gold", tier: "gold", min: 500 },
    { id: "platinum", tier: "platinum", min: 1e3 },
    { id: "sapphire", tier: "sapphire", min: 2e3 },
    { id: "ruby", tier: "ruby", min: 3500 },
    { id: "emerald", tier: "emerald", min: 5e3 },
    { id: "diamond", tier: "diamond", min: 7500 },
    { id: "master", tier: "master", min: 1e4 },
    { id: "legend", tier: "legend", min: 2e4 },
    { id: "hallOfFame", tier: "hallOfFame", min: 5e4 }
  ]);
  function resolveLevel(films) {
    const n = Number(films);
    if (!Number.isFinite(n) || n < 0) return null;
    const count = Math.floor(n);
    let index = 0;
    for (let i = UMP_LEVELS.length - 1; i >= 0; i -= 1) {
      if (count >= UMP_LEVELS[i].min) {
        index = i;
        break;
      }
    }
    const current = UMP_LEVELS[index];
    const next = UMP_LEVELS[index + 1] || null;
    const nextMin = next ? next.min : null;
    let progress = 1;
    let filmsToNext = null;
    if (nextMin != null) {
      const span = nextMin - current.min;
      const gained = Math.min(Math.max(count - current.min, 0), span);
      progress = span > 0 ? gained / span : 1;
      filmsToNext = Math.max(nextMin - count, 0);
    }
    return {
      id: current.id,
      tier: current.tier,
      index,
      level: index + 1,
      min: current.min,
      nextMin,
      nextId: next ? next.id : null,
      progress,
      films: count,
      filmsToNext
    };
  }
  function levelNameKey(id) {
    return `umpLevel${id.charAt(0).toUpperCase()}${id.slice(1)}`;
  }
  function profileUrlForUsername(username) {
    return `/${encodeURIComponent(username)}/`;
  }
  function skelBone(extraClass = "") {
    return `<span class="lbp-ump__bone ${extraClass}" aria-hidden="true"></span>`;
  }
  function formatCompactCount(value) {
    const n = Number(value);
    if (!Number.isFinite(n) || n < 0) return "";
    if (n >= 1e6) {
      const scaled = n / 1e6;
      const rounded = scaled >= 10 ? Math.round(scaled) : Math.round(scaled * 10) / 10;
      return `${rounded}M`;
    }
    if (n >= 1e3) {
      const scaled = n / 1e3;
      const rounded = scaled >= 10 ? Math.round(scaled) : Math.round(scaled * 10) / 10;
      return `${rounded}K`;
    }
    return formatNumber(n);
  }
  function formatStars(value) {
    const n = Number(value);
    if (!Number.isFinite(n) || n <= 0) return "";
    const rounded = Math.round(n * 10) / 10;
    const label = Number.isInteger(rounded) || Math.abs(rounded * 2 - Math.round(rounded * 2)) < 1e-9 ? String(rounded) : rounded.toFixed(1);
    return `${label}★`;
  }
  function renderHero(ctx) {
    const profile = ctx.profile;
    const loading = Boolean(ctx.loadingProfile && !profile);
    const profileUrl = (profile == null ? void 0 : profile.profileUrl) || profileUrlForUsername(ctx.username);
    const avatarUrl = ctx.avatarHint || (profile == null ? void 0 : profile.avatarUrl) || "";
    const img = avatarUrl ? `<img src="${escapeAttr(avatarUrl)}" alt="" loading="lazy" decoding="async">` : loading ? skelBone("lbp-ump__bone--avatar") : `<span class="lbp-ump__avatar-ph"></span>`;
    const displayName = (profile == null ? void 0 : profile.displayName) || (!loading ? ctx.displayNameHint : "") || "";
    const titleHtml = loading ? `<div class="lbp-ump__name lbp-ump__name--skel" aria-hidden="true">
        ${skelBone("lbp-ump__bone--title")}
        ${skelBone("lbp-ump__bone--title-2")}
      </div>` : displayName ? `<a class="lbp-ump__name" href="${escapeAttr(profileUrl)}">${escapeHtml(displayName)}</a>` : `<a class="lbp-ump__name" href="${escapeAttr(profileUrl)}">${escapeHtml(ctx.username)}</a>`;
    const handle = (profile == null ? void 0 : profile.username) || ctx.username;
    const handleHtml = loading ? `<span class="lbp-ump__handle" aria-hidden="true">${skelBone("lbp-ump__bone--handle")}</span>` : handle ? `<a class="lbp-ump__handle" href="${escapeAttr(profileUrl)}">@${escapeHtml(handle)}</a>` : "";
    const badgeHtml = !loading && (profile == null ? void 0 : profile.isPatron) ? `<span class="lbp-ump__badge lbp-ump__badge--patron">${escapeHtml(t("miniUserPatron"))}</span>` : "";
    return `
    <div class="lbp-ump__hero">
      <a class="lbp-ump__avatar-link" href="${escapeAttr(profileUrl)}">
        <div class="lbp-ump__avatar">${img}</div>
      </a>
      <div class="lbp-ump__hero-meta">
        <div class="lbp-ump__name-row">${titleHtml}${badgeHtml}</div>
        ${handleHtml}
      </div>
    </div>
  `;
  }
  function renderLevel(ctx) {
    var _a, _b;
    const settings2 = currentSettings$1();
    if (settings2.umpShowLevels === false) return "";
    const films = (_b = (_a = ctx.profile) == null ? void 0 : _a.stats) == null ? void 0 : _b.films;
    const level = resolveLevel(films);
    if (!level && ctx.loadingProfile) {
      return `
      <div class="lbp-ump__section lbp-ump__level is-skeleton" aria-hidden="true">
        <div class="lbp-ump__level-head">
          ${skelBone("lbp-ump__bone--level-badge")}
          ${skelBone("lbp-ump__bone--level-title")}
        </div>
        ${skelBone("lbp-ump__bone--level-bar")}
        ${skelBone("lbp-ump__bone--level-meta")}
      </div>
    `;
    }
    if (!level) return "";
    const name = t(levelNameKey(level.id));
    const nextName = level.nextId ? t(levelNameKey(level.nextId)) : "";
    const pct = Math.round(level.progress * 1e3) / 10;
    const isMax = level.nextMin == null;
    const progressLabel = isMax ? t("umpLevelMax") : t("umpLevelProgress", {
      current: formatNumber(level.films),
      next: formatNumber(level.nextMin)
    });
    const footHtml = isMax ? `<div class="lbp-ump__level-foot">
        <span class="lbp-ump__level-counts">${escapeHtml(progressLabel)}</span>
      </div>` : `<div class="lbp-ump__level-foot">
        <span class="lbp-ump__level-counts">${escapeHtml(progressLabel)}</span>
        <span class="lbp-ump__level-meta">${escapeHtml(
    t("umpLevelToNext", {
      count: formatNumber(level.filmsToNext),
      name: nextName
    })
  )}</span>
      </div>`;
    const ariaMax = isMax ? level.films : level.nextMin;
    return `
    <div class="lbp-ump__section lbp-ump__level" aria-label="${escapeAttr(t("umpLevelSection"))}">
      <div class="lbp-ump__level-head">
        <span class="lbp-ump__level-badge">${escapeHtml(
    t("umpLevelLabel", { level: formatNumber(level.level) })
  )}</span>
        <span class="lbp-ump__level-name">${escapeHtml(name)}</span>
      </div>
      <div
        class="lbp-ump__level-bar"
        role="progressbar"
        aria-valuemin="${level.min}"
        aria-valuemax="${ariaMax}"
        aria-valuenow="${level.films}"
        aria-label="${escapeAttr(progressLabel)}"
      >
        <span class="lbp-ump__level-bar-fill" style="width: ${pct}%"></span>
      </div>
      ${footHtml}
    </div>
  `;
  }
  function renderLocation(ctx) {
    var _a;
    const settings2 = currentSettings$1();
    if (settings2.umpShowLocation === false) return "";
    const location2 = (_a = ctx.profile) == null ? void 0 : _a.location;
    if (!location2 && ctx.loadingProfile) {
      return `<div class="lbp-ump__section" aria-hidden="true">${skelBone("lbp-ump__bone--line-short")}</div>`;
    }
    if (!location2) return "";
    return `<p class="lbp-ump__location">${escapeHtml(location2)}</p>`;
  }
  function renderBio(ctx) {
    var _a;
    const settings2 = currentSettings$1();
    if (settings2.umpShowBio === false) return "";
    const bio = (_a = ctx.profile) == null ? void 0 : _a.bio;
    if (!bio && ctx.loadingProfile) {
      return `
      <div class="lbp-ump__section" aria-hidden="true">
        ${skelBone("lbp-ump__bone--desc")}
        ${skelBone("lbp-ump__bone--desc-short")}
      </div>
    `;
    }
    if (!bio) return "";
    return `<p class="lbp-ump__bio">${escapeHtml(bio)}</p>`;
  }
  function renderStatItem({ label, value, href, title }) {
    const valueHtml = `<span class="lbp-ump__stat-value">${escapeHtml(value)}</span>`;
    const labelHtml = `<span class="lbp-ump__stat-label">${escapeHtml(label)}</span>`;
    const inner = `${valueHtml}${labelHtml}`;
    if (href) {
      return `<a class="lbp-ump__stat" href="${escapeAttr(href)}" title="${escapeAttr(title)}">${inner}</a>`;
    }
    return `<span class="lbp-ump__stat" title="${escapeAttr(title)}">${inner}</span>`;
  }
  function renderStats(ctx) {
    var _a;
    const settings2 = currentSettings$1();
    if (settings2.umpShowStats === false) return "";
    const stats = (_a = ctx.profile) == null ? void 0 : _a.stats;
    if (!stats && ctx.loadingProfile) {
      return `
      <div class="lbp-ump__section lbp-ump__stats" aria-hidden="true">
        ${skelBone("lbp-ump__bone--stat")}
        ${skelBone("lbp-ump__bone--stat")}
        ${skelBone("lbp-ump__bone--stat")}
        ${skelBone("lbp-ump__bone--stat")}
        ${skelBone("lbp-ump__bone--stat")}
      </div>
    `;
    }
    if (!stats) return "";
    const bits = [];
    const rows = [
      {
        key: "films",
        label: t("miniUserStatFilms"),
        countKey: "miniUserFilmsCount",
        urlKey: "filmsUrl"
      },
      {
        key: "thisYear",
        label: t("miniUserStatThisYear"),
        countKey: "miniUserThisYearCount",
        urlKey: "thisYearUrl"
      },
      {
        key: "lists",
        label: t("miniUserStatLists"),
        countKey: "miniUserListsCount",
        urlKey: "listsUrl"
      },
      {
        key: "following",
        label: t("miniUserStatFollowing"),
        countKey: "miniUserFollowingCount",
        urlKey: "followingUrl"
      },
      {
        key: "followers",
        label: t("miniUserStatFollowers"),
        countKey: "miniUserFollowersCount",
        urlKey: "followersUrl"
      }
    ];
    for (const row of rows) {
      const count = stats[row.key];
      if (count == null) continue;
      bits.push(
        renderStatItem({
          label: row.label,
          value: formatCompactCount(count),
          href: stats[row.urlKey] || "",
          title: t(row.countKey, { count: formatNumber(count) })
        })
      );
    }
    if (!bits.length) return "";
    return `<div class="lbp-ump__section lbp-ump__stats" aria-label="${escapeAttr(t("miniUserStats"))}">${bits.join("")}</div>`;
  }
  function renderPosterThumb(film, { showRating = false } = {}) {
    const slug = String(film.slug || "").trim().toLowerCase();
    const href = film.filmUrl || (slug ? `/film/${encodeURIComponent(slug)}/` : "#");
    const title = film.title || film.slug || "";
    const year = Number.isFinite(Number(film.year)) && Number(film.year) > 0 ? Number(film.year) : null;
    const displayName = year ? `${title} (${year})` : title;
    const img = film.posterUrl ? `<img src="${escapeAttr(film.posterUrl)}" alt="${escapeAttr(displayName || title)}" loading="lazy" decoding="async">` : `<span class="lbp-ump__poster-ph" aria-hidden="true"></span>`;
    const ratingHtml = showRating && film.rating != null ? `<span class="lbp-ump__poster-rating">${escapeHtml(formatStars(film.rating))}</span>` : showRating ? `<span class="lbp-ump__poster-rating lbp-ump__poster-rating--empty" aria-hidden="true"></span>` : "";
    const slugAttr = slug ? ` data-item-slug="${escapeAttr(slug)}"` : "";
    const nameAttr = displayName ? ` data-item-full-display-name="${escapeAttr(displayName)}"` : "";
    return `
    <a class="lbp-ump__poster" href="${escapeAttr(href)}" title="${escapeAttr(title)}"${slugAttr}${nameAttr}>
      <span class="lbp-ump__poster-frame">${img}</span>
      ${ratingHtml}
    </a>
  `;
  }
  function renderPosterSkeleton(withRating = false) {
    const rating = withRating ? `<span class="lbp-ump__poster-rating" aria-hidden="true">${skelBone("lbp-ump__bone--rating")}</span>` : "";
    return `
    <span class="lbp-ump__poster is-skeleton" aria-hidden="true">
      <span class="lbp-ump__poster-frame">${skelBone("lbp-ump__bone--poster")}</span>
      ${rating}
    </span>
  `;
  }
  function renderPosterSection({
    title,
    films,
    loading,
    showRating = false,
    sectionHref = ""
  }) {
    if (loading) {
      const bones = Array.from(
        { length: 4 },
        () => renderPosterSkeleton(showRating)
      ).join("");
      return `
      <section class="lbp-ump__section lbp-ump__films" aria-hidden="true">
        <h3 class="lbp-ump__section-title">${skelBone("lbp-ump__bone--section")}</h3>
        <div class="lbp-ump__poster-row">${bones}</div>
      </section>
    `;
    }
    if (!(films == null ? void 0 : films.length)) return "";
    const heading = sectionHref ? `<a class="lbp-ump__section-title" href="${escapeAttr(sectionHref)}">${escapeHtml(title)}</a>` : `<h3 class="lbp-ump__section-title">${escapeHtml(title)}</h3>`;
    return `
    <section class="lbp-ump__section lbp-ump__films" aria-label="${escapeAttr(title)}">
      ${heading}
      <div class="lbp-ump__poster-row">
        ${films.map((film) => renderPosterThumb(film, { showRating })).join("")}
      </div>
    </section>
  `;
  }
  function renderFavorites(ctx) {
    const settings2 = currentSettings$1();
    if (settings2.umpShowFavorites === false) return "";
    const profile = ctx.profile;
    const loading = Boolean(ctx.loadingProfile && !profile);
    const films = (profile == null ? void 0 : profile.favorites) || [];
    const profileUrl = (profile == null ? void 0 : profile.profileUrl) || profileUrlForUsername(ctx.username);
    return renderPosterSection({
      title: t("miniUserFavorites"),
      films,
      loading,
      sectionHref: profileUrl
    });
  }
  function renderRecent(ctx) {
    const settings2 = currentSettings$1();
    if (settings2.umpShowRecent === false) return "";
    const profile = ctx.profile;
    const loading = Boolean(ctx.loadingProfile && !profile);
    const films = (profile == null ? void 0 : profile.recent) || [];
    const username = (profile == null ? void 0 : profile.username) || ctx.username;
    const filmsUrl = `/${encodeURIComponent(username)}/films/`;
    return renderPosterSection({
      title: t("miniUserRecent"),
      films,
      loading,
      showRating: true,
      sectionHref: filmsUrl
    });
  }
  function renderFooter(ctx) {
    var _a;
    const profileUrl = ((_a = ctx.profile) == null ? void 0 : _a.profileUrl) || profileUrlForUsername(ctx.username);
    return `
    <footer class="lbp-ump__footer">
      <a class="button -action lbp-ump__cta" href="${escapeAttr(profileUrl)}">${escapeHtml(t("miniUserOpen"))}</a>
    </footer>
  `;
  }
  const BODY_SECTIONS = [
    { id: "hero", render: (ctx) => renderHero(ctx) },
    { id: "level", render: (ctx) => renderLevel(ctx) },
    { id: "location", render: (ctx) => renderLocation(ctx) },
    { id: "bio", render: (ctx) => renderBio(ctx) },
    { id: "stats", render: (ctx) => renderStats(ctx) },
    { id: "favorites", render: (ctx) => renderFavorites(ctx) },
    { id: "recent", render: (ctx) => renderRecent(ctx) }
  ];
  function cardTierClass(ctx) {
    var _a, _b;
    const settings2 = currentSettings$1();
    if (settings2.umpShowLevels === false) return "";
    const level = resolveLevel((_b = (_a = ctx.profile) == null ? void 0 : _a.stats) == null ? void 0 : _b.films);
    return level ? ` lbp-ump__card--tier-${level.tier}` : "";
  }
  function renderCard(ctx) {
    const parts = [];
    for (const section of BODY_SECTIONS) {
      const html = section.render(ctx);
      if (html) parts.push(html);
    }
    const loadingClass = ctx.loadingProfile && !ctx.profile ? " is-skeleton-loading" : "";
    return `
    <div class="lbp-ump__card${loadingClass}${cardTierClass(ctx)}">
      <div class="lbp-ump__body">${parts.join("")}</div>
      ${renderFooter(ctx)}
    </div>
  `;
  }
  function renderError(username, displayNameHint) {
    const profileUrl = profileUrlForUsername(username);
    return `
    <div class="lbp-ump__card">
      <div class="lbp-ump__body">
        <div class="lbp-ump__hero">
          <div class="lbp-ump__avatar"><span class="lbp-ump__avatar-ph"></span></div>
          <div class="lbp-ump__hero-meta">
            <div class="lbp-ump__name">${escapeHtml(displayNameHint || username)}</div>
          </div>
        </div>
        <div class="lbp-ump__status">${escapeHtml(t("miniUserError"))}</div>
      </div>
      <footer class="lbp-ump__footer">
        <a class="button -action lbp-ump__cta" href="${escapeAttr(profileUrl)}">${escapeHtml(t("miniUserOpen"))}</a>
      </footer>
    </div>
  `;
  }
  const PROFILE_LINK_SELECTOR = "a.avatar[href], ul.avatar-list a[href].avatar";
  const NAME_NODE_SELECTOR = ".displayname, .owner, strong.displayname, a.name";
  function pickFromSrcset(srcset) {
    const raw = String(srcset || "").trim();
    if (!raw) return "";
    let best = "";
    let bestW = -1;
    for (const part of raw.split(",")) {
      const bits = part.trim().split(/\s+/);
      const url = bits[0] || "";
      if (!url) continue;
      const descriptor = bits[1] || "";
      const widthMatch = descriptor.match(/^(\d+)w$/i);
      const width = widthMatch ? Number(widthMatch[1]) : 0;
      if (width >= bestW) {
        bestW = width;
        best = url;
      } else if (!best) {
        best = url;
      }
    }
    return best;
  }
  function textOf(el) {
    if (!el || el.tagName === "IMG") return "";
    return (el.textContent || "").replace(/\s+/g, " ").trim();
  }
  function findProfileHit(target) {
    var _a, _b, _c, _d, _e, _f, _g;
    if (!target || target.nodeType !== 1) return null;
    const el = (
      /** @type {Element} */
      target
    );
    if ((_a = el.closest) == null ? void 0 : _a.call(el, UMP_SKIP)) return null;
    if ((_b = el.closest) == null ? void 0 : _b.call(el, USER_MINI_SKIP_ANCESTOR)) return null;
    const avatar = (_c = el.closest) == null ? void 0 : _c.call(el, PROFILE_LINK_SELECTOR);
    if (avatar) {
      const username = usernameFromProfileHref(avatar.getAttribute("href") || "") || usernameFromDataAttrs(avatar);
      if (username && isValidUsernameSegment(username)) {
        return { anchor: avatar, username: normalizeUsername(username) };
      }
    }
    const anyLink = (_d = el.closest) == null ? void 0 : _d.call(el, "a[href]");
    if (anyLink) {
      const fromHref = usernameFromProfileHref(anyLink.getAttribute("href") || "");
      if (fromHref) {
        return { anchor: anyLink, username: fromHref };
      }
    }
    const nameNode = (_e = el.closest) == null ? void 0 : _e.call(el, NAME_NODE_SELECTOR);
    if (nameNode) {
      const username = usernameFromDataAttrs(nameNode);
      if (username && isValidUsernameSegment(username)) {
        const anchor = ((_f = nameNode.closest) == null ? void 0 : _f.call(nameNode, "a[href]")) || ((_g = nameNode.closest) == null ? void 0 : _g.call(nameNode, "article, .listitem, .person-summary")) || nameNode;
        return { anchor, username: normalizeUsername(username) };
      }
    }
    return null;
  }
  function parseDisplayNameHint(anchor, username) {
    var _a, _b, _c, _d, _e, _f, _g, _h;
    const nameEl = ((_a = anchor.querySelector) == null ? void 0 : _a.call(anchor, ".displayname, .owner, strong")) || (((_b = anchor.matches) == null ? void 0 : _b.call(anchor, NAME_NODE_SELECTOR)) ? anchor : null);
    const fromName = textOf(nameEl);
    if (fromName) return fromName;
    const alt = ((_d = (_c = anchor.querySelector) == null ? void 0 : _c.call(anchor, "img[alt]")) == null ? void 0 : _d.getAttribute("alt")) || ((_g = (_f = (_e = anchor.closest) == null ? void 0 : _e.call(anchor, "article, .listitem")) == null ? void 0 : _f.querySelector(
      `a.avatar[href*="/${username}/"] img[alt]`
    )) == null ? void 0 : _g.getAttribute("alt")) || "";
    if (alt) return String(alt).trim();
    const title = ((_h = anchor.getAttribute) == null ? void 0 : _h.call(anchor, "title")) || "";
    if (title) {
      return title.replace(/^Read\s+/i, "").replace(/['’]s review$/i, "").trim();
    }
    return username;
  }
  function parseAvatarHint(anchor, username) {
    var _a, _b, _c;
    const localImg = (_a = anchor.querySelector) == null ? void 0 : _a.call(anchor, "img");
    const siblingImg = !localImg && ((_c = (_b = anchor.closest) == null ? void 0 : _b.call(anchor, "article, .listitem, .person-summary, .profile-summary")) == null ? void 0 : _c.querySelector(`a.avatar[href*="/${username}/"] img`));
    const img = localImg || siblingImg || null;
    if (!img) return "";
    const candidates = [
      img.currentSrc,
      img.getAttribute("src"),
      img.getAttribute("data-src"),
      pickFromSrcset(img.getAttribute("srcset")),
      pickFromSrcset(img.getAttribute("data-srcset"))
    ];
    for (const candidate of candidates) {
      const value = String(candidate || "").trim();
      if (value && !value.startsWith("data:")) return value;
    }
    return "";
  }
  function clearTargetMark(anchor) {
    if (!(anchor == null ? void 0 : anchor.removeAttribute)) return;
    anchor.removeAttribute(MARK_ATTR);
    anchor.removeAttribute(HOVER_ATTR$1);
    anchor.removeAttribute(PRELOAD_ATTR);
  }
  function markTarget(anchor, usernameHint = "") {
    var _a, _b, _c;
    if (!anchor || anchor.nodeType !== 1) return null;
    if ((_a = anchor.closest) == null ? void 0 : _a.call(anchor, UMP_SKIP)) return null;
    if ((_b = anchor.closest) == null ? void 0 : _b.call(anchor, USER_MINI_SKIP_ANCESTOR)) return null;
    const username = normalizeUsername(usernameHint) || usernameFromProfileHref(((_c = anchor.getAttribute) == null ? void 0 : _c.call(anchor, "href")) || "") || usernameFromDataAttrs(anchor);
    if (!username || !isValidUsernameSegment(username)) {
      clearTargetMark(anchor);
      return null;
    }
    anchor.setAttribute(MARK_ATTR, "1");
    return {
      target: anchor,
      username,
      displayNameHint: parseDisplayNameHint(anchor, username),
      avatarHint: parseAvatarHint(anchor, username)
    };
  }
  function resolveTarget(eventTarget) {
    const hit = findProfileHit(eventTarget);
    if (!hit) return null;
    return markTarget(hit.anchor, hit.username);
  }
  function clearAllTargetMarks() {
    state$2.profileFetches.clear();
    document.querySelectorAll(`[${MARK_ATTR}], [${HOVER_ATTR$1}], [${PRELOAD_ATTR}]`).forEach((el) => clearTargetMark(el));
  }
  function decorateTargets(root = document) {
    const scope = root.querySelectorAll ? root : document;
    scope.querySelectorAll(PROFILE_LINK_SELECTOR).forEach((node) => {
      markTarget(
        /** @type {HTMLAnchorElement} */
        node
      );
    });
    scope.querySelectorAll("a[href]").forEach((node) => {
      if (node.matches(PROFILE_LINK_SELECTOR)) return;
      const username = usernameFromProfileHref(node.getAttribute("href") || "");
      if (username) markTarget(
        /** @type {HTMLAnchorElement} */
        node,
        username
      );
    });
  }
  function decorateSoonRoot(root = document) {
    if (currentSettings$1().showUserMiniProfile === false) {
      clearAllTargetMarks();
      stopUserPreload();
      return;
    }
    decorateTargets(root);
    scheduleUserPreload();
  }
  const decorateTargetsSoon = debounce(() => decorateSoonRoot(), 120);
  async function paintCard(anchor, ctx, { soft = false } = {}) {
    const el = ensurePopover$1();
    el.classList.toggle("is-loading", Boolean(ctx.loadingProfile && !ctx.profile));
    if (soft) el.classList.remove("is-ready");
    el.innerHTML = renderCard(ctx);
    openPopover$1(el);
    if (soft) {
      void el.offsetWidth;
      requestAnimationFrame(() => {
        el.classList.add("is-ready");
        positionPopover$1(anchor);
      });
    } else {
      positionPopover$1(anchor);
      requestAnimationFrame(() => positionPopover$1(anchor));
    }
  }
  async function showForTarget(anchor, { username, displayNameHint, avatarHint }) {
    hidePopover$2({ immediate: true });
    const el = ensurePopover$1();
    state$2.activeTarget = anchor;
    state$2.activeUsername = username;
    const seq = ++state$2.fetchSeq;
    const settings2 = currentSettings$1();
    let profile = peekCachedUserMiniProfile(username, settings2.cacheHours);
    const ctx = (extra = {}) => ({
      username,
      displayNameHint,
      avatarHint,
      profile,
      loadingProfile: !profile,
      ...extra
    });
    await paintCard(anchor, ctx());
    const profilePromise = ensureProfileFetch(username);
    const maybeRepaint = async () => {
      if (seq !== state$2.fetchSeq || state$2.activeUsername !== username) return;
      await paintCard(anchor, ctx({ loadingProfile: !profile }), { soft: true });
    };
    profile = await profilePromise;
    if (seq !== state$2.fetchSeq || state$2.activeUsername !== username) return;
    el.classList.remove("is-loading");
    if (!profile) {
      el.classList.remove("is-ready");
      el.innerHTML = renderError(username, displayNameHint);
      void el.offsetWidth;
      requestAnimationFrame(() => {
        el.classList.add("is-ready");
        positionPopover$1(anchor);
      });
      return;
    }
    await maybeRepaint();
  }
  function isContextMenuMode() {
    return currentSettings$1().fmpOpenMode === "contextmenu";
  }
  function scheduleOpen(anchor, hit) {
    var _a;
    window.clearTimeout(state$2.closeTimer);
    window.clearTimeout(state$2.openTimer);
    if ((_a = state$2.popoverEl) == null ? void 0 : _a.classList.contains("is-leaving")) {
      state$2.popoverEl.classList.remove("is-leaving");
    }
    state$2.openTimer = window.setTimeout(() => {
      showForTarget(anchor, hit);
    }, FILM_HOVER_OPEN_MS);
  }
  function scheduleClose() {
    if (isContextMenuMode()) return;
    if (isOpenFromUserCard()) return;
    window.clearTimeout(state$2.openTimer);
    window.clearTimeout(state$2.closeTimer);
    state$2.closeTimer = window.setTimeout(() => {
      hidePopover$1();
    }, FILM_HOVER_CLOSE_MS);
  }
  setPopoverLeaveHandler$1(scheduleClose);
  function warmTarget(hit) {
    if (!peekCachedUserMiniProfile(hit.username, currentSettings$1().cacheHours)) {
      ensureProfileFetch(hit.username);
    }
  }
  function onPointerOver(event) {
    var _a, _b, _c;
    if (currentSettings$1().showUserMiniProfile === false) return;
    if ((_b = (_a = event.target) == null ? void 0 : _a.closest) == null ? void 0 : _b.call(_a, UMP_SKIP)) return;
    const hit = resolveTarget(event.target);
    if (!hit) return;
    warmTarget(hit);
    if (isContextMenuMode()) return;
    if (hit.target === state$2.activeTarget && ((_c = state$2.popoverEl) == null ? void 0 : _c.classList.contains("is-open"))) {
      window.clearTimeout(state$2.closeTimer);
      return;
    }
    hit.target.setAttribute(HOVER_ATTR$1, "1");
    scheduleOpen(hit.target, hit);
  }
  function onPointerOut(event) {
    var _a;
    if (isContextMenuMode()) return;
    const hit = resolveTarget(event.target);
    if (!hit) return;
    const related = event.relatedTarget;
    if (related && (hit.target.contains(related) || hit.target === related || ((_a = state$2.popoverEl) == null ? void 0 : _a.contains(related)))) {
      return;
    }
    hit.target.removeAttribute(HOVER_ATTR$1);
    scheduleClose();
  }
  function onContextMenu(event) {
    var _a, _b;
    if (currentSettings$1().showUserMiniProfile === false) return;
    if (!isContextMenuMode()) return;
    const hit = resolveTarget(event.target);
    if (!hit) return;
    event.preventDefault();
    event.stopPropagation();
    warmTarget(hit);
    window.clearTimeout(state$2.openTimer);
    window.clearTimeout(state$2.closeTimer);
    if ((_a = state$2.popoverEl) == null ? void 0 : _a.classList.contains("is-leaving")) {
      state$2.popoverEl.classList.remove("is-leaving");
    }
    if (state$2.activeTarget && state$2.activeTarget !== hit.target) {
      state$2.activeTarget.removeAttribute(HOVER_ATTR$1);
    }
    hit.target.setAttribute(HOVER_ATTR$1, "1");
    if (hit.target === state$2.activeTarget && ((_b = state$2.popoverEl) == null ? void 0 : _b.classList.contains("is-open"))) {
      return;
    }
    showForTarget(hit.target, hit);
  }
  function onDocumentPointerDown(event) {
    var _a;
    if (!isContextMenuMode()) return;
    if (!((_a = state$2.popoverEl) == null ? void 0 : _a.classList.contains("is-open"))) return;
    if (state$2.popoverEl.contains(event.target)) return;
    if (event.button === 2 && resolveTarget(event.target)) return;
    hidePopover$1();
  }
  function onDocumentKeydown(event) {
    var _a;
    if (!isContextMenuMode()) return;
    if (event.key !== "Escape") return;
    if (!((_a = state$2.popoverEl) == null ? void 0 : _a.classList.contains("is-open"))) return;
    event.preventDefault();
    hidePopover$1();
  }
  function onScrollOrResize() {
    var _a;
    if (!((_a = state$2.popoverEl) == null ? void 0 : _a.classList.contains("is-open")) || !state$2.activeTarget) {
      return;
    }
    if (!document.contains(state$2.activeTarget)) {
      hidePopover$1({ immediate: true });
      return;
    }
    positionPopover$1(state$2.activeTarget);
  }
  function bindUserMiniProfiles() {
    if (currentSettings$1().showUserMiniProfile === false) {
      hidePopover$1({ immediate: true });
      clearAllTargetMarks();
      stopUserPreload();
      return;
    }
    if (state$2.bound) return;
    state$2.bound = true;
    document.addEventListener("pointerover", onPointerOver, true);
    document.addEventListener("pointerout", onPointerOut, true);
    document.addEventListener("contextmenu", onContextMenu, true);
    document.addEventListener("pointerdown", onDocumentPointerDown, true);
    document.addEventListener("keydown", onDocumentKeydown, true);
    window.addEventListener("scroll", onScrollOrResize, true);
    window.addEventListener("resize", onScrollOrResize);
  }
  function scheduleUserMiniProfiles(settings2) {
    setSettingsRef$1(settings2 || currentSettings$1());
    bindUserMiniProfiles();
    decorateTargetsSoon();
  }
  function refreshSettingsNav() {
    const link = document.querySelector("#lbp-nav-settings a");
    if (link) link.title = t("openSettingsTitle");
  }
  function applyRuntimeSettings(settings2) {
    const next = settings2 || loadSettings();
    configureLocale(next.uiLocale);
    configureToastPosition(next.toastPosition);
    refreshSettingsNav();
    if (next.showFilmMiniProfile === false) {
      hidePopover$2({ immediate: true });
    }
    if (next.showUserMiniProfile === false) {
      hidePopover$1({ immediate: true });
    }
    if (next.showPersonMiniProfile === false || next.enhanceCast === false && next.enhanceCrew === false) {
      hidePopover({ immediate: true });
    }
    ensureEnhancedCast(next);
    ensureEnhancedCrew(next);
    scheduleFilmMiniProfiles(next);
    scheduleUserMiniProfiles(next);
    schedulePersonMiniProfiles(next);
    void ensureFilmRating(next);
    void ensureMetacriticRating(next);
    ensureAverageRating();
    syncTranslateUi(next);
  }
  const PATHS = {
    sliders: "M3 17v2h6v-2H3zM3 5v2h10V5H3zm10 16v-2h8v-2h-8v-2h-2v6h2zM7 9v2H3v2h4v2h2V9H7zm14 4v-2H11v2h10zm-6-4h2V7h4V5h-4V3h-2v6z",
    film: "M18 4l2 4h-3l-2-4h-2l2 4h-3l-2-4H8l2 4H7L5 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4h-4z",
    user: "M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z",
    translate: "M12.87 15.07l-2.54-2.51.03-.03A17.52 17.52 0 0 0 14.07 6H17V4h-7V2H8v2H1v2h11.17C11.5 7.92 10.44 9.75 9 11.35 8.07 10.32 7.3 9.19 6.69 8h-2c.73 1.63 1.73 3.17 2.98 4.56l-5.09 5.02L4 19l5-5 3.11 3.11.76-2.04zM18.5 10h-2L12 22h2l1.12-3h4.75L21 22h2l-4.5-12zm-2.62 7 1.62-4.33L19.12 17h-3.24z",
    database: "M12 2C7.58 2 4 3.79 4 6v12c0 2.21 3.58 4 8 4s8-1.79 8-4V6c0-2.21-3.58-4-8-4zm0 2c3.31 0 6 1.34 6 2s-2.69 2-6 2-6-1.34-6-2 2.69-2 6-2zm6 14c0 .66-2.69 2-6 2s-6-1.34-6-2v-2.23c1.61.62 3.72 1.02 6 1.02s4.39-.4 6-1.02V18zm0-4c0 .66-2.69 2-6 2s-6-1.34-6-2v-2.23c1.61.62 3.72 1.02 6 1.02s4.39-.4 6-1.02V14zm0-4c0 .66-2.69 2-6 2s-6-1.34-6-2V7.77c1.61.62 3.72 1.02 6 1.02s4.39-.4 6-1.02V10z",
    info: "M11 7h2v2h-2zm0 4h2v6h-2zm1-9a10 10 0 100 20 10 10 0 000-20z",
    search: "M15.5 14h-.79l-.28-.27a6.5 6.5 0 10-.7.7l.27.28v.79l5 4.99L21 19.5l-5-5zm-6 0A4.5 4.5 0 1114 9.5 4.5 4.5 0 019.5 14z",
    close: "M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z",
    chevronDown: "M7.41 8.59 12 13.17l4.59-4.58L18 10l-6 6-6-6z",
    check: "M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z",
    shield: "M12 2L4 5v6c0 5 3.4 9.7 8 11 4.6-1.3 8-6 8-11V5l-8-3zm0 2.2l6 2.3V11c0 4-2.6 7.9-6 9-3.4-1.1-6-5-6-9V6.5l6-2.3zm-1 4.3v2h2V8.5h-2zm0 3.5v4h2v-4h-2z",
    star: "M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z",
    cast: "M21 3H3c-1.1 0-2 .9-2 2v7h2V5h18v14h-7v2h7c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM1 18v3h3a3 3 0 00-3-3zm0-4v2a5 5 0 015 5h2a7 7 0 00-7-7zm0-4v2a9 9 0 019 9h2A11 11 0 001 10z"
  };
  function iconSvg(name, size = 20) {
    const path = PATHS[name];
    if (!path) return "";
    return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="currentColor" aria-hidden="true" focusable="false"><path d="${path}"></path></svg>`;
  }
  const ABOUT_FEATURES = Object.freeze([
    { titleKey: "filmGroupScores", hintKey: "filmGroupScoresHint" },
    { titleKey: "filmGroupCast", hintKey: "filmGroupCastHint" },
    { titleKey: "showFilmMiniProfile", hintKey: "showFilmMiniProfileHint" },
    { titleKey: "showUserMiniProfile", hintKey: "showUserMiniProfileHint" },
    { titleKey: "showPersonMiniProfile", hintKey: "showPersonMiniProfileHint" },
    { titleKey: "showTranslate", hintKey: "showTranslateHint" },
    { titleKey: "cacheGroupUsage", hintKey: "cacheDescription" }
  ]);
  const CACHE_ENTITY_META = Object.freeze({
    film: {
      settingKey: "cacheFilmMiniProfile",
      titleKey: "cacheEntityFilmTitle",
      descKey: "cacheEntityFilmDesc",
      enableKey: "cacheFilmMiniProfile",
      enableHintKey: "cacheFilmMiniProfileHint",
      clearKey: "cacheClearFilm"
    },
    user: {
      settingKey: "cacheUserMiniProfile",
      titleKey: "cacheEntityUserTitle",
      descKey: "cacheEntityUserDesc",
      enableKey: "cacheUserMiniProfile",
      enableHintKey: "cacheUserMiniProfileHint",
      clearKey: "cacheClearUser"
    },
    person: {
      settingKey: "cachePersonMiniProfile",
      titleKey: "cacheEntityPersonTitle",
      descKey: "cacheEntityPersonDesc",
      enableKey: "cachePersonMiniProfile",
      enableHintKey: "cachePersonMiniProfileHint",
      clearKey: "cacheClearPerson"
    },
    rt: {
      settingKey: "cacheRottenTomatoes",
      titleKey: "cacheEntityRtTitle",
      descKey: "cacheEntityRtDesc",
      enableKey: "cacheRottenTomatoes",
      enableHintKey: "cacheRottenTomatoesHint",
      clearKey: "cacheClearRt"
    },
    metacritic: {
      settingKey: "cacheMetacritic",
      titleKey: "cacheEntityMcTitle",
      descKey: "cacheEntityMcDesc",
      enableKey: "cacheMetacritic",
      enableHintKey: "cacheMetacriticHint",
      clearKey: "cacheClearMc"
    },
    gtx: {
      settingKey: "cacheTranslations",
      titleKey: "cacheEntityGtxTitle",
      descKey: "cacheEntityGtxDesc",
      enableKey: "cacheTranslations",
      enableHintKey: "cacheTranslationsHint",
      clearKey: "cacheClearGtx"
    }
  });
  function sectionHtml(titleKey, ...content) {
    return `
    <section class="lbp-settings-section">
      <header class="lbp-settings-section__head">
        <p class="lbp-settings__kicker">${escapeHtml(t(titleKey))}</p>
      </header>
      ${content.filter(Boolean).join("")}
    </section>
  `;
  }
  function groupHtml(titleKey, hintKey, ...content) {
    const hint = hintKey ? `<p class="lbp-settings__intro">${escapeHtml(t(hintKey))}</p>` : "";
    return `
    <section class="lbp-settings-group">
      <header class="lbp-settings-group__head">
        <h3>${escapeHtml(t(titleKey))}</h3>
        ${hint}
      </header>
      ${content.filter(Boolean).join("")}
    </section>
  `;
  }
  function listHtml(...rows) {
    return `<div class="lbp-settings-list">${rows.filter(Boolean).join("")}</div>`;
  }
  function stackListHtml(...content) {
    return `<div class="lbp-settings-list lbp-settings-list--stack">${content.filter(Boolean).join("")}</div>`;
  }
  function fieldHtml(id, label, hint, controlHtml, settingKey = "") {
    const rowKey = settingKey || id;
    return `
    <label class="lbp-field" for="${escapeAttr(id)}" data-setting-row="${escapeAttr(rowKey)}">
      <span>${escapeHtml(label)}</span>
      <small>${escapeHtml(hint)}</small>
      ${controlHtml}
    </label>
  `;
  }
  function switchHtml(key, isOn, label, hint, { disabled = false } = {}) {
    const safeLabel = escapeHtml(label);
    const safeHint = escapeHtml(hint);
    return `
    <div class="lbp-setting-row${disabled ? " is-disabled" : ""}" data-setting-row="${escapeAttr(key)}">
      <span class="lbp-setting-row__copy">
        <strong>${safeLabel}</strong>
        <small>${safeHint}</small>
      </span>
      <button
        type="button"
        class="lbp-switch${isOn ? " is-on" : ""}"
        role="switch"
        aria-checked="${isOn}"
        data-setting="${escapeAttr(key)}"
        aria-label="${escapeAttr(label)}"
        ${disabled ? 'disabled aria-disabled="true"' : ""}
      ><span aria-hidden="true"></span></button>
    </div>
  `;
  }
  function setSwitchOn(btn, on) {
    btn.classList.toggle("is-on", on);
    btn.setAttribute("aria-checked", String(on));
  }
  function setRowDisabled(row, disabled) {
    var _a, _b, _c, _d;
    if (!row) return;
    row.classList.toggle("is-disabled", disabled);
    const btn = row.querySelector("[data-setting]");
    if (btn) {
      btn.disabled = disabled;
      btn.setAttribute("aria-disabled", String(disabled));
    }
    const field = ((_a = row.matches) == null ? void 0 : _a.call(row, ".lbp-field")) ? row : (_b = row.querySelector) == null ? void 0 : _b.call(row, ".lbp-field");
    const control = (_d = (_c = field || row).querySelector) == null ? void 0 : _d.call(_c, "select, input");
    if (control) control.disabled = disabled;
  }
  function typeSegmentPercent(bytes, limitBytes) {
    return Math.min(100, Math.max(0, bytes) / limitBytes * 100);
  }
  function cacheMeterHtml(typed) {
    var _a, _b, _c, _d, _e, _f;
    const filmPct = typeSegmentPercent(
      typed.byType.film.bytes,
      typed.limitBytes
    );
    const rtPct = typeSegmentPercent(typed.byType.rt.bytes, typed.limitBytes);
    const mcPct = typeSegmentPercent(
      typed.byType.metacritic.bytes,
      typed.limitBytes
    );
    const gtxPct = typeSegmentPercent(
      ((_a = typed.byType.gtx) == null ? void 0 : _a.bytes) || 0,
      typed.limitBytes
    );
    const personPct = typeSegmentPercent(
      ((_b = typed.byType.person) == null ? void 0 : _b.bytes) || 0,
      typed.limitBytes
    );
    return `
    <div class="lbp-cache-meter" data-cache-meter>
      <div class="lbp-cache-meter__head">
        <span class="lbp-cache-meter__percent">${t("cacheFilled", {
    percent: typed.fillPercent
  })}</span>
        <span class="lbp-cache-meter__used">${t("cacheUsed", {
    used: formatCacheBytes(typed.usedBytes),
    limit: formatCacheBytes(typed.limitBytes)
  })}</span>
      </div>
      <div class="lbp-cache-meter__bar" role="img" aria-label="${t("cacheFilled", {
    percent: typed.fillPercent
  })}">
        <span class="lbp-cache-meter__segment is-film" style="width:${filmPct}%"></span>
        <span class="lbp-cache-meter__segment is-rt" style="width:${rtPct}%"></span>
        <span class="lbp-cache-meter__segment is-mc" style="width:${mcPct}%"></span>
        <span class="lbp-cache-meter__segment is-gtx" style="width:${gtxPct}%"></span>
        <span class="lbp-cache-meter__segment is-person" style="width:${personPct}%"></span>
      </div>
      <div class="lbp-cache-meter__legend lbp-cache-meter__legend--types">
        <span><i class="is-film"></i>${t("cacheEntityFilmTitle")} · ${typed.byType.film.count} · ${formatCacheBytes(typed.byType.film.bytes)}</span>
        <span><i class="is-rt"></i>${t("cacheEntityRtTitle")} · ${typed.byType.rt.count} · ${formatCacheBytes(typed.byType.rt.bytes)}</span>
        <span><i class="is-mc"></i>${t("cacheEntityMcTitle")} · ${typed.byType.metacritic.count} · ${formatCacheBytes(typed.byType.metacritic.bytes)}</span>
        <span><i class="is-gtx"></i>${t("cacheEntityGtxTitle")} · ${((_c = typed.byType.gtx) == null ? void 0 : _c.count) || 0} · ${formatCacheBytes(((_d = typed.byType.gtx) == null ? void 0 : _d.bytes) || 0)}</span>
        <span><i class="is-person"></i>${t("cacheEntityPersonTitle")} · ${((_e = typed.byType.person) == null ? void 0 : _e.count) || 0} · ${formatCacheBytes(((_f = typed.byType.person) == null ? void 0 : _f.bytes) || 0)}</span>
      </div>
      <p>${t("cacheSoftLimitHint")}</p>
    </div>
  `;
  }
  function cacheEntryListHtml(entries) {
    if (!entries.length) {
      return `<p class="lbp-cache-entity__empty">${escapeHtml(t("cacheEntriesEmpty"))}</p>`;
    }
    const items = entries.map((entry) => {
      const status = entry.expired ? t("cacheExpiredLabel") : t("cacheActiveLabel");
      const statusClass = entry.expired ? "is-expired" : "is-active";
      return `
        <li class="lbp-cache-entry ${statusClass}">
          <span class="lbp-cache-entry__label" title="${escapeAttr(entry.label)}">${escapeHtml(entry.label)}</span>
          <span class="lbp-cache-entry__meta">
            <span class="lbp-cache-entry__status">${escapeHtml(status)}</span>
            <span>${escapeHtml(formatCacheAge(entry.savedAt))}</span>
            <span>${escapeHtml(formatCacheBytes(entry.bytes))}</span>
          </span>
        </li>
      `;
    }).join("");
    return `<ul class="lbp-cache-entity__list">${items}</ul>`;
  }
  function cacheEntityHtml(type, draft, typed, expanded = false) {
    const meta = CACHE_ENTITY_META[type];
    const stats = typed.byType[type];
    const entries = typed.entries.filter((entry) => entry.type === type);
    const enabled = draft[meta.settingKey] !== false;
    const count = entries.length;
    const collapsedClass = expanded ? "" : " is-collapsed";
    const toggleLabel = expanded ? t("cacheEntriesHide") : t("cacheEntriesShow", { count });
    return `
    <article class="lbp-cache-entity lbp-cache-entity--${type}${collapsedClass}" data-cache-entity="${type}">
      <header class="lbp-cache-entity__header">
        <div class="lbp-cache-entity__copy">
          <strong>${escapeHtml(t(meta.titleKey))}</strong>
          <p>${escapeHtml(t(meta.descKey))}</p>
          <small>${escapeHtml(
    t("cacheEntityStats", {
      active: stats.activeCount,
      expired: stats.expiredCount,
      size: formatCacheBytes(stats.bytes)
    })
  )}</small>
        </div>
        <div class="lbp-cache-entity__controls">
          <button
            type="button"
            class="lbp-switch${enabled ? " is-on" : ""}"
            role="switch"
            aria-checked="${enabled}"
            data-setting="${meta.settingKey}"
            aria-label="${escapeAttr(t(meta.enableKey))}"
            title="${escapeAttr(t(meta.enableHintKey))}"
          ><span aria-hidden="true"></span></button>
          <button
            type="button"
            class="lbp-cache-entity__clear"
            data-clear-cache-type="${type}"
          >${escapeHtml(t(meta.clearKey))}</button>
        </div>
      </header>
      <button
        type="button"
        class="lbp-cache-entity__toggle"
        data-cache-entity-toggle
        aria-expanded="${expanded ? "true" : "false"}"
      >
        <span class="lbp-cache-entity__toggle-label">${escapeHtml(toggleLabel)}</span>
        <span class="lbp-cache-entity__chevron" aria-hidden="true"></span>
      </button>
      <div class="lbp-cache-entity__body">
        ${cacheEntryListHtml(entries)}
      </div>
    </article>
  `;
  }
  function cacheEntitiesHtml(draft, typed, expandedTypes = []) {
    const expanded = new Set(expandedTypes);
    return `
    <div class="lbp-cache-entities" data-cache-entities>
      ${CACHE_TYPES.map(
    (type) => cacheEntityHtml(type, draft, typed, expanded.has(type))
  ).join("")}
    </div>
  `;
  }
  function paintCachePanel(root, cacheHours, draft) {
    const typed = getCacheStatsByType(cacheHours);
    const settingsDraft = draft || {};
    const expandedTypes = [
      ...root.querySelectorAll(".lbp-cache-entity:not(.is-collapsed)")
    ].map((el) => el.dataset.cacheEntity).filter(Boolean);
    const meter = root.querySelector("[data-cache-meter]");
    if (meter) {
      const wrapper = document.createElement("div");
      wrapper.innerHTML = cacheMeterHtml(typed).trim();
      meter.replaceWith(wrapper.firstElementChild);
    }
    const entities = root.querySelector("[data-cache-entities]");
    if (entities) {
      const wrapper = document.createElement("div");
      wrapper.innerHTML = cacheEntitiesHtml(
        settingsDraft,
        typed,
        expandedTypes
      ).trim();
      entities.replaceWith(wrapper.firstElementChild);
    }
    return typed;
  }
  function aboutHtml() {
    const features = ABOUT_FEATURES.map(
      (feature) => `
      <li class="lbp-about__feature">
        <span class="lbp-about__feature-dot" aria-hidden="true"></span>
        <span>
          <strong>${escapeHtml(t(feature.titleKey))}</strong>
          <small>${escapeHtml(t(feature.hintKey))}</small>
        </span>
      </li>
    `
    ).join("");
    const repoLabel = REPO_URL.replace(/^https?:\/\//, "").replace(/\/$/, "");
    return `
    <section class="lbp-about">
      <div class="lbp-about__hero">
        <span class="lbp-about__mark lbp-about__mark--lg" aria-hidden="true"><i></i><i></i><i></i></span>
        <div class="lbp-about__hero-copy">
          <span class="lbp-about__eyebrow">${escapeHtml(t("aboutGroupScript"))}</span>
          <h3 class="lbp-about__title">Letterboxd Plus</h3>
          <p class="lbp-about__description">${escapeHtml(t("aboutDescription"))}</p>
          <div class="lbp-about__chips">
            <span>v${escapeHtml(SCRIPT_VERSION)}</span>
            <span>${escapeHtml(t("aboutLicense"))}</span>
          </div>
        </div>
      </div>
      <a class="lbp-about__repo" href="${escapeAttr(REPO_URL)}" target="_blank" rel="noopener noreferrer">
        <span class="lbp-about__repo-icon" aria-hidden="true">GH</span>
        <span>
          <strong>${escapeHtml(t("aboutRepository"))}</strong>
          <small>${escapeHtml(t("aboutRepositoryHint"))}</small>
        </span>
        <b aria-hidden="true">↗</b>
      </a>
      <section class="lbp-about__section">
        <h3 class="lbp-about__section-title">${escapeHtml(t("aboutWhatItDoes"))}</h3>
        <ul class="lbp-about__features">${features}</ul>
      </section>
      <section class="lbp-about__section lbp-about__privacy">
        <span class="lbp-about__privacy-icon" aria-hidden="true">${iconSvg("shield", 20)}</span>
        <div>
          <h3 class="lbp-about__section-title">${escapeHtml(t("aboutPrivacyTitle"))}</h3>
          <p>${escapeHtml(t("aboutPrivacyDesc"))}</p>
        </div>
      </section>
      <section class="lbp-about__section">
        <h3 class="lbp-about__section-title">${escapeHtml(t("aboutDetails"))}</h3>
        <dl class="lbp-about__details">
          <div>
            <dt>${escapeHtml(t("aboutVersion"))}</dt>
            <dd>${escapeHtml(SCRIPT_VERSION)}</dd>
          </div>
          <div>
            <dt>${escapeHtml(t("aboutLicense"))}</dt>
            <dd>MIT</dd>
          </div>
          <div>
            <dt>${escapeHtml(t("aboutRepository"))}</dt>
            <dd><a href="${escapeAttr(REPO_URL)}" target="_blank" rel="noopener noreferrer">${escapeHtml(repoLabel)}</a></dd>
          </div>
        </dl>
      </section>
      <section class="lbp-about__section">
        <h3 class="lbp-about__section-title">${escapeHtml(t("aboutAuthor"))}</h3>
        <div class="lbp-about__author">
          <a href="${escapeAttr(AUTHOR_URL)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeAttr(AUTHOR_NAME)}">
            <img src="${escapeAttr(AUTHOR_AVATAR_URL)}" alt="" width="56" height="56" loading="lazy" decoding="async">
          </a>
          <span>
            <a class="lbp-about__author-name" href="${escapeAttr(AUTHOR_URL)}" target="_blank" rel="noopener noreferrer">${escapeHtml(AUTHOR_NAME)}</a>
            <small>@${escapeHtml(AUTHOR_HANDLE)}</small>
            <a class="lbp-about__email" href="mailto:${escapeAttr(AUTHOR_EMAIL)}">${escapeHtml(AUTHOR_EMAIL)}</a>
          </span>
        </div>
      </section>
    </section>
  `;
  }
  const TOAST_POSITION_I18N = Object.freeze({
    "top-right": "toastPositionTopRight",
    "top-left": "toastPositionTopLeft",
    "top-center": "toastPositionTopCenter",
    "bottom-right": "toastPositionBottomRight",
    "bottom-left": "toastPositionBottomLeft",
    "bottom-center": "toastPositionBottomCenter"
  });
  const FMP_OPEN_MODE_I18N = Object.freeze({
    hover: "fmpOpenModeHover",
    contextmenu: "fmpOpenModeContextMenu"
  });
  const SAMPLE_ORIGINAL = "A legendary concierge at a famous European hotel between the wars and his most trusted lobby boy become embroiled in the theft of a priceless painting and the battle for an enormous family fortune.";
  const SAMPLE_REVIEW = "Wes Anderson's most charming puzzle box: a caper, a caprice and a quiet elegy for a vanished world.";
  const SAMPLE_COMMENT = "A delightful watch — every frame looks like a storybook plate.";
  const SAMPLE_TRANSLATIONS = Object.freeze({
    en: SAMPLE_ORIGINAL,
    ru: "Легендарный консьерж знаменитого европейского отеля межвоенных лет и его самый доверенный посыльный оказываются втянуты в кражу бесценной картины и борьбу за огромное семейное состояние.",
    es: "Un legendario conserje de un famoso hotel europeo de entreguerras y su botones más fiel se ven envueltos en el robo de una pintura invaluable y en la batalla por una enorme fortuna familiar.",
    "pt-BR": "Um lendário concierge de um famoso hotel europeu do período entre guerras e seu mensageiro mais fiel se veem envolvidos no roubo de uma pintura inestimável e na disputa por uma enorme fortuna familiar.",
    de: "Ein legendärer Concierge in einem berühmten europäischen Hotel der Zwischenkriegszeit und sein treuester Laufjunge werden in den Diebstahl eines unbezahlbaren Gemäldes und den Kampf um ein riesiges Familienvermögen verwickelt.",
    fr: "Un concierge légendaire d’un célèbre hôtel européen de l’entre-deux-guerres et son groom le plus fidèle se retrouvent mêlés au vol d’un tableau inestimable et à la lutte pour une immense fortune familiale.",
    "zh-CN": "两次世界大战之间，一家著名欧洲酒店的传奇礼宾员和他最信任的门童卷入了一幅无价画作的失窃案，以及一场争夺巨额家族财富的斗争。"
  });
  function resolveUiLocale(draft) {
    if (draft.uiLocale && draft.uiLocale !== "auto") {
      return SUPPORTED_LOCALES.includes(draft.uiLocale) ? draft.uiLocale : "en";
    }
    return getActiveLocale();
  }
  function resolveTranslateTarget(draft) {
    const pref = draft.translateTargetLocale || "auto";
    if (pref !== "auto" && SUPPORTED_LOCALES.includes(pref)) return pref;
    return resolveUiLocale(draft);
  }
  function localeLabel(locale) {
    const flag = LOCALE_FLAGS[locale] || "";
    const name = LOCALE_NATIVE_NAMES[locale] || locale;
    return `${flag} ${name}`.trim();
  }
  function previewHead(metaHtml = "") {
    return `
    <header class="lbp-preview__head">
      <span class="lbp-preview__eyebrow">
        <span class="lbp-preview__live-dot" aria-hidden="true"></span>${escapeHtml(t("previewLive"))}
      </span>
      <span class="lbp-preview__meta">${metaHtml}</span>
    </header>
  `;
  }
  function offOverlay(settingKey) {
    return `<div class="lbp-preview__off" data-lbp-preview-off-when="${escapeAttr(settingKey)}"><span>${escapeHtml(t("previewHidden"))}</span></div>`;
  }
  function previewSpotHint() {
    return `<p class="lbp-preview__spot-hint">${escapeHtml(t("previewSpotlightHint"))}</p>`;
  }
  function previewGeneralHtml(draft) {
    const position = draft.toastPosition || "top-right";
    const positionLabel = t(TOAST_POSITION_I18N[position] || "toastPositionTopRight");
    const localeLabelText = localeLabel(resolveUiLocale(draft));
    return `
    <section class="lbp-preview lbp-preview--general" data-lbp-preview="general" aria-label="${escapeAttr(t("previewLive"))}">
      ${previewHead(
    `<span data-lbp-preview-locale data-lbp-preview-sample="uiLocale">${escapeHtml(localeLabelText)}</span> · <span data-lbp-preview-toast-label>${escapeHtml(positionLabel)}</span>`
  )}
      <div class="lbp-preview__stage lbp-preview__stage--toast" aria-hidden="true">
        <div class="lbp-preview__mini-page">
          <span class="lbp-preview__mini-brand"><i></i><i></i><i></i></span>
          <span class="lbp-preview__mini-line" style="width: 58%"></span>
          <span class="lbp-preview__mini-line" style="width: 82%"></span>
          <span class="lbp-preview__mini-line" style="width: 44%"></span>
          <span class="lbp-preview__mini-poster"></span>
        </div>
        <div class="lbp-preview__toast" data-lbp-preview-toast data-lbp-preview-sample="toastPosition" data-pos="${escapeAttr(position)}">
          <span class="lbp-preview__toast-dot" aria-hidden="true"></span>
          <span class="lbp-preview__toast-copy">
            <strong>${escapeHtml(t("settingsSavedTitle"))}</strong>
            <small>${escapeHtml(t("settingsSavedMessage"))}</small>
          </span>
        </div>
      </div>
      <p class="lbp-preview__note">${escapeHtml(t("previewLiveHint"))}</p>
      ${previewSpotHint()}
    </section>
  `;
  }
  function previewFilmPageHtml() {
    return `
    <section class="lbp-preview lbp-preview--film-page" data-lbp-preview="film-page" aria-label="${escapeAttr(t("previewFilmPageTitle"))}">
      ${previewHead(`<span>${escapeHtml(t("previewFilmPageTitle"))}</span>`)}
      <div class="lbp-preview__stage lbp-preview__stage--film-page" aria-hidden="true">
        <div class="lbp-preview__side">
          <div class="lbp-preview__rating-block" data-lbp-preview-toggle="showRottenTomatoes">
            <div class="lbp-preview__source"><i class="is-rt"></i><span>${escapeHtml(t("rottenTomatoes"))}</span></div>
            <div class="lbp-preview__score-row is-critics">
              <strong>92%</strong>
              <span><b>${escapeHtml(t("tomatometer"))}</b><small>${escapeHtml(t("certifiedFresh"))}</small></span>
            </div>
            <div class="lbp-preview__score-row is-audience" data-lbp-preview-toggle="showAudienceScore" data-lbp-preview-requires="showRottenTomatoes">
              <strong>88%</strong>
              <span><b>${escapeHtml(t("popcornmeter"))}</b><small>${escapeHtml(t("audienceRatings", { count: formatNumber(25e3) }))}</small></span>
            </div>
          </div>
          <div class="lbp-preview__rating-block" data-lbp-preview-toggle="showMetacritic">
            <div class="lbp-preview__source"><i class="is-mc"></i><span>${escapeHtml(t("metacritic"))}</span></div>
            <div class="lbp-preview__score-row is-metascore">
              <strong>84</strong>
              <span><b>${escapeHtml(t("metascore"))}</b><small>${escapeHtml(t("criticReviews", { count: formatNumber(48) }))}</small></span>
            </div>
            <div class="lbp-preview__score-row is-user" data-lbp-preview-toggle="showMetacriticUserScore" data-lbp-preview-requires="showMetacritic">
              <strong>8.1</strong>
              <span><b>${escapeHtml(t("metacriticUserScore"))}</b><small>${escapeHtml(t("userRatings", { count: formatNumber(1200) }))}</small></span>
            </div>
          </div>
          <p class="lbp-preview__empty" data-lbp-preview-empty-when-hidden="showRottenTomatoes showMetacritic">${escapeHtml(t("previewEmpty"))}</p>
        </div>
        <div class="lbp-preview__film-main">
          <div class="lbp-preview__cast" data-lbp-preview-toggle="enhanceCast">
            <span class="lbp-preview__mini-label">${escapeHtml(t("enhancedCast"))}</span>
            <div class="lbp-preview__faces">
              <span class="lbp-preview__face"><i>RF</i><small>Ralph Fiennes</small></span>
              <span class="lbp-preview__face"><i>TR</i><small>Tony Revolori</small></span>
              <span class="lbp-preview__face"><i>SA</i><small>Saoirse Ronan</small></span>
            </div>
          </div>
          <div class="lbp-preview__cast" data-lbp-preview-toggle="enhanceCrew">
            <span class="lbp-preview__mini-label">${escapeHtml(t("enhancedCrew"))}</span>
            <div class="lbp-preview__faces lbp-preview__faces--crew">
              <span class="lbp-preview__face"><i>WA</i><small>Wes Anderson</small></span>
              <span class="lbp-preview__face"><i>AG</i><small>Alexandre Desplat</small></span>
            </div>
          </div>
          <p class="lbp-preview__empty" data-lbp-preview-empty-when-hidden="enhanceCast enhanceCrew">${escapeHtml(t("previewEmpty"))}</p>
        </div>
      </div>
      ${previewSpotHint()}
    </section>
  `;
  }
  function filmExternalBadgesHtml() {
    return `
    <div class="lbp-fmp-demo__ext-scores" data-lbp-preview-toggle="fmpShowExternalScores">
      <span class="lbp-fmp-demo__ext is-rt" data-lbp-preview-toggle="showRottenTomatoes">
        <i class="is-rt"></i>92%<b data-lbp-preview-toggle="showAudienceScore" data-lbp-preview-requires="showRottenTomatoes">88%</b>
      </span>
      <span class="lbp-fmp-demo__ext is-mc" data-lbp-preview-toggle="showMetacritic">
        <i class="is-mc"></i>84<b data-lbp-preview-toggle="showMetacriticUserScore" data-lbp-preview-requires="showMetacritic">8.1</b>
      </span>
    </div>
  `;
  }
  function previewFilmCardHtml(draft) {
    return `
    <section class="lbp-preview lbp-preview--film-card" data-lbp-preview="film-card" aria-label="${escapeAttr(t("previewFilmCardTitle"))}">
      ${previewHead(`<span>${escapeHtml(t("previewFilmCardTitle"))}</span>`)}
      <div class="lbp-preview__stage lbp-preview__stage--card">
        <div class="lbp-fmp-demo" data-lbp-preview-dim-when-off="showFilmMiniProfile" data-lbp-preview-sample="showFilmMiniProfile preloadFilmMiniProfile" aria-hidden="true">
          <div class="lbp-fmp-demo__top">
            <div class="lbp-fmp-demo__poster"><span>GBH</span></div>
            <div class="lbp-fmp-demo__head">
              <div class="lbp-fmp-demo__title-row">
                <strong class="lbp-fmp-demo__title">The Grand Budapest Hotel</strong>
              </div>
              <div class="lbp-fmp-demo__meta">
                <span>2014</span>
                <span data-lbp-preview-toggle="fmpShowRuntime">${escapeHtml(t("miniFilmRuntimeFull", { hours: 1, mins: 39 }))}</span>
              </div>
              <div class="lbp-fmp-demo__rating" data-lbp-preview-toggle="fmpShowCommunityRating">
                <b>4.3★</b>
                <small>${escapeHtml(t("miniFilmRating"))} · ${escapeHtml(t("miniFilmRatingCount", { count: formatNumber(125e3) }))}</small>
              </div>
              ${filmExternalBadgesHtml()}
            </div>
          </div>
          <div class="lbp-fmp-demo__status" data-lbp-preview-toggle="fmpShowUserStatus">
            <span>${escapeHtml(t("miniFilmWatched"))}</span>
            <span>${escapeHtml(t("miniFilmLiked"))}</span>
            <span>${escapeHtml(t("miniFilmInWatchlist"))}</span>
            <b>4.5★</b>
          </div>
          <div class="lbp-fmp-demo__level" data-lbp-preview-toggle="fmpShowLevels">
            <span class="lbp-fmp-demo__level-badge">${escapeHtml(t("fmpLevelLabel", { level: formatNumber(12) }))}</span>
            <b>${escapeHtml(t("fmpLevelSilver"))}</b>
            <span class="lbp-fmp-demo__level-bar"><i style="width: 68%"></i></span>
          </div>
          <p class="lbp-fmp-demo__tagline" data-lbp-preview-toggle="fmpShowTagline">“A murder case of Madam D. With enormous care.”</p>
          <div class="lbp-fmp-demo__genres" data-lbp-preview-toggle="fmpShowGenres">
            <span>Adventure</span><span>Comedy</span><span>Crime</span>
          </div>
          <p class="lbp-fmp-demo__desc" data-lbp-preview-toggle="fmpShowDescription">A legendary concierge at a famous European hotel between the wars and his most trusted lobby boy become embroiled in the theft of a priceless painting.</p>
          <dl class="lbp-fmp-demo__facts">
            <div data-lbp-preview-toggle="fmpShowDirectors">
              <dt>${escapeHtml(t("fmpShowDirectors"))}</dt>
              <dd>Wes Anderson</dd>
            </div>
            <div data-lbp-preview-toggle="fmpShowCast">
              <dt>${escapeHtml(t("miniFilmCast"))}</dt>
              <dd>Ralph Fiennes, Tony Revolori, Saoirse Ronan</dd>
            </div>
          </dl>
          <div class="lbp-fmp-demo__stats" data-lbp-preview-toggle="fmpShowStats">
            <span>${escapeHtml(t("miniFilmWatchesCount", { count: formatNumber(125e3) }))}</span>
            <span>${escapeHtml(t("miniFilmListsCount", { count: formatNumber(42e3) }))}</span>
            <span>${escapeHtml(t("miniFilmLikesCount", { count: formatNumber(86e3) }))}</span>
          </div>
          <div class="lbp-fmp-demo__foot" data-lbp-preview-toggle="fmpShowQuickLinks">
            <span>${escapeHtml(t("miniFilmQuickOpen"))}</span>
            <span>${escapeHtml(t("miniFilmQuickActivity"))}</span>
          </div>
        </div>
        ${offOverlay("showFilmMiniProfile")}
      </div>
      <p class="lbp-preview__note">
        <span>${escapeHtml(t("fmpOpenMode"))}:</span>
        <b data-lbp-preview-open-mode="film" data-lbp-preview-sample="fmpOpenMode">${escapeHtml(
    t(
      FMP_OPEN_MODE_I18N[draft.fmpOpenMode === "contextmenu" ? "contextmenu" : "hover"]
    )
  )}</b>
      </p>
      ${previewSpotHint()}
    </section>
  `;
  }
  function previewPersonCardHtml(draft) {
    const openMode = t(
      FMP_OPEN_MODE_I18N[draft.fmpOpenMode === "contextmenu" ? "contextmenu" : "hover"]
    );
    const posterCells = ["is-a", "is-b", "is-c", "is-d"].map((cls) => `<span class="${cls}"></span>`).join("");
    return `
    <section class="lbp-preview lbp-preview--person-card" data-lbp-preview="person-card" aria-label="${escapeAttr(t("previewPersonCardTitle"))}">
      ${previewHead(`<span>${escapeHtml(t("previewPersonCardTitle"))}</span>`)}
      <div class="lbp-preview__stage lbp-preview__stage--card">
        <div class="lbp-pmp-demo" data-lbp-preview-dim-when-off="showPersonMiniProfile" data-lbp-preview-sample="showPersonMiniProfile" aria-hidden="true">
          <div class="lbp-pmp-demo__hero">
            <span class="lbp-pmp-demo__portrait">TH</span>
            <div class="lbp-pmp-demo__identity">
              <strong>Tom Hanks</strong>
              <small>Actor · Filmmaker</small>
            </div>
          </div>
          <p class="lbp-pmp-demo__bio" data-lbp-preview-toggle="pmpShowBio">Thomas Jeffrey Hanks is an American actor and filmmaker known for both his comedic and dramatic roles.</p>
          <div class="lbp-pmp-demo__progress" data-lbp-preview-toggle="pmpShowProgress">
            <div class="lbp-pmp-demo__progress-head">
              <span>${escapeHtml(t("miniPersonWatched", { count: formatNumber(8), total: formatNumber(193) }))}</span>
              <b>4%</b>
            </div>
            <span class="lbp-pmp-demo__progress-bar"><i style="width: 4%"></i></span>
          </div>
          <div class="lbp-pmp-demo__section" data-lbp-preview-toggle="pmpShowRecent">
            <span class="lbp-pmp-demo__section-title">${escapeHtml(t("miniPersonRecent"))}</span>
            <div class="lbp-pmp-demo__posters">${posterCells}</div>
          </div>
          <div class="lbp-pmp-demo__section" data-lbp-preview-toggle="pmpShowBest">
            <span class="lbp-pmp-demo__section-title">${escapeHtml(t("miniPersonBest"))}</span>
            <div class="lbp-pmp-demo__posters">${posterCells}</div>
          </div>
          <div class="lbp-pmp-demo__foot">
            <span>${escapeHtml(t("miniPersonOpen"))}</span>
            <span data-lbp-preview-open-mode="person" data-lbp-preview-sample="fmpOpenMode">${escapeHtml(openMode)}</span>
          </div>
        </div>
        ${offOverlay("showPersonMiniProfile")}
      </div>
      ${previewSpotHint()}
    </section>
  `;
  }
  function previewUserCardHtml(draft) {
    return `
    <section class="lbp-preview lbp-preview--user-card" data-lbp-preview="user-card" aria-label="${escapeAttr(t("previewUserCardTitle"))}">
      ${previewHead(`<span>${escapeHtml(t("previewUserCardTitle"))}</span>`)}
      <div class="lbp-preview__stage lbp-preview__stage--card">
        <div class="lbp-ump-demo" data-lbp-preview-dim-when-off="showUserMiniProfile" data-lbp-preview-sample="showUserMiniProfile preloadUserMiniProfile" aria-hidden="true">
          <div class="lbp-ump-demo__hero">
            <span class="lbp-ump-demo__avatar">NK</span>
            <div class="lbp-ump-demo__identity">
              <div class="lbp-ump-demo__name-row">
                <strong>NemoKing</strong>
                <span class="lbp-ump-demo__badge">${escapeHtml(t("miniUserPatron"))}</span>
              </div>
              <small>@NemoKing1210</small>
            </div>
          </div>
          <p class="lbp-ump-demo__bio" data-lbp-preview-toggle="umpShowBio">Watching films one list at a time.</p>
          <p class="lbp-ump-demo__location" data-lbp-preview-toggle="umpShowLocation">Moscow, Russia</p>
          <div class="lbp-ump-demo__level" data-lbp-preview-toggle="umpShowLevels">
            <div class="lbp-ump-demo__level-head">
              <span class="lbp-ump-demo__level-badge">${escapeHtml(t("umpLevelLabel", { level: formatNumber(12) }))}</span>
              <b>${escapeHtml(t("umpLevelRegular"))}</b>
            </div>
            <span class="lbp-ump-demo__level-bar"><i style="width: 64%"></i></span>
            <div class="lbp-ump-demo__level-foot">
              <span>${escapeHtml(t("umpLevelProgress", { current: formatNumber(1248), next: formatNumber(1950) }))}</span>
              <span>${escapeHtml(t("umpLevelToNext", { count: formatNumber(702), name: t("umpLevelEnthusiast") }))}</span>
            </div>
          </div>
          <div class="lbp-ump-demo__stats" data-lbp-preview-toggle="umpShowStats">
            <span><b>${formatNumber(1248)}</b><small>${escapeHtml(t("miniUserStatFilms"))}</small></span>
            <span><b>${formatNumber(86)}</b><small>${escapeHtml(t("miniUserStatThisYear"))}</small></span>
            <span><b>${formatNumber(12)}</b><small>${escapeHtml(t("miniUserStatLists"))}</small></span>
            <span><b>${formatNumber(58)}</b><small>${escapeHtml(t("miniUserStatFollowing"))}</small></span>
            <span><b>${formatNumber(240)}</b><small>${escapeHtml(t("miniUserStatFollowers"))}</small></span>
          </div>
          <div class="lbp-ump-demo__section" data-lbp-preview-toggle="umpShowFavorites">
            <span class="lbp-ump-demo__section-title">${escapeHtml(t("miniUserFavorites"))}</span>
            <div class="lbp-ump-demo__posters">
              <span class="is-a"></span><span class="is-b"></span><span class="is-c"></span><span class="is-d"></span>
            </div>
          </div>
          <div class="lbp-ump-demo__section" data-lbp-preview-toggle="umpShowRecent">
            <span class="lbp-ump-demo__section-title">${escapeHtml(t("miniUserRecent"))}</span>
            <div class="lbp-ump-demo__recent">
              <span><i class="is-a"></i><b>The Grand Budapest Hotel</b><small>4.5★</small></span>
              <span><i class="is-c"></i><b>Paddington 2</b><small>4.0★</small></span>
            </div>
          </div>
          <div class="lbp-ump-demo__foot">
            <span>${escapeHtml(t("miniUserOpen"))}</span>
            <span data-lbp-preview-open-mode="user" data-lbp-preview-sample="fmpOpenMode">${escapeHtml(
    t(
      FMP_OPEN_MODE_I18N[draft.fmpOpenMode === "contextmenu" ? "contextmenu" : "hover"]
    )
  )}</span>
          </div>
        </div>
        ${offOverlay("showUserMiniProfile")}
      </div>
      ${previewSpotHint()}
    </section>
  `;
  }
  function previewTranslateHtml(draft) {
    const mode = draft.translateDisplayMode === "below" ? "below" : "replace";
    const target = resolveTranslateTarget(draft);
    const translation = SAMPLE_TRANSLATIONS[target] || SAMPLE_TRANSLATIONS.en;
    return `
    <section class="lbp-preview lbp-preview--translate" data-lbp-preview="translate" data-mode="${escapeAttr(mode)}" aria-label="${escapeAttr(t("previewTranslateTitle"))}">
      ${previewHead(`<span data-lbp-preview-target data-lbp-preview-sample="translateTargetLocale">${escapeHtml(localeLabel(target))}</span>`)}
      <div class="lbp-preview__stage lbp-preview__stage--translate">
        <div class="lbp-translate-demo" data-lbp-preview-dim-when-off="showTranslate" data-lbp-preview-sample="showTranslate" aria-hidden="true">
          <div class="lbp-translate-demo__block" data-lbp-preview-toggle="translateDescription">
            <div class="lbp-translate-demo__head">
              <span>${escapeHtml(t("fmpShowDescription"))}</span>
              <span class="lbp-translate-demo__btn">${escapeHtml(t("translateButton"))}</span>
            </div>
            <p class="lbp-translate-demo__orig" data-lbp-preview-orig>${escapeHtml(SAMPLE_ORIGINAL)}</p>
            <div class="lbp-translate-demo__result" data-lbp-preview-translated data-lbp-preview-sample="translateDisplayMode">
              <span class="lbp-translate-demo__result-label">${escapeHtml(t("translateResultLabel"))}</span>
              <p data-lbp-preview-translated-text>${escapeHtml(translation)}</p>
              <span class="lbp-translate-demo__show-original">${escapeHtml(t("translateShowOriginal"))}</span>
            </div>
          </div>
          <div class="lbp-translate-demo__block lbp-translate-demo__block--review" data-lbp-preview-toggle="translateReviews">
            <div class="lbp-translate-demo__head">
              <span class="lbp-translate-demo__stars">★★★★½</span>
              <span class="lbp-translate-demo__btn">${escapeHtml(t("translateButton"))}</span>
            </div>
            <p class="lbp-translate-demo__review">${escapeHtml(SAMPLE_REVIEW)}</p>
            <span class="lbp-translate-demo__auto" data-lbp-preview-toggle="translateReviewsAuto" data-lbp-preview-requires="translateReviews,showTranslate">${escapeHtml(t("translateReviewsAuto"))}</span>
          </div>
          <div class="lbp-translate-demo__comment" data-lbp-preview-toggle="translateComments">
            <span class="lbp-translate-demo__avatar">A</span>
            <p>${escapeHtml(SAMPLE_COMMENT)}</p>
            <span class="lbp-translate-demo__btn">${escapeHtml(t("translateButton"))}</span>
          </div>
        </div>
        ${offOverlay("showTranslate")}
      </div>
      <p class="lbp-preview__note">${escapeHtml(t("translateDisplayModeHint"))}</p>
      ${previewSpotHint()}
    </section>
  `;
  }
  function setHidden(node, hidden) {
    if (node.hidden !== hidden) node.hidden = hidden;
  }
  function updatePreviews(root, draft) {
    for (const node of root.querySelectorAll("[data-lbp-preview-toggle]")) {
      const key = node.dataset.lbpPreviewToggle;
      if (!key) continue;
      const requires = (node.dataset.lbpPreviewRequires || "").split(/[,\s]+/).filter(Boolean);
      let visible = draft[key] !== false;
      for (const required of requires) {
        visible = visible && draft[required] !== false;
      }
      setHidden(node, !visible);
    }
    for (const node of root.querySelectorAll("[data-lbp-preview-empty-when-hidden]")) {
      const keys = (node.dataset.lbpPreviewEmptyWhenHidden || "").split(/[,\s]+/).filter(Boolean);
      const anyVisible = keys.some((key) => draft[key] !== false);
      setHidden(node, anyVisible);
    }
    for (const node of root.querySelectorAll("[data-lbp-preview-off-when]")) {
      const key = node.dataset.lbpPreviewOffWhen;
      setHidden(node, !key || draft[key] !== false);
    }
    for (const node of root.querySelectorAll("[data-lbp-preview-dim-when-off]")) {
      const key = node.dataset.lbpPreviewDimWhenOff;
      node.classList.toggle("is-preview-dim", Boolean(key) && draft[key] === false);
    }
    const general = root.querySelector('[data-lbp-preview="general"]');
    if (general) {
      const position = draft.toastPosition || "top-right";
      const toast = general.querySelector("[data-lbp-preview-toast]");
      if (toast) toast.dataset.pos = position;
      const positionLabel = general.querySelector("[data-lbp-preview-toast-label]");
      if (positionLabel) {
        positionLabel.textContent = t(
          TOAST_POSITION_I18N[position] || "toastPositionTopRight"
        );
      }
      const locale = general.querySelector("[data-lbp-preview-locale]");
      if (locale) locale.textContent = localeLabel(resolveUiLocale(draft));
    }
    const translate = root.querySelector('[data-lbp-preview="translate"]');
    if (translate) {
      translate.dataset.mode = draft.translateDisplayMode === "below" ? "below" : "replace";
      const target = resolveTranslateTarget(draft);
      const targetLabel = translate.querySelector("[data-lbp-preview-target]");
      if (targetLabel) targetLabel.textContent = localeLabel(target);
      const translated = translate.querySelector("[data-lbp-preview-translated-text]");
      if (translated) {
        translated.textContent = SAMPLE_TRANSLATIONS[target] || SAMPLE_TRANSLATIONS.en;
      }
    }
    const openModeLabel = t(
      FMP_OPEN_MODE_I18N[draft.fmpOpenMode === "contextmenu" ? "contextmenu" : "hover"]
    );
    root.querySelectorAll("[data-lbp-preview-open-mode]").forEach((node) => {
      node.textContent = openModeLabel;
    });
    const filmDemo = root.querySelector(
      '[data-lbp-preview="film-card"] .lbp-fmp-demo'
    );
    if (filmDemo) {
      filmDemo.classList.toggle("is-leveled", draft.fmpShowLevels !== false);
    }
  }
  function samplePreview(root, key) {
    if (!root) return;
    root.querySelectorAll(".lbp-preview .is-sample").forEach((node) => {
      node.classList.remove("is-sample");
    });
    const wanted = String(key || "").trim();
    if (!wanted) return;
    for (const node of root.querySelectorAll(
      "[data-lbp-preview-toggle], [data-lbp-preview-sample]"
    )) {
      if (!node.closest(".lbp-preview")) continue;
      const toggle = node.dataset.lbpPreviewToggle || "";
      const samples = (node.dataset.lbpPreviewSample || "").split(/[,\s]+/).filter(Boolean);
      if (toggle === wanted || samples.includes(wanted)) {
        node.classList.add("is-sample");
      }
    }
  }
  const TABS = Object.freeze([
    { id: "general", titleKey: "tabGeneral", icon: "sliders" },
    { id: "film", titleKey: "tabFilm", icon: "film" },
    { id: "user-card", titleKey: "tabUserCard", icon: "user" },
    { id: "translate", titleKey: "tabTranslate", icon: "translate" },
    { id: "cache", titleKey: "tabCache", icon: "database" },
    { id: "about", titleKey: "tabAbout", icon: "info" }
  ]);
  Object.freeze(TABS.map((tab) => tab.id));
  function prefersReducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  const TRANSLATE_MODE_I18N = Object.freeze({
    replace: "translateModeReplace",
    below: "translateModeBelow"
  });
  function optionsHtml(items, selected) {
    return items.map(
      ([value, label]) => `<option value="${value}"${selected === value ? " selected" : ""}>${label}</option>`
    ).join("");
  }
  function localeOptionsHtml(selected) {
    return SUPPORTED_LOCALES.map(
      (locale) => `<option value="${locale}"${selected === locale ? " selected" : ""}>${LOCALE_FLAGS[locale]} ${LOCALE_NATIVE_NAMES[locale]}</option>`
    ).join("");
  }
  function panel(id, content) {
    return `
    <section
      class="lbp-settings__panel"
      id="lbp-panel-${id}"
      data-panel="${id}"
      role="region"
      aria-labelledby="lbp-tab-${id}"
      tabindex="-1"
      hidden
    >
      ${content}
    </section>
  `;
  }
  function generalPanel(draft) {
    return panel(
      "general",
      `${previewGeneralHtml(draft)}
    ${groupHtml(
      "generalGroupLanguage",
      "generalGroupLanguageHint",
      listHtml(
        fieldHtml(
          "lbp-ui-locale",
          t("uiLanguage"),
          t("uiLanguageHint"),
          `<select id="lbp-ui-locale">
            <option value="auto"${draft.uiLocale === "auto" ? " selected" : ""}>🌐 ${t("uiLanguageAuto")}</option>
            ${localeOptionsHtml(draft.uiLocale)}
          </select>`,
          "uiLocale"
        )
      )
    )}
    ${groupHtml(
      "generalGroupNotifications",
      "generalGroupNotificationsHint",
      listHtml(
        fieldHtml(
          "lbp-toast-position",
          t("toastPosition"),
          t("toastPositionHint"),
          `<select id="lbp-toast-position">${optionsHtml(
            TOAST_POSITIONS.map((position) => [
              position,
              t(TOAST_POSITION_I18N[position])
            ]),
            draft.toastPosition
          )}</select>`,
          "toastPosition"
        )
      )
    )}`
    );
  }
  function filmPanel(draft) {
    const openModeOptions = optionsHtml(
      FMP_OPEN_MODES.map((mode) => [mode, t(FMP_OPEN_MODE_I18N[mode])]),
      draft.fmpOpenMode
    );
    return panel(
      "film",
      `${sectionHtml(
      "filmSectionPage",
      previewFilmPageHtml(),
      groupHtml(
        "filmGroupScores",
        "filmGroupScoresHint",
        listHtml(
          switchHtml(
            "showRottenTomatoes",
            draft.showRottenTomatoes,
            t("rottenTomatoes"),
            t("rottenTomatoesHint")
          ),
          switchHtml(
            "showAudienceScore",
            draft.showAudienceScore,
            t("popcornmeter"),
            t("popcornmeterHint")
          ),
          switchHtml(
            "showMetacritic",
            draft.showMetacritic,
            t("metacritic"),
            t("metacriticHint")
          ),
          switchHtml(
            "showMetacriticUserScore",
            draft.showMetacriticUserScore,
            t("metacriticUserScore"),
            t("metacriticUserScoreHint")
          )
        )
      ),
      groupHtml(
        "filmGroupCast",
        "filmGroupCastHint",
        listHtml(
          switchHtml(
            "enhanceCast",
            draft.enhanceCast,
            t("enhancedCast"),
            t("enhancedCastHint")
          ),
          switchHtml(
            "enhanceCrew",
            draft.enhanceCrew,
            t("enhancedCrew"),
            t("enhancedCrewHint")
          )
        )
      )
    )}
    ${sectionHtml(
      "filmSectionCard",
      previewFilmCardHtml(draft),
      groupHtml(
        "cardGroupBehavior",
        "cardGroupBehaviorHint",
        listHtml(
          switchHtml(
            "showFilmMiniProfile",
            draft.showFilmMiniProfile,
            t("showFilmMiniProfile"),
            t("showFilmMiniProfileHint")
          ),
          fieldHtml(
            "lbp-fmp-open-mode",
            t("fmpOpenMode"),
            t("fmpOpenModeHint"),
            `<select id="lbp-fmp-open-mode" class="lbp-mini-card-open-mode">${openModeOptions}</select>`,
            "fmpOpenMode"
          ),
          switchHtml(
            "preloadFilmMiniProfile",
            draft.preloadFilmMiniProfile,
            t("preloadFilmMiniProfile"),
            t("preloadFilmMiniProfileHint")
          )
        )
      ),
      groupHtml(
        "cardGroupContent",
        "cardGroupContentHint",
        listHtml(
          switchHtml(
            "fmpShowCommunityRating",
            draft.fmpShowCommunityRating,
            t("fmpShowCommunityRating"),
            t("fmpShowCommunityRatingHint")
          ),
          switchHtml(
            "fmpShowUserStatus",
            draft.fmpShowUserStatus,
            t("fmpShowUserStatus"),
            t("fmpShowUserStatusHint")
          ),
          switchHtml(
            "fmpShowCast",
            draft.fmpShowCast,
            t("fmpShowCast"),
            t("fmpShowCastHint")
          ),
          switchHtml(
            "fmpShowDirectors",
            draft.fmpShowDirectors,
            t("fmpShowDirectors"),
            t("fmpShowDirectorsHint")
          ),
          switchHtml(
            "fmpShowGenres",
            draft.fmpShowGenres,
            t("fmpShowGenres"),
            t("fmpShowGenresHint")
          ),
          switchHtml(
            "fmpShowTagline",
            draft.fmpShowTagline,
            t("fmpShowTagline"),
            t("fmpShowTaglineHint")
          ),
          switchHtml(
            "fmpShowRuntime",
            draft.fmpShowRuntime,
            t("fmpShowRuntime"),
            t("fmpShowRuntimeHint")
          ),
          switchHtml(
            "fmpShowDescription",
            draft.fmpShowDescription,
            t("fmpShowDescription"),
            t("fmpShowDescriptionHint")
          ),
          switchHtml(
            "fmpShowStats",
            draft.fmpShowStats,
            t("fmpShowStats"),
            t("fmpShowStatsHint")
          ),
          switchHtml(
            "fmpShowLevels",
            draft.fmpShowLevels,
            t("fmpShowLevels"),
            t("fmpShowLevelsHint")
          )
        )
      ),
      groupHtml(
        "cardGroupExtras",
        "cardGroupExtrasHint",
        listHtml(
          switchHtml(
            "fmpShowExternalScores",
            draft.fmpShowExternalScores,
            t("fmpShowExternalScores"),
            t("fmpShowExternalScoresHint")
          ),
          switchHtml(
            "fmpShowQuickLinks",
            draft.fmpShowQuickLinks,
            t("fmpShowQuickLinks"),
            t("fmpShowQuickLinksHint")
          )
        )
      )
    )}
    ${sectionHtml(
      "filmSectionPersonCard",
      previewPersonCardHtml(draft),
      groupHtml(
        "personCardGroupBehavior",
        "personCardGroupBehaviorHint",
        listHtml(
          switchHtml(
            "showPersonMiniProfile",
            draft.showPersonMiniProfile,
            t("showPersonMiniProfile"),
            t("showPersonMiniProfileHint")
          )
        )
      ),
      groupHtml(
        "personCardGroupContent",
        "personCardGroupContentHint",
        listHtml(
          switchHtml(
            "pmpShowBio",
            draft.pmpShowBio,
            t("pmpShowBio"),
            t("pmpShowBioHint")
          ),
          switchHtml(
            "pmpShowProgress",
            draft.pmpShowProgress,
            t("pmpShowProgress"),
            t("pmpShowProgressHint")
          ),
          switchHtml(
            "pmpShowRecent",
            draft.pmpShowRecent,
            t("pmpShowRecent"),
            t("pmpShowRecentHint")
          ),
          switchHtml(
            "pmpShowBest",
            draft.pmpShowBest,
            t("pmpShowBest"),
            t("pmpShowBestHint")
          )
        )
      )
    )}`
    );
  }
  function userCardPanel(draft) {
    const openModeOptions = optionsHtml(
      FMP_OPEN_MODES.map((mode) => [mode, t(FMP_OPEN_MODE_I18N[mode])]),
      draft.fmpOpenMode
    );
    return panel(
      "user-card",
      `${previewUserCardHtml(draft)}
    ${groupHtml(
      "userCardGroupBehavior",
      "userCardGroupBehaviorHint",
      listHtml(
        switchHtml(
          "showUserMiniProfile",
          draft.showUserMiniProfile,
          t("showUserMiniProfile"),
          t("showUserMiniProfileHint")
        ),
        fieldHtml(
          "lbp-ump-open-mode",
          t("fmpOpenMode"),
          t("fmpOpenModeHint"),
          `<select id="lbp-ump-open-mode" class="lbp-mini-card-open-mode">${openModeOptions}</select>`,
          "fmpOpenMode"
        ),
        switchHtml(
          "preloadUserMiniProfile",
          draft.preloadUserMiniProfile,
          t("preloadUserMiniProfile"),
          t("preloadUserMiniProfileHint")
        )
      )
    )}
    ${groupHtml(
      "userCardGroupContent",
      "userCardGroupContentHint",
      listHtml(
        switchHtml(
          "umpShowBio",
          draft.umpShowBio,
          t("umpShowBio"),
          t("umpShowBioHint")
        ),
        switchHtml(
          "umpShowStats",
          draft.umpShowStats,
          t("umpShowStats"),
          t("umpShowStatsHint")
        ),
        switchHtml(
          "umpShowLevels",
          draft.umpShowLevels,
          t("umpShowLevels"),
          t("umpShowLevelsHint")
        ),
        switchHtml(
          "umpShowLocation",
          draft.umpShowLocation,
          t("umpShowLocation"),
          t("umpShowLocationHint")
        ),
        switchHtml(
          "umpShowFavorites",
          draft.umpShowFavorites,
          t("umpShowFavorites"),
          t("umpShowFavoritesHint")
        ),
        switchHtml(
          "umpShowRecent",
          draft.umpShowRecent,
          t("umpShowRecent"),
          t("umpShowRecentHint")
        )
      )
    )}`
    );
  }
  function translatePanel(draft) {
    return panel(
      "translate",
      `${previewTranslateHtml(draft)}
    ${groupHtml(
      "translateGroupMain",
      "translateGroupMainHint",
      listHtml(
        switchHtml(
          "showTranslate",
          draft.showTranslate,
          t("showTranslate"),
          t("showTranslateHint")
        ),
        fieldHtml(
          "lbp-translate-locale",
          t("translateTargetLocale"),
          t("translateTargetLocaleHint"),
          `<select id="lbp-translate-locale">
            <option value="auto"${draft.translateTargetLocale === "auto" ? " selected" : ""}>🌐 ${t("translateAsUi")}</option>
            ${localeOptionsHtml(draft.translateTargetLocale)}
          </select>`,
          "translateTargetLocale"
        ),
        fieldHtml(
          "lbp-translate-mode",
          t("translateDisplayMode"),
          t("translateDisplayModeHint"),
          `<select id="lbp-translate-mode">${optionsHtml(
            TRANSLATE_DISPLAY_MODES.map((mode) => [
              mode,
              t(TRANSLATE_MODE_I18N[mode])
            ]),
            draft.translateDisplayMode
          )}</select>`,
          "translateDisplayMode"
        )
      )
    )}
    ${groupHtml(
      "translateGroupTargets",
      "translateGroupTargetsHint",
      listHtml(
        switchHtml(
          "translateDescription",
          draft.translateDescription,
          t("translateDescription"),
          t("translateDescriptionHint")
        ),
        switchHtml(
          "translateReviews",
          draft.translateReviews,
          t("translateReviews"),
          t("translateReviewsHint")
        ),
        switchHtml(
          "translateReviewsAuto",
          draft.translateReviewsAuto,
          t("translateReviewsAuto"),
          t("translateReviewsAutoHint")
        ),
        switchHtml(
          "translateComments",
          draft.translateComments,
          t("translateComments"),
          t("translateCommentsHint")
        )
      )
    )}`
    );
  }
  function cachePanel(draft, cacheTyped) {
    return panel(
      "cache",
      `${groupHtml(
      "cacheGroupUsage",
      "cacheDescription",
      stackListHtml(cacheMeterHtml(cacheTyped))
    )}
    ${groupHtml(
      "cacheGroupDuration",
      null,
      listHtml(
        fieldHtml(
          "lbp-cache-hours",
          t("cacheDuration"),
          t("cacheHint"),
          `<span class="lbp-field__input">
            <input id="lbp-cache-hours" type="number" min="0" max="${CACHE_HOURS_MAX}" value="${draft.cacheHours}">
            <span>${t("hours")}</span>
          </span>`,
          "cacheHours"
        )
      )
    )}
    ${groupHtml(
      "cacheGroupSources",
      "cacheGroupSourcesHint",
      cacheEntitiesHtml(draft, cacheTyped)
    )}
    ${groupHtml(
      "cacheGroupClear",
      null,
      stackListHtml(`
        <div class="lbp-cache-actions">
          <button type="button" class="lbp-cache-actions__clear" data-clear-cache>${t("clearCache")}</button>
          <span>${t("cacheClearHint")}</span>
        </div>
        <p class="lbp-cache-status" data-cache-status aria-live="polite"></p>
      `)
    )}`
    );
  }
  function aboutPanel() {
    return panel("about", aboutHtml());
  }
  function panelsHtml(draft, cacheTyped) {
    const renderers = {
      general: () => generalPanel(draft),
      film: () => filmPanel(draft),
      "user-card": () => userCardPanel(draft),
      translate: () => translatePanel(draft),
      cache: () => cachePanel(draft, cacheTyped),
      about: () => aboutPanel()
    };
    return TABS.map((tab) => renderers[tab.id]()).join("");
  }
  const DOCK_MIN = 360;
  const DOCK_MAX = 800;
  const DOCK_DEFAULT = 560;
  const DOCK_COMPACT = 440;
  const DOCK_GAP = 16;
  const DOCK_PAGE_MIN = 900;
  const DOCK_FULL = DOCK_PAGE_MIN + DOCK_MIN + DOCK_GAP;
  function clampDockWidth(width, viewport) {
    const windowWidth = Number(viewport) > 0 ? Number(viewport) : 1920;
    const max = Math.max(
      DOCK_MIN,
      Math.min(
        DOCK_MAX,
        Math.round(windowWidth * 0.6),
        Math.max(DOCK_MIN, windowWidth - DOCK_PAGE_MIN - DOCK_GAP)
      )
    );
    const value = width === null || width === void 0 || width === "" ? NaN : Number(width);
    const wanted = Number.isFinite(value) ? value : DOCK_DEFAULT;
    return Math.round(Math.min(max, Math.max(DOCK_MIN, wanted)));
  }
  function dockOffset(width, viewport) {
    const windowWidth = Number(viewport) > 0 ? Number(viewport) : 0;
    if (windowWidth > 0 && windowWidth < DOCK_FULL) return 0;
    const offset = (Number(width) || 0) + DOCK_GAP;
    return windowWidth > 0 ? Math.min(offset, windowWidth) : offset;
  }
  function isFullDock(viewport) {
    return Number(viewport) > 0 && Number(viewport) < DOCK_FULL;
  }
  function tokenize(text) {
    return String(text != null ? text : "").toLowerCase().split(/\s+/).filter(Boolean);
  }
  function matches(text, tokens) {
    const haystack = String(text != null ? text : "").toLowerCase();
    return tokens.every((token) => haystack.includes(token));
  }
  function clean(text) {
    return String(text != null ? text : "").replace(/\s+/g, " ").trim();
  }
  function addEntry(index, entry) {
    const label = clean(entry.label);
    if (!label) return;
    index.push({
      ...entry,
      label,
      hint: clean(entry.hint),
      crumb: clean(entry.crumb),
      text: [entry.tabTitle, entry.crumb, label, entry.hint].filter(Boolean).join(" ")
    });
  }
  function buildIndex(root) {
    var _a, _b, _c, _d, _e, _f;
    const index = [];
    for (const panel2 of root.querySelectorAll("[data-panel]")) {
      const tabId = panel2.dataset.panel;
      const tab = TABS.find((candidate) => candidate.id === tabId);
      const tabTitle = tab ? t(tab.titleKey) : tabId;
      addEntry(index, {
        kind: "tab",
        id: `tab:${tabId}`,
        tabId,
        target: null,
        tabTitle,
        crumb: "",
        label: tabTitle,
        hint: ""
      });
      let sectionTitle = "";
      let groupTitle = "";
      const nodes = panel2.querySelectorAll(
        ".lbp-settings__kicker, .lbp-settings-group__head h3, .lbp-setting-row, .lbp-field, .lbp-cache-entity"
      );
      for (const node of nodes) {
        if (node.classList.contains("lbp-settings__kicker")) {
          sectionTitle = clean(node.textContent);
          groupTitle = "";
          continue;
        }
        if (node.matches(".lbp-settings-group__head h3")) {
          groupTitle = clean(node.textContent);
          continue;
        }
        if (node.matches(".lbp-cache-entity")) {
          const label2 = (_a = node.querySelector(".lbp-cache-entity__copy strong")) == null ? void 0 : _a.textContent;
          const hint2 = (_b = node.querySelector(".lbp-cache-entity__copy p")) == null ? void 0 : _b.textContent;
          addEntry(index, {
            kind: "control",
            id: `cache:${node.dataset.cacheEntity}`,
            tabId,
            target: node,
            tabTitle,
            crumb: [sectionTitle, groupTitle].filter(Boolean).join(" › "),
            label: label2,
            hint: hint2
          });
          continue;
        }
        const isField = node.matches(".lbp-field");
        const label = isField ? (_c = node.querySelector(":scope > span:first-child")) == null ? void 0 : _c.textContent : (_d = node.querySelector(".lbp-setting-row__copy strong, strong")) == null ? void 0 : _d.textContent;
        const hint = isField ? (_e = node.querySelector(":scope > small")) == null ? void 0 : _e.textContent : (_f = node.querySelector(".lbp-setting-row__copy small, small")) == null ? void 0 : _f.textContent;
        const key = node.dataset.settingRow || "";
        addEntry(index, {
          kind: "control",
          id: `${tabId}:${key || label}`,
          tabId,
          target: node,
          tabTitle,
          crumb: [sectionTitle, groupTitle].filter(Boolean).join(" › "),
          label,
          hint
        });
      }
    }
    return index;
  }
  function score(entry, tokens) {
    const label = entry.label.toLowerCase();
    let value = 0;
    if (label === tokens.join(" ")) value += 4;
    if (label.startsWith(tokens[0])) value += 2;
    if (tokens.every((token) => label.includes(token))) value += 1;
    if (entry.kind === "control") value += 0.5;
    return value;
  }
  function searchIndex(index, query) {
    const tokens = tokenize(query);
    if (!tokens.length) return [];
    return index.filter((entry) => matches(entry.text, tokens)).sort((a, b) => score(b, tokens) - score(a, tokens));
  }
  function escapeRegExp(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }
  function highlight(text, tokens) {
    const fragment = document.createDocumentFragment();
    if (!tokens.length) {
      fragment.append(document.createTextNode(text));
      return fragment;
    }
    const pattern = new RegExp(`(${tokens.map(escapeRegExp).join("|")})`, "ig");
    let last = 0;
    for (const match of String(text).matchAll(pattern)) {
      if (match.index > last) {
        fragment.append(document.createTextNode(text.slice(last, match.index)));
      }
      const mark = document.createElement("mark");
      mark.textContent = match[0];
      fragment.append(mark);
      last = match.index + match[0].length;
    }
    if (last < text.length) fragment.append(document.createTextNode(text.slice(last)));
    return fragment;
  }
  const FILM = "film";
  const REVIEW = "review";
  const POSTERS = "posters";
  const USERS = "users";
  const ANY = "any";
  const FMP_TARGET = '[data-lbp-fmp="1"]';
  const UMP_TARGET = '[data-lbp-ump="1"]';
  const PERSON_CARD_TARGETS = [
    "a.lbp-cast-card",
    "a.lbp-crew-card",
    "#tab-panel-cast .lbp-cast-list--enhanced",
    "#tab-panel-crew .lbp-crew-list--enhanced"
  ];
  const PERSON_CARD_FORCE = {
    showPersonMiniProfile: true,
    enhanceCast: true,
    enhanceCrew: true
  };
  const TRANSLATE_BUTTONS = ".lbp-translate-btn";
  const REVIEW_BUTTON = '.lbp-translate-btn[data-lbp-translate-kind="review"]';
  const REVIEW_TARGETS = [
    REVIEW_BUTTON,
    ".lbp-translate-review-slot",
    "article.production-viewing",
    ".review-tile",
    "section.review.js-review"
  ];
  const REVIEW_FORCE = {
    showTranslate: true,
    translateReviews: true,
    translateReviewsAuto: false
  };
  const SPOTLIGHT_TARGETS = Object.freeze({
    // General
    uiLocale: [
      {
        page: ANY,
        selectors: ["#lbp-nav-settings", ".site-header"]
      }
    ],
    // Film page: external ratings
    showRottenTomatoes: [
      {
        page: FILM,
        selectors: ["#lbp-rotten-tomatoes"],
        force: { showRottenTomatoes: true }
      }
    ],
    showAudienceScore: [
      {
        page: FILM,
        selectors: ["#lbp-rotten-tomatoes .lbp-rating__score--audience"],
        force: { showRottenTomatoes: true, showAudienceScore: true }
      }
    ],
    showMetacritic: [
      {
        page: FILM,
        selectors: ["#lbp-metacritic"],
        force: { showMetacritic: true }
      }
    ],
    showMetacriticUserScore: [
      {
        page: FILM,
        selectors: ["#lbp-metacritic .lbp-rating__score--user-score"],
        force: { showMetacritic: true, showMetacriticUserScore: true }
      }
    ],
    // Film page: cast and crew
    enhanceCast: [
      {
        page: FILM,
        selectors: [
          "#tab-panel-cast .cast-list.lbp-cast-list--enhanced",
          "#tab-cast"
        ],
        force: { enhanceCast: true }
      }
    ],
    enhanceCrew: [
      {
        page: FILM,
        selectors: [
          "#tab-panel-crew .text-sluglist.lbp-crew-list--enhanced",
          "#tab-crew"
        ],
        force: { enhanceCrew: true }
      }
    ],
    // Cast & crew mini-cards (person page)
    showPersonMiniProfile: [
      {
        page: FILM,
        selectors: PERSON_CARD_TARGETS,
        force: PERSON_CARD_FORCE
      }
    ],
    pmpShowBio: [
      {
        page: FILM,
        selectors: PERSON_CARD_TARGETS,
        force: PERSON_CARD_FORCE
      }
    ],
    pmpShowProgress: [
      {
        page: FILM,
        selectors: PERSON_CARD_TARGETS,
        force: PERSON_CARD_FORCE
      }
    ],
    pmpShowRecent: [
      {
        page: FILM,
        selectors: PERSON_CARD_TARGETS,
        force: PERSON_CARD_FORCE
      }
    ],
    pmpShowBest: [
      {
        page: FILM,
        selectors: PERSON_CARD_TARGETS,
        force: PERSON_CARD_FORCE
      }
    ],
    // Film mini-profile / posters
    showFilmMiniProfile: [
      {
        page: POSTERS,
        selectors: [FMP_TARGET],
        force: { showFilmMiniProfile: true }
      }
    ],
    preloadFilmMiniProfile: [
      {
        page: POSTERS,
        selectors: [FMP_TARGET],
        force: { showFilmMiniProfile: true }
      }
    ],
    fmpOpenMode: [
      {
        page: POSTERS,
        selectors: [FMP_TARGET],
        force: { showFilmMiniProfile: true }
      },
      {
        page: USERS,
        selectors: [UMP_TARGET],
        force: { showUserMiniProfile: true }
      },
      {
        page: FILM,
        selectors: PERSON_CARD_TARGETS,
        force: PERSON_CARD_FORCE
      }
    ],
    fmpShowCommunityRating: [
      {
        page: POSTERS,
        selectors: [FMP_TARGET],
        force: { showFilmMiniProfile: true }
      }
    ],
    fmpShowUserStatus: [
      {
        page: POSTERS,
        selectors: [FMP_TARGET],
        force: { showFilmMiniProfile: true }
      }
    ],
    fmpShowCast: [
      {
        page: POSTERS,
        selectors: [FMP_TARGET],
        force: { showFilmMiniProfile: true }
      }
    ],
    fmpShowDirectors: [
      {
        page: POSTERS,
        selectors: [FMP_TARGET],
        force: { showFilmMiniProfile: true }
      }
    ],
    fmpShowGenres: [
      {
        page: POSTERS,
        selectors: [FMP_TARGET],
        force: { showFilmMiniProfile: true }
      }
    ],
    fmpShowTagline: [
      {
        page: POSTERS,
        selectors: [FMP_TARGET],
        force: { showFilmMiniProfile: true }
      }
    ],
    fmpShowRuntime: [
      {
        page: POSTERS,
        selectors: [FMP_TARGET],
        force: { showFilmMiniProfile: true }
      }
    ],
    fmpShowDescription: [
      {
        page: POSTERS,
        selectors: [FMP_TARGET],
        force: { showFilmMiniProfile: true }
      }
    ],
    fmpShowStats: [
      {
        page: POSTERS,
        selectors: [FMP_TARGET],
        force: { showFilmMiniProfile: true }
      }
    ],
    fmpShowLevels: [
      {
        page: POSTERS,
        selectors: [FMP_TARGET],
        force: { showFilmMiniProfile: true }
      }
    ],
    fmpShowExternalScores: [
      {
        page: POSTERS,
        selectors: [FMP_TARGET],
        force: { showFilmMiniProfile: true }
      }
    ],
    fmpShowQuickLinks: [
      {
        page: POSTERS,
        selectors: [FMP_TARGET],
        force: { showFilmMiniProfile: true }
      }
    ],
    // User mini-profile / member links
    showUserMiniProfile: [
      {
        page: USERS,
        selectors: [UMP_TARGET],
        force: { showUserMiniProfile: true }
      }
    ],
    preloadUserMiniProfile: [
      {
        page: USERS,
        selectors: [UMP_TARGET],
        force: { showUserMiniProfile: true }
      }
    ],
    umpShowBio: [
      {
        page: USERS,
        selectors: [UMP_TARGET],
        force: { showUserMiniProfile: true }
      }
    ],
    umpShowStats: [
      {
        page: USERS,
        selectors: [UMP_TARGET],
        force: { showUserMiniProfile: true }
      }
    ],
    umpShowLocation: [
      {
        page: USERS,
        selectors: [UMP_TARGET],
        force: { showUserMiniProfile: true }
      }
    ],
    umpShowFavorites: [
      {
        page: USERS,
        selectors: [UMP_TARGET],
        force: { showUserMiniProfile: true }
      }
    ],
    umpShowRecent: [
      {
        page: USERS,
        selectors: [UMP_TARGET],
        force: { showUserMiniProfile: true }
      }
    ],
    umpShowLevels: [
      {
        page: USERS,
        selectors: [UMP_TARGET],
        force: { showUserMiniProfile: true }
      }
    ],
    // Translation controls
    showTranslate: [
      {
        page: ANY,
        selectors: [
          TRANSLATE_BUTTONS,
          ".lbp-translate-result",
          ".lbp-translate-desc-slot",
          ".lbp-translate-review-slot",
          ".lbp-translate-comment-slot"
        ],
        force: {
          showTranslate: true,
          translateReviewsAuto: false
        }
      }
    ],
    translateDescription: [
      {
        page: ANY,
        selectors: [
          '.lbp-translate-btn[data-lbp-translate-kind="desc"]',
          ".lbp-translate-desc-slot"
        ],
        force: {
          showTranslate: true,
          translateDescription: true,
          translateReviewsAuto: false
        }
      }
    ],
    translateReviews: [
      {
        page: ANY,
        selectors: REVIEW_TARGETS,
        force: REVIEW_FORCE
      }
    ],
    translateReviewsAuto: [
      {
        page: ANY,
        selectors: REVIEW_TARGETS,
        force: REVIEW_FORCE
      }
    ],
    translateComments: [
      {
        page: REVIEW,
        selectors: [
          '.lbp-translate-btn[data-lbp-translate-kind="comment"]',
          ".lbp-translate-comment-slot",
          "#comments ul.comment-list li.comment"
        ],
        force: {
          showTranslate: true,
          translateComments: true,
          translateReviewsAuto: false
        }
      }
    ],
    translateTargetLocale: [
      {
        page: ANY,
        selectors: [
          ".lbp-translate-result",
          TRANSLATE_BUTTONS,
          ".lbp-translate-desc-slot",
          ".lbp-translate-review-slot",
          ".lbp-translate-comment-slot"
        ],
        force: {
          showTranslate: true,
          translateReviewsAuto: false
        }
      }
    ],
    translateDisplayMode: [
      {
        page: ANY,
        selectors: [
          ".lbp-translate-result",
          TRANSLATE_BUTTONS,
          ".lbp-translate-desc-slot",
          ".lbp-translate-review-slot",
          ".lbp-translate-comment-slot"
        ],
        force: {
          showTranslate: true,
          translateReviewsAuto: false
        }
      }
    ]
  });
  function matchesPage(setPage, pages) {
    if (setPage === ANY) return true;
    if (Array.isArray(pages)) return pages.includes(setPage);
    if (pages instanceof Set) return pages.has(setPage);
    return setPage === pages;
  }
  function matchingSets(key, pages, preferPage) {
    const sets = SPOTLIGHT_TARGETS[key];
    if (!Array.isArray(sets)) return [];
    const matching = sets.filter((set) => matchesPage(set.page, pages));
    if (!preferPage) return matching;
    const preferred = matching.filter((set) => set.page === preferPage);
    return preferred.length ? preferred : matching;
  }
  function targetsFor(key, pages, preferPage = "") {
    const out = [];
    for (const set of matchingSets(key, pages, preferPage)) {
      for (const selector of set.selectors || []) {
        if (!out.includes(selector)) out.push(selector);
      }
    }
    return out;
  }
  function forceFor(key, pages, preferPage = "") {
    const out = {};
    let any = false;
    for (const set of matchingSets(key, pages, preferPage)) {
      for (const [name, value] of Object.entries(set.force || {})) {
        out[name] = value;
        any = true;
      }
    }
    return any ? out : null;
  }
  function isSpotlightSetting(key, pages, preferPage = "") {
    return targetsFor(key, pages, preferPage).length > 0;
  }
  const SPOTLIGHT_TARGET_CAP = 6;
  const SPOTLIGHT_CLASS = "lbp-spotlight";
  const SPOTLIGHT_ATTR = "data-lbp-spotlight";
  const REVEAL_DELAY_MS = 250;
  const RETRY_DELAYS = [150, 400, 900];
  const GIVE_UP_DELAY_MS = 350;
  const EXCLUDED_UI = ".lbp-settings-dock, #lbp-film-mini-profile, .lbp-fmp, #lbp-user-mini-profile, .lbp-ump";
  const FILM_ROOTS = "#film-page-wrapper, #js-poster-col, section.production-masthead, #tab-panel-cast, #tab-panel-crew";
  const POSTER_SELECTOR = '.react-component[data-component-class="LazyPoster"][data-item-slug], .film-poster';
  const POSTER_SKIP = "#js-poster-col, .modal-dialog, .lbp-settings-dock, #lbp-film-mini-profile, .lbp-fmp, #lbp-user-mini-profile, .lbp-ump";
  const USER_TARGET_SELECTOR = "a.avatar[href], ul.avatar-list a[href].avatar, .displayname, .owner, a.name, [data-person], [data-owner], [data-username]";
  const USER_SKIP = "#header, .main-nav, .modal-dialog, .lbp-settings-dock, #lbp-film-mini-profile, .lbp-fmp, #lbp-user-mini-profile, .lbp-ump";
  let active = null;
  let draftGeneration = 0;
  let spotlightSeq = 0;
  function beginSpotlightRoot() {
    spotlightSeq += 1;
    document.documentElement.setAttribute(SPOTLIGHT_ATTR, String(spotlightSeq));
  }
  function markDraftApplied() {
    draftGeneration += 1;
  }
  function clearTimers(spot) {
    for (const id of spot.timers) window.clearTimeout(id);
    spot.timers.length = 0;
  }
  function isFullDockActive() {
    return document.documentElement.classList.contains("lbp-settings-full");
  }
  function isVisible(el) {
    var _a, _b;
    if (!(el == null ? void 0 : el.isConnected)) return false;
    if ((_a = el.closest) == null ? void 0 : _a.call(el, EXCLUDED_UI)) return false;
    if ((_b = el.closest) == null ? void 0 : _b.call(el, "[hidden]")) return false;
    const rect = el.getBoundingClientRect();
    if (!rect || !rect.width || !rect.height) return false;
    const style = getComputedStyle(el);
    if (!style) return false;
    return style.display !== "none" && style.visibility !== "hidden" && style.opacity !== "0";
  }
  function hasVisiblePoster() {
    for (const el of document.querySelectorAll(POSTER_SELECTOR)) {
      if (el.closest(POSTER_SKIP)) continue;
      if (isVisible(el)) return true;
    }
    return false;
  }
  function hasVisibleUserTarget() {
    for (const el of document.querySelectorAll(USER_TARGET_SELECTOR)) {
      if (el.closest(USER_SKIP)) continue;
      if (isVisible(el)) return true;
    }
    return false;
  }
  function spotlightPages() {
    var _a, _b;
    const pages = /* @__PURE__ */ new Set();
    const bodyType = String(((_b = (_a = document.body) == null ? void 0 : _a.dataset) == null ? void 0 : _b.type) || "").toLowerCase();
    if (bodyType === "film" || document.querySelector(FILM_ROOTS)) {
      pages.add("film");
    }
    const standaloneReview = [
      ...document.querySelectorAll("section.review.js-review")
    ].some(
      (node) => !node.closest("article.production-viewing") && !node.closest(".review-tile")
    );
    if (standaloneReview || document.querySelector("#comments ul.comment-list li.comment, #comments ul.comment-list")) {
      pages.add("review");
    }
    if (hasVisiblePoster()) pages.add("posters");
    if (hasVisibleUserTarget()) pages.add("users");
    return pages;
  }
  function resolveTargets(key, pages, preferPage) {
    const selectors = targetsFor(key, pages, preferPage);
    for (const selector of selectors) {
      let found = [];
      try {
        found = [...document.querySelectorAll(selector)];
      } catch (e) {
        continue;
      }
      const visible = [];
      for (const el of found) {
        if (!isVisible(el)) continue;
        visible.push(el);
        if (visible.length >= SPOTLIGHT_TARGET_CAP) break;
      }
      if (visible.length) return visible;
    }
    return [];
  }
  function scrollToTarget(node) {
    var _a, _b;
    const rect = node.getBoundingClientRect();
    if (rect.top >= 0 && rect.bottom <= window.innerHeight) return;
    const reduce = (_b = (_a = window.matchMedia) == null ? void 0 : _a.call(window, "(prefers-reduced-motion: reduce)")) == null ? void 0 : _b.matches;
    node.scrollIntoView({
      block: "nearest",
      behavior: reduce ? "auto" : "smooth"
    });
  }
  function showTargets(spot, nodes) {
    for (const node of spot.nodes) node.classList.remove(SPOTLIGHT_CLASS);
    for (const node of nodes) node.classList.add(SPOTLIGHT_CLASS);
    spot.nodes = nodes;
    if (nodes[0]) scrollToTarget(nodes[0]);
  }
  function spotlightSetting(key, { preferPage = "" } = {}) {
    if (!key) {
      endSpotlight();
      return;
    }
    if (isFullDockActive()) {
      endSpotlight();
      return;
    }
    const pages = spotlightPages();
    const preference = preferPage || "";
    if (!isSpotlightSetting(key, pages, preference)) {
      endSpotlight();
      return;
    }
    if (active && active.key === key && active.preferPage === preference) return;
    endSpotlight();
    const visible = resolveTargets(key, pages, preference);
    if (visible.length) {
      beginSpotlightRoot();
      active = {
        key,
        pages,
        preferPage: preference,
        nodes: [],
        forced: false,
        restore: null,
        generation: draftGeneration,
        timers: []
      };
      showTargets(active, visible);
      return;
    }
    const snapshot = loadSettings();
    const force = forceFor(key, pages, preference);
    if (!force) return;
    const spot = {
      key,
      pages,
      preferPage: preference,
      nodes: [],
      forced: true,
      restore: snapshot,
      generation: draftGeneration,
      timers: []
    };
    active = spot;
    spot.timers.push(
      window.setTimeout(() => {
        if (active !== spot) return;
        beginSpotlightRoot();
        const before = loadSettings();
        const forced = previewSettings({ ...before, ...force });
        applyRuntimeSettings(forced);
        spot.applied = true;
        const retry = () => {
          if (active !== spot) return false;
          const found = resolveTargets(key, pages, preference);
          if (found.length) {
            showTargets(spot, found);
            clearTimers(spot);
            return true;
          }
          return false;
        };
        if (retry()) return;
        for (const delay of RETRY_DELAYS) {
          spot.timers.push(
            window.setTimeout(() => {
              if (active !== spot || spot.nodes.length) return;
              retry();
            }, delay)
          );
        }
        spot.timers.push(
          window.setTimeout(() => {
            if (active !== spot || spot.nodes.length) return;
            endSpotlight();
          }, RETRY_DELAYS[RETRY_DELAYS.length - 1] + GIVE_UP_DELAY_MS)
        );
      }, REVEAL_DELAY_MS)
    );
  }
  function endSpotlight() {
    const spot = active;
    if (!spot) return;
    active = null;
    clearTimers(spot);
    for (const node of spot.nodes) node.classList.remove(SPOTLIGHT_CLASS);
    document.documentElement.removeAttribute(SPOTLIGHT_ATTR);
    if (spot.forced && spot.applied && spot.restore && spot.generation === draftGeneration) {
      const restored = previewSettings(spot.restore);
      applyRuntimeSettings(restored || loadSettings());
    }
  }
  const ROOT_ID = "lbp-settings-root";
  const CLOSE_MS = 280;
  const FMP_DEPENDENT_KEYS = Object.freeze([
    "preloadFilmMiniProfile",
    "fmpShowCommunityRating",
    "fmpShowUserStatus",
    "fmpShowCast",
    "fmpShowDirectors",
    "fmpShowGenres",
    "fmpShowTagline",
    "fmpShowRuntime",
    "fmpShowDescription",
    "fmpShowStats",
    "fmpShowLevels",
    "fmpShowExternalScores",
    "fmpShowQuickLinks"
  ]);
  const UMP_DEPENDENT_KEYS = Object.freeze([
    "preloadUserMiniProfile",
    "umpShowBio",
    "umpShowStats",
    "umpShowLocation",
    "umpShowFavorites",
    "umpShowRecent",
    "umpShowLevels"
  ]);
  const PMP_DEPENDENT_KEYS = Object.freeze([
    "pmpShowBio",
    "pmpShowProgress",
    "pmpShowRecent",
    "pmpShowBest"
  ]);
  let state = null;
  let closing = null;
  let viewportFrame = 0;
  let previousFocus = null;
  let previewSpotlightKey = "";
  function h(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== void 0) node.textContent = text;
    return node;
  }
  function cloneSettings(settings2) {
    return JSON.parse(JSON.stringify(settings2));
  }
  function layoutWidth() {
    var _a;
    return ((_a = document.documentElement) == null ? void 0 : _a.clientWidth) || window.innerWidth || 0;
  }
  function setVar(name, value) {
    document.documentElement.style.setProperty(name, value);
  }
  function clearVars() {
    for (const name of ["--lbp-settings-dock", "--lbp-settings-panel"]) {
      document.documentElement.style.removeProperty(name);
    }
  }
  function loadUiState() {
    try {
      const raw = _GM_getValue(SETTINGS_UI_KEY, {});
      if (raw && typeof raw === "object") {
        const width = raw.width === null || raw.width === void 0 || raw.width === "" ? null : Number(raw.width);
        return {
          tab: typeof raw.tab === "string" ? raw.tab : "",
          width: Number.isFinite(width) ? width : null
        };
      }
    } catch (error) {
      console.warn("[Letterboxd Plus] Failed to load settings panel state.", error);
    }
    return { tab: "", width: null };
  }
  function saveUiState(patch) {
    try {
      const current = loadUiState();
      const next = { tab: current.tab, ...current.width == null ? {} : { width: current.width }, ...patch };
      if (next.width == null) delete next.width;
      _GM_setValue(SETTINGS_UI_KEY, next);
    } catch (error) {
      console.warn("[Letterboxd Plus] Failed to save settings panel state.", error);
    }
  }
  function createDebounce(fn, ms) {
    let timer = 0;
    const wrapped = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        timer = 0;
        fn();
      }, ms);
    };
    wrapped.cancel = () => {
      if (timer) {
        window.clearTimeout(timer);
        timer = 0;
      }
    };
    return wrapped;
  }
  function translateTabBadge(draft) {
    const pref = draft.translateTargetLocale || "auto";
    if (pref === "auto") return "AUTO";
    return String(pref).split("-")[0].toUpperCase();
  }
  function tabBadgeText(tabId) {
    var _a;
    if (!state) return "";
    if (tabId === "translate") return translateTabBadge(state.draft);
    if (tabId === "cache") return `${(_a = state.cachePercent) != null ? _a : 0}%`;
    return "";
  }
  function settingsEqual(a, b) {
    return Object.keys(DEFAULT_SETTINGS).every((key) => a[key] === b[key]);
  }
  function isDirty() {
    return Boolean(state) && !settingsEqual(state.draft, state.baseline);
  }
  function updateDirty() {
    if (!state) return;
    const dirty = isDirty();
    state.status.hidden = !dirty;
    state.root.classList.toggle("is-dirty", dirty);
  }
  function clearPreviewSpotlight() {
    previewSpotlightKey = "";
    if (state) samplePreview(state.root, "");
    endSpotlight();
  }
  function previewEntryFor(node, root) {
    if (!node || node.nodeType !== 1 || !(root == null ? void 0 : root.contains(node))) return null;
    const row = node.closest("[data-setting-row]");
    if (row && root.contains(row)) {
      const key2 = row.dataset.settingRow || "";
      return key2 ? { key: key2, element: row } : null;
    }
    const sample = node.closest(
      "[data-lbp-preview-sample], [data-lbp-preview-toggle]"
    );
    if (!sample || !root.contains(sample) || !sample.closest(".lbp-preview")) {
      return null;
    }
    const raw = sample.dataset.lbpPreviewSample || sample.dataset.lbpPreviewToggle || "";
    const key = raw.trim().split(/\s+/)[0] || "";
    return key ? { key, element: sample } : null;
  }
  function spotlightPreference(key) {
    if (!state) return "";
    if (state.active === "user-card") return "users";
    if (state.active === "film" && key === "fmpOpenMode") return "posters";
    return "";
  }
  function activatePreviewSpotlight(entry) {
    if (!state || !(entry == null ? void 0 : entry.key)) return;
    if (previewSpotlightKey === entry.key) return;
    previewSpotlightKey = entry.key;
    samplePreview(state.root, entry.key);
    spotlightSetting(entry.key, {
      preferPage: spotlightPreference(entry.key)
    });
  }
  function applyPreview() {
    if (!state || state.saving) return;
    endSpotlight();
    markDraftApplied();
    const applied = previewSettings(state.draft);
    applyRuntimeSettings(applied);
    updateDirty();
  }
  const schedulePreview = createDebounce(() => applyPreview(), 120);
  function flushPreview() {
    schedulePreview.cancel();
    applyPreview();
  }
  function syncDependentControls(root, draft) {
    var _a, _b, _c, _d;
    const row = (key) => root.querySelector(`[data-setting-row="${key}"]`);
    setRowDisabled(row("showAudienceScore"), !draft.showRottenTomatoes);
    setRowDisabled(row("showMetacriticUserScore"), !draft.showMetacritic);
    const filmCardsOn = draft.showFilmMiniProfile !== false;
    for (const key of FMP_DEPENDENT_KEYS) {
      setRowDisabled(row(key), !filmCardsOn);
    }
    const userCardsOn = draft.showUserMiniProfile !== false;
    for (const key of UMP_DEPENDENT_KEYS) {
      setRowDisabled(row(key), !userCardsOn);
    }
    const personCardsOn = draft.showPersonMiniProfile !== false;
    for (const key of PMP_DEPENDENT_KEYS) {
      setRowDisabled(row(key), !personCardsOn);
    }
    setRowDisabled(
      (_a = root.querySelector("#lbp-fmp-open-mode")) == null ? void 0 : _a.closest(".lbp-field"),
      !filmCardsOn
    );
    setRowDisabled(
      (_b = root.querySelector("#lbp-ump-open-mode")) == null ? void 0 : _b.closest(".lbp-field"),
      !userCardsOn
    );
    const translateOn = draft.showTranslate !== false;
    setRowDisabled(
      (_c = root.querySelector("#lbp-translate-locale")) == null ? void 0 : _c.closest(".lbp-field"),
      !translateOn
    );
    setRowDisabled(
      (_d = root.querySelector("#lbp-translate-mode")) == null ? void 0 : _d.closest(".lbp-field"),
      !translateOn
    );
    setRowDisabled(row("translateDescription"), !translateOn);
    setRowDisabled(row("translateReviews"), !translateOn);
    setRowDisabled(
      row("translateReviewsAuto"),
      !translateOn || draft.translateReviews === false
    );
    setRowDisabled(row("translateComments"), !translateOn);
  }
  function updateHeader() {
    if (!state) return;
    const tab = TABS.find((candidate) => candidate.id === state.active);
    const title = tab ? t(tab.titleKey) : "";
    if (state.tabTitle.textContent !== title) state.tabTitle.textContent = title;
    const badge = tabBadgeText(state.active);
    if (state.tabBadge.textContent !== badge) state.tabBadge.textContent = badge;
    state.tabBadge.hidden = !badge;
  }
  function updateBadges() {
    if (!state) return;
    for (const tab of TABS) {
      const button = state.strip.querySelector(`[data-tab="${tab.id}"]`);
      if (!button) continue;
      const tabTitle = t(tab.titleKey);
      if (button.title !== tabTitle) button.title = tabTitle;
    }
    updateHeader();
  }
  function syncAll() {
    if (!state) return;
    updatePreviews(state.root, state.draft);
    syncDependentControls(state.root, state.draft);
    updateBadges();
    updateDirty();
  }
  function onDraftChange({ preview = true } = {}) {
    if (!state) return;
    endSpotlight();
    markDraftApplied();
    if (preview) schedulePreview();
    else previewSettings(state.draft);
    updatePreviews(state.root, state.draft);
    syncDependentControls(state.root, state.draft);
    updateBadges();
    updateDirty();
  }
  function syncGeometry() {
    if (!state) return;
    setVar("--lbp-settings-panel", `${state.width}px`);
    state.resizer.setAttribute("aria-valuenow", String(state.width));
  }
  function syncDockMode() {
    if (!state) return;
    const wasFull = state.full;
    const full = isFullDock(layoutWidth());
    const compact = full || state.width < DOCK_COMPACT;
    state.compact = compact;
    state.full = full;
    state.root.classList.toggle("is-compact", compact);
    state.root.classList.toggle("is-full", full);
    document.documentElement.classList.add("lbp-settings-docked");
    document.documentElement.classList.toggle("lbp-settings-full", full);
    setVar("--lbp-settings-dock", `${dockOffset(state.width, layoutWidth())}px`);
    if (full && !wasFull) clearPreviewSpotlight();
    moveInk({ force: true });
  }
  function applyWidth(width, { persist = false } = {}) {
    if (!state) return;
    state.wanted = Number.isFinite(Number(width)) ? Number(width) : state.wanted;
    state.width = clampDockWidth(state.wanted, layoutWidth());
    syncGeometry();
    syncDockMode();
    if (persist) saveUiState({ width: Math.round(state.wanted) });
  }
  function moveInk({ force = false, active: active2 = null } = {}) {
    if (!(state == null ? void 0 : state.ink)) return;
    const key = `${state.active}|${state.compact ? "compact" : "wide"}`;
    if (!force && state.inkKey === key) return;
    const button = active2 || state.strip.querySelector(".lbp-settings__tab.is-active");
    if (!button) return;
    state.inkKey = key;
    state.ink.style.height = `${button.offsetHeight}px`;
    state.ink.style.transform = `translateY(${button.offsetTop}px)`;
  }
  function showActivePanel() {
    if (!state) return;
    const animate = !state.entered.has(state.active);
    if (animate) state.entered.add(state.active);
    for (const panel2 of state.panels.querySelectorAll(".lbp-settings__panel")) {
      const on = panel2.dataset.panel === state.active;
      panel2.hidden = !on;
      panel2.classList.remove("is-entering");
      if (on && animate && !prefersReducedMotion()) {
        panel2.classList.add("is-entering");
        panel2.addEventListener("animationend", (event) => {
          if (event.target === panel2) panel2.classList.remove("is-entering");
        });
      }
    }
  }
  function activateTab(tabId) {
    if (!state) return;
    const tab = TABS.find((candidate) => candidate.id === tabId);
    if (!tab) return;
    clearPreviewSpotlight();
    if (state.active !== tabId) {
      state.active = tabId;
      saveUiState({ tab: tabId });
    }
    const target = state.strip.querySelector(`[data-tab="${tabId}"]`);
    moveInk({ force: true, active: target });
    state.strip.querySelectorAll("[data-tab]").forEach((button) => {
      const on = button.dataset.tab === tabId;
      button.classList.toggle("is-active", on);
      if (on) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
      button.tabIndex = on ? 0 : -1;
    });
    target == null ? void 0 : target.scrollIntoView({
      block: "nearest",
      inline: "nearest",
      behavior: prefersReducedMotion() ? "auto" : "smooth"
    });
    showActivePanel();
    state.body.scrollTop = 0;
    updateHeader();
  }
  function renderPanels() {
    if (!state) return;
    clearPreviewSpotlight();
    const cacheTyped = getCacheStatsByType(state.draft.cacheHours);
    state.cachePercent = cacheTyped.fillPercent;
    state.panels.innerHTML = panelsHtml(state.draft, cacheTyped);
    state.search.index = null;
  }
  function rerenderAll(focusSelector = "") {
    if (!state) return;
    let selector = focusSelector;
    if (!selector) {
      const activeEl = document.activeElement;
      if ((activeEl == null ? void 0 : activeEl.id) && state.root.contains(activeEl)) {
        selector = `#${CSS.escape(activeEl.id)}`;
      }
    }
    state.inkKey = null;
    renderPanels();
    state.entered.delete(state.active);
    syncAll();
    activateTab(state.active);
    if (selector) {
      const next = state.root.querySelector(selector);
      if (next) next.focus({ preventScroll: true });
    }
    if (state.search.input.value) renderResults();
  }
  function setSearchExpanded(open) {
    if (!state) return;
    state.search.input.setAttribute("aria-expanded", open ? "true" : "false");
    if (!open) state.search.input.removeAttribute("aria-activedescendant");
  }
  function setActiveResult(index, scroll = true) {
    if (!state) return;
    const { search } = state;
    const items = [...search.results.querySelectorAll(".lbp-hit")];
    search.active = items.length ? Math.max(0, Math.min(items.length - 1, index)) : -1;
    items.forEach((item, i) => {
      const on = i === search.active;
      item.classList.toggle("is-active", on);
      item.setAttribute("aria-selected", on ? "true" : "false");
      if (on) {
        search.input.setAttribute("aria-activedescendant", item.id);
        if (scroll) item.scrollIntoView({ block: "nearest" });
      }
    });
  }
  function renderResults() {
    var _a;
    if (!state) return;
    const { search } = state;
    const query = search.input.value;
    const tokens = tokenize(query);
    const searching = tokens.length > 0;
    search.clear.hidden = !query;
    search.empty.hidden = true;
    search.results.replaceChildren();
    state.root.classList.toggle("is-searching", searching);
    state.body.scrollTop = 0;
    search.found = [];
    search.active = -1;
    if (!searching) {
      search.results.hidden = true;
      setSearchExpanded(false);
      return;
    }
    (_a = search.index) != null ? _a : search.index = buildIndex(state.panels);
    search.found = searchIndex(search.index, query);
    if (!search.found.length) {
      search.empty.hidden = false;
      search.results.hidden = true;
      setSearchExpanded(false);
      return;
    }
    search.results.hidden = false;
    setSearchExpanded(true);
    search.found.forEach((entry, i) => {
      const item = h("button", "lbp-hit");
      item.type = "button";
      item.id = `lbp-hit-${i}`;
      item.setAttribute("role", "option");
      item.tabIndex = -1;
      const title = h("span", "lbp-hit__title");
      title.append(highlight(entry.label, tokens));
      item.append(title);
      const crumbText = entry.kind === "tab" ? "" : [entry.tabTitle, entry.crumb].filter(Boolean).join(" › ");
      if (crumbText) item.append(h("span", "lbp-hit__crumb", crumbText));
      if (entry.hint) {
        const hint = h("span", "lbp-hit__hint");
        hint.append(highlight(entry.hint, tokens));
        item.append(hint);
      }
      item.addEventListener("mousemove", () => {
        if ((state == null ? void 0 : state.search.active) !== i) setActiveResult(i, false);
      });
      item.addEventListener("click", () => jumpTo(entry));
      search.results.append(item);
    });
    setActiveResult(0, false);
  }
  function clearSearch() {
    if (!state) return;
    if (!state.search.input.value) return;
    state.search.input.value = "";
    renderResults();
  }
  function jumpTo(entry) {
    var _a;
    if (!state) return;
    clearSearch();
    activateTab(entry.tabId);
    const panel2 = state.panels.querySelector(`[data-panel="${entry.tabId}"]`);
    if (!panel2) return;
    if (entry.kind === "tab" || !((_a = entry.target) == null ? void 0 : _a.isConnected) || !panel2.contains(entry.target)) {
      const first = panel2.querySelector(
        'select, input, [data-setting], button, a[href], [tabindex]:not([tabindex="-1"])'
      );
      (first || panel2).focus({ preventScroll: true });
      return;
    }
    const target = entry.target;
    const focusable = target.matches(
      'input, select, button, a[href], [tabindex]:not([tabindex="-1"])'
    ) ? target : target.querySelector(
      'select, input, [data-setting], button, a[href], [tabindex]:not([tabindex="-1"])'
    );
    focusable == null ? void 0 : focusable.focus({ preventScroll: true });
    target.scrollIntoView({
      block: "center",
      behavior: prefersReducedMotion() ? "instant" : "smooth"
    });
    target.classList.remove("is-found");
    void target.offsetWidth;
    target.classList.add("is-found");
    window.setTimeout(() => target.classList.remove("is-found"), 1400);
  }
  function openConfirm() {
    if (!state || state.confirmOpen) return;
    state.confirmOpen = true;
    state.confirm.hidden = false;
    state.confirmCancel.focus();
  }
  function closeConfirm({ restoreFocus = true } = {}) {
    if (!state || !state.confirmOpen) return;
    state.confirmOpen = false;
    state.confirm.hidden = true;
    if (restoreFocus) state.reset.focus({ preventScroll: true });
  }
  function resetToDefaults() {
    if (!state) return;
    clearPreviewSpotlight();
    state.draft = { ...DEFAULT_SETTINGS };
    schedulePreview.cancel();
    const applied = previewSettings(state.draft);
    applyRuntimeSettings(applied);
    relabelChrome();
    rerenderAll();
    state.reset.focus({ preventScroll: true });
  }
  function save() {
    if (!state) return;
    endSpotlight();
    markDraftApplied();
    flushPreview();
    if (!state) return;
    state.saving = true;
    const settings2 = saveSettings(state.draft);
    applyRuntimeSettings(settings2);
    finish({ restore: false });
    showToast({
      title: t("settingsSavedTitle"),
      message: t("settingsSavedMessage")
    });
  }
  function finish({ restore }) {
    var _a;
    if (!state) return;
    clearPreviewSpotlight();
    const snapshot = state;
    state = null;
    document.removeEventListener("keydown", onKeyDown, true);
    window.removeEventListener("resize", onViewportResize);
    if (viewportFrame) {
      cancelAnimationFrame(viewportFrame);
      viewportFrame = 0;
    }
    document.documentElement.classList.remove("lbp-settings-resizing");
    schedulePreview.cancel();
    if (restore) {
      clearPreviewSettings();
      applyRuntimeSettings(loadStoredSettings());
    }
    const wasOpen = snapshot.root.classList.contains("is-open");
    snapshot.root.classList.remove("is-open");
    snapshot.root.classList.add("is-closing");
    setVar("--lbp-settings-dock", "0px");
    const reduced = prefersReducedMotion() || !wasOpen;
    const root = snapshot.root;
    const timer = window.setTimeout(
      () => {
        root.remove();
        if (!state) {
          clearVars();
          document.documentElement.classList.remove(
            "lbp-settings-docked",
            "lbp-settings-full"
          );
        }
        if ((closing == null ? void 0 : closing.root) === root) closing = null;
      },
      reduced ? 0 : CLOSE_MS
    );
    closing = { root, timer };
    if (previousFocus == null ? void 0 : previousFocus.isConnected) (_a = previousFocus.focus) == null ? void 0 : _a.call(previousFocus, { preventScroll: true });
    previousFocus = null;
  }
  function cancelClosing() {
    if (!closing) return;
    window.clearTimeout(closing.timer);
    closing.root.remove();
    closing = null;
  }
  function relabelChrome() {
    if (!state) return;
    for (const button of state.strip.querySelectorAll("[data-tab]")) {
      const tab = TABS.find((candidate) => candidate.id === button.dataset.tab);
      if (!tab) continue;
      const label = button.querySelector(".lbp-settings__tab-label");
      if (label) label.textContent = t(tab.titleKey);
    }
    const { input, clear, results, empty, emptyAction } = state.search;
    input.placeholder = t("searchSettings");
    input.setAttribute("aria-label", t("searchSettings"));
    clear.setAttribute("aria-label", t("searchClear"));
    clear.title = t("searchClear");
    results.setAttribute("aria-label", t("searchSettings"));
    const emptyTitle = empty.querySelector(".lbp-hits__empty-title");
    const emptyHint = empty.querySelector(".lbp-hits__empty-hint");
    if (emptyTitle) emptyTitle.textContent = t("searchEmptyTitle");
    if (emptyHint) emptyHint.textContent = t("searchEmptyHint");
    if (emptyAction) emptyAction.textContent = t("searchClear");
    state.close.setAttribute("aria-label", t("closeSettings"));
    state.close.title = t("closeSettings");
    state.status.title = t("previewStatusHint");
    state.statusText.textContent = t("previewStatus");
    state.reset.textContent = t("resetDefaults");
    state.cancel.textContent = t("cancel");
    state.save.textContent = t("saveReload");
    state.resizer.setAttribute("aria-label", t("resizeSettings"));
    state.resizer.title = t("resizeSettings");
    state.confirmTitle.textContent = t("resetConfirmTitle");
    state.confirmDesc.textContent = t("resetConfirmMessage");
    state.confirmCancel.textContent = t("cancel");
    state.confirmOk.textContent = t("resetConfirmAction");
    updateBadges();
  }
  function repaintCache() {
    if (!state) return null;
    const typed = paintCachePanel(
      state.root,
      Number(state.draft.cacheHours) || 0,
      state.draft
    );
    state.cachePercent = typed.fillPercent;
    state.search.index = null;
    updateBadges();
    return typed;
  }
  function clearCacheStatus(removed) {
    const status = removed ? t("cacheCleared", { count: removed }) : t("cacheAlreadyEmpty");
    const node = state.root.querySelector("[data-cache-status]");
    if (node) node.textContent = status;
    showToast({
      title: t("cacheClearedTitle"),
      message: status
    });
  }
  function onRootClick(event) {
    if (!state) return;
    if (event.target.closest("[data-close]")) {
      event.preventDefault();
      finish({ restore: true });
      return;
    }
    if (event.target.closest("[data-save]")) {
      event.preventDefault();
      save();
      return;
    }
    if (event.target.closest("[data-reset]")) {
      event.preventDefault();
      openConfirm();
      return;
    }
    const clearTypeBtn = event.target.closest("[data-clear-cache-type]");
    if (clearTypeBtn && state.root.contains(clearTypeBtn)) {
      const removed = clearCacheByType(clearTypeBtn.dataset.clearCacheType);
      repaintCache();
      clearCacheStatus(removed);
      return;
    }
    const clearAllBtn = event.target.closest("[data-clear-cache]");
    if (clearAllBtn && state.root.contains(clearAllBtn)) {
      const removed = clearCache();
      repaintCache();
      clearCacheStatus(removed);
      return;
    }
    const toggleBtn = event.target.closest("[data-cache-entity-toggle]");
    if (toggleBtn && state.root.contains(toggleBtn)) {
      const entity = toggleBtn.closest("[data-cache-entity]");
      if (!entity) return;
      const expanded = entity.classList.toggle("is-collapsed") === false;
      toggleBtn.setAttribute("aria-expanded", String(expanded));
      const count = entity.querySelectorAll(".lbp-cache-entry").length;
      const label = toggleBtn.querySelector(".lbp-cache-entity__toggle-label");
      if (label) {
        label.textContent = expanded ? t("cacheEntriesHide") : t("cacheEntriesShow", { count });
      }
      return;
    }
    const row = event.target.closest("[data-setting-row]");
    if (row && state.root.contains(row) && !row.classList.contains("is-disabled") && !event.target.closest(".lbp-switch, select, input, a, button")) {
      const switchBtn2 = row.querySelector("[data-setting]");
      if (switchBtn2 && !switchBtn2.disabled) {
        switchBtn2.click();
        return;
      }
    }
    const switchBtn = event.target.closest("[data-setting]");
    if (switchBtn && state.root.contains(switchBtn) && !switchBtn.disabled) {
      const key = switchBtn.dataset.setting;
      state.draft[key] = !state.draft[key];
      setSwitchOn(switchBtn, state.draft[key]);
      onDraftChange();
    }
  }
  function onRootInput(event) {
    if (!state) return;
    const target = event.target;
    if (target === state.search.input) {
      renderResults();
      return;
    }
    if (target.id === "lbp-cache-hours") {
      const raw = Number(target.value);
      state.draft.cacheHours = Number.isFinite(raw) ? raw : 0;
      repaintCache();
      previewSettings(state.draft);
      updateDirty();
    }
  }
  function onRootChange(event) {
    var _a;
    if (!state) return;
    const target = event.target;
    if (target.id === "lbp-ui-locale") {
      state.draft.uiLocale = target.value;
      flushPreview();
      relabelChrome();
      rerenderAll("#lbp-ui-locale");
      return;
    }
    if (target.id === "lbp-toast-position") {
      state.draft.toastPosition = target.value;
      onDraftChange();
      return;
    }
    if ((_a = target.matches) == null ? void 0 : _a.call(target, ".lbp-mini-card-open-mode")) {
      state.draft.fmpOpenMode = target.value;
      state.root.querySelectorAll(".lbp-mini-card-open-mode").forEach((other) => {
        if (other !== target) other.value = target.value;
      });
      onDraftChange();
      return;
    }
    if (target.id === "lbp-translate-locale") {
      state.draft.translateTargetLocale = target.value;
      onDraftChange();
      return;
    }
    if (target.id === "lbp-translate-mode") {
      state.draft.translateDisplayMode = target.value;
      onDraftChange();
      return;
    }
    if (target.id === "lbp-cache-hours") {
      const parsed = Number(target.value);
      const value = Number.isFinite(parsed) ? Math.max(0, Math.min(CACHE_HOURS_MAX, parsed)) : 0;
      target.value = String(value);
      state.draft.cacheHours = value;
      repaintCache();
      previewSettings(state.draft);
      updateDirty();
    }
  }
  function bindResizer(resizer) {
    let drag = null;
    const widthAt = (clientX) => clampDockWidth(layoutWidth() - clientX, layoutWidth());
    resizer.addEventListener("pointerdown", (event) => {
      if (!state || event.button !== 0) return;
      event.preventDefault();
      drag = { id: event.pointerId, frame: 0, pending: 0 };
      resizer.setPointerCapture(event.pointerId);
      resizer.classList.add("is-active");
      document.documentElement.classList.add("lbp-settings-resizing");
    });
    resizer.addEventListener("pointermove", (event) => {
      if (!drag || !state) return;
      drag.pending = widthAt(event.clientX);
      if (drag.frame) return;
      drag.frame = requestAnimationFrame(() => {
        if (!drag || !state) return;
        drag.frame = 0;
        state.width = drag.pending;
        syncGeometry();
        syncDockMode();
      });
    });
    const end = () => {
      if (!drag) return;
      if (drag.frame) cancelAnimationFrame(drag.frame);
      drag = null;
      resizer.classList.remove("is-active");
      document.documentElement.classList.remove("lbp-settings-resizing");
      if (state) applyWidth(state.width, { persist: true });
    };
    resizer.addEventListener("pointerup", end);
    resizer.addEventListener("pointercancel", end);
    resizer.addEventListener("lostpointercapture", end);
    resizer.addEventListener("keydown", (event) => {
      if (!state) return;
      const step = event.shiftKey ? 48 : 16;
      let width = state.width;
      if (event.key === "ArrowLeft") width += step;
      else if (event.key === "ArrowRight") width -= step;
      else if (event.key === "Home") width = DOCK_MIN;
      else if (event.key === "End") width = DOCK_MAX;
      else return;
      event.preventDefault();
      applyWidth(width, { persist: true });
    });
  }
  function onKeyDown(event) {
    if (!state) return;
    if (state.confirmOpen) {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        closeConfirm();
        return;
      }
      if (event.key === "Tab") {
        event.preventDefault();
        const next = document.activeElement === state.confirmCancel ? state.confirmOk : state.confirmCancel;
        next.focus();
      }
      return;
    }
    const target = event.target;
    const typing = target instanceof Element && Boolean(target.closest('input, textarea, select, [contenteditable="true"]'));
    const modifier = event.ctrlKey || event.metaKey;
    const shortcut = event.key === "/" && !typing && !modifier && !event.altKey || modifier && !event.altKey && event.key.toLowerCase() === "k";
    if (shortcut) {
      event.preventDefault();
      event.stopPropagation();
      state.search.input.focus();
      state.search.input.select();
      return;
    }
    if (event.key !== "Escape") return;
    event.preventDefault();
    event.stopPropagation();
    if (state.search.input.value) {
      clearSearch();
      state.search.input.focus();
    } else {
      finish({ restore: true });
    }
  }
  function onViewportResize() {
    if (viewportFrame) return;
    viewportFrame = requestAnimationFrame(() => {
      viewportFrame = 0;
      if (!state) return;
      applyWidth(state.wanted);
    });
  }
  function buildUi(active2) {
    const root = h("div", "lbp-settings-dock");
    root.id = ROOT_ID;
    const rail = h("div", "lbp-settings");
    rail.setAttribute("role", "complementary");
    rail.setAttribute("aria-labelledby", "lbp-settings-title");
    rail.tabIndex = -1;
    const tabsHtml = TABS.map((tab) => {
      const on = tab.id === active2;
      return `
      <button
        type="button"
        class="lbp-settings__tab${on ? " is-active" : ""}"
        id="lbp-tab-${tab.id}"
        data-tab="${tab.id}"
        aria-controls="lbp-panel-${tab.id}"
        ${on ? 'aria-current="true"' : ""}
        tabindex="${on ? "0" : "-1"}"
      >
        <span class="lbp-settings__tab-icon" aria-hidden="true">${iconSvg(tab.icon, 20)}</span>
        <span class="lbp-settings__tab-label">${escapeHtml(t(tab.titleKey))}</span>
      </button>
    `;
    }).join("");
    rail.innerHTML = `
    <header class="lbp-settings__header">
      <div class="lbp-settings__heading">
        <h2 class="lbp-settings__title" id="lbp-settings-title">Letterboxd Plus</h2>
        <span class="lbp-settings__ver">v${escapeHtml(SCRIPT_VERSION)}</span>
      </div>
      <div class="lbp-settings__search">
        <div class="lbp-search">
          <span class="lbp-search__icon" aria-hidden="true">${iconSvg("search", 18)}</span>
          <input
            class="lbp-search__input"
            id="lbp-settings-search"
            type="text"
            autocomplete="off"
            spellcheck="false"
            placeholder="${escapeAttr(t("searchSettings"))}"
            role="combobox"
            aria-label="${escapeAttr(t("searchSettings"))}"
            aria-autocomplete="list"
            aria-expanded="false"
            aria-keyshortcuts="/ Control+k Meta+k"
            aria-controls="lbp-settings-results"
          >
          <button
            class="lbp-search__clear"
            type="button"
            hidden
            aria-label="${escapeAttr(t("searchClear"))}"
            title="${escapeAttr(t("searchClear"))}"
          >${iconSvg("close", 16)}</button>
        </div>
      </div>
      <button
        class="lbp-settings__close"
        data-close
        type="button"
        aria-label="${escapeAttr(t("closeSettings"))}"
        title="${escapeAttr(t("closeSettings"))}"
      >${iconSvg("close", 20)}</button>
    </header>
    <div class="lbp-settings__main">
      <div class="lbp-settings__tabs" role="navigation" aria-label="${escapeAttr(t("settingsSections"))}">
        <div class="lbp-settings__tab-ink" aria-hidden="true"></div>
        ${tabsHtml}
      </div>
      <div class="lbp-settings__content">
        <div class="lbp-settings__content-head">
          <h3 class="lbp-settings__tab-title" id="lbp-settings-tab-title"></h3>
          <span class="lbp-settings__tab-badge" data-head-badge hidden></span>
        </div>
        <div class="lbp-settings__body">
          <div class="lbp-hits" id="lbp-settings-results" role="listbox" aria-label="${escapeAttr(t("searchSettings"))}" hidden></div>
          <div class="lbp-hits__empty" hidden>
            <span class="lbp-hits__empty-icon" aria-hidden="true">${iconSvg("search", 26)}</span>
            <p class="lbp-hits__empty-title" role="status">${escapeHtml(t("searchEmptyTitle"))}</p>
            <p class="lbp-hits__empty-hint">${escapeHtml(t("searchEmptyHint"))}</p>
            <button type="button" class="lbp-btn lbp-btn--tonal lbp-hits__empty-action" data-search-clear>${escapeHtml(t("searchClear"))}</button>
          </div>
          <div class="lbp-settings__panels" data-panels></div>
        </div>
        <div class="lbp-settings__actions">
          <div class="lbp-settings__status" data-status hidden title="${escapeAttr(t("previewStatusHint"))}">
            <span class="lbp-settings__status-dot" aria-hidden="true"></span>
            <span class="lbp-settings__status-text" data-status-text>${escapeHtml(t("previewStatus"))}</span>
          </div>
          <div class="lbp-settings__actions-row">
            <button type="button" class="lbp-btn lbp-btn--ghost" data-reset>${escapeHtml(t("resetDefaults"))}</button>
            <span class="lbp-settings__spacer"></span>
            <button type="button" class="lbp-btn lbp-btn--tonal" data-close>${escapeHtml(t("cancel"))}</button>
            <button type="button" class="lbp-btn lbp-btn--primary" data-save>${escapeHtml(t("saveReload"))}</button>
          </div>
        </div>
      </div>
    </div>
    <div class="lbp-confirm" data-confirm hidden>
      <div
        class="lbp-confirm__card"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="lbp-confirm-title"
        aria-describedby="lbp-confirm-desc"
      >
        <h3 id="lbp-confirm-title">${escapeHtml(t("resetConfirmTitle"))}</h3>
        <p id="lbp-confirm-desc">${escapeHtml(t("resetConfirmMessage"))}</p>
        <div class="lbp-confirm__actions">
          <button type="button" class="lbp-btn lbp-btn--tonal" data-confirm-cancel>${escapeHtml(t("cancel"))}</button>
          <button type="button" class="lbp-btn lbp-btn--danger" data-confirm-ok>${escapeHtml(t("resetConfirmAction"))}</button>
        </div>
      </div>
    </div>
  `;
    const resizer = h("div", "lbp-settings__resizer");
    resizer.tabIndex = 0;
    resizer.setAttribute("role", "separator");
    resizer.setAttribute("aria-orientation", "vertical");
    resizer.setAttribute("aria-label", t("resizeSettings"));
    resizer.title = t("resizeSettings");
    resizer.setAttribute("aria-valuemin", String(DOCK_MIN));
    resizer.setAttribute("aria-valuemax", String(DOCK_MAX));
    root.append(rail, resizer);
    const searchInput = rail.querySelector(".lbp-search__input");
    const search = {
      input: searchInput,
      clear: rail.querySelector(".lbp-search__clear"),
      results: rail.querySelector("#lbp-settings-results"),
      empty: rail.querySelector(".lbp-hits__empty"),
      emptyAction: rail.querySelector("[data-search-clear]"),
      index: null,
      found: [],
      active: -1
    };
    const ink = rail.querySelector(".lbp-settings__tab-ink");
    ink.style.transition = "none";
    return {
      root,
      rail,
      strip: rail.querySelector(".lbp-settings__tabs"),
      ink,
      body: rail.querySelector(".lbp-settings__body"),
      panels: rail.querySelector("[data-panels]"),
      tabTitle: rail.querySelector(".lbp-settings__tab-title"),
      tabBadge: rail.querySelector("[data-head-badge]"),
      status: rail.querySelector("[data-status]"),
      statusText: rail.querySelector("[data-status-text]"),
      reset: rail.querySelector("[data-reset]"),
      cancel: rail.querySelector(".lbp-settings__actions [data-close]"),
      save: rail.querySelector("[data-save]"),
      close: rail.querySelector(".lbp-settings__close"),
      resizer,
      confirm: rail.querySelector("[data-confirm]"),
      confirmTitle: rail.querySelector("#lbp-confirm-title"),
      confirmDesc: rail.querySelector("#lbp-confirm-desc"),
      confirmCancel: rail.querySelector("[data-confirm-cancel]"),
      confirmOk: rail.querySelector("[data-confirm-ok]"),
      search
    };
  }
  function bindPanelEvents(ui) {
    const { root, strip, resizer, confirm, search } = ui;
    root.addEventListener("click", onRootClick);
    root.addEventListener("input", onRootInput);
    root.addEventListener("change", onRootChange);
    root.addEventListener("pointerover", (event) => {
      if (!state) return;
      const entry = previewEntryFor(event.target, root);
      if (entry) activatePreviewSpotlight(entry);
    });
    root.addEventListener("pointerout", (event) => {
      if (!state) return;
      if (previewEntryFor(event.relatedTarget, root)) return;
      clearPreviewSpotlight();
    });
    root.addEventListener("focusin", (event) => {
      if (!state) return;
      const entry = previewEntryFor(event.target, root);
      if (entry) activatePreviewSpotlight(entry);
    });
    root.addEventListener("focusout", (event) => {
      if (!state) return;
      if (previewEntryFor(event.relatedTarget, root)) return;
      if (previewSpotlightKey) clearPreviewSpotlight();
      else endSpotlight();
    });
    strip.addEventListener("click", (event) => {
      if (!state) return;
      const button = event.target.closest("[data-tab]");
      if (!button) return;
      clearSearch();
      activateTab(button.dataset.tab);
    });
    strip.addEventListener("keydown", (event) => {
      if (!state) return;
      const buttons = [...strip.querySelectorAll("[data-tab]")];
      const current = event.target.closest("[data-tab]");
      const index = buttons.indexOf(current);
      if (index < 0) return;
      let next = index;
      if (event.key === "ArrowDown" || event.key === "ArrowRight") {
        next = (index + 1) % buttons.length;
      } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
        next = (index - 1 + buttons.length) % buttons.length;
      } else if (event.key === "Home") {
        next = 0;
      } else if (event.key === "End") {
        next = buttons.length - 1;
      } else {
        return;
      }
      event.preventDefault();
      clearSearch();
      activateTab(buttons[next].dataset.tab);
      buttons[next].focus({ preventScroll: true });
    });
    search.input.addEventListener("keydown", (event) => {
      if (!state) return;
      if (event.key === "ArrowDown") {
        if (!state.search.found.length) return;
        setActiveResult(state.search.active + 1);
        event.preventDefault();
      } else if (event.key === "ArrowUp") {
        if (!state.search.found.length) return;
        setActiveResult(state.search.active - 1);
        event.preventDefault();
      } else if (event.key === "Enter") {
        const entry = state.search.found[state.search.active];
        if (entry) {
          event.preventDefault();
          jumpTo(entry);
        }
      }
    });
    search.clear.addEventListener("click", () => {
      clearSearch();
      search.input.focus();
    });
    search.emptyAction.addEventListener("click", () => {
      clearSearch();
      search.input.focus();
    });
    confirm.addEventListener("click", (event) => {
      event.stopPropagation();
      if (!state) return;
      if (event.target === confirm) closeConfirm();
    });
    ui.confirmCancel.addEventListener("click", (event) => {
      event.stopPropagation();
      closeConfirm();
    });
    ui.confirmOk.addEventListener("click", (event) => {
      event.stopPropagation();
      closeConfirm({ restoreFocus: false });
      resetToDefaults();
    });
    bindResizer(resizer);
  }
  function openSettings(tabId) {
    var _a, _b;
    const wantedTab = typeof tabId === "string" ? tabId : "";
    if (state) {
      if (TABS.some((tab) => tab.id === wantedTab)) {
        clearSearch();
        activateTab(wantedTab);
        (_a = state.strip.querySelector(`[data-tab="${wantedTab}"]`)) == null ? void 0 : _a.focus();
      }
      return;
    }
    cancelClosing();
    const stored = loadUiState();
    const active2 = TABS.some((tab) => tab.id === wantedTab) ? wantedTab : TABS.some((tab) => tab.id === stored.tab) ? stored.tab : TABS[0].id;
    saveUiState({ tab: active2 });
    clearPreviewSettings();
    const baseline = loadStoredSettings();
    const draft = cloneSettings(baseline);
    const cacheTyped = getCacheStatsByType(draft.cacheHours);
    const wantedWidth = (_b = stored.width) != null ? _b : DOCK_DEFAULT;
    const width = clampDockWidth(wantedWidth, layoutWidth());
    previousFocus = document.activeElement;
    const ui = buildUi(active2);
    state = {
      ...ui,
      draft,
      baseline,
      saving: false,
      active: active2,
      wanted: wantedWidth,
      width,
      compact: false,
      full: false,
      inkKey: null,
      entered: /* @__PURE__ */ new Set(),
      cachePercent: cacheTyped.fillPercent,
      confirmOpen: false
    };
    bindPanelEvents(ui);
    renderPanels();
    syncAll();
    document.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("resize", onViewportResize);
    (document.body || document.documentElement).appendChild(ui.root);
    syncGeometry();
    syncDockMode();
    setVar("--lbp-settings-dock", "0px");
    activateTab(active2);
    updateBadges();
    updateDirty();
    requestAnimationFrame(() => {
      if (!state) return;
      state.root.classList.add("is-open");
      setVar("--lbp-settings-dock", `${dockOffset(state.width, layoutWidth())}px`);
      state.ink.style.transition = "";
    });
    ui.rail.focus({ preventScroll: true });
  }
  const NAV_ID = "lbp-nav-settings";
  function ensureSettingsButton() {
    if (document.getElementById(NAV_ID)) return;
    const accountMenu = document.querySelector(".main-nav .nav-account > .subnav");
    if (!accountMenu) return;
    const item = document.createElement("li");
    item.id = NAV_ID;
    item.className = "lbp-nav-settings";
    item.innerHTML = `<a href="#" title="${t("openSettingsTitle")}">Letterboxd Plus</a>`;
    item.querySelector("a").addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      openSettings();
    });
    const profileItem = accountMenu.querySelector(":scope > li");
    if (profileItem) {
      profileItem.after(item);
      return;
    }
    accountMenu.prepend(item);
  }
  const pageFeatures = [
    { scan: () => ensureSettingsButton() },
    { scan: (settings2) => ensureEnhancedCast(settings2) },
    { scan: (settings2) => ensureEnhancedCrew(settings2) },
    { scan: (settings2) => scheduleFilmMiniProfiles(settings2) },
    { scan: (settings2) => scheduleUserMiniProfiles(settings2) },
    { scan: (settings2) => schedulePersonMiniProfiles(settings2) },
    { scan: (settings2) => void ensureFilmRating(settings2) },
    { scan: (settings2) => void ensureMetacriticRating(settings2) },
    { scan: () => ensureAverageRating() },
    { scan: (settings2) => syncTranslateUi(settings2) }
  ];
  const IGNORE_MUTATION_SELECTOR = "#lbp-film-mini-profile, .lbp-fmp, #lbp-user-mini-profile, .lbp-ump, #lbp-person-mini-profile, .lbp-pmp, .lbp-settings-dock, .lbp-toast-host, .lbp-translate-btn, .lbp-translate-result, .lbp-translate-desc-slot, .lbp-translate-review-slot";
  let scanTimer = 0;
  function shouldIgnoreMutation(mutation) {
    const nodes = [
      mutation.target,
      ...mutation.addedNodes,
      ...mutation.removedNodes
    ];
    return nodes.some((node) => {
      var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k, _l, _m;
      if (!node || node.nodeType !== 1) {
        return (_b = (_a = node == null ? void 0 : node.parentElement) == null ? void 0 : _a.closest) == null ? void 0 : _b.call(_a, IGNORE_MUTATION_SELECTOR);
      }
      return Boolean(
        ((_c = node.closest) == null ? void 0 : _c.call(node, IGNORE_MUTATION_SELECTOR)) || node.id === "lbp-film-mini-profile" || node.id === "lbp-user-mini-profile" || node.id === "lbp-person-mini-profile" || ((_d = node.classList) == null ? void 0 : _d.contains("lbp-fmp")) || ((_e = node.classList) == null ? void 0 : _e.contains("lbp-ump")) || ((_f = node.classList) == null ? void 0 : _f.contains("lbp-pmp")) || ((_g = node.classList) == null ? void 0 : _g.contains("lbp-settings-dock")) || ((_h = node.classList) == null ? void 0 : _h.contains("lbp-toast-host")) || ((_i = node.classList) == null ? void 0 : _i.contains("lbp-toast")) || ((_j = node.classList) == null ? void 0 : _j.contains("lbp-translate-btn")) || ((_k = node.classList) == null ? void 0 : _k.contains("lbp-translate-result")) || ((_l = node.classList) == null ? void 0 : _l.contains("lbp-translate-desc-slot")) || ((_m = node.classList) == null ? void 0 : _m.contains("lbp-translate-review-slot"))
      );
    });
  }
  function scanPage() {
    const settings2 = loadSettings();
    configureLocale(settings2.uiLocale);
    for (const feature of pageFeatures) {
      feature.scan(settings2);
    }
  }
  function scheduleScan(mutations) {
    if (Array.isArray(mutations) && mutations.length > 0 && mutations.every(shouldIgnoreMutation)) {
      return;
    }
    window.clearTimeout(scanTimer);
    scanTimer = window.setTimeout(scanPage, 180);
  }
  function init() {
    if (document.documentElement.hasAttribute(ROOT_ATTR)) return;
    document.documentElement.setAttribute(ROOT_ATTR, "1");
    const settings2 = loadSettings();
    configureLocale(settings2.uiLocale);
    configureToastPosition(settings2.toastPosition);
    flushQueuedToasts();
    if (typeof _GM_registerMenuCommand === "function") {
      _GM_registerMenuCommand(t("menuSettings"), openSettings);
    }
    scanPage();
    new MutationObserver(scheduleScan).observe(document.body, {
      childList: true,
      subtree: true
    });
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }

})();