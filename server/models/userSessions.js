/* global WIKI */

const SESSION_TTL_MS = 24 * 60 * 60 * 1000

function isDuplicateKeyError(err) {
  const values = [String(err.code || ''), String(err.errno || '')]
  return values.some(value => ['23505', 'ER_DUP_ENTRY', 'SQLITE_CONSTRAINT', 'SQLITE_CONSTRAINT_PRIMARYKEY', '2601', '2627'].includes(value))
}

module.exports = class UserSession {
  static get tableName() { return 'userSessions' }

  static async claim(userId, sid) {
    const now = new Date().toISOString()
    const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString()
    const updated = await WIKI.models.knex('userSessions')
      .where({ userId }).andWhere('expiresAt', '<=', now)
      .update({ sid, expiresAt, updatedAt: now })
    if (updated > 0) return true
    try {
      await WIKI.models.knex('userSessions').insert({ userId, sid, expiresAt, createdAt: now, updatedAt: now })
      return true
    } catch (err) {
      if (isDuplicateKeyError(err)) return false
      throw err
    }
  }

  static async isActive(userId, sid) {
    const now = new Date().toISOString()
    const row = await WIKI.models.knex('userSessions').select('userId')
      .where({ userId, sid }).andWhere('expiresAt', '>', now).first()
    return Boolean(row)
  }

  static async renew(userId, sid) {
    const now = new Date().toISOString()
    const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString()
    const updated = await WIKI.models.knex('userSessions')
      .where({ userId, sid }).andWhere('expiresAt', '>', now)
      .update({ expiresAt, updatedAt: now })
    return updated > 0
  }

  static async deleteBySid(userId, sid) {
    return WIKI.models.knex('userSessions').where({ userId, sid }).delete()
  }

  static async releaseUser(userId) {
    return (await WIKI.models.knex('userSessions').where({ userId }).delete()) > 0
  }
}
