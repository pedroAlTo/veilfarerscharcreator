import test from 'node:test';
import assert from 'node:assert/strict';
import { sensorLockDC, sizeModifier, ARCS, SHIP_PROFILES, createShipState, findShieldImpact, hullLossFromOverflow, regenerateArcs, resolveNavalHit, rollWeaponDamage } from '../public/space-combat-model.mjs';

test('the five encounter hulls use the published tier and Mount Rating scale', () => {
  assert.deepEqual(SHIP_PROFILES.map(({ tier, mountRating }) => [tier, mountRating]), [[1, 1], [2, 2], [3, 2], [4, 3], [4, 3]]);
  assert.deepEqual(SHIP_PROFILES.map(({ hull, arcSlots }) => [hull, arcSlots]), [[9, 3], [20, 6], [27, 9], [36, 12], [47, 13]]);
});

test('a ship weapon multiplies its full rolled dice and flat modifier by Mount Rating', () => {
  const result = rollWeaponDamage([3, 6, 1], 2, () => 0.5);
  assert.deepEqual(result, { values: [4, 4, 4], roll: 13, damage: 26 });
});

test('naval damage consumes the impacted shield arc before converting overflow to hull loss', () => {
  const state = createShipState(SHIP_PROFILES[1]);
  const hit = resolveNavalHit(state, 10, 'fore');
  assert.deepEqual(hit, { shieldLoss: 6, overflow: 4, hullLoss: 1, hull: 19, destroyed: false });
  assert.equal(state.shields.aft, 6);
});

test('12.8 uses printed thresholds, penetration and complete tens above effective Severe', () => {
  assert.deepEqual(SHIP_PROFILES.map(p => [p.major, p.severe]), [[4,8],[6,12],[8,16],[10,20],[11,22]]);
  const corvette = SHIP_PROFILES[1];
  assert.deepEqual([0,1,5,6,11,12,21,22,31,32,112].map(d => hullLossFromOverflow(d, corvette)), [0,1,1,2,2,3,3,4,4,5,13]);
  for (const [slots, tags, lost] of [[6, [], 3], [0, [], 4], [2, ['Energy'], 4], [4, ['Void'], 4]]) {
    const target = createShipState(corvette);
    target.shields.port = slots;
    assert.equal(resolveNavalHit(target, 22, 'port', tags).hullLoss, lost);
    assert.equal(target.hull, 20 - lost);
  }
});

test('capital armor applies last, keeps spent slots and never takes more Hull than remains', () => {
  const target = createShipState(SHIP_PROFILES[3]);
  assert.equal(resolveNavalHit(target, 21, 'port').hullLoss, 0);
  assert.equal(target.shields.port, 0);
  assert.equal(resolveNavalHit(target, 30, 'port').hullLoss, 3);
  target.hull = 1;
  assert.equal(resolveNavalHit(target, 100, 'port').hullLoss, 1);
});

test('Plasma suppresses one regeneration on the impacted arc only', () => {
  const target = createShipState(SHIP_PROFILES[1]);
  for (let i = 0; i < 2; i++) resolveNavalHit(target, 2, 'aft', ['Plasma']);
  target.shields.fore = 1;
  regenerateArcs(target.shields, 6, 2, target.plasma);
  assert.deepEqual([target.shields.aft, target.shields.fore], [2, 3]);
  regenerateArcs(target.shields, 6, 2, target.plasma);
  assert.equal(target.shields.aft, 4);
});

test('Sensor Lock uses target Tier and accuracy uses only the difference in MR', () => {
  assert.deepEqual([undefined,1,2,3,4,5].map(t => sensorLockDC(t)), [10,10,15,20,25,30]);
  for (const [a,b,modifier,disadvantage] of [[3,1,-2,true],[3,2,-2,false],[2,1,-2,false],[2,2,0,false],[1,3,0,false]]) {
    assert.deepEqual(sizeModifier(a,b), { modifier, disadvantage });
  }
});

test('each shield arc regenerates independently up to its hull maximum', () => {
  const shields = { fore: 0, aft: 1, port: 6, starboard: 4 };
  assert.strictEqual(regenerateArcs(shields, 6), shields);
  assert.deepEqual(shields, { fore: 2, aft: 3, port: 6, starboard: 6 });
  assert.deepEqual(ARCS, ['fore', 'aft', 'port', 'starboard']);
});

