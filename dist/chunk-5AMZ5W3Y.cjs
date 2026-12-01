"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _interopRequireWildcard(obj) { if (obj && obj.__esModule) { return obj; } else { var newObj = {}; if (obj != null) { for (var key in obj) { if (Object.prototype.hasOwnProperty.call(obj, key)) { newObj[key] = obj[key]; } } } newObj.default = obj; return newObj; } } function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } }




var _chunk3VETTWJOcjs = require('./chunk-3VETTWJO.cjs');



var _chunk4ML3EV64cjs = require('./chunk-4ML3EV64.cjs');

// src/vite.ts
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
      resolved = _chunk3VETTWJOcjs.resolveForBuild.call(void 0, options, vars, env.mode);
      return { define: { [_chunk3VETTWJOcjs.DEFINE_NAME]: JSON.stringify(_chunk3VETTWJOcjs.defineValue.call(void 0, resolved)) } };
    },
    configResolved(config) {
      const s = resolved ? _chunk3VETTWJOcjs.sourceOptions.call(void 0, options, resolved) : null;
      source = s && (s.dev === true || command === "build") ? { ...s, root: _nullishCoalesce(s.root, () => ( config.root)) } : null;
    },
    transform(code, id) {
      if (!source || !_chunk4ML3EV64cjs.shouldTransform.call(void 0, id, source)) return null;
      return _chunk4ML3EV64cjs.transformSource.call(void 0, code, id, source);
    }
  };
}





exports.agenticSource = agenticSource; exports.vite_default = vite_default; exports.agenticUI = agenticUI;
