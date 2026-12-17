# Sunset Rush · 포트 애저 1996

해안도로를 달리며 택시 일을 하고 경찰 추격에서 벗어나 보세요.

[브라우저에서 세 버전 플레이하기](https://bivr.dev/rush/)

## 내 컴퓨터에서 실행하기

Node.js 22 이상과 WebGL 2를 지원하는 브라우저를 권장합니다.

~~~sh
npm ci
npm start
~~~

터미널에 표시된 로컬 주소를 여세요. `npm run build`로 만든 `index.html`은 오프라인에서도 열 수 있습니다. 테스트는 `npm test`로 실행합니다.

게임은 [src/main.js](src/main.js)에서 시작합니다. [scripts/build.mjs](scripts/build.mjs)가 Three.js와 게임 리소스를 한 파일로 묶습니다.

비즈니스 및 이용 문의 · [hello@bivr.dev](mailto:hello@bivr.dev)
