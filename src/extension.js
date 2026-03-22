const vscode = require('vscode')
const { extractAndFormat } = require('./formatter')

function activate(context) {
  const cmd = vscode.commands.registerCommand('json-formatter.extractAndFormat', async () => {
    const editor = vscode.window.activeTextEditor
    if (!editor) return
    const doc = editor.document
    const sel = editor.selection
    const range = sel && !sel.isEmpty ? new vscode.Range(sel.start, sel.end) : new vscode.Range(0, 0, doc.lineCount, 0)
    const text = doc.getText(range)
    const output = extractAndFormat(text)
    const content = output || ''
    const newDoc = await vscode.workspace.openTextDocument({ content, language: 'json' })
    await vscode.window.showTextDocument(newDoc, { preview: false })
  })
  context.subscriptions.push(cmd)
}

function deactivate() {}

module.exports = {
  activate,
  deactivate
}
