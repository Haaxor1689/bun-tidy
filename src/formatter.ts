import * as vscode from 'vscode';
import type { BunClient } from './bun-client';
import { FORMAT_LANGUAGES } from './languages';
import { getFormatEdits, toAbortSignal } from './text-edits';

export class Formatter implements vscode.DocumentFormattingEditProvider, vscode.Disposable {
  private readonly registration: vscode.Disposable;

  constructor(private readonly bun: BunClient) {
    this.registration = vscode.languages.registerDocumentFormattingEditProvider(
      FORMAT_LANGUAGES.map((language) => ({ language, scheme: 'file' })),
      this,
    );
  }

  async provideDocumentFormattingEdits(
    document: vscode.TextDocument,
    _options: vscode.FormattingOptions,
    token: vscode.CancellationToken,
  ): Promise<vscode.TextEdit[]> {
    const isEnabled = vscode.workspace.getConfiguration('bunTidy.format', document).get('enable', true);

    if (!isEnabled) {
      return [];
    }

    const { version } = document;
    const output = await this.bun.format(document, toAbortSignal(token));
    const isStale = document.version !== version;

    return output === undefined || isStale ? [] : getFormatEdits(document, output);
  }

  dispose() {
    this.registration.dispose();
  }
}
