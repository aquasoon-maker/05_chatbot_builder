# 커스텀 챗봇 빌더

이름, 페르소나, 참고지식을 입력해 나만의 챗봇을 만들고 카카오톡 채팅방 스타일 UI에서 Claude API로 실시간 스트리밍 대화를 하는 개인용 웹 서비스. 자세한 요구사항은 [`PRD.md`](./PRD.md) 참고.

## 시작하기

1. 의존성 설치
   ```bash
   npm install
   ```
2. API 키 설정: `.env.local`을 열어 [Anthropic Console](https://console.anthropic.com/settings/keys)에서 발급받은 키를 채운다.
   ```
   ANTHROPIC_API_KEY=sk-ant-...
   ```
   이 키는 서버(Route Handler)에서만 사용되며 브라우저에는 절대 노출되지 않는다.
3. 개발 서버 실행
   ```bash
   npm run dev
   ```
   [http://localhost:3000](http://localhost:3000) 에서 확인.

## 데이터 저장

봇 설정과 대화 기록은 모두 브라우저 `localStorage`에 저장된다(별도 서버/DB 없음). 브라우저 데이터를 지우면 저장된 봇과 대화가 함께 사라진다.
