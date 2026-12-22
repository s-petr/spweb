import { stripLeadingSqlComments } from '../detect/detect-sql.ts'

const statementStart =
  /^(?:select\*|(?:select|with|insert|update|delete|merge|replace|create|alter|drop|truncate|explain|describe|show|use|grant|revoke|call|declare|begin|start\s+transaction|commit|rollback|savepoint|set)(?=\s|;|$))/i
const clauseStart =
  /^(?:from|where|join|(?:left|right|full|inner|cross)\s+join|group\s+by|having|order\s+by|limit|offset|union|values|returning)(?=\s|\()/i

export async function formatSql(input: string) {
  const start = stripLeadingSqlComments(input)
  if (!statementStart.test(start) && !clauseStart.test(start))
    throw new Error('Not valid SQL')

  const { formatDialect, sql } = await import('sql-formatter')
  return formatDialect(input, {
    dialect: sql,
    paramTypes: { positional: true, numbered: ['$'], named: [':'] }
  })
}
