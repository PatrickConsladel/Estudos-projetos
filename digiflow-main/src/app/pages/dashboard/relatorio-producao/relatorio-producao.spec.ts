import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RelatorioProducao } from './relatorio-producao';

describe('RelatorioProducao', () => {
  let component: RelatorioProducao;
  let fixture: ComponentFixture<RelatorioProducao>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RelatorioProducao],
    }).compileComponents();

    fixture = TestBed.createComponent(RelatorioProducao);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
