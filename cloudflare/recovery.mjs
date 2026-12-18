// The singleton Durable Object serializes recovery across all Cloudflare locations.
const recipient = 'solid.dance.school.sfax@gmail.com'
const lifetime = 15 * 60 * 1000

function result(status) {
  return Response.json({ok: status === 200}, {
    status, headers: {'Cache-Control': 'private, no-store'}
  })
}

function owner(data) {
  return data._adminUsers?.find(user => user.role === 'admin' &&
    user.active !== false && user.username.toLowerCase() === 'admin')
}

function email(token) {
  const url = 'https://soliddance.com/admin/login#reset=' + token
  const subject = 'Réinitialisation du mot de passe · Solid Dance School'
  const intro = 'Une demande de réinitialisation du mot de passe du compte admin a été reçue.'
  const footer = 'Ce lien est valable 15 minutes et utilisable une seule fois. Si vous n’avez pas fait cette demande, ignorez cet e-mail.'
  return {
    to: recipient,
    from: 'admin@access.soliddance.com',
    subject,
    text: [intro, url, footer].join('\n\n'),
    html: `<div style="background:#f2f3ed;padding:24px;font:16px/1.5 Arial,sans-serif;color:#171914">
      <div style="max-width:520px;margin:auto;background:white;border-radius:18px;overflow:hidden">
        <div style="background:#121212;color:#cdff46;padding:20px 26px;font-weight:bold">SOLID DANCE SCHOOL</div>
        <div style="padding:26px"><h2 style="margin-top:0">Accès à l’administration</h2>
          <p>${intro}</p><p style="margin:26px 0"><a href="${url}" style="display:inline-block;background:#cdff46;color:#111;text-decoration:none;font-weight:bold;border-radius:10px;padding:14px 18px">Choisir un mot de passe →</a></p>
          <p style="font-size:14px;color:#565951">${footer}</p>
        </div>
      </div>
    </div>`
  }
}

async function issue(storage, mailer, core) {
  const now = Date.now()
  const recent = (await storage.get('requests') || []).filter(t => now - t < 3600000)
  if (recent.length >= 4 || now - recent.at(-1) < 90000) return result(429)
  await storage.put('requests', [...recent, now])
  const user = owner(await core.getData())
  if (!user) return result(503)
  const token = core.random()
  const key = 'link:' + core.digest(token)
  await storage.put(key, {
    expires: now + lifetime, id: user.id, version: core.digest(user.passwordHash)
  })
  try {
    await mailer.send(email(token))
  } catch {
    await storage.delete(key)
    return result(503)
  }
  return result(200)
}

async function redeem(storage, core, body) {
  const {token, newPassword} = body
  if (typeof token !== 'string' || !/^[\w-]{43}$/.test(token)) return result(400)
  const key = 'link:' + core.digest(token)
  const challenge = await storage.get(key)
  if (!challenge || challenge.expires <= Date.now()) return result(410)
  if (typeof newPassword !== 'string' || newPassword.length > 128 || core.passwordProblem(newPassword)) return result(422)
  return core.withLock(async () => {
    const rows = await core.supabase('/rest/v1/site_data?id=eq.default&select=data,updated_at')
    const row = rows[0]
    const user = row && owner(row.data)
    if (!user || user.id !== challenge.id || core.digest(user.passwordHash) !== challenge.version) return result(410)
    if (core.verifyPassword(newPassword, user.passwordHash)) return result(422)
    user.passwordHash = core.hashPassword(newPassword)
    user.mustChange = false
    user.sessionVersion = core.random()
    user.updatedAt = new Date().toISOString()
    row.data._rev = (Number(row.data._rev) || 0) + 1
    // Reject concurrent changes instead of replacing newer school records.
    const condition = row.updated_at ? 'eq.' + encodeURIComponent(row.updated_at) : 'is.null'
    const changed = await core.supabase('/rest/v1/site_data?id=eq.default&select=id&updated_at=' + condition, {
      method: 'PATCH', headers: {Prefer: 'return=representation'},
      body: JSON.stringify({data: row.data, updated_at: user.updatedAt})
    })
    if (changed.length !== 1) return result(409)
    await storage.delete(key)
    return result(200)
  })
}

export async function recover(request, storage, mailer, core) {
  try {
    const path = new URL(request.url).pathname
    if (path === '/api/password-reset/request') {
      const stale = await storage.list({prefix:'link:'})
      for (const [key, value] of stale) {
        if (value.expires <= Date.now()) await storage.delete(key)
      }
      return await issue(storage, mailer, core)
    }
    if (path !== '/api/password-reset/confirm') return result(404)
    const body = await request.json().catch(() => null)
    if (!body) return result(400)
    return await redeem(storage, core, body)
  } catch {
    return result(503)
  }
}

export function routeRecovery(request, env) {
  if (request.method !== 'POST' || request.headers.get('Origin') !== 'https://soliddance.com') return result(403)
  if (!request.headers.get('Content-Type')?.startsWith('application/json')) return result(415)
  if (Number(request.headers.get('Content-Length') || Infinity) > 2048) return result(413)
  const store = env.SOLID_DATA_STORE
  return store.get(store.idFromName('admin-recovery')).fetch(request)
}
