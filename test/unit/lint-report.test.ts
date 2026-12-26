import { describe, expect, test } from 'bun:test';
import { parseLintReport } from '../../src/lint-report';

const report = (...messages: object[]) => JSON.stringify({ results: [{ filePath: '/a.ts', messages }] });

describe('parseLintReport', () => {
  test('changes positions to zero-based positions', () => {
    const fix = { range: [23, 29], text: '{a = 3;}' };
    const message = {
      ruleId: 'curly',
      severity: 2,
      message: 'Expected {',
      line: 2,
      column: 13,
      endLine: 3,
      endColumn: 19,
      fix,
    };

    expect(parseLintReport(report(message)).problems).toEqual([
      {
        ruleId: 'curly',
        isError: true,
        message: 'Expected {',
        startLine: 1,
        startCharacter: 12,
        endLine: 2,
        endCharacter: 18,
        fix: { range: [23, 29], text: '{a = 3;}' },
        suggestions: [],
      },
    ]);
  });

  test('marks one character when a syntax error has no end', () => {
    const [problem] = parseLintReport(
      report({ ruleId: null, severity: 2, message: 'Parsing error', line: 1, column: 6 }),
    ).problems;

    expect(problem).toMatchObject({ ruleId: null, startLine: 0, startCharacter: 5, endLine: 0, endCharacter: 6 });
  });

  test('skips the message about an ignored file', () => {
    expect(parseLintReport(report({ ruleId: null, severity: 1, message: 'File ignored' })).problems).toEqual([]);
  });

  test('returns the fixed text', () => {
    expect(parseLintReport(JSON.stringify({ results: [{ messages: [], output: 'fixed' }] })).fixedText).toBe('fixed');
  });

  test('accepts an empty report', () => {
    expect(parseLintReport('{"results":[]}')).toEqual({ problems: [] });
  });

  test('rejects an unexpected report format', () => {
    expect(() => parseLintReport('{"diagnostics":[]}')).toThrow('Invalid bun lint JSON report.');
  });
});
