let simulasi;
let bgColor; 

class Particle {
  constructor(x, y, z, clr) {
    this.pos = createVector(x, y, z);
    this.vel = createVector(random(-1, 1), random(-1, 1), random(-1, 1));
    this.clr = clr;
    this.life = random(10, 20);
    this.size = random(3, 6);
  }
  update() {
    this.pos.add(this.vel);
    this.life--;
  }
  display() {
    push();
    translate(this.pos.x, this.pos.y, this.pos.z);
    ambientMaterial(this.clr[0], this.clr[1], this.clr[2], 200);
    shininess(40);
    noStroke();
    sphere(this.size);
    pop();
  }
  isDead() {
    return this.life <= 0;
  }
}


class Molekul3D {
  constructor(x, y, z, vx, vy, vz, jenis, radius) {
    this.pos = createVector(x, y, z);
    this.vel = createVector(vx, vy, vz);
    this.jenis = jenis;
    this.radius = radius;
    this.particles = [];
    this.structure = this.createStructure(jenis, radius);
    this.angle = random(TWO_PI);
  }

  // struktur molekul (tunggal, diatomik, segitiga, tetrahedral)
  createStructure(jenis, r) {
    if (jenis === "A") return [createVector(0, 0, 0)];
    if (jenis === "B") return [createVector(0, 0, 0), createVector(r * 2, 0, 0)];
    if (jenis === "C") {
      let angle = radians(104.5);
      return [
        createVector(0, 0, 0),
        createVector(r * 2 * cos(angle / 2), r * 2 * sin(angle / 2), 0),
        createVector(r * 2 * cos(-angle / 2), r * 2 * sin(-angle / 2), 0),
      ];
    }
    if (jenis === "D") {
    return [
      createVector(0, 0, 0),     
      createVector(r * 2, 0, 0),  
      createVector(-r, r * 1.7, 0),  
      createVector(-r, -r * 1.7, 0)  
    ];
  }
    return [createVector(0, 0, 0)];
  }

  update() {
    this.pos.add(this.vel);

    // ini supaya Mantul ke dinding
    if (this.pos.x < -width / 2 || this.pos.x > width / 2) this.vel.x *= -1;
    if (this.pos.y < -height / 2 || this.pos.y > height / 2) this.vel.y *= -1;
    if (this.pos.z < -100 || this.pos.z > 100) this.vel.z *= -1;

    this.angle += 0.01;

    
    for (let p of this.particles) p.update();
    this.particles = this.particles.filter(p => !p.isDead());
  }

  display() {
    push();
    translate(this.pos.x, this.pos.y, this.pos.z);
    rotateY(this.angle);

  
    let clr;
    if (this.jenis === "A") clr = [0, 100, 255];
    else if (this.jenis === "B") clr = [255, 90, 0];
    else if (this.jenis === "C") clr = [150, 0, 200];
    else if (this.jenis === "D") clr = [0, 180, 100];

    // Gambar batang atom
    for (let i = 1; i < this.structure.length; i++) {
      let v1 = this.structure[0];
      let v2 = this.structure[i];
      let dir = p5.Vector.sub(v1, v2);
      let len = dir.mag();
      let mid = p5.Vector.add(v1, v2).mult(0.5);

      push();
      translate(mid.x, mid.y, mid.z);
      let yAxis = createVector(0, 1, 0);
      let axis = p5.Vector.cross(yAxis, dir);
      let angle = yAxis.angleBetween(dir);
      if (axis.mag() > 0.0001) rotate(angle, axis);

      ambientMaterial(200);
      noStroke();
      cylinder(this.radius * 0.5, len);
      pop();
    }
    // Gambar atom menyalakkk
    for (let i = 0; i < this.structure.length; i++) {
      let v = this.structure[i];
      push();
      translate(v.x, v.y, v.z);
      if (this.jenis === "C" && i > 0) ambientMaterial(255);
      else ambientMaterial(clr[0], clr[1], clr[2]);
      shininess(80);
      noStroke();
      sphere(this.radius);
      pop();
    }
    pop();

    // ini efek reaksi 
    for (let p of this.particles) p.display();
  }
  collides(other) {
    return p5.Vector.dist(this.pos, other.pos) < this.radius * 2;
  }
  bounce(other) {
    let temp = this.vel.copy();
    this.vel = other.vel.copy();
    other.vel = temp;
  }
  explode() {
    let clr = this.jenis === "C" ? [187, 50, 255] : [0, 106, 103];
    for (let i = 0; i < 15; i++) {
      this.particles.push(new Particle(this.pos.x, this.pos.y, this.pos.z, clr));
    }
  }
}


