import type { CustomRenderMethodInput } from 'maplibre-gl'

interface WindParticle {
  x: number
  y: number
  age: number
  maxAge: number
  speed: number
  angle: number
}

interface WindData {
  u: number[][]
  v: number[][]
  width: number
  height: number
  minLon: number
  maxLon: number
  minLat: number
  maxLat: number
}

const VERTEX_SHADER = `
  attribute vec2 a_position;
  attribute float a_age;
  attribute float a_maxAge;
  attribute float a_speed;

  uniform float u_pointSize;
  uniform mat4 u_matrix;

  varying float v_age;
  varying float v_maxAge;
  varying float v_speed;

  void main() {
    gl_Position = u_matrix * vec4(a_position, 0.0, 1.0);
    gl_PointSize = u_pointSize * (1.0 - a_age / a_maxAge);

    v_age = a_age;
    v_maxAge = a_maxAge;
    v_speed = a_speed;
  }
`

const FRAGMENT_SHADER = `
  precision mediump float;

  varying float v_age;
  varying float v_maxAge;
  varying float v_speed;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;

    float lifeRatio = 1.0 - v_age / v_maxAge;
    float alpha = smoothstep(0.5, 0.1, dist) * lifeRatio * 0.8;

    float speedNorm = clamp(v_speed / 20.0, 0.0, 1.0);
    vec3 color = mix(
      vec3(0.2, 0.5, 1.0),
      vec3(1.0, 0.3, 0.1),
      speedNorm
    );

    gl_FragColor = vec4(color, alpha);
  }
`

export class WindParticleLayerRenderer {
  private gl: WebGLRenderingContext | null = null
  private program: WebGLProgram | null = null
  private particles: WindParticle[] = []
  private particleCount: number
  private windData: WindData | null = null
  private startTime = 0
  private lastFrameTime = 0

  private posBuffer: WebGLBuffer | null = null
  private ageBuffer: WebGLBuffer | null = null
  private maxAgeBuffer: WebGLBuffer | null = null
  private speedBuffer: WebGLBuffer | null = null

  private uMatrix: WebGLUniformLocation | null = null
  private uPointSize: WebGLUniformLocation | null = null

  constructor(particleCount: number = 80000) {
    this.particleCount = particleCount
  }

  onAdd(_map: unknown, gl: WebGLRenderingContext): void {
    this.gl = gl
    this.program = this.createProgram(gl)
    this.startTime = performance.now()
    this.lastFrameTime = this.startTime
    this.initBuffers(gl)
    this.initParticles()
  }

  render(glContext: CustomRenderMethodInput): void {
    const gl = this.gl
    if (!gl || !this.program) return

    const matrix = glContext.defaultProjectionData.mainMatrix
    const currentTime = performance.now()
    const deltaTime = (currentTime - this.lastFrameTime) / 1000
    this.lastFrameTime = currentTime

    gl.useProgram(this.program)

    if (this.uMatrix) {
      gl.uniformMatrix4fv(this.uMatrix, false, matrix)
    }
    if (this.uPointSize) {
      gl.uniform1f(this.uPointSize, 2.0)
    }

    gl.enable(gl.BLEND)
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)

