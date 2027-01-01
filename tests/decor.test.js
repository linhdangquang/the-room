import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seasonFor } from '../src/decor.js';
import { activityDays } from '../src/github.js';

test('holiday decorations follow Hanoi calendar dates and expire',()=>{
  const season=date=>{
    const [year,month,day]=date.split('-');
    return seasonFor({year,month,day});
  };
  assert.equal(season('2027-01-01'),'new-year');
  assert.equal(season('2027-01-04'),'regular');
  assert.equal(season('2027-02-06'),'tet');
  assert.equal(season('2027-02-13'),'regular');
  assert.equal(season('2028-02-06'),'regular');
  assert.equal(season('2027-12-24'),'christmas');
});

test('public activity bins use Hanoi midnight and ignore dates outside the last four weeks',()=>{
  const now=Date.parse('2027-01-01T17:15:00Z');
  const events=['2027-01-01T17:00:00Z','2027-01-01T16:59:59Z','2027-01-01T16:00:00Z',
    '2026-12-05T17:00:00Z','2026-12-05T16:59:59Z','invalid'].map(created_at=>({created_at}));
  const counts=activityDays(events,now);
  assert.equal(counts.length,28);
  assert.deepEqual(counts.slice(-2),[2,1]);
  assert.equal(counts[0],1);
  assert.equal(counts.reduce((sum,n)=>sum+n),4);
});
