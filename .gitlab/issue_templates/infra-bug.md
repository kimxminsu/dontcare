/label ~bug ~infra ~priority::high
/assign @kimxminsu

# ⚠️ 인프라 버그
**Docker, CI/CD, 네트워크, 배포 등 인프라 관련 문제**

## 🗂️ 인프라 버그 종류
**발생한 인프라 버그의 종류를 선택하세요:**

- [ ] 🐳 **컨테이너** - Docker build, docker-compose 실행 오류
- [ ] 🔄 **CI/CD 파이프라인** - Jenkins, GitLab Runner 빌드/배포 실패
- [ ] 🌐 **네트워크** - 포트 포워딩, 프록시 설정, 연결 오류
- [ ] 🔐 **환경 변수/시크릿** - .env, Jenkins credentials, GitLab secrets 관리 문제
- [ ] ☁️ **클라우드 배포** - AWS EC2, 서버 배포 스크립트 오류
- [ ] 🔒 **SSL/보안** - HTTPS, certbot 인증서, 보안 설정 오류
- [ ] ⚖️ **로드밸런싱** - nginx 설정, upstream, 트래픽 분산 오류
- [ ] 📊 **모니터링/로그** - 로그 수집, 메트릭, 헬스체크 실패
- [ ] 🗃️ **데이터베이스** - DB 연결, 마이그레이션, 백업/복원 오류

## 🔁 재현 단계
**버그가 발생한 상황을 단계별로 상세히 작성해주세요.**

예시:
1. `docker-compose up -d` 실행
2. Jenkins 파이프라인 트리거  
3. 특정 단계에서 실패 발생

**재현 단계:**
1. 
2. 
3. 

## ✅ 기대한 동작
**정상적으로 동작했을 때 기대하는 결과를 작성해주세요.**

예: 컨테이너가 정상적으로 실행되고 서비스가 8080 포트에서 응답해야 함

## ❌ 실제 동작
**버그 발생 시 실제로 나타난 현상을 작성해주세요.**

예: 컨테이너 실행 실패, HTTP 502 Bad Gateway 응답

## 📝 에러 로그 (gist.github.com 링크 필수)
**반드시 gist로 에러 로그를 첨부해주세요:**
- Docker 로그: `docker logs <container_name>`
- Jenkins 콘솔 출력
- nginx 에러 로그: `/var/log/nginx/error.log`
- 시스템 로그: `journalctl -u <service_name>`

**Gist 링크:** https://gist.github.com/your-username/your-gist-id

## ⚙️ 실행 명령어 또는 설정파일
**문제가 발생한 명령어나 설정파일 내용을 첨부해주세요.**
예: docker-compose.yml, nginx.conf, Dockerfile, Jenkinsfile 등

```
# docker-compose.yml 또는 실행한 명령어

```

## 🔗 재현 환경 링크
**문제를 재현할 수 있는 환경(테스트 서버, 스테이징 등)이 있다면 첨부해주세요.**

링크: https://test-server.example.com 또는 EC2 인스턴스 정보

## 📂 관련 파일 경로
**문제와 관련된 설정 파일, 스크립트의 경로를 명시해주세요.**

예:
- docker-compose.yml (라인 15-20)
- nginx/default.conf (upstream 설정 부분)  
- Jenkinsfile (deploy 단계)

## 💻 인프라 환경 정보
**다음 스크립트를 실행하여 환경 정보를 첨부해주세요:**
`bash ~/jenkins-data/workspace/E107/.github/ISSUE_TEMPLATE/infra_env_check.sh`

또는 수동으로 다음 정보들을 제공해주세요:

```
=== System Information ===
OS: Ubuntu 22.04.5 LTS
Kernel: 6.8.0-1031-aws  
Architecture: x86_64
CPU: Intel(R) Xeon(R) CPU E5-2686 v4 @ 2.30GHz
Memory: 15Gi
Disk Usage: 3%
```

## 💡 시도해본 해결방법
**문제 해결을 위해 시도해본 방법들을 작성해주세요.**

예:
- docker-compose down && docker-compose up -d 재실행
- nginx 설정 파일 문법 체크: nginx -t
- 포트 사용 여부 확인: netstat -tlnp | grep :8080

## 🚨 우선순위
**이슈 작성 완료 후 댓글에 해당하는 Quick Action을 입력해주세요:**

- [ ] 🔴 **Critical** - 서비스 전체 중단 `/label ~priority::critical`
- [ ] 🟡 **High** - 주요 기능 장애 `/label ~priority::high`
- [ ] 🟢 **Medium** - 일부 기능 장애 `/label ~priority::medium`
- [ ] ⚪ **Low** - 성능 저하 또는 마이너 이슈 `/label ~priority::low`

## 📋 추가 정보
**스크린샷이나 로그 파일이 있다면 이슈 작성 후 댓글로 첨부해 주세요**