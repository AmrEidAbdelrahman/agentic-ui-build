"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _interopRequireWildcard(obj) { if (obj && obj.__esModule) { return obj; } else { var newObj = {}; if (obj != null) { for (var key in obj) { if (Object.prototype.hasOwnProperty.call(obj, key)) { newObj[key] = obj[key]; } } } newObj.default = obj; return newObj; } } function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } } async function _asyncNullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return await rhsFn(); } }




var _chunkM4LOQJLZcjs = require('./chunk-M4LOQJLZ.cjs');



var _chunk4ML3EV64cjs = require('./chunk-4ML3EV64.cjs');

// src/vite.ts
var _fs = require('fs');
var _path = require('path');
function agenticSource(options = {}) {
  let root = options.root;
  return {
    name: "agentic-ui:source",
    enforce: "pre",
    apply: (_config, env) => options.enabled !== false && (options.dev === true || env.command === "build"),
    configResolved(config) {
      root ??= config.root;
    },
    transform(code, id) {
      if (!_chunk4ML3EV64cjs.shouldTransform.call(void 0, id, options)) return null;
      return _chunk4ML3EV64cjs.transformSource.call(void 0, code, id, { ...options, root });
    }
  };
}
var vite_default = agenticSource;
var CONFIG_FILES = ["agentic-ui.config.ts", "agentic-ui.config.mts", "agentic-ui.config.js", "agentic-ui.config.mjs", "agentic-ui.config.cjs"];
async function loadConfigFile(root) {
  const file = CONFIG_FILES.map((f) => _path.join.call(void 0, root, f)).find((f) => _fs.existsSync.call(void 0, f));
  if (!file) return void 0;
  const vite = await Promise.resolve().then(() => _interopRequireWildcard(require("vite")));
  if (typeof vite.runnerImport !== "function") {
    throw new Error(`Agentic UI: this Vite can't load ${_path.basename.call(void 0, file)} by itself (that needs Vite 6.1 or later). Pass it in: agenticUI({ config }) with \`import config from './${_path.basename.call(void 0, file)}'\`.`);
  }
  const { module } = await vite.runnerImport(file, { root, configFile: false, logLevel: "silent" });
  if (!module.default) throw new Error(`Agentic UI: ${_path.basename.call(void 0, file)} has no default export. Export the config: export default defineConfig({ ... }).`);
  return module.default;
}
function agenticUI(options = {}) {
  let resolved;
  let source = null;
  let command = "serve";
  return {
    name: "agentic-ui",
    enforce: "pre",
    async config(user, env) {
      command = env.command;
      const root = _path.resolve.call(void 0, _nullishCoalesce(user.root, () => ( process.cwd())));
      const envDir = typeof user.envDir === "string" ? _path.resolve.call(void 0, root, user.envDir) : root;
      const { loadEnv } = await Promise.resolve().then(() => _interopRequireWildcard(require("vite")));
      const vars = { ...loadEnv(env.mode, envDir, ""), ...process.env };
      const config = await _asyncNullishCoalesce(options.config, async () => ( await loadConfigFile(root)));
      resolved = _chunkM4LOQJLZcjs.resolveForBuild.call(void 0, { ...options, config }, vars, env.mode);
      return { define: { [_chunkM4LOQJLZcjs.DEFINE_NAME]: JSON.stringify(_chunkM4LOQJLZcjs.defineValue.call(void 0, resolved)) } };
    },
    configResolved(config) {
      const s = resolved ? _chunkM4LOQJLZcjs.sourceOptions.call(void 0, options, resolved) : null;
      source = s && (s.dev === true || command === "build") ? { ...s, root: _nullishCoalesce(s.root, () => ( config.root)) } : null;
    },
    transform(code, id) {
      if (!source || !_chunk4ML3EV64cjs.shouldTransform.call(void 0, id, source)) return null;
      return _chunk4ML3EV64cjs.transformSource.call(void 0, code, id, source);
    }
  };
}






exports.agenticSource = agenticSource; exports.vite_default = vite_default; exports.CONFIG_FILES = CONFIG_FILES; exports.agenticUI = agenticUI;
