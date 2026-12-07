// phase margin of (2/T^2)(1+T s)/s^2 * 1/(1+tr s) * 1/(1+tc s)
for (const T of [0.34, 0.6, 1.5, 2.0]) for (const tc of [0.24,0.26,0.28]) {
  const K = 2/(T*T); let wc = null;
  for (let w = 0.01; w < 50; w += 0.0005) { const mag = K*Math.hypot(1,T*w)/(w*w*Math.hypot(1,0.08*w)*Math.hypot(1,tc*w)); if (mag <= 1) { wc = w; break; } }
  const ph = -180 + (Math.atan(T*wc) - Math.atan(0.08*wc) - Math.atan(tc*wc))*180/Math.PI;
  console.log(`T_L ${T} tc ${tc}: crossover ${wc.toFixed(2)} rad/s, PM ${(180+ph).toFixed(1)} deg`);
}
