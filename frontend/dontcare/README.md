# Don't Care - Frontend

## 🚀 프로젝트 시작 가이드

이 문서는 `Don't Care` 프론트엔드 프로젝트를 로컬 환경에서 설정하고 실행하는 방법을 안내합니다.

### 1. 프로젝트 클론

먼저, Git을 사용하여 원격 저장소의 프로젝트를 로컬로 복제합니다.

```bash
git clone https://lab.ssafy.com/s13-webmobile1-sub2/S13P21E107.git
cd S13P21E107/frontend/dontcare
```

### 2. PNPM 설치

이 프로젝트는 `pnpm`을 패키지 관리자로 사용합니다. `pnpm`이 설치되어 있지 않다면, 아래 명령어를 사용하여 설치해주세요.

```bash
npm install -g pnpm
```

### 3. 의존성 패키지 설치

프로젝트 루트 디렉토리에서 다음 명령어를 실행하여 필요한 모든 의존성 패키지를 설치합니다.

```bash
pnpm install
# 또는
pnpm i
```

### 4. 개발 서버 실행

의존성 설치가 완료되면, 다음 명령어를 사용하여 개발 서버를 시작할 수 있습니다.

```bash
pnpm dev
```

서버가 성공적으로 실행되면, 터미널에 표시된 URL (기본값: `http://localhost:5173`)을 통해 애플리케이션에 접속할 수 있습니다.

## 🛠️ 주요 스크립트

`package.json` 파일에 정의된 주요 스크립트 목록입니다.

- **`pnpm dev`**: 개발 모드로 Vite 서버를 실행합니다. Hot Module Replacement (HMR)가 활성화되어 있어 코드 변경 시 즉시 반영됩니다.
- **`pnpm build`**: 프로덕션용으로 프로젝트를 빌드합니다. 결과물은 `dist` 디렉토리에 생성됩니다.
- **`pnpm lint`**: ESLint를 사용하여 코드의 정적 분석을 수행하고 잠재적인 오류를 찾습니다.
- **`pnpm lint:fix`**: ESLint가 자동으로 수정할 수 있는 문제를 해결합니다.
- **`pnpm format`**: Prettier를 사용하여 코드 포맷을 검사합니다.
- **`pnpm format:fix`**: Prettier를 사용하여 코드 포맷을 자동으로 수정합니다.
- **`pnpm preview`**: 프로덕션 빌드 결과물을 로컬에서 미리 확인합니다.

## ✅ 코드 스타일 및 컨벤션

프로젝트의 일관된 코드 스타일을 유지하기 위해 `ESLint`와 `Prettier`가 설정되어 있습니다. 커밋하기 전에 `lint`와 `format` 관련 스크립트를 실행하여 코드 품질을 확인하는 것을 권장합니다.
