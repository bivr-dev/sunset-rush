# Sunset Rush · 1996 ↔ 2096

같은 해안도로에서 100년을 오갑니다. 제목 화면에서 **해안도로 시승**을 고르고 W와 D로 차도에 진입하세요. 달리는 도중 마침표 키를 누르면 위치와 속도를 유지한 채 도시가 바뀝니다.

[브라우저에서 세 버전 플레이하기](https://bivr.dev/rush/)

## 내 컴퓨터에서 실행하기

Node.js 22 이상과 WebGL 2를 지원하는 브라우저를 권장합니다.

~~~sh
npm ci
npm start
~~~

터미널에 표시된 로컬 주소를 여세요. `npm run build`로 만든 `index.html`은 오프라인에서도 열 수 있습니다. 테스트는 `npm test`로 실행합니다.

게임은 [src/main.js](src/main.js)에서 시작합니다. [scripts/build.mjs](scripts/build.mjs)가 Three.js와 게임 리소스를 한 파일로 묶습니다.

## 버전별로 살펴보기

| Git 태그 | 주요 내용 |
| --- | --- |
| `v1.0.0` | 첫 버전의 운전과 경찰 추격 |
| `v2.0.0` | 전투, 일거리, 부동산과 스토리 |
| `v3.0.0` | 1996년과 2096년 실시간 전환 및 분할 화면 |

예전 버전을 실행하려면 서버를 종료하고 `git switch --detach v1.0.0`을 실행한 뒤 설치와 실행 절차를 반복하세요. 최신 버전으로 돌아갈 때는 `git switch main`을 사용하세요.

[그래픽과 음향 출처](CREDITS.md)

비즈니스 및 이용 문의 · [hello@bivr.dev](mailto:hello@bivr.dev)
