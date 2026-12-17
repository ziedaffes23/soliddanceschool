// Wire the recovery module into the existing Cloudflare school bundle.
// Abort if a new bundle changes an integration point.
export function integrateRecovery(source) {
  function replaceOnce(before, after) {
    if (source.split(before).length !== 2) throw Error('Unexpected school Worker version')
    source = source.replace(before, () => after)
  }
  replaceOnce('module.exports.handle = handle;', `module.exports.handle = handle;
    module.exports.recovery = {
      getData, supabase, withLock, passwordProblem, hashPassword, verifyPassword,
      random: () => crypto.randomBytes(32).toString("base64url"),
      digest: value => crypto.createHash("sha256").update(value).digest("hex")
    };`)
  replaceOnce('sub: user.id, username: user.username, role: user.role, mc:',
    'sub: user.id, version: user.sessionVersion, username: user.username, role: user.role, mc:')
  replaceOnce('if (!account || account.active === false) {',
    'if (!account || account.active === false || account.sessionVersion !== session.version) {')
  replaceOnce('if (!u || u.active === false) return json(res, 200, { ok: true, user: null });',
    'if (!u || u.active === false || u.sessionVersion !== s.version) return json(res, 200, { ok: true, user: null });')
  replaceOnce('if (pathname === "/api" || pathname.startsWith("/api/"))',
    `if (pathname.startsWith("/api/password-reset/")) return routeRecovery(request, env2);
    if (pathname === "/api" || pathname.startsWith("/api/"))`)
  replaceOnce(`constructor(state) {
    this.state = state;
  }
  async fetch() {
    return new Response("legacy", { status: 410 });
  }`, `constructor(state, env) {
    this.state = state;
    this.env = env;
    this.queue = Promise.resolve();
  }
  async fetch(request) {
    if (!new URL(request.url).pathname.startsWith("/api/password-reset/")) {
      return new Response("legacy", { status: 410 });
    }
    const core = await loadCore(this.env);
    const run = () => recover(request, this.state.storage, this.env.RESET_MAIL, core.recovery);
    const result = this.queue.then(run, run);
    this.queue = result.then(() => {}, () => {});
    return result;
  }`)
  return 'import {recover, routeRecovery} from "./recovery.mjs";\n' + source
}
