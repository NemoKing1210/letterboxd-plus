import { defineConfig } from 'vite';
import monkey from 'vite-plugin-monkey';
import pkg from './package.json' with { type: 'json' };

const RAW_BASE =
  'https://raw.githubusercontent.com/NemoKing1210/letterboxd-plus/main';

const METADATA = {
  name: {
    '': 'Letterboxd Plus',
    ru: 'Letterboxd Plus',
    es: 'Letterboxd Plus',
    'pt-BR': 'Letterboxd Plus',
    de: 'Letterboxd Plus',
    fr: 'Letterboxd Plus',
    'zh-CN': 'Letterboxd Plus',
  },
  namespace: 'https://github.com/NemoKing1210/letterboxd-plus',
  version: pkg.version,
  description: {
    '': 'Adds external ratings, film hover mini-cards, and enhanced cast to Letterboxd',
    ru: 'Добавляет в Letterboxd внешние рейтинги, мини-карточки фильмов и карточки актёров',
    es: 'Añade valoraciones externas, mini tarjetas de películas y fichas del reparto a Letterboxd',
    'pt-BR':
      'Adiciona avaliações externas, mini cartões de filmes e cartões do elenco ao Letterboxd',
    de: 'Ergänzt Letterboxd um externe Wertungen, Film-Minikarten und Besetzungskarten',
    fr: 'Ajoute des notes externes, des mini-cartes de films et des fiches de distribution à Letterboxd',
    'zh-CN': '为 Letterboxd 添加外部评分、影片迷你卡片和增强演员卡片',
  },
  author: 'NemoKing1210',
  tag: ['letterboxd', 'movies', 'ratings'],
  homepageURL: 'https://github.com/NemoKing1210/letterboxd-plus',
  supportURL: 'https://github.com/NemoKing1210/letterboxd-plus/issues',
  license: 'MIT',
  icon: `${RAW_BASE}/site/src/assets/favicon.svg`,
  match: ['https://letterboxd.com/*', 'https://www.letterboxd.com/*'],
  connect: [
    'www.rottentomatoes.com',
    'rottentomatoes.com',
    'backend.metacritic.com',
    'translate.googleapis.com',
  ],
  'run-at': 'document-idle',
  noframes: true,
};

/**
 * Serialize CSS to a readable JS expression: one string chunk per line keeps
 * the readable userscript free of a single huge CSS line while preserving the
 * exact CSS text passed to GM_addStyle.
 */
function readableCssExpression(css) {
  const lines = css.split('\n');
  const chunks = [];
  for (let index = 0; index < lines.length; index += 1) {
    const suffix = index < lines.length - 1 ? '\n' : '';
    const line = lines[index] + suffix;
    const maxChunk = 1000;
    for (let offset = 0; offset < line.length; offset += maxChunk) {
      chunks.push(JSON.stringify(line.slice(offset, offset + maxChunk)));
    }
  }
  if (!chunks.length) return '""';
  return `[\n${chunks.map((chunk) => `  ${chunk}`).join(',\n')}\n].join("")`;
}

function readableCssSideEffects(css) {
  return `;(function (css) {
  if (typeof GM_addStyle == "function") {
    GM_addStyle(css);
    return;
  }
  const style = document.createElement("style");
  style.textContent = css;
  document.head.append(style);
})(
${readableCssExpression(css)}
);`;
}

export default defineConfig(({ mode }) => {
  const minified = mode === 'min';
  const fileName = minified
    ? 'letterboxd-plus.user.min.js'
    : 'letterboxd-plus.user.js';
  const artifactUrl = `${RAW_BASE}/${fileName}`;

  return {
    build: {
      outDir: 'dist',
      emptyOutDir: !minified,
      minify: minified ? 'terser' : false,
      cssMinify: minified,
      ...(minified
        ? {
            terserOptions: {
              compress: { passes: 2, pure_getters: true },
              mangle: true,
              format: { comments: false },
            },
          }
        : {}),
      target: 'es2018',
      reportCompressedSize: true,
    },
    esbuild: {
      legalComments: 'none',
    },
    plugins: [
      monkey({
        entry: 'src/main.js',
        userscript: {
          ...METADATA,
          updateURL: artifactUrl,
          downloadURL: artifactUrl,
        },
        server: { prefix: 'dev:' },
        build: {
          fileName,
          metaFileName: minified ? false : true,
          ...(minified ? {} : { cssSideEffects: readableCssSideEffects }),
        },
      }),
    ],
  };
});
