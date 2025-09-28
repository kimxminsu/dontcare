/**
 * SSE 스트리밍 중 불완전한 코드블럭 감지 유틸리티
 */

/**
 * 메시지에 불완전한 HTML 코드블럭이 있는지 확인
 * @param content 전체 메시지 콘텐츠
 * @returns 불완전한 HTML 블럭이 있으면 true
 */
export function hasIncompleteHtmlBlock(content: string): boolean {
  // ```html 시작 태그 개수
  const htmlStartMatches = content.match(/```html\b/g) || [];

  // ``` 종료 태그 개수 (단어와 연결되지 않은 것만)
  const endMatches = content.match(/```(?!\w)/g) || [];

  // HTML 시작 태그가 종료 태그보다 많으면 불완전한 블럭 존재
  return htmlStartMatches.length > endMatches.length;
}

/**
 * 메시지에 불완전한 코드블럭이 있는지 확인 (모든 언어)
 * @param content 전체 메시지 콘텐츠
 * @returns 불완전한 코드 블럭이 있으면 true
 */
export function hasIncompleteCodeBlock(content: string): boolean {
  // ```언어 시작 태그 개수
  const codeStartMatches = content.match(/```\w+/g) || [];

  // ``` 종료 태그 개수
  const endMatches = content.match(/```(?!\w)/g) || [];

  return codeStartMatches.length > endMatches.length;
}

/**
 * 특정 언어의 불완전한 코드블럭 확인
 * @param content 메시지 콘텐츠
 * @param language 언어 (예: 'html', 'javascript', 'python')
 * @returns 해당 언어의 불완전한 블럭이 있으면 true
 */
export function hasIncompleteCodeBlockForLanguage(content: string, language: string): boolean {
  const langPattern = new RegExp(`\`\`\`${language}\\b`, 'g');
  const langStartMatches = content.match(langPattern) || [];
  const endMatches = content.match(/```(?!\w)/g) || [];

  return langStartMatches.length > endMatches.length;
}
