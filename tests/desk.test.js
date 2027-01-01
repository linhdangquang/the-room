import test from 'node:test';
import assert from 'node:assert/strict';
import { formatTime, makeDeck } from '../src/desk.js';
import { deskVisit, calendarDate } from '../src/room.js';

test('timer displays the session, break and final second',()=>{
  assert.deepEqual([1500,300,1,0].map(formatTime),['25:00','05:00','00:01','00:00']);
});

test('each matching game has six pairs',()=>{
  const deck=makeDeck();
  assert.equal(new Set(deck).size,6);
  for(const face of deck) assert.equal(deck.filter(card=>card===face).length,2);
});

test('the calendar rolls over at Hanoi midnight and marks Tet 2027',()=>{
  assert.equal(calendarDate(new Date('2026-12-31T17:00:00Z')).day,'01');
  assert.equal(calendarDate(new Date('2027-02-05T17:00:00Z')).celebration,'TẾT');
});

test('desk visits clear the desktop and end back at the cushion',()=>{
  assert.deepEqual(deskVisit(0).x,deskVisit(1).x);
  for (let i=0;i<=300;i++) {
    const p=deskVisit(i/300);
    if (p.z<-.75) assert.ok(p.y>=1.36);
    if (p.z>.75) assert.ok(p.y>=.35);
  }
  assert.equal(deskVisit(.5).stand,0);
});
