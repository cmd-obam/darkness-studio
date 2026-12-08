export const NAME_TOKEN = '{{name}}'

export function containsNameToken(template: string): boolean {
  return template.includes(NAME_TOKEN)
}

export function isPromptRegistered(template: string): boolean {
  return template.trim().length > 0
}

export function renderPromptTemplate(template: string, name: string): string {
  return template.replaceAll(NAME_TOKEN, name.trim())
}

export function promptCharacterCount(text: string): number {
  return [...text].length
}
