"""
보안 유틸리티 모듈
API 키 검증 및 환경변수 보안 관리
"""
import os
import re
from typing import List, Dict, Optional
from pathlib import Path


class APIKeyValidator:
    """API 키 형식 검증 및 보안 검사 클래스"""

    # 알려진 API 키 패턴들
    PATTERNS = {
        'google_api': r'^AIza[0-9A-Za-z_-]{35}$',
        'dart_api': r'^[a-f0-9]{40}$',
        'gms_api': r'^S13P[0-9]{2}E[0-9]{3}-[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$'
    }

    @classmethod
    def validate_google_api_key(cls, key: str) -> bool:
        """Google API 키 형식 검증"""
        if not key:
            return False
        return bool(re.match(cls.PATTERNS['google_api'], key))

    @classmethod
    def validate_dart_api_key(cls, key: str) -> bool:
        """DART API 키 형식 검증"""
        if not key:
            return False
        return bool(re.match(cls.PATTERNS['dart_api'], key))

    @classmethod
    def validate_gms_api_key(cls, key: str) -> bool:
        """GMS API 키 형식 검증"""
        if not key:
            return False
        return bool(re.match(cls.PATTERNS['gms_api'], key))

    @classmethod
    def detect_hardcoded_secrets(cls, file_path: Path) -> List[Dict[str, str]]:
        """파일에서 하드코딩된 비밀키 탐지"""
        secrets_found = []

        if not file_path.exists():
            return secrets_found

        try:
            content = file_path.read_text(encoding='utf-8')
            lines = content.split('\n')

            for line_num, line in enumerate(lines, 1):
                # API 키 패턴 검사
                for key_type, pattern in cls.PATTERNS.items():
                    matches = re.finditer(pattern, line)
                    for match in matches:
                        secrets_found.append({
                            'file': str(file_path),
                            'line': line_num,
                            'type': key_type,
                            'value': match.group()[:10] + '...',  # 일부만 표시
                            'full_line': line.strip()
                        })
        except Exception as e:
            print(f"파일 스캔 중 오류: {file_path} - {e}")

        return secrets_found


def load_and_validate_env_vars(required_vars: List[str]) -> Dict[str, str]:
    """환경변수 로딩 및 검증"""
    env_vars = {}
    missing_vars = []
    invalid_vars = []

    for var in required_vars:
        value = os.getenv(var)
        if not value:
            missing_vars.append(var)
        else:
            # API 키 형식 검증
            if var == "GOOGLE_API_KEY" and not APIKeyValidator.validate_google_api_key(value):
                invalid_vars.append(f"{var} (잘못된 Google API 키 형식)")
            elif var == "DART_API_KEY" and not APIKeyValidator.validate_dart_api_key(value):
                invalid_vars.append(f"{var} (잘못된 DART API 키 형식)")
            elif var == "GMS_API_KEY" and not APIKeyValidator.validate_gms_api_key(value):
                invalid_vars.append(f"{var} (잘못된 GMS API 키 형식)")
            else:
                env_vars[var] = value

    # 오류 보고
    errors = []
    if missing_vars:
        errors.append(f"누락된 환경변수: {', '.join(missing_vars)}")
    if invalid_vars:
        errors.append(f"잘못된 형식의 환경변수: {', '.join(invalid_vars)}")

    if errors:
        raise ValueError(f"환경변수 검증 실패: {'; '.join(errors)}")

    return env_vars


def secure_env_setup(project_root: Path) -> bool:
    """환경변수 파일 보안 설정 검증"""
    env_file = project_root / ".env"
    env_example = project_root / ".env.example"
    gitignore = project_root / ".gitignore"

    issues = []

    # .env 파일 존재 및 권한 검사
    if env_file.exists():
        try:
            # Windows에서 파일 권한 검사는 제한적이므로 기본 검사만
            stat = env_file.stat()
            if stat.st_size == 0:
                issues.append(".env 파일이 비어있습니다")
        except Exception:
            issues.append(".env 파일 접근 권한 문제")

    # .env.example 파일 존재 확인
    if not env_example.exists():
        issues.append(".env.example 파일이 없습니다")

    # .gitignore에 .env 포함 확인
    if gitignore.exists():
        gitignore_content = gitignore.read_text(encoding='utf-8')
        if '.env' not in gitignore_content:
            issues.append(".gitignore에 .env 파일이 포함되어 있지 않습니다")
    else:
        issues.append(".gitignore 파일이 없습니다")

    if issues:
        print("보안 설정 문제:")
        for issue in issues:
            print(f"  - {issue}")
        return False

    print("환경변수 보안 설정이 올바릅니다")
    return True


if __name__ == "__main__":
    # 현재 프로젝트 보안 검사 실행
    project_root = Path(__file__).parent

    print("보안 검사 시작...")

    # 환경변수 보안 설정 검증
    secure_env_setup(project_root)

    # 하드코딩된 비밀키 검사
    python_files = list(project_root.rglob("*.py"))
    all_secrets = []

    for py_file in python_files:
        secrets = APIKeyValidator.detect_hardcoded_secrets(py_file)
        all_secrets.extend(secrets)

    if all_secrets:
        print("\n발견된 하드코딩된 비밀키:")
        for secret in all_secrets:
            print(f"  {secret['file']}:{secret['line']} - {secret['type']}: {secret['value']}")
    else:
        print("\n하드코딩된 비밀키가 발견되지 않았습니다")