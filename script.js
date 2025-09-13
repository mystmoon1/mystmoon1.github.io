// DOM 준비 후 실행
document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('simulationCanvas');
  const ctx = canvas.getContext('2d');

  // UI
  const frictionInput = document.getElementById('friction');
  const fricVal = document.getElementById('fricVal');

  // 인형 이미지
  const dollImg = new Image();
  dollImg.src = '2b111e412d996012e8b74e362334ee03-removebg-preview.png';

  // 로프(수직)
  const ropeStart = { x: 250, y: 20 };
  const ropeEnd   = { x: 250, y: 280 };

  // 인형 크기
  const DOLL_WIDTH  = 70;
  const DOLL_HEIGHT = 110;

  // 상태
  let isRunning = false;
  let isPulling = false; // 위쪽 줄 당기는 중?
  let y = 50;            // 작을수록 위쪽
  let v = 0;             // +는 아래, -는 위
  let rafId = null;

  // 힘/가속 파라미터
  const GRAVITY_ACCEL = 0.40;   // 아래(+)
  const PULL_ACCEL    = 0.85;   // 위(-)
  const MAX_SPEED     = 7.5;

  // 마찰에 따른 점성/정지 마찰 계수
  function frictionParams(f) {
    const fn = Math.max(0, Math.min(10, f)) / 10; // 0~1
    const c_viscous = 0.02 + 0.48 * Math.pow(fn, 1.8); // 속도 비례 감쇠
    const tau_static = 0.55 * Math.pow(fn, 1.6);       // 정지 마찰 임계
    return { c_viscous, tau_static };
  }

  // 그리기
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 로프
    ctx.beginPath();
    ctx.moveTo(ropeStart.x, ropeStart.y);
    ctx.lineTo(ropeEnd.x,   ropeEnd.y);
    ctx.strokeStyle = '#555';
    ctx.lineWidth = 3;
    ctx.stroke();

    // 인형
    const imgX = ropeStart.x - DOLL_WIDTH * 0.6;
    const imgY = y - DOLL_HEIGHT * 0.4;
    if (dollImg.complete) {
      ctx.drawImage(dollImg, imgX, imgY, DOLL_WIDTH, DOLL_HEIGHT);
    } else {
      ctx.beginPath();
      ctx.arc(ropeStart.x, y, 20, 0, Math.PI * 2);
      ctx.fillStyle = '#ff7f50';
      ctx.fill();
    }

    if (fricVal) fricVal.textContent = `${frictionInput.value}`;
  }

  // 프레임
  function step() {
    if (!isRunning) return;

    const f = parseFloat(frictionInput.value);
    const { c_viscous, tau_static } = frictionParams(f);

    // 기본 가속(당길 때 위, 아니면 중력으로 아래)
    let a = isPulling ? -PULL_ACCEL : GRAVITY_ACCEL;

    // 정지 마찰: 작은 힘이면 0으로
    if (Math.abs(a) <= tau_static) a = 0;

    // 속도 & 감쇠
    v += a;
    v *= (1 - c_viscous);
    v = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, v));

    // 위치
    y += v;

    // 경계 처리
    const topY = ropeStart.y + 20;
    const bottomY = ropeEnd.y - 20;
    if (y < topY) { y = topY; v = 0; }
    if (y > bottomY) { y = bottomY; v = 0; }

    draw();
    rafId = requestAnimationFrame(step);
  }

  // 공개 API (HTML에서 호출)
  window.startSim = function () {
    if (isRunning) return;
    isRunning = true;
    if (!rafId) rafId = requestAnimationFrame(step);
  };

  window.resetSim = function () {
    isRunning = false;
    isPulling = false;
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    y = 50; v = 0;
    draw();
  };

  window.startPull = function () { isPulling = true;  };
  window.stopPull  = function () { isPulling = false; };

  // 키보드(스페이스/위쪽 화살표)로도 당기기
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'ArrowUp') isPulling = true;
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space' || e.code === 'ArrowUp') isPulling = false;
  });

  // 슬라이더 값 반영
  if (frictionInput) frictionInput.addEventListener('input', draw);

  // 첫 렌더
  dollImg.onload = draw;
  if (dollImg.complete) draw();
});