test('shield contacts select the actual front, rear, upper and lower side of a right-facing ship', () => {
  const cases = [
    [{ x: 104, y: 0 }, { x: 0, y: 0 }, 'fore', 34, 0],
    [{ x: -104, y: 0 }, { x: 0, y: 0 }, 'aft', -33, 0],
    [{ x: 0, y: -104 }, { x: 0, y: 0 }, 'port', 0, -31.2],
    [{ x: 0, y: 104 }, { x: 0, y: 0 }, 'starboard', 0, 31.2],
  ];
  for (const [start, end, arc, x, y] of cases) {
    const hit = findShieldImpact(start, end);
    assert.equal(hit.arc, arc);
    assert.ok(Math.abs(hit.x - x) < 1e-6 && Math.abs(hit.y - y) < 1e-6);
    const state = createShipState(SHIP_PROFILES[1]);
    resolveNavalHit(state, 2, arc);
    for (const side of ARCS) assert.equal(state.shields[side], side === arc ? 4 : 6);
  }
});

test('a fast shot crossing the entire shield uses its first contact, not its final position', () => {
  assert.deepEqual(findShieldImpact({ x: -104, y: 0 }, { x: 104, y: 0 }), {
    arc: 'aft', t: 71 / 208, x: -33, y: 0,
  });
});

test('shield tracing detects tangency and the exact end point but ignores misses and outbound shots', () => {
  assert.deepEqual(findShieldImpact({ x: -100, y: -34 }, { x: 100, y: -34 }), {
    arc: 'port', t: 93 / 200, x: -7, y: -34,
  });
  assert.deepEqual(findShieldImpact({ x: 100, y: 0 }, { x: 34, y: 0 }), {
    arc: 'fore', t: 1, x: 34, y: 0,
  });
  assert.equal(findShieldImpact({ x: -100, y: 35 }, { x: 100, y: 35 }), null);
  assert.equal(findShieldImpact({ x: 100, y: 0 }, { x: 35, y: 0 }), null);
  assert.equal(findShieldImpact({ x: 100, y: 0 }, { x: 200, y: 0 }), null);
  assert.equal(findShieldImpact({ x: 100, y: 0 }, { x: 100, y: 0 }), null);
});

test('shots already inside use their position, or their arrival direction at the centre', () => {
  assert.deepEqual(findShieldImpact({ x: 0, y: -20 }, { x: 80, y: 0 }), {
    arc: 'port', t: 0, x: 0, y: -20,
  });
  assert.deepEqual(findShieldImpact({ x: 0, y: 0 }, { x: 0, y: -20 }), {
    arc: 'starboard', t: 0, x: 0, y: 0,
  });
  assert.deepEqual(findShieldImpact({ x: 0, y: 0 }, { x: 0, y: 0 }), {
    arc: 'fore', t: 0, x: 0, y: 0,
  });
});

test('relative start and end positions detect a ship moving into a projectile', () => {
  const projectile = { x: 100, y: 120 };
  const shipStart = { x: 100, y: 60 };
  const shipEnd = { x: 100, y: 100 };
  const start = { x: projectile.x - shipStart.x, y: projectile.y - shipStart.y };
  const end = { x: projectile.x - shipEnd.x, y: projectile.y - shipEnd.y };
  const hit = findShieldImpact(start, end);
  assert.equal(hit.arc, 'starboard');
  assert.ok(Math.abs(hit.t - .72) < 1e-6);
  assert.ok(Math.abs(hit.y - 31.2) < 1e-6);
});

test('shield tracing accepts a custom convex outline and resolves diagonal ties consistently', () => {
  const square = [{ x: 10, y: -10 }, { x: 10, y: 10 }, { x: -10, y: 10 }, { x: -10, y: -10 }];
  assert.deepEqual(findShieldImpact({ x: 20, y: 0 }, { x: 0, y: 0 }, square), {
    arc: 'fore', t: 0.5, x: 10, y: 0,
  });
  assert.equal(findShieldImpact({ x: 10, y: 10 }, { x: 0, y: 0 }).arc, 'fore');
  assert.equal(findShieldImpact({ x: -10, y: -10 }, { x: 0, y: 0 }).arc, 'aft');
});
