'use strict';

const scenePainter = (() => {
  const width = 800;
  const height = 388;
  const tile = 192;
  const baseline = 164;
  const clips = {
    walk: [0, 16], stand: [1, 1], sit: [2, 13], type: [3, 12], book: [4, 11],
    read: [5, 12], lie: [6, 15], rest: [7, 12], photos: [8, 11], work: [9, 11]
  };
  const fronts = {
    chair: [
      [[208,193],[217,192],[218,223],[212,227],[207,211]],
      [[224,249],[271,242],[300,247],[305,255],[297,266],[230,270],[223,264]],
      [[219,253],[229,253],[226,327],[218,330]]
    ],
    bed: [
      [[445,258],[459,249],[505,244],[549,245],[594,250],[647,249],[700,252],[732,248],[741,260],[741,328],[441,328]]
    ],
    table: [
      [[263,241],[489,240],[495,247],[491,259],[264,259]],
      [[267,254],[278,254],[279,315],[269,318]],
      [[482,253],[490,255],[487,314],[479,315]],
      [[275,306],[487,305],[487,316],[275,317]]
    ]
  };
  const skins = new Map();

  function loadImage(source) {
    const image = new Image();
    image.src = source;
    return image;
  }

  function skin(name) {
    if (!skins.has(name)) {
      skins.set(name, {
        idle: loadImage(`assets/${name}.webp`),
        motion: loadImage(`assets/${name}-smooth.webp`)
      });
    }
    return skins.get(name);
  }

  function ellipse(context, x, y, radiusX, radiusY, opacity) {
    context.save();
    context.translate(x, y);
    context.scale(radiusX, radiusY);
    const gradient = context.createRadialGradient(0, 0, 0, 0, 0, 1);
    gradient.addColorStop(0, `rgba(11,12,10,${opacity})`);
    gradient.addColorStop(.46, `rgba(13,14,11,${opacity * .66})`);
    gradient.addColorStop(1, 'rgba(14,15,12,0)');
    context.fillStyle = gradient;
    context.fillRect(-1, -1, 2, 2);
    context.restore();
  }

  function contact(context, sample) {
    const { x, y, weight, stride } = sample;
    ellipse(context, x + 3, y + 3, 46 + weight * 11, 10 - weight * 3, .47);
    if (weight > .62) return;
    const footprint = 13 + Math.abs(stride) * 21;
    ellipse(context, x - footprint, y + 1, 19, 4, .37 + Math.max(0, stride) * .17);
    ellipse(context, x + footprint, y + 1, 19, 4, .37 + Math.max(0, -stride) * .17);
  }

  function clipFront(context, layer, depth) {
    if (!layer || depth <= 0) return;
    context.save();
    context.globalCompositeOperation = 'destination-out';
    context.globalAlpha = depth;
    context.beginPath();
    for (const shape of fronts[layer]) {
      context.moveTo(...shape[0]);
      for (const point of shape.slice(1)) context.lineTo(...point);
      context.closePath();
    }
    context.fill();
    context.restore();
  }

  function clipFrame(context, image, name, index, opacity = 1) {
    const [row, count] = clips[name];
    const frame = ((index % count) + count) % count;
    context.globalAlpha = opacity;
    context.drawImage(image, frame * tile, row * tile, tile, tile, 0, 0, tile, tile);
    context.globalAlpha = 1;
  }

  function paintPose(context, images, sample, room) {
    context.clearRect(0, 0, tile, tile);
    const { clip, frame, walkBlend, x } = sample;
    if (images.motion.complete && images.motion.naturalWidth) {
      if (walkBlend < 1) clipFrame(context, images.motion, 'stand', 0);
      clipFrame(context, images.motion, clip, Math.floor(frame), walkBlend);
      const blend = frame - Math.floor(frame);
      if (blend > .05) clipFrame(context, images.motion, clip, Math.ceil(frame), blend * walkBlend * .73);
    } else if (images.idle.complete && images.idle.naturalWidth) {
      const idleWidth = images.idle.naturalWidth * 154 / images.idle.naturalHeight;
      context.drawImage(images.idle, (tile - idleWidth) / 2, baseline - 154, idleWidth, 154);
    }

    context.globalCompositeOperation = 'source-atop';
    const light = context.createLinearGradient(0, 0, tile, tile);
    if (room === 0) {
      const warmth = .07 + .20 * Math.max(0, 1 - Math.abs(x - 213) / 280);
      light.addColorStop(0, `rgba(233,165,87,${warmth})`);
      light.addColorStop(.52, 'rgba(40,41,43,.085)');
      light.addColorStop(1, 'rgba(27,36,46,.25)');
    } else {
      light.addColorStop(0, 'rgba(99,196,204,.22)');
      light.addColorStop(.49, 'rgba(26,79,89,.12)');
      light.addColorStop(1, 'rgba(21,35,42,.3)');
    }
    context.fillStyle = light;
    context.fillRect(0, 0, tile, tile);
    context.globalCompositeOperation = 'source-over';
  }

  function setup(surface, hero, room) {
    const context = surface.getContext('2d');
    if (!context) return { draw() {} };
    const buffer = document.createElement('canvas');
    buffer.width = tile;
    buffer.height = tile;
    const pose = buffer.getContext('2d');
    const images = skin(hero);
    return {
      draw(sample) {
        context.clearRect(0, 0, width, height);
        contact(context, sample);
        paintPose(pose, images, sample, room);
        context.save();
        context.translate(sample.x, sample.y + sample.bob);
        context.rotate(sample.lean * sample.facing);
        context.scale(sample.facing * .97, .97);
        context.drawImage(buffer, -tile / 2, -baseline);
        context.restore();
        clipFront(context, sample.layer, sample.depth);
      }
    };
  }

  return { setup, skin };
})();
