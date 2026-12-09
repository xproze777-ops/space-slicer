"use strict";

/**
 * shapes.js — набор векторных фигур с чёткими замкнутыми контурами.
 *
 * Каждый элемент массива:
 *   { name: string, draw: (ctx, cx, cy, size) => void }
 *
 * draw() строит один закрытый контур, центрированный в точке (cx, cy)
 * и масштабируемый параметром size (приблизительный диаметр фигуры).
 * После вызова draw() контур уже замыкнут (closePath), поэтому извне можно:
 *   ctx.fill()       — заполненная маска фигуры
 *   ctx.stroke()     — только обводка контура
 *   ctx.clip()       — маска для обрезки последующего рисования
 */

const shapes = [

  // 1. Кот — сидящий кот: голова с ушами, корпус, цельный контур.
  {
    name: "Кот",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      ctx.moveTo(cx, cy - size * 0.42);

      ctx.lineTo(cx - size * 0.30, cy - size * 0.62);
      ctx.lineTo(cx - size * 0.10, cy - size * 0.30);
      ctx.bezierCurveTo(
        cx - size * 0.35, cy - size * 0.10,
        cx - size * 0.40, cy + size * 0.10,
        cx - size * 0.30, cy + size * 0.30
      );
      ctx.lineTo(cx - size * 0.28, cy + size * 0.45);

      ctx.bezierCurveTo(
        cx - size * 0.20, cy + size * 0.62,
        cx + size * 0.20, cy + size * 0.62,
        cx + size * 0.28, cy + size * 0.45
      );
      ctx.lineTo(cx + size * 0.30, cy + size * 0.30);

      ctx.bezierCurveTo(
        cx + size * 0.40, cy + size * 0.10,
        cx + size * 0.35, cy - size * 0.10,
        cx + size * 0.10, cy - size * 0.30
      );

      ctx.lineTo(cx + size * 0.30, cy - size * 0.62);
      ctx.lineTo(cx, cy - size * 0.42);
      ctx.closePath();
      ctx.stroke();
    },
  },

  // 2. Ракета — корпус с носом и двумя стабилизаторами по бокам.
  {
    name: "Ракета",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      ctx.moveTo(cx, cy - size * 0.48);

      ctx.lineTo(cx - size * 0.18, cy - size * 0.18);
      ctx.lineTo(cx - size * 0.28, cy - size * 0.18);
      ctx.lineTo(cx - size * 0.38, cy + size * 0.12);
      ctx.lineTo(cx - size * 0.24, cy + size * 0.12);
      ctx.lineTo(cx - size * 0.24, cy + size * 0.48);

      ctx.bezierCurveTo(
        cx - size * 0.10, cy + size * 0.58,
        cx + size * 0.10, cy + size * 0.58,
        cx + size * 0.24, cy + size * 0.48
      );

      ctx.lineTo(cx + size * 0.24, cy + size * 0.12);
      ctx.lineTo(cx + size * 0.38, cy + size * 0.12);
      ctx.lineTo(cx + size * 0.28, cy - size * 0.18);
      ctx.lineTo(cx + size * 0.18, cy - size * 0.18);
      ctx.lineTo(cx, cy - size * 0.48);
      ctx.closePath();
      ctx.stroke();
    },
  },

  // 3. Пингвин — овал туловища с головой и лапками внизу.
  {
    name: "Пингвин",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.30, cy - size * 0.05);

      ctx.bezierCurveTo(
        cx - size * 0.30, cy - size * 0.42,
        cx - size * 0.12, cy - size * 0.50,
        cx, cy - size * 0.50
      );
      ctx.bezierCurveTo(
        cx + size * 0.12, cy - size * 0.50,
        cx + size * 0.30, cy - size * 0.42,
        cx + size * 0.30, cy - size * 0.05
      );

      ctx.bezierCurveTo(
        cx + size * 0.32, cy + size * 0.25,
        cx + size * 0.22, cy + size * 0.45,
        cx + size * 0.08, cy + size * 0.52
      );

      ctx.lineTo(cx + size * 0.22, cy + size * 0.58);
      ctx.lineTo(cx + size * 0.06, cy + size * 0.52);
      ctx.lineTo(cx, cy + size * 0.48);
      ctx.lineTo(cx - size * 0.06, cy + size * 0.52);
      ctx.lineTo(cx - size * 0.22, cy + size * 0.58);
      ctx.lineTo(cx - size * 0.08, cy + size * 0.52);

      ctx.bezierCurveTo(
        cx - size * 0.22, cy + size * 0.45,
        cx - size * 0.32, cy + size * 0.25,
        cx - size * 0.30, cy - size * 0.05
      );
      ctx.closePath();
      ctx.stroke();
    },
  },

  // 4. Сатурн — планета с кольцом (два замкнутых подконтура в одном пути).
  {
    name: "Сатурн",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, size * 0.50, size * 0.22, -0.45, 0, Math.PI * 2);

      ctx.moveTo(cx + size * 0.30, cy);
      ctx.arc(cx, cy, size * 0.30, 0, Math.PI * 2);
      ctx.closePath();
      ctx.stroke();
    },
  },

  // 5. Алмаз — классический бриллиант (полигон).
  {
    name: "Алмаз",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      ctx.moveTo(cx, cy - size * 0.45);
      ctx.lineTo(cx - size * 0.40, cy);
      ctx.lineTo(cx, cy + size * 0.45);
      ctx.lineTo(cx + size * 0.40, cy);
      ctx.closePath();
      ctx.stroke();
    },
  },
  // 6. Корона — три зубца с основанием.
  {
    name: "Корона",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.40, cy + size * 0.20);

      ctx.lineTo(cx - size * 0.15, cy - size * 0.30);
      ctx.lineTo(cx, cy - size * 0.45);
      ctx.lineTo(cx + size * 0.15, cy - size * 0.30);

      ctx.lineTo(cx + size * 0.40, cy + size * 0.20);
      ctx.lineTo(cx - size * 0.40, cy + size * 0.20);
      ctx.closePath();
      ctx.stroke();
    },
  },

  // 7. Снежинка — шестиконечная звезда из чередующихся внешних и внутренних точек.
  {
    name: "Снежинка",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      const rOuter = size * 0.40;
      const rInner = size * 0.18;
      const steps = 12;

      for (let i = 0; i < steps; i++) {
        const angle = -Math.PI / 2 + (i * Math.PI) / 6;
        const r = i % 2 === 0 ? rOuter : rInner;
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
    },
  },

  // 8. Робот — квадратная голова, корпус, руки и ноги (полигон).
  {
    name: "Робот",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.30, cy - size * 0.45);

      ctx.lineTo(cx + size * 0.30, cy - size * 0.45);
      ctx.lineTo(cx + size * 0.30, cy - size * 0.12);
      ctx.lineTo(cx + size * 0.45, cy - size * 0.12);
      ctx.lineTo(cx + size * 0.45, cy + size * 0.18);
      ctx.lineTo(cx + size * 0.30, cy + size * 0.18);
      ctx.lineTo(cx + size * 0.30, cy + size * 0.50);
      ctx.lineTo(cx - size * 0.30, cy + size * 0.50);
      ctx.lineTo(cx - size * 0.30, cy + size * 0.18);
      ctx.lineTo(cx - size * 0.45, cy + size * 0.18);
      ctx.lineTo(cx - size * 0.45, cy - size * 0.12);
      ctx.lineTo(cx - size * 0.30, cy - size * 0.12);
      ctx.lineTo(cx - size * 0.30, cy - size * 0.45);
      ctx.closePath();
      ctx.stroke();
    },
  },

  // 9. Дракон — профиль дракона/выверня: голова, крыло, тело, хвост.
  {
    name: "Дракон",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      ctx.moveTo(cx + size * 0.42, cy - size * 0.05);

      ctx.bezierCurveTo(
        cx + size * 0.30, cy - size * 0.35,
        cx + size * 0.10, cy - size * 0.45,
        cx - size * 0.05, cy - size * 0.35
      );

      ctx.lineTo(cx - size * 0.20, cy - size * 0.10);
      ctx.lineTo(cx - size * 0.35, cy + size * 0.10);

      ctx.bezierCurveTo(
        cx - size * 0.55, cy - size * 0.05,
        cx - size * 0.40, cy + size * 0.30,
        cx - size * 0.20, cy + size * 0.20
      );

      ctx.lineTo(cx - size * 0.30, cy + size * 0.45);
      ctx.bezierCurveTo(
        cx - size * 0.10, cy + size * 0.55,
        cx + size * 0.10, cy + size * 0.50,
        cx + size * 0.25, cy + size * 0.30
      );

      ctx.bezierCurveTo(
        cx + size * 0.40, cy + size * 0.15,
        cx + size * 0.45, cy - size * 0.05,
        cx + size * 0.42, cy - size * 0.05
      );
      ctx.closePath();
      ctx.stroke();
    },
  },

  // 10. Сердце — классическое сердце из двух кривых Безье.
  {
    name: "Сердце",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + size * 0.40);

      ctx.bezierCurveTo(
        cx - size * 0.40, cy + size * 0.40,
        cx - size * 0.40, cy - size * 0.15,
        cx, cy - size * 0.05
      );

      ctx.bezierCurveTo(
        cx + size * 0.40, cy - size * 0.15,
        cx + size * 0.40, cy + size * 0.40,
        cx, cy + size * 0.40
      );
      ctx.closePath();
      ctx.stroke();
    },
  },
  // 11. Полумесяц и звезда — лунный серп и пятиконечная звезда (два подконтура).
  {
    name: "Полумесяц и звезда",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();

      ctx.arc(cx - size * 0.12, cy, size * 0.32, 0.3, Math.PI - 0.3);
      ctx.arc(cx + size * 0.04, cy, size * 0.22, Math.PI - 0.3, 0.3, true);
      ctx.closePath();

      const sx = cx + size * 0.42;
      const sy = cy - size * 0.05;
      ctx.moveTo(sx, sy - size * 0.05);
      for (let i = 1; i < 10; i++) {
        const angle = -Math.PI / 2 + (i * Math.PI) / 5;
        const r = i % 2 === 0 ? size * 0.18 : size * 0.07;
        ctx.lineTo(sx + Math.cos(angle) * r, sy + Math.sin(angle) * r);
      }
      ctx.closePath();
      ctx.stroke();
    },
  },

  // 12. Бабочка — симметричные крылья с центральным тельцем.
  {
    name: "Бабочка",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      ctx.moveTo(cx, cy - size * 0.10);

      ctx.bezierCurveTo(
        cx - size * 0.35, cy - size * 0.50,
        cx - size * 0.70, cy - size * 0.20,
        cx - size * 0.45, cy + size * 0.05
      );
      ctx.bezierCurveTo(
        cx - size * 0.60, cy + size * 0.25,
        cx - size * 0.50, cy + size * 0.50,
        cx - size * 0.25, cy + size * 0.35
      );

      ctx.lineTo(cx, cy + size * 0.15);

      ctx.bezierCurveTo(
        cx + size * 0.25, cy + size * 0.50,
        cx + size * 0.60, cy + size * 0.25,
        cx + size * 0.45, cy + size * 0.05
      );
      ctx.bezierCurveTo(
        cx + size * 0.70, cy - size * 0.20,
        cx + size * 0.35, cy - size * 0.50,
        cx, cy - size * 0.10
      );
      ctx.closePath();
      ctx.stroke();
    },
  },

  // 13. Сова — голова с пучками перьев («ушками»), округлое тело.
  {
    name: "Сова",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.28, cy - size * 0.30);

      ctx.lineTo(cx - size * 0.10, cy - size * 0.50);
      ctx.lineTo(cx, cy - size * 0.30);
      ctx.lineTo(cx + size * 0.10, cy - size * 0.50);
      ctx.lineTo(cx + size * 0.28, cy - size * 0.30);

      ctx.bezierCurveTo(
        cx + size * 0.40, cy - size * 0.10,
        cx + size * 0.45, cy + size * 0.20,
        cx + size * 0.35, cy + size * 0.45
      );

      ctx.bezierCurveTo(
        cx + size * 0.20, cy + size * 0.60,
        cx - size * 0.20, cy + size * 0.60,
        cx - size * 0.35, cy + size * 0.45
      );

      ctx.bezierCurveTo(
        cx - size * 0.45, cy + size * 0.20,
        cx - size * 0.40, cy - size * 0.10,
        cx - size * 0.28, cy - size * 0.30
      );
      ctx.closePath();
      ctx.stroke();
    },
  },

  // 14. Кит — профиль кита с хвостом-лопастью.
  {
    name: "Кит",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      ctx.moveTo(cx + size * 0.45, cy - size * 0.05);

      ctx.bezierCurveTo(
        cx + size * 0.25, cy - size * 0.40,
        cx - size * 0.05, cy - size * 0.45,
        cx - size * 0.20, cy - size * 0.35
      );

      ctx.lineTo(cx - size * 0.35, cy - size * 0.20);
      ctx.lineTo(cx - size * 0.55, cy - size * 0.05);
      ctx.lineTo(cx - size * 0.40, cy + size * 0.10);
      ctx.lineTo(cx - size * 0.55, cy + size * 0.05);
      ctx.lineTo(cx - size * 0.35, cy + size * 0.20);

      ctx.bezierCurveTo(
        cx - size * 0.10, cy + size * 0.40,
        cx + size * 0.20, cy + size * 0.45,
        cx + size * 0.45, cy + size * 0.15
      );

      ctx.bezierCurveTo(
        cx + size * 0.50, cy + size * 0.05,
        cx + size * 0.48, cy - size * 0.05,
        cx + size * 0.45, cy - size * 0.05
      );
      ctx.closePath();
      ctx.stroke();
    },
  },

  // 15. Молния — ломаная молния (замкнутый полигон).
  {
    name: "Молния",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.20, cy - size * 0.45);

      ctx.lineTo(cx + size * 0.20, cy - size * 0.10);
      ctx.lineTo(cx - size * 0.05, cy - size * 0.10);
      ctx.lineTo(cx + size * 0.20, cy + size * 0.40);
      ctx.lineTo(cx - size * 0.20, cy + size * 0.40);
      ctx.lineTo(cx + size * 0.05, cy - size * 0.05);
      ctx.lineTo(cx - size * 0.20, cy - size * 0.45);
      ctx.closePath();
      ctx.stroke();
    },
  },

  // 16. Ключ — кольцо-бульон, стержень и зубец на конце.
  {
    name: "Ключ",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      // Кольцо ключа (бульон)
      ctx.ellipse(cx - size * 0.18, cy - size * 0.30, size * 0.13, size * 0.13, 0, 0, Math.PI * 2);
      // Стержень и зубец
      ctx.moveTo(cx - size * 0.07, cy - size * 0.22);
      ctx.lineTo(cx + size * 0.32, cy + size * 0.06);
      ctx.lineTo(cx + size * 0.32, cy + size * 0.22);
      ctx.lineTo(cx + size * 0.24, cy + size * 0.22);
      ctx.lineTo(cx + size * 0.24, cy + size * 0.36);
      ctx.lineTo(cx + size * 0.36, cy + size * 0.36);
      ctx.lineTo(cx + size * 0.36, cy + size * 0.22);
      ctx.lineTo(cx - size * 0.07, cy + size * 0.22);
      ctx.lineTo(cx - size * 0.07, cy - size * 0.22);
      ctx.closePath();
      ctx.stroke();
    },
  },

  // 17. Якорь — кольцо, шток с поперечиной и два хвоста.
  {
    name: "Якорь",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      // Кольцо у верхней части штока
      ctx.ellipse(cx, cy - size * 0.38, size * 0.11, size * 0.11, 0, 0, Math.PI * 2);
      // Поперечина (шток)
      ctx.moveTo(cx - size * 0.30, cy - size * 0.28);
      ctx.lineTo(cx + size * 0.30, cy - size * 0.28);
      // Стержень и два хвоста
      ctx.moveTo(cx, cy - size * 0.28);
      ctx.lineTo(cx, cy + size * 0.32);
      ctx.moveTo(cx - size * 0.08, cy + size * 0.32);
      ctx.bezierCurveTo(
        cx - size * 0.22, cy + size * 0.55,
        cx - size * 0.48, cy + size * 0.42,
        cx - size * 0.30, cy + size * 0.22
      );
      ctx.moveTo(cx + size * 0.08, cy + size * 0.32);
      ctx.bezierCurveTo(
        cx + size * 0.22, cy + size * 0.55,
        cx + size * 0.48, cy + size * 0.42,
        cx + size * 0.30, cy + size * 0.22
      );
      ctx.closePath();
      ctx.stroke();
    },
  },

  // 18. Лист клёна — лопасти по бокам и черешок снизу.
  {
    name: "Лист клёна",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + size * 0.44);
      ctx.lineTo(cx, cy - size * 0.02);
      ctx.bezierCurveTo(
        cx - size * 0.50, cy - size * 0.05,
        cx - size * 0.62, cy - size * 0.28,
        cx - size * 0.42, cy - size * 0.12
      );
      ctx.bezierCurveTo(
        cx - size * 0.58, cy - size * 0.32,
        cx - size * 0.32, cy - size * 0.55,
        cx - size * 0.06, cy - size * 0.35
      );
      ctx.bezierCurveTo(
        cx - size * 0.12, cy - size * 0.62,
        cx + size * 0.12, cy - size * 0.62,
        cx, cy - size * 0.42
      );
      ctx.bezierCurveTo(
        cx - size * 0.12, cy - size * 0.62,
        cx + size * 0.12, cy - size * 0.62,
        cx + size * 0.06, cy - size * 0.35
      );
      ctx.bezierCurveTo(
        cx + size * 0.32, cy - size * 0.55,
        cx + size * 0.58, cy - size * 0.32,
        cx + size * 0.42, cy - size * 0.12
      );
      ctx.bezierCurveTo(
        cx + size * 0.62, cy - size * 0.28,
        cx + size * 0.50, cy - size * 0.05,
        cx, cy - size * 0.02
      );
      ctx.lineTo(cx, cy + size * 0.44);
      ctx.closePath();
      ctx.stroke();
    },
  },

  // 19. Нота — головка, вертикальный штичок и изогнутый флажок.
  {
    name: "Нота",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      ctx.ellipse(cx + size * 0.16, cy + size * 0.24, size * 0.11, size * 0.15, 0, 0, Math.PI * 2);
      ctx.moveTo(cx + size * 0.19, cy + size * 0.17);
      ctx.lineTo(cx + size * 0.19, cy - size * 0.34);
      ctx.moveTo(cx + size * 0.19, cy - size * 0.34);
      ctx.bezierCurveTo(
        cx + size * 0.42, cy - size * 0.28,
        cx + size * 0.38, cy - size * 0.12,
        cx + size * 0.19, cy - size * 0.06
      );
      ctx.lineTo(cx + size * 0.19, cy - size * 0.16);
      ctx.lineTo(cx + size * 0.19, cy - size * 0.34);
      ctx.closePath();
      ctx.stroke();
    },
  },

  // 20. Замок — корпус, дужка сверху и скважина ключа.
  {
    name: "Замок",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.22, cy + size * 0.32);
      ctx.lineTo(cx - size * 0.22, cy - size * 0.06);
      ctx.lineTo(cx - size * 0.14, cy - size * 0.06);
      ctx.lineTo(cx - size * 0.14, cy - size * 0.22);
      ctx.bezierCurveTo(
        cx - size * 0.14, cy - size * 0.40,
        cx + size * 0.14, cy - size * 0.40,
        cx + size * 0.14, cy - size * 0.22
      );
      ctx.lineTo(cx + size * 0.14, cy - size * 0.06);
      ctx.lineTo(cx + size * 0.22, cy - size * 0.06);
      ctx.lineTo(cx + size * 0.22, cy + size * 0.32);
      ctx.lineTo(cx - size * 0.22, cy + size * 0.32);
      // Скважина ключа
      ctx.moveTo(cx - size * 0.05, cy + size * 0.06);
      ctx.lineTo(cx - size * 0.05, cy - size * 0.04);
      ctx.lineTo(cx + size * 0.05, cy - size * 0.04);
      ctx.lineTo(cx + size * 0.05, cy + size * 0.06);
      ctx.arc(cx, cy + size * 0.10, size * 0.07, 0, Math.PI * 2);
      ctx.closePath();
      ctx.stroke();
    },
  },
  // 21. Единорог — профиль головы с рогом на лбу.
  {
    name: "Единорог",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.36, cy + size * 0.12);
      ctx.lineTo(cx - size * 0.26, cy + size * 0.34);
      ctx.lineTo(cx - size * 0.08, cy + size * 0.44);
      ctx.lineTo(cx + size * 0.16, cy + size * 0.46);
      ctx.bezierCurveTo(
        cx + size * 0.34, cy + size * 0.40,
        cx + size * 0.40, cy + size * 0.12,
        cx + size * 0.26, cy - size * 0.10
      );
      ctx.lineTo(cx + size * 0.12, cy - size * 0.26);
      ctx.lineTo(cx + size * 0.06, cy - size * 0.46);
      ctx.lineTo(cx - size * 0.04, cy - size * 0.30);
      // Рог
      ctx.lineTo(cx - size * 0.01, cy - size * 0.48);
      ctx.lineTo(cx - size * 0.13, cy - size * 0.62);
      ctx.lineTo(cx - size * 0.21, cy - size * 0.36);
      ctx.lineTo(cx - size * 0.31, cy - size * 0.08);
      ctx.lineTo(cx - size * 0.36, cy + size * 0.12);
      ctx.closePath();
      ctx.stroke();
    },
  },

  // 22. Парусник — корпус, мачта и треугольный парус.
  {
    name: "Парусник",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.30, cy + size * 0.14);
      ctx.lineTo(cx - size * 0.20, cy - size * 0.04);
      ctx.bezierCurveTo(
        cx - size * 0.14, cy - size * 0.14,
        cx + size * 0.14, cy - size * 0.14,
        cx + size * 0.20, cy - size * 0.04
      );
      ctx.lineTo(cx + size * 0.30, cy + size * 0.14);
      ctx.lineTo(cx + size * 0.10, cy + size * 0.14);
      ctx.lineTo(cx + size * 0.10, cy + size * 0.36);
      ctx.lineTo(cx - size * 0.10, cy + size * 0.36);
      ctx.lineTo(cx - size * 0.10, cy + size * 0.14);
      ctx.lineTo(cx - size * 0.30, cy + size * 0.14);
      // Мачта и парус
      ctx.moveTo(cx - size * 0.04, cy - size * 0.04);
      ctx.lineTo(cx, cy - size * 0.40);
      ctx.lineTo(cx + size * 0.28, cy - size * 0.04);
      ctx.lineTo(cx - size * 0.04, cy - size * 0.04);
      ctx.closePath();
      ctx.stroke();
    },
  },

  // 23. Гитара — корпус, сужение в поясе, гриф и головка.
  {
    name: "Гитара",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      ctx.ellipse(cx, cy + size * 0.10, size * 0.28, size * 0.22, 0, 0, Math.PI * 2);
      ctx.moveTo(cx - size * 0.22, cy - size * 0.02);
      ctx.bezierCurveTo(
        cx - size * 0.22, cy - size * 0.18,
        cx - size * 0.05, cy - size * 0.22,
        cx, cy - size * 0.22
      );
      ctx.bezierCurveTo(
        cx + size * 0.05, cy - size * 0.22,
        cx + size * 0.22, cy - size * 0.18,
        cx + size * 0.22, cy - size * 0.02
      );
      ctx.ellipse(cx, cy - size * 0.22, size * 0.20, size * 0.16, 0, 0, Math.PI * 2);
      ctx.moveTo(cx - size * 0.06, cy - size * 0.30);
      ctx.lineTo(cx - size * 0.06, cy - size * 0.56);
      ctx.lineTo(cx + size * 0.06, cy - size * 0.56);
      ctx.lineTo(cx + size * 0.06, cy - size * 0.30);
      ctx.lineTo(cx - size * 0.06, cy - size * 0.30);
      ctx.moveTo(cx - size * 0.11, cy - size * 0.56);
      ctx.lineTo(cx + size * 0.11, cy - size * 0.56);
      ctx.lineTo(cx + size * 0.11, cy - size * 0.64);
      ctx.lineTo(cx - size * 0.11, cy - size * 0.64);
      ctx.lineTo(cx - size * 0.11, cy - size * 0.56);
      ctx.closePath();
      ctx.stroke();
    },
  },

  // 24. Шлем космонавта — сфера шлема, визор и кольцо шеи.
  {
    name: "Шлем космонавта",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      ctx.arc(cx, cy - size * 0.06, size * 0.30, 0, Math.PI * 2);
      ctx.ellipse(cx, cy + size * 0.16, size * 0.26, size * 0.11, 0, 0, Math.PI * 2);
      // Визор
      ctx.moveTo(cx - size * 0.25, cy - size * 0.06);
      ctx.lineTo(cx - size * 0.25, cy - size * 0.20);
      ctx.bezierCurveTo(
        cx - size * 0.25, cy - size * 0.30,
        cx + size * 0.25, cy - size * 0.30,
        cx + size * 0.25, cy - size * 0.20
      );
      ctx.lineTo(cx + size * 0.25, cy - size * 0.06);
      ctx.lineTo(cx - size * 0.25, cy - size * 0.06);
      ctx.closePath();
      ctx.stroke();
    },
  },

  // 25. Черепаха — панцирь, голова, четыре лапки и хвост.
  {
    name: "Черепаха",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      ctx.arc(cx - size * 0.06, cy + size * 0.06, size * 0.30, 0, Math.PI * 2);
      // Голова
      ctx.moveTo(cx + size * 0.26, cy + size * 0.06);
      ctx.bezierCurveTo(
        cx + size * 0.36, cy - size * 0.04,
        cx + size * 0.42, cy + size * 0.06,
        cx + size * 0.32, cy + size * 0.16
      );
      ctx.lineTo(cx + size * 0.26, cy + size * 0.06);
      // Передние лапки
      ctx.moveTo(cx + size * 0.16, cy + size * 0.24);
      ctx.lineTo(cx + size * 0.30, cy + size * 0.34);
      ctx.lineTo(cx + size * 0.16, cy + size * 0.34);
      ctx.moveTo(cx + size * 0.12, cy - size * 0.14);
      ctx.lineTo(cx + size * 0.24, cy - size * 0.26);
      ctx.lineTo(cx + size * 0.12, cy - size * 0.26);
      // Задние лапки и хвост
      ctx.moveTo(cx - size * 0.10, cy + size * 0.30);
      ctx.lineTo(cx - size * 0.06, cy + size * 0.42);
      ctx.lineTo(cx - size * 0.20, cy + size * 0.42);
      ctx.moveTo(cx - size * 0.26, cy + size * 0.10);
      ctx.lineTo(cx - size * 0.36, cy + size * 0.06);
      ctx.lineTo(cx - size * 0.30, cy - size * 0.02);
      ctx.moveTo(cx - size * 0.10, cy - size * 0.08);
      ctx.lineTo(cx - size * 0.20, cy - size * 0.18);
      ctx.lineTo(cx - size * 0.06, cy - size * 0.18);
      ctx.closePath();
      ctx.stroke();
    },
  },
  // 26. Фламинго — S-образная шея, голова с клювом, тело и одна нога.
  {
    name: "Фламинго",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      ctx.ellipse(cx - size * 0.06, cy + size * 0.12, size * 0.20, size * 0.14, 0, 0, Math.PI * 2);
      ctx.moveTo(cx - size * 0.06, cy - size * 0.02);
      ctx.bezierCurveTo(
        cx - size * 0.16, cy - size * 0.18,
        cx + size * 0.04, cy - size * 0.32,
        cx - size * 0.02, cy - size * 0.42
      );
      ctx.bezierCurveTo(
        cx - size * 0.08, cy - size * 0.50,
        cx - size * 0.14, cy - size * 0.46,
        cx - size * 0.22, cy - size * 0.40
      );
      ctx.lineTo(cx - size * 0.16, cy - size * 0.34);
      ctx.bezierCurveTo(
        cx - size * 0.26, cy - size * 0.38,
        cx - size * 0.30, cy - size * 0.28,
        cx - size * 0.16, cy - size * 0.14
      );
      ctx.bezierCurveTo(
        cx - size * 0.06, cy,
        cx - size * 0.06, cy + size * 0.06,
        cx - size * 0.06, cy - size * 0.02
      );
      // Нога
      ctx.moveTo(cx - size * 0.14, cy + size * 0.26);
      ctx.lineTo(cx - size * 0.14, cy + size * 0.44);
      ctx.lineTo(cx + size * 0.04, cy + size * 0.44);
      ctx.lineTo(cx + size * 0.04, cy + size * 0.26);
      ctx.lineTo(cx - size * 0.14, cy + size * 0.26);
      ctx.closePath();
      ctx.stroke();
    },
  },

  // 27. Песочные часы — два треугольника и поток песка посередине.
  {
    name: "Песочные часы",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.30, cy - size * 0.30);
      ctx.lineTo(cx + size * 0.30, cy - size * 0.30);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx - size * 0.30, cy - size * 0.30);
      ctx.moveTo(cx - size * 0.30, cy + size * 0.30);
      ctx.lineTo(cx + size * 0.30, cy + size * 0.30);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx - size * 0.30, cy + size * 0.30);
      // Поток песка
      ctx.moveTo(cx - size * 0.18, cy - size * 0.14);
      ctx.lineTo(cx - size * 0.10, cy + size * 0.02);
      ctx.moveTo(cx + size * 0.18, cy + size * 0.14);
      ctx.lineTo(cx + size * 0.10, cy - size * 0.02);
      ctx.closePath();
      ctx.stroke();
    },
  },

  // 28. Звезда — равнобедренная пятиконечная звезда.
  {
    name: "Звезда",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      const rOuter = size * 0.38;
      const rInner = size * 0.16;
      for (let i = 0; i < 10; i++) {
        const angle = -Math.PI / 2 + (i * Math.PI) / 5;
        const r = i % 2 === 0 ? rOuter : rInner;
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
    },
  },

  // 29. Олень — голова с ветвистыми рогами.
  {
    name: "Олень",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.34, cy + size * 0.06);
      ctx.lineTo(cx - size * 0.24, cy + size * 0.30);
      ctx.lineTo(cx - size * 0.06, cy + size * 0.40);
      ctx.lineTo(cx + size * 0.12, cy + size * 0.38);
      ctx.bezierCurveTo(
        cx + size * 0.26, cy + size * 0.32,
        cx + size * 0.24, cy - size * 0.06,
        cx + size * 0.06, cy - size * 0.22
      );
      ctx.lineTo(cx - size * 0.04, cy - size * 0.34);
      ctx.lineTo(cx + size * 0.02, cy - size * 0.44);
      ctx.lineTo(cx + size * 0.10, cy - size * 0.26);
      // Рога
      ctx.moveTo(cx - size * 0.04, cy - size * 0.32);
      ctx.lineTo(cx - size * 0.16, cy - size * 0.44);
      ctx.lineTo(cx - size * 0.26, cy - size * 0.36);
      ctx.lineTo(cx - size * 0.12, cy - size * 0.26);
      ctx.moveTo(cx + size * 0.08, cy - size * 0.30);
      ctx.lineTo(cx + size * 0.14, cy - size * 0.42);
      ctx.lineTo(cx + size * 0.24, cy - size * 0.34);
      ctx.lineTo(cx + size * 0.10, cy - size * 0.22);
      ctx.lineTo(cx - size * 0.08, cy - size * 0.06);
      ctx.lineTo(cx - size * 0.26, cy - size * 0.06);
      ctx.lineTo(cx - size * 0.34, cy + size * 0.06);
      ctx.closePath();
      ctx.stroke();
    },
  },

  // 30. Кубок победителя — чаша с ручками, ножка и подставка.
  {
    name: "Кубок победителя",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      // Чаша
      ctx.moveTo(cx - size * 0.22, cy + size * 0.10);
      ctx.lineTo(cx - size * 0.22, cy - size * 0.18);
      ctx.bezierCurveTo(
        cx - size * 0.22, cy - size * 0.34,
        cx + size * 0.22, cy - size * 0.34,
        cx + size * 0.22, cy - size * 0.18
      );
      ctx.lineTo(cx + size * 0.22, cy + size * 0.10);
      // Ручки по бокам чаши
      ctx.moveTo(cx - size * 0.22, cy + size * 0.10);
      ctx.bezierCurveTo(
        cx - size * 0.34, cy + size * 0.10,
        cx - size * 0.34, cy - size * 0.08,
        cx - size * 0.22, cy - size * 0.08
      );
      ctx.moveTo(cx + size * 0.22, cy + size * 0.10);
      ctx.bezierCurveTo(
        cx + size * 0.34, cy + size * 0.10,
        cx + size * 0.34, cy - size * 0.08,
        cx + size * 0.22, cy - size * 0.08
      );
      // Ножка
      ctx.moveTo(cx - size * 0.08, cy + size * 0.10);
      ctx.lineTo(cx - size * 0.08, cy + size * 0.30);
      ctx.lineTo(cx + size * 0.08, cy + size * 0.30);
      ctx.lineTo(cx + size * 0.08, cy + size * 0.10);
      ctx.lineTo(cx - size * 0.08, cy + size * 0.10);
      // Подставка
      ctx.moveTo(cx - size * 0.26, cy + size * 0.30);
      ctx.lineTo(cx - size * 0.26, cy + size * 0.44);
      ctx.lineTo(cx + size * 0.26, cy + size * 0.44);
      ctx.lineTo(cx + size * 0.26, cy + size * 0.30);
      ctx.lineTo(cx - size * 0.26, cy + size * 0.30);
      ctx.closePath();
      ctx.stroke();
    },
  },

  // 31. Кристалл-пирамида — высокая гранёная пирамида с гранями.
  {
    name: "Кристалл-пирамида",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      // Внешний контур пирамиды
      ctx.moveTo(cx, cy - size * 0.45);
      ctx.lineTo(cx - size * 0.34, cy + size * 0.45);
      ctx.lineTo(cx + size * 0.34, cy + size * 0.45);
      ctx.lineTo(cx, cy - size * 0.45);
      // Гребень посередине и боковые грани кристалла
      ctx.moveTo(cx, cy - size * 0.45);
      ctx.lineTo(cx, cy + size * 0.45);
      ctx.moveTo(cx - size * 0.17, cy + size * 0.45);
      ctx.lineTo(cx, cy - size * 0.12);
      ctx.moveTo(cx + size * 0.17, cy + size * 0.45);
      ctx.lineTo(cx, cy - size * 0.12);
      ctx.closePath();
      ctx.stroke();
    },
  },

  // 32. Космический шаттл — корабль с носом, крыльями и килем.
  {
    name: "Космический шаттл",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      ctx.moveTo(cx, cy - size * 0.44);
      ctx.lineTo(cx - size * 0.10, cy - size * 0.10);
      ctx.lineTo(cx - size * 0.28, cy - size * 0.10);
      ctx.lineTo(cx - size * 0.46, cy + size * 0.30);
      ctx.lineTo(cx - size * 0.22, cy + size * 0.14);
      ctx.lineTo(cx - size * 0.20, cy + size * 0.44);
      ctx.lineTo(cx + size * 0.20, cy + size * 0.44);
      ctx.lineTo(cx + size * 0.22, cy + size * 0.14);
      ctx.lineTo(cx + size * 0.46, cy + size * 0.30);
      ctx.lineTo(cx + size * 0.28, cy - size * 0.10);
      ctx.lineTo(cx + size * 0.10, cy - size * 0.10);
      ctx.lineTo(cx, cy - size * 0.44);
      ctx.closePath();
      ctx.stroke();
    },
  },

  // 33. Дельфин — боковой профиль с плавником и хвостом-лопастями.
  {
    name: "Дельфин",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      ctx.moveTo(cx + size * 0.40, cy - size * 0.08);
      ctx.bezierCurveTo(
        cx + size * 0.18, cy - size * 0.30,
        cx - size * 0.10, cy - size * 0.30,
        cx - size * 0.26, cy - size * 0.10
      );
      ctx.lineTo(cx - size * 0.36, cy + size * 0.02);
      ctx.lineTo(cx - size * 0.46, cy + size * 0.18);
      ctx.lineTo(cx - size * 0.32, cy + size * 0.04);
      ctx.lineTo(cx - size * 0.46, cy - size * 0.18);
      ctx.lineTo(cx - size * 0.30, cy - size * 0.02);
      ctx.bezierCurveTo(
        cx - size * 0.10, cy - size * 0.04,
        cx + size * 0.16, cy - size * 0.04,
        cx + size * 0.40, cy - size * 0.08
      );
      ctx.closePath();
      ctx.stroke();
    },
  },

  // 34. Замок-башня — башня с зубцами на вершине и арочной дверью.
  {
    name: "Замок-башня",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      // Стены с зубцами
      ctx.moveTo(cx - size * 0.22, cy + size * 0.44);
      ctx.lineTo(cx - size * 0.22, cy - size * 0.08);
      ctx.lineTo(cx - size * 0.14, cy - size * 0.08);
      ctx.lineTo(cx - size * 0.14, cy - size * 0.28);
      ctx.lineTo(cx - size * 0.06, cy - size * 0.28);
      ctx.lineTo(cx - size * 0.06, cy - size * 0.08);
      ctx.lineTo(cx + size * 0.02, cy - size * 0.08);
      ctx.lineTo(cx + size * 0.02, cy - size * 0.28);
      ctx.lineTo(cx + size * 0.10, cy - size * 0.28);
      ctx.lineTo(cx + size * 0.10, cy - size * 0.08);
      ctx.lineTo(cx + size * 0.22, cy - size * 0.08);
      ctx.lineTo(cx + size * 0.22, cy + size * 0.44);
      ctx.lineTo(cx - size * 0.22, cy + size * 0.44);
      // Арочная дверь
      ctx.moveTo(cx - size * 0.09, cy + size * 0.44);
      ctx.lineTo(cx - size * 0.09, cy + size * 0.14);
      ctx.arc(cx, cy + size * 0.14, size * 0.09, Math.PI, 0);
      ctx.lineTo(cx + size * 0.09, cy + size * 0.44);
      ctx.lineTo(cx - size * 0.09, cy + size * 0.44);
      ctx.closePath();
      ctx.stroke();
    },
  },

  // 35. Клевер (четырёхлистник) — четыре листа на стебле.
  {
    name: "Клевер (четырёхлистник)",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      ctx.ellipse(cx, cy - size * 0.24, size * 0.15, size * 0.26, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + size * 0.24, cy, size * 0.26, size * 0.15, 0, 0, Math.PI * 2);
      ctx.ellipse(cx, cy + size * 0.24, size * 0.15, size * 0.26, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - size * 0.24, cy, size * 0.26, size * 0.15, 0, 0, Math.PI * 2);
      ctx.moveTo(cx - size * 0.05, cy + size * 0.12);
      ctx.lineTo(cx - size * 0.05, cy + size * 0.44);
      ctx.lineTo(cx + size * 0.05, cy + size * 0.44);
      ctx.lineTo(cx + size * 0.05, cy + size * 0.12);
      ctx.lineTo(cx - size * 0.05, cy + size * 0.12);
      ctx.closePath();
      ctx.stroke();
    },
  },

  // 36. Телескоп — труба на треноге, нацеленная в небо.
  {
    name: "Телескоп",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      // Труба (наклонена вверх и вправо)
      ctx.moveTo(cx - size * 0.06, cy + size * 0.28);
      ctx.lineTo(cx + size * 0.22, cy - size * 0.28);
      ctx.lineTo(cx + size * 0.30, cy - size * 0.32);
      ctx.lineTo(cx + size * 0.02, cy + size * 0.24);
      ctx.lineTo(cx - size * 0.06, cy + size * 0.28);
      // Входная линза
      ctx.ellipse(cx + size * 0.26, cy - size * 0.30, size * 0.09, size * 0.09, -0.5, 0, Math.PI * 2);
      // Ножки тренога
      ctx.moveTo(cx - size * 0.06, cy + size * 0.28);
      ctx.lineTo(cx - size * 0.20, cy + size * 0.46);
      ctx.moveTo(cx + size * 0.02, cy + size * 0.24);
      ctx.lineTo(cx + size * 0.16, cy + size * 0.46);
      ctx.closePath();
      ctx.stroke();
    },
  },

  // 37. Панда — голова с ушками и пухлое туловище.
  {
    name: "Панда",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      ctx.ellipse(cx - size * 0.26, cy - size * 0.34, size * 0.11, size * 0.11, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + size * 0.26, cy - size * 0.34, size * 0.11, size * 0.11, 0, 0, Math.PI * 2);
      ctx.ellipse(cx, cy - size * 0.12, size * 0.30, size * 0.30, 0, 0, Math.PI * 2);
      ctx.ellipse(cx, cy + size * 0.20, size * 0.32, size * 0.28, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - size * 0.16, cy + size * 0.38, size * 0.10, size * 0.09, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + size * 0.16, cy + size * 0.38, size * 0.10, size * 0.09, 0, 0, Math.PI * 2);
      ctx.moveTo(cx - size * 0.24, cy + size * 0.16);
      ctx.lineTo(cx - size * 0.34, cy + size * 0.24);
      ctx.lineTo(cx - size * 0.26, cy + size * 0.32);
      ctx.lineTo(cx - size * 0.20, cy + size * 0.24);
      ctx.moveTo(cx + size * 0.24, cy + size * 0.16);
      ctx.lineTo(cx + size * 0.34, cy + size * 0.24);
      ctx.lineTo(cx + size * 0.26, cy + size * 0.32);
      ctx.lineTo(cx + size * 0.20, cy + size * 0.24);
      ctx.closePath();
      ctx.stroke();
    },
  },

  // 38. Штурвал — кораблеуправляющее колесо с ободом и спицами.
  {
    name: "Штурвал",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, size * 0.30, size * 0.30, 0, 0, Math.PI * 2);
      ctx.ellipse(cx, cy, size * 0.10, size * 0.10, 0, 0, Math.PI * 2);
      for (let i = 0; i < 6; i++) {
        const angle = (i * Math.PI) / 3;
        ctx.moveTo(cx + Math.cos(angle) * size * 0.10, cy + Math.sin(angle) * size * 0.10);
        ctx.lineTo(cx + Math.cos(angle) * size * 0.30, cy + Math.sin(angle) * size * 0.30);
      }
      ctx.closePath();
      ctx.stroke();
    },
  },

  // 39. Скрипка — корпус, гриф и головка со скруткой.
  {
    name: "Скрипка",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + size * 0.42);
      ctx.bezierCurveTo(
        cx + size * 0.28, cy + size * 0.22,
        cx + size * 0.30, cy - size * 0.02,
        cx + size * 0.18, cy - size * 0.16
      );
      ctx.bezierCurveTo(
        cx + size * 0.24, cy - size * 0.30,
        cx + size * 0.18, cy - size * 0.40,
        cx + size * 0.06, cy - size * 0.46
      );
      ctx.lineTo(cx + size * 0.04, cy - size * 0.52);
      ctx.bezierCurveTo(
        cx + size * 0.08, cy - size * 0.60,
        cx - size * 0.06, cy - size * 0.60,
        cx - size * 0.04, cy - size * 0.52
      );
      ctx.lineTo(cx - size * 0.06, cy - size * 0.46);
      ctx.bezierCurveTo(
        cx - size * 0.18, cy - size * 0.40,
        cx - size * 0.24, cy - size * 0.30,
        cx - size * 0.18, cy - size * 0.16
      );
      ctx.bezierCurveTo(
        cx - size * 0.30, cy - size * 0.02,
        cx - size * 0.28, cy + size * 0.22,
        cx, cy + size * 0.42
      );
      // f-отверстия
      ctx.moveTo(cx - size * 0.10, cy - size * 0.05);
      ctx.bezierCurveTo(cx - size * 0.06, cy, cx - size * 0.08, cy + size * 0.06, cx - size * 0.10, cy + size * 0.10);
      ctx.moveTo(cx + size * 0.10, cy - size * 0.05);
      ctx.bezierCurveTo(cx + size * 0.06, cy, cx + size * 0.08, cy + size * 0.06, cx + size * 0.10, cy + size * 0.10);
      ctx.closePath();
      ctx.stroke();
    },
  },

  // 40. Вулканический остров — остров с конусом вулкана и дымом.
  {
    name: "Вулканический остров",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.38, cy + size * 0.30);
      ctx.lineTo(cx - size * 0.26, cy + size * 0.12);
      ctx.lineTo(cx - size * 0.18, cy + size * 0.20);
      ctx.lineTo(cx - size * 0.22, cy - size * 0.02);
      ctx.lineTo(cx, cy - size * 0.40);
      ctx.lineTo(cx + size * 0.22, cy - size * 0.02);
      ctx.lineTo(cx + size * 0.18, cy + size * 0.20);
      ctx.lineTo(cx + size * 0.26, cy + size * 0.12);
      ctx.lineTo(cx + size * 0.38, cy + size * 0.30);
      ctx.lineTo(cx - size * 0.38, cy + size * 0.30);
      ctx.moveTo(cx, cy - size * 0.40);
      ctx.bezierCurveTo(cx - size * 0.10, cy - size * 0.52, cx + size * 0.14, cy - size * 0.60, cx, cy - size * 0.70);
      ctx.moveTo(cx - size * 0.04, cy - size * 0.44);
      ctx.bezierCurveTo(cx - size * 0.12, cy - size * 0.50, cx, cy - size * 0.56, cx - size * 0.06, cy - size * 0.62);
      ctx.closePath();
      ctx.stroke();
    },
  },

  // 41. Снежный барс — хищник с длинным хвостом.
  {
    name: "Снежный барс",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.32, cy + size * 0.02);
      ctx.lineTo(cx - size * 0.20, cy - size * 0.10);
      ctx.lineTo(cx - size * 0.10, cy - size * 0.22);
      ctx.lineTo(cx - size * 0.02, cy - size * 0.12);
      ctx.lineTo(cx + size * 0.04, cy - size * 0.22);
      ctx.lineTo(cx + size * 0.12, cy - size * 0.10);
      ctx.lineTo(cx + size * 0.22, cy - size * 0.02);
      ctx.lineTo(cx + size * 0.34, cy - size * 0.05);
      ctx.lineTo(cx + size * 0.32, cy + size * 0.14);
      ctx.lineTo(cx + size * 0.48, cy + size * 0.10);
      ctx.lineTo(cx + size * 0.58, cy - size * 0.05);
      ctx.lineTo(cx + size * 0.44, cy - size * 0.20);
      ctx.lineTo(cx + size * 0.30, cy + size * 0.02);
      ctx.lineTo(cx + size * 0.24, cy + size * 0.24);
      ctx.lineTo(cx - size * 0.06, cy + size * 0.28);
      ctx.lineTo(cx - size * 0.18, cy + size * 0.10);
      ctx.lineTo(cx - size * 0.32, cy + size * 0.02);
      ctx.moveTo(cx - size * 0.14, cy + size * 0.10);
      ctx.lineTo(cx - size * 0.14, cy + size * 0.30);
      ctx.lineTo(cx - size * 0.06, cy + size * 0.30);
      ctx.lineTo(cx - size * 0.06, cy + size * 0.10);
      ctx.closePath();
      ctx.stroke();
    },
  },

  // 42. Летающая тарелка (НЛО) — диск с куполом и лучом.
  {
    name: "Летающая тарелка (НЛО)",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, size * 0.34, size * 0.10, 0, 0, Math.PI * 2);
      ctx.ellipse(cx, cy - size * 0.16, size * 0.16, size * 0.12, 0, 0, Math.PI * 2);
      ctx.moveTo(cx - size * 0.06, cy + size * 0.10);
      ctx.lineTo(cx, cy + size * 0.36);
      ctx.lineTo(cx + size * 0.06, cy + size * 0.10);
      ctx.closePath();
      ctx.stroke();
    },
  },

  // 43. Перо Жар-птицы — длинное перо с «глазом» у конца.
  {
    name: "Перо Жар-птицы",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + size * 0.42);
      ctx.lineTo(cx - size * 0.05, cy + size * 0.30);
      ctx.bezierCurveTo(
        cx - size * 0.09, cy + size * 0.05,
        cx - size * 0.14, cy - size * 0.15,
        cx - size * 0.07, cy - size * 0.32
      );
      ctx.bezierCurveTo(
        cx, cy - size * 0.44,
        cx + size * 0.04, cy - size * 0.40,
        cx + size * 0.08, cy - size * 0.30
      );
      ctx.bezierCurveTo(
        cx + size * 0.14, cy - size * 0.10,
        cx + size * 0.10, cy + size * 0.05,
        cx + size * 0.05, cy + size * 0.30
      );
      ctx.lineTo(cx, cy + size * 0.42);
      ctx.ellipse(cx, cy - size * 0.20, size * 0.06, size * 0.11, 0, 0, Math.PI * 2);
      ctx.moveTo(cx, cy + size * 0.42);
      ctx.lineTo(cx, cy - size * 0.34);
      ctx.closePath();
      ctx.stroke();
    },
  },

  // 44. Компас — круглый корпус со стрелой и рисками.
  {
    name: "Компас",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, size * 0.28, size * 0.28, 0, 0, Math.PI * 2);
      ctx.ellipse(cx, cy, size * 0.07, size * 0.07, 0, 0, Math.PI * 2);
      ctx.moveTo(cx - size * 0.05, cy - size * 0.22);
      ctx.lineTo(cx, cy - size * 0.28);
      ctx.lineTo(cx + size * 0.05, cy - size * 0.22);
      ctx.lineTo(cx, cy - size * 0.10);
      ctx.moveTo(cx - size * 0.05, cy + size * 0.22);
      ctx.lineTo(cx, cy + size * 0.28);
      ctx.lineTo(cx + size * 0.05, cy + size * 0.22);
      ctx.lineTo(cx, cy + size * 0.10);
      ctx.moveTo(cx - size * 0.26, cy);
      ctx.lineTo(cx - size * 0.19, cy);
      ctx.moveTo(cx + size * 0.19, cy);
      ctx.lineTo(cx + size * 0.26, cy);
      ctx.closePath();
      ctx.stroke();
    },
  },

  // 45. Лиса — профиль с пушистым хвостом-кольцом.
  {
    name: "Лиса",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.26, cy - size * 0.04);
      ctx.lineTo(cx - size * 0.14, cy - size * 0.18);
      ctx.lineTo(cx - size * 0.06, cy - size * 0.28);
      ctx.lineTo(cx + size * 0.02, cy - size * 0.18);
      ctx.lineTo(cx + size * 0.10, cy - size * 0.24);
      ctx.lineTo(cx + size * 0.16, cy - size * 0.10);
      ctx.lineTo(cx + size * 0.24, cy + size * 0.02);
      ctx.lineTo(cx + size * 0.30, cy + size * 0.16);
      ctx.lineTo(cx + size * 0.44, cy + size * 0.08);
      ctx.lineTo(cx + size * 0.52, cy - size * 0.12);
      ctx.lineTo(cx + size * 0.40, cy - size * 0.24);
      ctx.lineTo(cx + size * 0.24, cy - size * 0.06);
      ctx.lineTo(cx + size * 0.24, cy + size * 0.22);
      ctx.lineTo(cx - size * 0.08, cy + size * 0.26);
      ctx.lineTo(cx - size * 0.20, cy + size * 0.10);
      ctx.lineTo(cx - size * 0.26, cy - size * 0.04);
      ctx.moveTo(cx - size * 0.12, cy + size * 0.10);
      ctx.lineTo(cx - size * 0.12, cy + size * 0.28);
      ctx.lineTo(cx - size * 0.04, cy + size * 0.28);
      ctx.lineTo(cx - size * 0.04, cy + size * 0.10);
      ctx.closePath();
      ctx.stroke();
    },
  },

  // 46. Факел — рукав и пламя.
  {
    name: "Факел",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.06, cy + size * 0.40);
      ctx.lineTo(cx + size * 0.06, cy + size * 0.40);
      ctx.lineTo(cx + size * 0.06, cy - size * 0.04);
      ctx.lineTo(cx - size * 0.06, cy - size * 0.04);
      ctx.lineTo(cx - size * 0.06, cy + size * 0.40);
      ctx.moveTo(cx, cy - size * 0.04);
      ctx.bezierCurveTo(
        cx - size * 0.14, cy - size * 0.04,
        cx - size * 0.18, cy - size * 0.26,
        cx, cy - size * 0.40
      );
      ctx.bezierCurveTo(
        cx + size * 0.18, cy - size * 0.26,
        cx + size * 0.14, cy - size * 0.04,
        cx, cy - size * 0.04
      );
      ctx.closePath();
      ctx.stroke();
    },
  },

  // 47. Осьминог — голова и щупальца.
  {
    name: "Осьминог",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      ctx.ellipse(cx, cy - size * 0.08, size * 0.24, size * 0.18, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - size * 0.08, cy - size * 0.12, size * 0.05, size * 0.05, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + size * 0.08, cy - size * 0.12, size * 0.05, size * 0.05, 0, 0, Math.PI * 2);
      ctx.moveTo(cx - size * 0.12, cy + size * 0.06);
      ctx.bezierCurveTo(cx - size * 0.26, cy + size * 0.14, cx - size * 0.36, cy + size * 0.28, cx - size * 0.30, cy + size * 0.40);
      ctx.moveTo(cx - size * 0.04, cy + size * 0.04);
      ctx.bezierCurveTo(cx - size * 0.14, cy + size * 0.16, cx - size * 0.26, cy + size * 0.34, cx - size * 0.20, cy + size * 0.44);
      ctx.moveTo(cx + size * 0.04, cy + size * 0.02);
      ctx.bezierCurveTo(cx - size * 0.02, cy + size * 0.18, cx - size * 0.10, cy + size * 0.36, cx - size * 0.06, cy + size * 0.44);
      ctx.moveTo(cx + size * 0.12, cy + size * 0.06);
      ctx.bezierCurveTo(cx + size * 0.26, cy + size * 0.14, cx + size * 0.36, cy + size * 0.28, cx + size * 0.30, cy + size * 0.40);
      ctx.moveTo(cx + size * 0.04, cy + size * 0.04);
      ctx.bezierCurveTo(cx + size * 0.14, cy + size * 0.16, cx + size * 0.26, cy + size * 0.34, cx + size * 0.20, cy + size * 0.44);
      ctx.moveTo(cx - size * 0.04, cy + size * 0.02);
      ctx.bezierCurveTo(cx + size * 0.02, cy + size * 0.18, cx + size * 0.10, cy + size * 0.36, cx + size * 0.06, cy + size * 0.44);
      ctx.closePath();
      ctx.stroke();
    },
  },

  // 48. Меч и щит — щит с вертикальным мечом сзади.
  {
    name: "Меч и щит",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + size * 0.44);
      ctx.bezierCurveTo(
        cx + size * 0.22, cy + size * 0.26,
        cx + size * 0.26, cy - size * 0.04,
        cx + size * 0.18, cy - size * 0.20
      );
      ctx.bezierCurveTo(
        cx + size * 0.12, cy - size * 0.34,
        cx, cy - size * 0.38,
        cx, cy - size * 0.38
      );
      ctx.bezierCurveTo(
        cx, cy - size * 0.38,
        cx - size * 0.12, cy - size * 0.34,
        cx - size * 0.18, cy - size * 0.20
      );
      ctx.bezierCurveTo(
        cx - size * 0.26, cy - size * 0.04,
        cx - size * 0.22, cy + size * 0.26,
        cx, cy + size * 0.44
      );
      ctx.moveTo(cx - size * 0.05, cy - size * 0.38);
      ctx.lineTo(cx - size * 0.05, cy + size * 0.12);
      ctx.lineTo(cx + size * 0.05, cy + size * 0.12);
      ctx.lineTo(cx + size * 0.05, cy - size * 0.38);
      ctx.moveTo(cx - size * 0.13, cy - size * 0.32);
      ctx.lineTo(cx + size * 0.13, cy - size * 0.32);
      ctx.ellipse(cx, cy - size * 0.42, size * 0.06, size * 0.06, 0, 0, Math.PI * 2);
      ctx.closePath();
      ctx.stroke();
    },
  },

  // 49. Жар-птица — птица с чубчиком и длинным хвостом.
  {
    name: "Жар-птица",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.30, cy - size * 0.04);
      ctx.lineTo(cx - size * 0.18, cy - size * 0.16);
      ctx.lineTo(cx - size * 0.08, cy - size * 0.30);
      ctx.lineTo(cx + size * 0.02, cy - size * 0.18);
      ctx.lineTo(cx + size * 0.08, cy - size * 0.26);
      ctx.lineTo(cx + size * 0.14, cy - size * 0.12);
      ctx.lineTo(cx + size * 0.22, cy - size * 0.08);
      ctx.lineTo(cx + size * 0.30, cy + size * 0.02);
      ctx.bezierCurveTo(
        cx + size * 0.44, cy - size * 0.10,
        cx + size * 0.56, cy + size * 0.08,
        cx + size * 0.40, cy + size * 0.30
      );
      ctx.bezierCurveTo(
        cx + size * 0.52, cy + size * 0.46,
        cx + size * 0.34, cy + size * 0.34,
        cx + size * 0.22, cy + size * 0.20
      );
      ctx.lineTo(cx + size * 0.08, cy + size * 0.14);
      ctx.lineTo(cx - size * 0.04, cy + size * 0.10);
      ctx.lineTo(cx - size * 0.16, cy + size * 0.02);
      ctx.lineTo(cx - size * 0.30, cy - size * 0.04);
      ctx.moveTo(cx + size * 0.14, cy - size * 0.04);
      ctx.bezierCurveTo(cx + size * 0.24, cy + size * 0.02, cx + size * 0.22, cy + size * 0.12, cx + size * 0.12, cy + size * 0.10);
      ctx.closePath();
      ctx.stroke();
    },
  },

  // 50. Королевский скипетр — жезл с навершием и шаром.
  {
    name: "Королевский скипетр",
    draw: function (ctx, cx, cy, size) {
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.05, cy + size * 0.42);
      ctx.lineTo(cx + size * 0.05, cy + size * 0.42);
      ctx.lineTo(cx + size * 0.05, cy - size * 0.06);
      ctx.lineTo(cx - size * 0.05, cy - size * 0.06);
      ctx.lineTo(cx - size * 0.05, cy + size * 0.42);
      ctx.ellipse(cx, cy - size * 0.16, size * 0.10, size * 0.10, 0, 0, Math.PI * 2);
      ctx.moveTo(cx - size * 0.10, cy - size * 0.26);
      ctx.lineTo(cx + size * 0.10, cy - size * 0.26);
      ctx.moveTo(cx, cy - size * 0.26);
      ctx.lineTo(cx, cy - size * 0.36);
      ctx.ellipse(cx, cy + size * 0.42, size * 0.09, size * 0.05, 0, 0, Math.PI * 2);
      ctx.closePath();
      ctx.stroke();
    },
  },
];

window.shapes = shapes;

// ─── Яркие неоновые палитры ───
// Каждая палитра: [основной неон, дополнительный неон, светлый акцент].
// Уровни 1–30 берут палитру по порядку, с 31-го уровня палитры повторяются по кругу.
const neonPalettes = [
  ['#ff00ff', '#00ffff', '#ffffff'],
  ['#00ff88', '#00ccff', '#ffffff'],
  ['#ffff00', '#ff0055', '#ffffff'],
  ['#ff0040', '#ffcc00', '#ffffff'],
  ['#9d00ff', '#00ffcc', '#ffffff'],
  ['#00ff00', '#ff00ff', '#ffffff'],
  ['#00ffff', '#ff00ff', '#ffffff'],
  ['#ff3300', '#00ffdd', '#ffffff'],
];

/**
 * Возвращает неоновую палитру для указанного уровня.
 * После 30-го уровня палитры идут по кругу (циклически).
 */
function getNeonPalette(level) {
  return neonPalettes[(level - 1) % neonPalettes.length];
}

window.neonPalettes = neonPalettes;
window.getNeonPalette = getNeonPalette;