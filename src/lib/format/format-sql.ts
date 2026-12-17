export async function formatSql(input: string) {
  const { formatDialect, sql } = await import('sql-formatter')
  return formatDialect(input, {
    dialect: sql,
    paramTypes: { positional: true, numbered: ['$'], named: [':'] }
  })
}
