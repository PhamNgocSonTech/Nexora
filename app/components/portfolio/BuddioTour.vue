<script setup lang="ts">
// Photographs of the real app, taken at twice its size. Sizes are those of the files.
const SHOTS = {
  dark: { src: '/img/buddio/window-dark.webp', width: 840, height: 1480 },
  light: { src: '/img/buddio/window-light.webp', width: 840, height: 1480 },
  popup: { src: '/img/buddio/popup.webp', width: 680, height: 192 },
  battery: { src: '/img/buddio/battery.webp', width: 778, height: 319 },
  sound: { src: '/img/buddio/sound.webp', width: 778, height: 538 },
}
</script>

<template>
  <div>
    <figure>
      <div class="desk dark-scene painting">
        <svg viewBox="0 0 1160 640" preserveAspectRatio="xMidYMid slice" class="absolute inset-0 h-full w-full" aria-hidden="true">
          <circle cx="250" cy="250" r="190" fill="#7a2a4b" />
          <path d="M0 420C240 300 420 520 700 400s340-60 460-120v360H0z" fill="#4b1c40" />
          <path d="M0 540c300-90 520 40 760-50s300-40 400-90v240H0z" fill="#65264a" />
        </svg>
        <div class="window light-one max-lg:hidden">
          <p aria-hidden="true">Buddio<Icon name="lucide:x" class="ml-auto h-4 w-4" /></p>
          <img v-bind="SHOTS.light" alt="Buddio ở nền sáng" />
        </div>
        <div class="window main-one">
          <p aria-hidden="true">Buddio<Icon name="lucide:x" class="ml-auto h-4 w-4" /></p>
          <img v-bind="SHOTS.dark" alt="Cửa sổ chính của Buddio: pin tai trái, tai phải, hộp sạc và chế độ chống ồn" />
        </div>
        <img v-bind="SHOTS.popup" alt="Popup của Buddio báo tai nghe đã kết nối, kèm pin từng bên" class="popup" />
      </div>
      <figcaption class="mt-3 text-sm text-slate-400">Ảnh chụp từ app khi LinkBuds S đang kết nối.</figcaption>
    </figure>

    <section class="scene">
      <img v-bind="SHOTS.battery" alt="Ba vòng pin: trái, phải và hộp sạc" loading="lazy" class="shot" />
      <div>
        <h2>Pin từng bên, và cả hộp sạc</h2>
        <p>Buddio hỏi thẳng tai nghe qua Bluetooth nên biết từng bên còn bao nhiêu. Icon ở khay hệ thống cũng vẽ theo mức pin đó, không cần mở cửa sổ.</p>
      </div>
    </section>
    <section class="scene">
      <img v-bind="SHOTS.sound" alt="Chọn chống ồn hoặc xuyên âm, tên bài đang phát và thanh âm lượng" loading="lazy" class="shot" />
      <div>
        <h2>Chỉnh âm thanh không cần mở điện thoại</h2>
        <p>Đổi chế độ chống ồn, kéo âm lượng, dừng hoặc chuyển bài ngay trên máy tính.</p>
      </div>
    </section>
    <section class="scene">
      <div class="shot dark-scene grid place-items-center bg-[#4b1c40] px-6 py-16"><img v-bind="SHOTS.popup" alt="" loading="lazy" class="w-full max-w-[21.25rem] rounded-xl shadow-[0_18px_40px_-12px_rgb(8_2_20/0.7)]" /></div>
      <div>
        <h2>Mở nắp hộp là thấy ngay</h2>
        <p>Popup hiện ở góc màn hình khi tai nghe kết nối, ngắt, hoặc khi cất một bên vào hộp.</p>
      </div>
    </section>
  </div>
</template>

<style scoped>
.painting {
  view-transition-name: painting;
}
.desk {
  position: relative;
  height: 40rem;
  overflow: hidden;
  border-radius: 1.5rem;
  background: #2a1230;
}
.window {
  position: absolute;
  overflow: hidden;
  border-radius: 0.75rem;
  box-shadow: 0 24px 60px -12px rgb(8 2 20 / 0.7);
}
/* The title bar Windows draws, in the colours of the window under it. */
.window p {
  display: flex;
  height: 2rem;
  align-items: center;
  background: #0a0f18;
  padding: 0 0.75rem;
  font-size: 0.75rem;
  color: #e2e8f0;
}
.window img {
  display: block;
  width: 100%;
  height: auto;
}
.main-one {
  left: 50%;
  top: 2.75rem;
  width: 25rem;
  translate: -50%;
}
.light-one {
  left: calc(50% - 31.25rem);
  top: 7rem;
  width: 20.5rem;
}
.light-one p {
  background: #f1f4f8;
  color: #0f172a;
}
.popup {
  position: absolute;
  right: 1rem;
  bottom: 1.75rem;
  width: 21.25rem;
  height: auto;
  border-radius: 0.75rem;
  box-shadow: 0 18px 40px -12px rgb(8 2 20 / 0.8);
}
.scene {
  display: grid;
  gap: 1.75rem 4.5rem;
  margin-top: 5.5rem;
}
.shot {
  width: 100%;
  height: auto;
  border-radius: 1.25rem;
}
img.shot {
  background: #0a0f18;
  padding: 1rem;
}
h2 {
  text-wrap: balance;
  font-size: clamp(1.625rem, 3vw, 2.25rem);
  font-weight: 600;
  line-height: 1.15;
  letter-spacing: -0.025em;
  color: rgb(var(--slate-50));
}
.scene p {
  margin-top: 0.75rem;
  max-width: 52ch;
  font-size: 1.125rem;
  line-height: 1.625;
  color: rgb(var(--slate-300));
}
@media (min-width: 768px) {
  .scene {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    align-items: center;
  }
  .scene:nth-of-type(odd) .shot {
    order: 2;
  }
}
@media (max-width: 1023px) {
  .main-one {
    left: 2rem;
    translate: none;
  }
}
@media (max-width: 767px) {
  .desk {
    height: 35rem;
  }
  .main-one {
    left: 50%;
    top: 1.5rem;
    width: min(19rem, 86%);
    translate: -50%;
  }
  .popup {
    right: 0.875rem;
    bottom: 1rem;
    width: 16.5rem;
  }
  .scene {
    margin-top: 3.5rem;
  }
}
</style>
