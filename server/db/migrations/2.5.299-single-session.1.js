exports.up = async knex => {
  await knex.schema.createTable('userSessions', table => {
    table.integer('userId').unsigned().notNullable().primary()
      .references('id').inTable('users').onDelete('CASCADE')
    table.string('sid', 64).notNullable().unique()
    table.timestamp('expiresAt').notNullable().index()
    table.timestamp('createdAt').notNullable()
    table.timestamp('updatedAt').notNullable()
  })
}

exports.down = async knex => {
  await knex.schema.dropTableIfExists('userSessions')
}
