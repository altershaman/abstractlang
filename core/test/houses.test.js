import test from 'node:test';
import assert from 'node:assert/strict';
import {interpret, selectDomain, selectOntology, selectTopic, termText} from '@abstractlang/core';

const source = `#construction
roof.house::part.whole
door:house.house::part.whole
handle.door:house::part.whole
door:cottage.cottage::part.whole
#neighborhood
house.address::building.location
building.location::object.spatial
house.address!part.whole
house.cottage::.neighbor
#household
mira.house::owner.property
leo.house::resident.home
mira.cottage::owner.property
mira.cottage::resident.home
part.whole@structure
@neighborhood
    object.spatial
    neighbor.neighbor
owner.property@ownership
resident.home@residence`;
const graph = interpret(source);
const pairs = (g, view) => selectOntology(g, view).map(j => termText(j.concrete)).sort();

test('Willow Lane distinguishes the two doors and follows the location chain', () => {
  assert.deepEqual(graph.diagnostics, []);
  assert.deepEqual(graph.collisions, []);
  assert.deepEqual(pairs(graph, 'structure'), ['door:cottage.cottage', 'door:house.house', 'handle.door:house', 'roof.house']);
  assert.deepEqual(selectDomain(graph, 'house').map(j => termText(j.concrete)).sort(), ['door:house.house', 'handle.door:house']);
  assert.deepEqual(pairs(graph, 'neighborhood'), ['building.location', 'house.address', 'house.cottage']);
});

test('moving Leo changes residence independently of ownership', () => {
  assert.equal(selectTopic(graph, 'household').length, 4);
  assert.deepEqual(pairs(graph, 'ownership'), ['mira.cottage', 'mira.house']);
  assert.deepEqual(pairs(graph, 'residence'), ['leo.house', 'mira.cottage']);
  const moved = interpret(source.replace('leo.house::resident.home', 'leo.cottage::resident.home'));
  assert.deepEqual(pairs(moved, 'residence'), ['leo.cottage', 'mira.cottage']);
  assert.deepEqual(pairs(moved, 'ownership'), pairs(graph, 'ownership'));
});

test('the opposite address claim is valid syntax and produces a contradiction', () => {
  const changed = interpret(source + '\nhouse.address::part.whole');
  assert.equal(changed.valid, true);
  assert.deepEqual(changed.collisions.map(c => c.kind), ['contradiction']);
});