class Simulasi3D {
  constructor() {
    this.molekul = [];
    this.running = false;
    this.radius = 12;
    this.speed = 2;
  }
  start() { this.running = true; }
  pause() { this.running = false; }
  reset() {
    this.molekul = [];
    this.running = false;
    this.radius = parseFloat(document.getElementById("size").value);
    this.speed = parseFloat(document.getElementById("speed").value);
    let numA = parseInt(document.getElementById("numA").value);
    let numB = parseInt(document.getElementById("numB").value);
    for (let i = 0; i < numA; i++) this.molekul.push(
      new Molekul3D(
        random(-width / 2, width / 2),
        random(-height / 2, height / 2),
        random(-50, 50),
        random(-this.speed, this.speed),
        random(-this.speed, this.speed),
        random(-this.speed, this.speed),
        "A",
        this.radius
      )
    );
    for (let i = 0; i < numB; i++) this.molekul.push(
      new Molekul3D(
        random(-width / 2, width / 2),
        random(-height / 2, height / 2),
        random(-50, 50),
        random(-this.speed, this.speed),
        random(-this.speed, this.speed),
        random(-this.speed, this.speed),
        "B",
        this.radius
      )
    );
  }
  update() {
    if (!this.running) return;
    for (let m of this.molekul) m.update();
 
    for (let i = 0; i < this.molekul.length; i++) {
      for (let j = i + 1; j < this.molekul.length; j++) {
        let m1 = this.molekul[i], m2 = this.molekul[j];
        if (m1.collides(m2)) {
          m1.bounce(m2);
        
          if ((m1.jenis === "A" && m2.jenis === "B") || (m1.jenis === "B" && m2.jenis === "A")) {
            let newPos = p5.Vector.add(m1.pos, m2.pos).mult(0.5);
            this.molekul.splice(j, 1);
            this.molekul.splice(i, 1);
            let c = new Molekul3D(newPos.x, newPos.y, newPos.z,
                                  random(-this.speed, this.speed),
                                  random(-this.speed, this.speed),
                                  random(-this.speed, this.speed),
                                  "C", this.radius);
            c.explode();
            this.molekul.push(c);
            break;
          }
          
          else if ((m1.jenis === "B" && m2.jenis === "C") || (m1.jenis === "C" && m2.jenis === "B")) {
            let newPos = p5.Vector.add(m1.pos, m2.pos).mult(0.5);
            this.molekul.splice(j, 1);
            this.molekul.splice(i, 1);
            let d = new Molekul3D(newPos.x, newPos.y, newPos.z,
                                  random(-this.speed, this.speed),
                                  random(-this.speed, this.speed),
                                  random(-this.speed, this.speed),
                                  "D", this.radius);
            d.explode();
            this.molekul.push(d);
            break;
          }
        }
      }
    }
  }

  display() {
    push();
    translate(0, 0, -120);
    rotateX(frameCount * 0.001);
    rotateY(frameCount * 0.001);
    for (let m of this.molekul) m.display();
    pop();
  }
}

function setup() {
  let canvas = createCanvas(600, 400, WEBGL);
  canvas.parent("canvas-container");
  simulasi = new Simulasi3D();
  simulasi.reset();
  bgColor = [200, 230, 255];
}

function draw() {
  background(bgColor[0], bgColor[1], bgColor[2]);
  ambientLight(120);
  directionalLight(255, 255, 255, 0.5, 1, -0.5);
  pointLight(255, 255, 255, 0, 0, 300);

  simulasi.update();
  simulasi.display();
}

function keyPressed() {
  if (key === "R" || key === "r") simulasi.reset();
  if (key === "P" || key === "p") simulasi.pause();
  if (key === "S" || key === "s") simulasi.start();
  if (key === "J" || key === "j") bgColor = [100, 204, 197]; 
  if (key === "H" || key === "h") bgColor = [0, 0, 0];   
}
