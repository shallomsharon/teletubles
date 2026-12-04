import { TestBed } from '@angular/core/testing';
import { Simobile } from './simobile';

describe('Simobile', () => {
  let service: Simobile;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Simobile);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
