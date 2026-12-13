// Tilt demo. Copies the mapping in car_receiver.ino, loop():
//   PWMForward  = map(tiltAngleX, -45, 45, -1023, 1023)
//   PWMSteering = map(tiltAngleY, -45, 45, -1023, 1023)
//   motor_1_speed = PWMForward + PWMSteering + uForward + uSteering
//   motor_2_speed = PWMForward - PWMSteering + uForward - uSteering
// A negative speed selects the reverse direction pins and is then made positive.
// The speed is capped at 1023 with min(). uForward and uSteering are 0 here.
(function () {
  'use strict';

  // Arduino map(): integer arguments, integer math, division truncates toward zero.
  function arduinoMap(x, inMin, inMax, outMin, outMax) {
    x = Math.trunc(x);
    return Math.trunc(((x - inMin) * (outMax - outMin)) / (inMax - inMin)) + outMin;
  }

  // One motor: returns direction label and the PWM value written with analogWrite().
  function drive(speed) {
    var reverse = speed < 0;
    var pwm = Math.min(Math.abs(speed), 1023);
    return { reverse: reverse, pwm: pwm };
  }

  function compute(x, y) {
    var f = arduinoMap(x, -45, 45, -1023, 1023);
    var s = arduinoMap(y, -45, 45, -1023, 1023);
    return { f: f, s: s, m1: f + s, m2: f - s };
  }

  // Self-check against values worked out by hand from the sketch's formulas.
  (function selfTest() {
    var l = compute(0, 0), f = compute(45, 0), r = compute(-45, 0), p = compute(0, 45), t = compute(1, 0);
    console.assert(l.f === 0 && l.m1 === 0 && l.m2 === 0, 'level is stopped');
    console.assert(f.m1 === 1023 && f.m2 === 1023, 'X=45 is full forward');
    console.assert(r.m1 === -1023 && r.m2 === -1023, 'X=-45 is full reverse');
    console.assert(p.m1 === 1023 && p.m2 === -1023, 'Y=45 pivots');
    console.assert(t.f === 22, 'map() truncates: X=1 gives 22');
  })();

  var tx = document.getElementById('tx');
  var ty = document.getElementById('ty');
  var txv = document.getElementById('txv');
  var tyv = document.getElementById('tyv');
  var dot = document.getElementById('dot');
  var pad = document.getElementById('pad');
  var calc = document.getElementById('calc');

  function signed(n) { return (n > 0 ? '+' : '') + n; }

  function motorRow(n, speed) {
    var m = drive(speed);
    var pct = Math.round((m.pwm / 1023) * 100);
    document.getElementById('d' + n).textContent = speed === 0 ? 'stopped' : (m.reverse ? 'reverse' : 'forward');
    document.getElementById('p' + n).textContent = m.pwm;
    document.getElementById('u' + n).textContent = pct + '%';
    document.getElementById('b' + n).style.width = pct + '%';
    return m;
  }

  function update() {
    var x = Number(tx.value);
    var y = Number(ty.value);
    var r = compute(x, y);
    txv.textContent = signed(x);
    tyv.textContent = signed(y);
    motorRow(1, r.m1);
    motorRow(2, r.m2);

    // Pad: Y tilt is horizontal, X tilt is vertical (up is positive). 120 px = 90 degrees.
    dot.setAttribute('cx', 120 + (y / 90) * 108);
    dot.setAttribute('cy', 120 - (x / 90) * 108);

    var p1 = Math.min(Math.abs(r.m1), 1023);
    var p2 = Math.min(Math.abs(r.m2), 1023);
    calc.textContent =
      'PWMForward  = map(' + x + ', -45, 45, -1023, 1023) = ' + r.f + '\n' +
      'PWMSteering = map(' + y + ', -45, 45, -1023, 1023) = ' + r.s + '\n' +
      'motor_1_speed = ' + r.f + ' + ' + r.s + ' = ' + r.m1 + '  ->  min(abs, 1023) = ' + p1 + '\n' +
      'motor_2_speed = ' + r.f + ' - ' + r.s + ' = ' + r.m2 + '  ->  min(abs, 1023) = ' + p2;
  }

  tx.addEventListener('input', update);
  ty.addEventListener('input', update);

  Array.prototype.forEach.call(document.querySelectorAll('.presets button'), function (b) {
    b.addEventListener('click', function () {
      tx.value = b.getAttribute('data-x');
      ty.value = b.getAttribute('data-y');
      update();
    });
  });

  // Drag the dot: pointer position -> sliders (clamped to -90..90).
  function fromPointer(e) {
    var box = pad.getBoundingClientRect();
    var px = ((e.clientX - box.left) / box.width) * 240;
    var py = ((e.clientY - box.top) / box.height) * 240;
    var clamp = function (v) { return Math.max(-90, Math.min(90, Math.round(v))); };
    ty.value = clamp(((px - 120) / 108) * 90);
    tx.value = clamp(((120 - py) / 108) * 90);
    update();
  }
  pad.addEventListener('pointerdown', function (e) {
    pad.setPointerCapture(e.pointerId);
    pad.classList.add('drag');
    fromPointer(e);
  });
  pad.addEventListener('pointermove', function (e) {
    if (pad.classList.contains('drag')) fromPointer(e);
  });
  function end() { pad.classList.remove('drag'); }
  pad.addEventListener('pointerup', end);
  pad.addEventListener('pointercancel', end);

  update();
})();
