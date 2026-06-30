# 국립목포대학교 대학 경쟁력 분석 대시보드

대학알리미 공시 데이터를 기반으로 재학생 규모 5,000명 ~ 7,000명 사이의 20개 전국 대학과 국립목포대학교의 지표를 비교 분석하고 시뮬레이션할 수 있는 프리미엄 대시보드 웹 애플리케이션입니다.

## 🔗 GitHub Pages 배포 URL 예시
`https://<본인의-GitHub-사용자명>.github.io/<리포지토리-이름>/`

---

## 🛠️ GitHub Pages 배포 방법

본 프로젝트는 순수 정적 파일(HTML, CSS, JS)로만 이루어져 있어 GitHub Pages를 통해 무료로 손쉽게 호스팅하여 웹사이트로 공유할 수 있습니다. 아래의 단계를 따라 진행해 주세요.

### 1단계: GitHub 리포지토리 생성 및 파일 업로드
1. [GitHub](https://github.com)에 로그인 후 **New Repository**를 생성합니다.
   - 리포지토리 이름(Repository Name)을 입력합니다. (예: `mnu-competitiveness-analyzer`)
   - **Public**으로 설정합니다. (GitHub Pages 무료 호스팅을 위해 필수)
2. 로컬 PC의 `C:\mnuai` 폴더 내에 있는 다음 5개 파일을 새로 만든 리포지토리에 푸시(Push)하거나 드래그 앤 드롭으로 직접 업로드합니다.
   - `index.html`
   - `style.css`
   - `data.js`
   - `app.js`
   - `mnu_symbol.png`

> **Git 명령어로 올릴 경우 터미널 실행 순서:**
> ```bash
> git init
> git add .
> git commit -m "Initial commit: MNU Dashboard"
> git branch -M main
> git remote add origin https://github.com/<사용자명>/<리포지토리명>.git
> git push -u origin main
> ```

### 2단계: GitHub Pages 기능 활성화
1. 업로드가 완료된 GitHub 리포지토리 페이지 상단의 **Settings** 메뉴로 들어갑니다.
2. 좌측 사이드바에서 **Code and automation** > **Pages** 항목을 클릭합니다.
3. **Build and deployment** 섹션의 **Source**가 `Deploy from a branch`로 선택되어 있는지 확인합니다.
4. **Branch** 설정에서 `None`으로 되어 있는 드롭다운을 `main`(또는 `master`) 브랜치로 변경하고, 우측의 폴더 경로는 `/ (root)`로 둔 뒤 **Save** 버튼을 누릅니다.
5. 약 1~2분 정도 기다린 후 페이지를 새로고침하면 상단에 **"Your site is live at..."** 문구와 함께 배포된 웹사이트 주소(URL)가 표시됩니다.

---

## 📂 파일 구성 안내
- **index.html**: 대시보드 뼈대 마크업 및 목포대 공식 홈페이지 스타일의 헤더/탑바/푸터 영역.
- **style.css**: 목포대 공식 UI 전용 색상 및 라이트 테마 기반 대시보드 스타일시트 (상대 경로로 이미지 연동).
- **data.js**: 대학알리미 공시 통계가 적용된 20개 대학교 지표 데이터.
- **app.js**: 정규화 연산 시뮬레이터 로직 및 Chart.js 연동 프론트엔드 스크립트.
- **mnu_symbol.png**: 국립목포대학교 공식 원형 심볼 마크 이미지.
