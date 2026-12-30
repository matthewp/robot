import { createMachine, guard, interpret, immediate, reduce, state, transition } from '../machine.js';

QUnit.module('Immediate', hooks => {
  QUnit.test('Notifies each entered state in order, after its entry reducers', assert => {
    let machine = createMachine({
      one: state(transition('ping', 'two')),
      two: state(
        reduce(() => ({ ready: true })),
        immediate('three', guard(ctx => ctx.ready))
      ),
      three: state(immediate('four')),
      four: state(reduce(() => ({ ready: false })))
    });
    let calls = [];
    let service = interpret(machine, s => calls.push([s.machine.current, s.context.ready]));
    service.send('ping');
    assert.deepEqual(calls, [['two', true], ['three', true], ['four', false]]);
  });

  QUnit.test('Does not follow a stale immediate when onChange sends another event', assert => {
    let machine = createMachine({
      one: state(transition('ping', 'two')),
      two: state(transition('cancel', 'cancelled'), immediate('three')),
      three: state(),
      cancelled: state()
    });
    let service = interpret(machine, s => {
      if(s.machine.current === 'two') s.send('cancel');
    });
    service.send('ping');
    assert.equal(service.machine.current, 'cancelled');
  });

  QUnit.test('Will immediately transition', assert => {
    let machine = createMachine({
      one: state(
        transition('ping', 'two')
      ),
      two: state(
        immediate('three')
      ),
      three: state()
    });
    let service = interpret(machine, () => {});
    service.send('ping');
    assert.equal(service.machine.current, 'three');
  });

  QUnit.test('Will not reject state when a guard fails', assert => {
    let machine = createMachine({
      one: state(
        transition('ping', 'two')
      ),
      two: state(
        immediate('three', guard(() => false)),
        transition('next', 'three')
      ),
      three: state()
    });
    let service = interpret(machine, () => {});
    service.send('ping');
    assert.equal(service.machine.current, 'two');
    service.send('next');
    assert.equal(service.machine.current, 'three');
  });

  QUnit.test('Can immediately transitions past 2 states', assert => {
    let machine = createMachine({
      one: state(
        immediate('two')
      ),
      two: state(
        immediate('three')
      ),
      three: state()
    });

    let calls = [];
    let service = interpret(machine, s => calls.push(s.machine.current));
    assert.equal(service.machine.current, 'three', 'transitioned to 3');
    assert.ok(service.machine.state.value.final, 'in the final state');
    assert.deepEqual(calls, ['two', 'three'], 'initial entry itself is silent');
  });
});