    this.updateParticles(deltaTime)
    this.uploadParticleData(gl)
    this.drawParticles(gl)
  }

  onRemove(): void {
    this.cleanup()
  }

  setWindData(data: WindData): void {
    this.windData = data
    this.initParticles()
  }

  private createProgram(gl: WebGLRenderingContext): WebGLProgram {
    const vs = gl.createShader(gl.VERTEX_SHADER)!
    gl.shaderSource(vs, VERTEX_SHADER)
    gl.compileShader(vs)

    if (!gl.getShaderParameter(vs, gl.COMPILE_STATUS)) {
      console.error('Vertex shader error:', gl.getShaderInfoLog(vs))
    }

    const fs = gl.createShader(gl.FRAGMENT_SHADER)!
    gl.shaderSource(fs, FRAGMENT_SHADER)
    gl.compileShader(fs)

    if (!gl.getShaderParameter(fs, gl.COMPILE_STATUS)) {
      console.error('Fragment shader error:', gl.getShaderInfoLog(fs))
    }

    const program = gl.createProgram()!
    gl.attachShader(program, vs)
    gl.attachShader(program, fs)
    gl.linkProgram(program)

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('Program link error:', gl.getProgramInfoLog(program))
    }

    this.uMatrix = gl.getUniformLocation(program, 'u_matrix')
    this.uPointSize = gl.getUniformLocation(program, 'u_pointSize')

    return program
  }

  private initBuffers(gl: WebGLRenderingContext): void {
    this.posBuffer = gl.createBuffer()
    this.ageBuffer = gl.createBuffer()
    this.maxAgeBuffer = gl.createBuffer()
    this.speedBuffer = gl.createBuffer()
  }

  private initParticles(): void {
    this.particles = []
    for (let i = 0; i < this.particleCount; i++) {
      this.particles.push(this.createParticle())
    }
  }

  private createParticle(): WindParticle {
    const lon = Math.random() * 360 - 180
    const lat = Math.random() * 140 - 70
    const maxAge = 60 + Math.random() * 120

    let speed = 0
    let angle = 0

    if (this.windData) {
      const wind = this.sampleWind(lon, lat)
      speed = wind.speed
      angle = wind.angle
    } else {
      speed = Math.random() * 10
      angle = Math.random() * Math.PI * 2
    }

    return { x: lon, y: lat, age: 0, maxAge, speed, angle }
  }

  private sampleWind(lon: number, lat: number): { speed: number; angle: number } {
    if (!this.windData) return { speed: 0, angle: 0 }

    const { u, v, width, height, minLon, maxLon, minLat, maxLat } = this.windData

    const nx = (lon - minLon) / (maxLon - minLon)
    const ny = (lat - minLat) / (maxLat - minLat)

    if (nx < 0 || nx > 1 || ny < 0 || ny > 1) {
      return { speed: 0, angle: 0 }
    }

    const gx = Math.floor(nx * (width - 1))
    const gy = Math.floor(ny * (height - 1))

    const uVal = u[gy]?.[gx] || 0
    const vVal = v[gy]?.[gx] || 0

    return {
      speed: Math.sqrt(uVal * uVal + vVal * vVal),
      angle: Math.atan2(vVal, uVal),
    }
  }

  private updateParticles(deltaTime: number): void {
    const speedFactor = 0.5

    for (const p of this.particles) {
      p.age += deltaTime * 10

      if (p.age >= p.maxAge) {
        Object.assign(p, this.createParticle())
        continue
      }

      const dx = Math.cos(p.angle) * p.speed * speedFactor * deltaTime
      const dy = Math.sin(p.angle) * p.speed * speedFactor * deltaTime

      p.x += dx
      p.y += dy

      if (p.x > 180) p.x -= 360
      if (p.x < -180) p.x += 360
      if (p.y > 85) p.y = 85
      if (p.y < -85) p.y = -85

      if (this.windData) {
        const wind = this.sampleWind(p.x, p.y)
        p.speed = wind.speed
        p.angle = wind.angle
      }
    }
  }

  private uploadParticleData(gl: WebGLRenderingContext): void {
    if (!this.program) return

    const positions = new Float32Array(this.particles.length * 2)
    const ages = new Float32Array(this.particles.length)
    const maxAges = new Float32Array(this.particles.length)
    const speeds = new Float32Array(this.particles.length)

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i]
      positions[i * 2] = p.x
      positions[i * 2 + 1] = p.y
      ages[i] = p.age
      maxAges[i] = p.maxAge
      speeds[i] = p.speed
    }

    const posLoc = gl.getAttribLocation(this.program, 'a_position')
    gl.bindBuffer(gl.ARRAY_BUFFER, this.posBuffer)
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.DYNAMIC_DRAW)
    gl.enableVertexAttribArray(posLoc)
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0)

    const ageLoc = gl.getAttribLocation(this.program, 'a_age')
    gl.bindBuffer(gl.ARRAY_BUFFER, this.ageBuffer)
    gl.bufferData(gl.ARRAY_BUFFER, ages, gl.DYNAMIC_DRAW)
    gl.enableVertexAttribArray(ageLoc)
    gl.vertexAttribPointer(ageLoc, 1, gl.FLOAT, false, 0, 0)

    const maxAgeLoc = gl.getAttribLocation(this.program, 'a_maxAge')
    gl.bindBuffer(gl.ARRAY_BUFFER, this.maxAgeBuffer)
    gl.bufferData(gl.ARRAY_BUFFER, maxAges, gl.DYNAMIC_DRAW)
    gl.enableVertexAttribArray(maxAgeLoc)
    gl.vertexAttribPointer(maxAgeLoc, 1, gl.FLOAT, false, 0, 0)

    const speedLoc = gl.getAttribLocation(this.program, 'a_speed')
    gl.bindBuffer(gl.ARRAY_BUFFER, this.speedBuffer)
    gl.bufferData(gl.ARRAY_BUFFER, speeds, gl.DYNAMIC_DRAW)
    gl.enableVertexAttribArray(speedLoc)
    gl.vertexAttribPointer(speedLoc, 1, gl.FLOAT, false, 0, 0)
  }

  private drawParticles(gl: WebGLRenderingContext): void {
    gl.drawArrays(gl.POINTS, 0, this.particles.length)
  }

  private cleanup(): void {
    if (this.gl) {
      if (this.posBuffer) this.gl.deleteBuffer(this.posBuffer)
      if (this.ageBuffer) this.gl.deleteBuffer(this.ageBuffer)
      if (this.maxAgeBuffer) this.gl.deleteBuffer(this.maxAgeBuffer)
      if (this.speedBuffer) this.gl.deleteBuffer(this.speedBuffer)
    }
    this.particles = []
    this.gl = null
    this.program = null
  }
}
