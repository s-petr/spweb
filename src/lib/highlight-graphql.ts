export default function graphql(hljs: any) {
  return {
    name: 'GraphQL',
    aliases: ['gql'],
    case_insensitive: true,
    disableAutodetect: false,
    keywords: {
      keyword: [
        'query',
        'mutation',
        'subscription',
        'type',
        'input',
        'schema',
        'directive',
        'interface',
        'union',
        'scalar',
        'fragment',
        'enum',
        'on'
      ],
      literal: ['true', 'false', 'null']
    },
    contains: [
      hljs.HASH_COMMENT_MODE,
      hljs.QUOTE_STRING_MODE,
      hljs.NUMBER_MODE,
      {
        className: 'punctuation',
        match: /[.]{3}/,
        relevance: 0
      },
      {
        className: 'punctuation',
        begin: /[\!\(\)\:\=\[\]\{\|\}]{1}/,
        relevance: 0
      },
      {
        className: 'variable',
        begin: /\$/,
        end: /\W/,
        excludeEnd: true,
        relevance: 0
      },
      {
        className: 'meta',
        match: /@\w+/,
        excludeEnd: true
      },
      {
        className: 'symbol',
        begin: /[_A-Za-z][_0-9A-Za-z]*(?=\s*:)/,
        relevance: 0
      }
    ],
    illegal: [/[;<']/, /BEGIN/]
  }
}
