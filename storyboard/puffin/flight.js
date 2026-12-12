// Flight geometry from the puffin scene on vishy.lol. The bird-specific
// head and markings are omitted. See puffin.js for the original model.
import { clamp, lerp, smooth, wrap } from './rand.js';

const { cos, sin, acos, atan2, hypot, abs, min, max, sqrt, PI } = Math;

// Small 3D helpers. Axes: x right, y up, z away from the viewer.
const combo = (a, s, b, t, c, u) => [
	a[0] * s + b[0] * t + c[0] * u,
	a[1] * s + b[1] * t + c[1] * u,
	a[2] * s + b[2] * t + c[2] * u
];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const scale = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const between = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const cross = (a, b) => [
	a[1] * b[2] - a[2] * b[1],
	a[2] * b[0] - a[0] * b[2],
	a[0] * b[1] - a[1] * b[0]
];
const unit = (v) => {
	const n = hypot(v[0], v[1], v[2]) || 1;
	return [v[0] / n, v[1] / n, v[2] / n];
};

/** Forward, up and side axes for a heading (yaw), nose-up angle (pitch) and bank (roll). */
function axes(yaw, pitch, roll = 0) {
	const F = [cos(yaw) * cos(pitch), sin(pitch), sin(yaw) * cos(pitch)];
	const up = [-cos(yaw) * sin(pitch), cos(pitch), -sin(yaw) * sin(pitch)];
	const side = [-sin(yaw), 0, cos(yaw)];
	return {
		F,
		U: combo(up, cos(roll), side, sin(roll), F, 0),
		S: combo(side, cos(roll), up, -sin(roll), F, 0)
	};
}

// We look at the birds from very slightly above, which is what lets the far
// wing show past the body and gives the back some presence.
const TILT = 0.2;
const TILT_COS = cos(TILT);
const TILT_SIN = sin(TILT);
const VIEW = [0, -TILT_SIN, TILT_COS]; // the direction we look in
/** How hard the wings are working: 0 folded or held still, 1 in full beat. */
const effort = (pose) => min(1, pose.amp * 1.6) * pose.spread;

// Adds a closed, rounded outline pulled toward `points` to the current path; a
// point given twice makes a corner.
function outline(ctx, points) {
	const n = points.length;
	for (let i = 0; i <= n; i++) {
		const a = points[(i + n - 1) % n];
		const b = points[i % n];
		const mx = (a[0] + b[0]) / 2;
		const my = (a[1] + b[1]) / 2;
		if (i === 0) ctx.moveTo(mx, my);
		else ctx.quadraticCurveTo(a[0], a[1], mx, my);
	}
	ctx.closePath();
}

// One wing (k: which side, 1 or -1) as outlines in the bird's own space. It is two
// bones, arm and hand. The hand trails the arm through the beat and folds back on
// the way up, which is what makes a wingbeat look like one and not like a paddle.
function wingShape(pose, { F, U, S }, k) {
	const open = pose.spread;
	const working = effort(pose);
	// the downstroke takes a little longer than the recovery
	const phase = pose.beat + 0.25 * sin(pose.beat);
	const rising = max(0, cos(phase - 0.3)) * working;
	const armAngle = pose.mean + pose.amp * sin(phase);
	const handAngle = pose.mean + pose.amp * 1.5 * sin(phase - 0.7);
	// the stroke goes down and forward, then up and back
	const reach = -0.1 * sin(phase) * working;
	const armOpen = unit(combo(S, k * cos(armAngle), U, sin(armAngle), F, reach - 0.04));
	const handOpen = unit(
		combo(S, k * cos(handAngle), U, sin(handAngle), F, reach - 0.2 - 0.38 * rising)
	);
	// folded, it lies along the flank with its tip in over the rump
	const arm = unit(between(unit(combo(F, -0.5, U, -0.45, S, 0.2 * k)), armOpen, open));
	const hand = unit(between(unit(combo(F, -0.95, U, -0.1, S, -0.2 * k)), handOpen, open));
	// (a chick's are stubs, growing as it does)
	const grown = 1 - 0.35 * (pose.young ?? 0);
	const shoulder = combo(F, 0.15, U, 0.13, S, lerp(0.27, 0.17, open) * k);
	const wrist = add(shoulder, scale(arm, lerp(0.1, 0.28, open) * grown));
	const span = lerp(0.56, 0.5 * (1 - 0.22 * rising), open) * grown;

	// the blade lies fore-and-aft across each bone, and twists through the
	// stroke: leading edge down as it pushes, up as it recovers, the hand most
	const twist = 0.3 * cos(phase) * working;
	const chord = (bone, pitch) => {
		let across = add(F, scale(bone, -dot(F, bone)));
		// (a bone pointing fore-and-aft has no such direction: lean on up instead)
		across = add(across, scale(U, 0.3 * smooth(0.6, 0.2, hypot(...across))));
		across = unit(between(U, unit(across), open));
		return add(scale(across, cos(pitch)), scale(unit(cross(bone, across)), sin(pitch) * k));
	};
	const inner = chord(arm, twist * 0.6);
	const outer = chord(hand, twist * 1.3);
	const root = lerp(0.2, 0.22, open); // depth of the blade behind the bone
	const deep = lerp(0.14, 0.18, open);
	const at = (from, bone, along, across, depth) =>
		add(from, add(scale(bone, along), scale(across, depth)));
	const tip = at(wrist, hand, span, outer, -0.03);
	// narrow and pointed; the front edge, shared with the band of small
	// feathers that lies over the bones
	const front = [
		at(shoulder, arm, 0, inner, -root),
		at(shoulder, arm, 0, inner, 0.07),
		at(wrist, hand, 0, outer, 0.085),
		at(wrist, hand, span * 0.62, outer, 0.055)
	];
	return {
		front,
		blade: [
			...front,
			tip,
			tip,
			at(wrist, hand, span * 0.6, outer, -deep * 0.72),
			at(wrist, hand, 0.02, outer, -deep * 1.08)
		],
		coverts: [
			...front,
			at(wrist, hand, span * 0.4, outer, -deep * 0.25),
			at(wrist, hand, 0, outer, -deep * 0.5)
		],
		// the way its upper side faces
		upper: cross(hand, outer)
	};
}
