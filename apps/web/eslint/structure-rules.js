const COMPONENT_NAME = /^[A-Z][A-Za-z0-9]*$/
const CONSTANT_NAME = /^[A-Z][A-Z0-9_]*$/

function unwrap(statement) {
  const isExport = statement.type === 'ExportNamedDeclaration' || statement.type === 'ExportDefaultDeclaration'
  return isExport ? statement.declaration : statement
}

function isPropsType(node) {
  return node.id.name.endsWith('Props')
}

function isTypeDeclaration(node) {
  return node.type === 'TSInterfaceDeclaration' || node.type === 'TSTypeAliasDeclaration'
}

function isFunctionValue(node) {
  return node?.type === 'ArrowFunctionExpression' || node?.type === 'FunctionExpression'
}

function checkVariable(context, declarator, components) {
  const name = declarator.id.name ?? ''
  if (COMPONENT_NAME.test(name) && isFunctionValue(declarator.init)) return components.push(declarator)
  if (CONSTANT_NAME.test(name)) return
  context.report({ node: declarator, message: `Move "${name}" out of this file: helpers go to lib/ and hooks to hooks/.` })
}

function checkStatement(context, node, components) {
  if (!node) return
  if (node.type === 'FunctionDeclaration' && COMPONENT_NAME.test(node.id?.name ?? '')) return components.push(node)
  if (node.type === 'FunctionDeclaration') {
    return context.report({ node, message: `Move "${node.id.name}" out of this file: helpers go to lib/ and hooks to hooks/.` })
  }
  if (node.type === 'VariableDeclaration') return node.declarations.forEach((declarator) => checkVariable(context, declarator, components))
  if (isTypeDeclaration(node) && !isPropsType(node)) {
    context.report({ node, message: `Move the type "${node.id.name}" to the types/ folder of the module.` })
  }
}

const oneComponentPerFile = {
  meta: { type: 'suggestion', schema: [] },
  create(context) {
    return {
      Program(program) {
        const components = []
        program.body.forEach((statement) => checkStatement(context, unwrap(statement), components))
        components.slice(1).forEach((node) => context.report({ node, message: 'Keep one component per file.' }))
      },
    }
  },
}

const typesInTypesFolder = {
  meta: { type: 'suggestion', schema: [] },
  create(context) {
    return {
      Program(program) {
        program.body
          .map(unwrap)
          .filter((node) => node && isTypeDeclaration(node))
          .forEach((node) => context.report({ node, message: `Move the type "${node.id.name}" to the types/ folder of the module.` }))
      },
    }
  },
}

export const structureRules = {
  rules: { 'one-component-per-file': oneComponentPerFile, 'types-in-types-folder': typesInTypesFolder },
}
