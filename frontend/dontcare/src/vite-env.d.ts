/// <reference types="vite/client" />

// CSS 모듈 타입 선언
declare module '*.css' {
  const content: Record<string, string>;
  export default content;
}

// CSS 모듈 타입 선언 (scoped styles)
declare module '*.module.css' {
  const classes: Record<string, string>;
  export default classes;
}

// SCSS 모듈 타입 선언
declare module '*.scss' {
  const content: Record<string, string>;
  export default content;
}

declare module '*.module.scss' {
  const classes: Record<string, string>;
  export default classes;
}

// 기타 정적 자산 타입 선언
declare module '*.svg' {
  const content: string;
  export default content;
}

declare module '*.png' {
  const content: string;
  export default content;
}

declare module '*.jpg' {
  const content: string;
  export default content;
}

declare module '*.jpeg' {
  const content: string;
  export default content;
}

declare module '*.gif' {
  const content: string;
  export default content;
}

declare module '*.webp' {
  const content: string;
  export default content;
}
