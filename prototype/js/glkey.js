// GPU chroma key: uploads the video frame as a texture and keys it in a fragment shader, so no per-pixel JS runs on the main thread.
// modes: 0 host green, 1 spin-button grey plate (116), 2 win overlay green, 3 win overlay magenta. Returns null when WebGL is not usable.
(function (g) {
  const WB = g.WB = g.WB || {};
  const VS = 'attribute vec2 p;varying vec2 uv;void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  const FS = `precision mediump float;varying vec2 uv;uniform sampler2D t;uniform int mode;uniform float maskX;
void main(){vec4 c=texture2D(t,uv);float r=c.r,g=c.g,b=c.b,a=1.;
 if(mode==0){float m=max(r,b),gd=(g-m)*255.;if(gd>62.)a=0.;else if(gd>24.)a=(62.-gd)/38.;if(gd>0.)g=m+min(gd,6.)/255.;}
 else if(mode==1){float m=max(max(abs(r-.4549),abs(g-.4549)),abs(b-.4549))*255.;if(m<16.)a=0.;else if(m<38.){a=(m-16.)/22.;vec3 u=clamp((c.rgb-.4549*(1.-a))/a,0.,1.);r=u.r;g=u.g;b=u.b;}}
 else if(mode==2){float m=max(r,b),q=g/max(m,.004),k=smoothstep(1.04,1.45,q)*smoothstep(.31,.43,g);a=1.-k;g=mix(g,min(g,m),smoothstep(1.,1.12,q));}
 else{float lo=min(r,b),q=g/max(lo,.004),k=(1.-smoothstep(.55,.85,q))*smoothstep(.37,.47,lo);a=1.-k;float d=g+(lo-g)*.4;r=mix(r,d,k);b=mix(b,d,k);}
 /* modes 2/3 (win clips): soft edges (smoothstep) instead of hard cut-offs, so the outline isn't blocky when the clip is scaled up */
 if(uv.x<maskX)a=0.;
 gl_FragColor=vec4(vec3(r,g,b)*a,a);}`;
  WB.glKey = (w, h) => {
    try {
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: true, powerPreference: 'low-power' });
      if (!gl) return null;
      const sh = (ty, src) => { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('shader'); return s; };
      const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('link');
      gl.useProgram(pr); const bf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      const tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      const uMode = gl.getUniformLocation(pr, 'mode'), uMask = gl.getUniformLocation(pr, 'maskX'); gl.viewport(0, 0, w, h);
      const k = { cv, lost: false, ok: false, n: 0, draw(src, mode, maskX) {
        if (k.lost || gl.isContextLost()) { k.lost = true; return false; }
        try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.uniform1i(uMode, mode | 0); gl.uniform1f(uMask, maskX || 0); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
          // one-time sanity check: some phone GPUs upload video frames as empty textures; if the keyed frame is fully clear, give up so the caller uses the CPU key
          if (!k.ok && src.currentTime > .3 && src.readyState >= 2) { if (++k.n > 3) { const px = new Uint8Array(4); let hit = 0; for (let y = 1; y < 8 && !hit; y++) for (let x = 1; x < 8 && !hit; x++) { gl.readPixels(Math.round(w * x / 8), Math.round(h * y / 8), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); if (px[3] > 0 && px[0] + px[1] + px[2] > 30) hit = 1; /* clear or all-black frames = broken upload */ } if (!hit) { k.lost = k.bad = true; return false; } k.ok = true; } }
          return true; } catch (e) { k.lost = true; return false; } } };
      cv.addEventListener('webglcontextlost', e => { e.preventDefault(); k.lost = true; });
      return k;
    } catch (e) { return null; }
  };
})(window);
