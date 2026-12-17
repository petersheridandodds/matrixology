// Matrixology: SVD of image channels, in a worker so the page stays responsive.
// Uses ml-matrix (MIT) for the symmetric eigendecomposition.
importScripts('matrix.umd.js');

onmessage = (e) => {
  const { id, w, h, chans } = e.data;
  const res = [];
  for (let c = 0; c < chans.length; c++) {
    res.push(svd(chans[c], h, w));
    postMessage({ id, progress: (c + 1) / chans.length });
  }
  const buffers = [];
  res.forEach(r => buffers.push(r.U.buffer, r.V.buffer, r.s.buffer));
  postMessage({ id, done: true, res }, buffers);
};

// A is row-major, m rows by n columns. Returns rank-ordered factors:
// U[r*m + i], V[r*n + j], s[r], so A = sum_r s[r] u_r v_r^T.
function svd(A, m, n) {
  const tall = m >= n;
  const p = Math.min(m, n);
  // Rows of B are the vectors whose Gram matrix we need (length q).
  // tall: Gram of the columns (B = A^T, p = n rows of length m); else rows of A.
  let B, q;
  if (tall) {
    B = new Float64Array(n * m);
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) B[j * m + i] = A[i * n + j];
    q = m;
  } else {
    B = Float64Array.from(A);
    q = n;
  }
  const G = [];
  for (let a = 0; a < p; a++) G.push(new Array(p));
  for (let a = 0; a < p; a++) {
    const oa = a * q;
    for (let b = a; b < p; b++) {
      const ob = b * q;
      let t = 0;
      for (let k = 0; k < q; k++) t += B[oa + k] * B[ob + k];
      G[a][b] = t; G[b][a] = t;
    }
  }
  const evd = new mlMatrix.EigenvalueDecomposition(new mlMatrix.Matrix(G), { assumeSymmetric: true });
  const lam = evd.realEigenvalues;
  const X = evd.eigenvectorMatrix;
  const order = lam.map((v, i) => i).sort((x, y) => lam[y] - lam[x]);
  const s = new Float64Array(p);
  const U = new Float32Array(p * m);
  const V = new Float32Array(p * n);
  const s1 = Math.sqrt(Math.max(lam[order[0]], 0));
  for (let r = 0; r < p; r++) {
    const col = order[r];
    const sig = Math.sqrt(Math.max(lam[col], 0));
    if (!(sig > s1 * 1e-6)) continue; // numerically zero: leave the layer empty
    s[r] = sig;
    // x = eigenvector of the small Gram matrix (length p)
    const x = new Float64Array(p);
    for (let a = 0; a < p; a++) x[a] = X.get(a, col);
    if (tall) {
      // v = x (length n); u = A v / sigma (length m)
      for (let j = 0; j < n; j++) V[r * n + j] = x[j];
      for (let i = 0; i < m; i++) {
        let t = 0; const oi = i * n;
        for (let j = 0; j < n; j++) t += A[oi + j] * x[j];
        U[r * m + i] = t / sig;
      }
    } else {
      // u = x (length m); v = A^T u / sigma (length n)
      for (let i = 0; i < m; i++) U[r * m + i] = x[i];
      const v = new Float64Array(n);
      for (let i = 0; i < m; i++) {
        const xi = x[i]; if (xi === 0) continue; const oi = i * n;
        for (let j = 0; j < n; j++) v[j] += A[oi + j] * xi;
      }
      for (let j = 0; j < n; j++) V[r * n + j] = v[j] / sig;
    }
  }
  return { U, V, s, m, n, p };
}
