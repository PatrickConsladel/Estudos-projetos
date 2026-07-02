import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResumoFaturamentoDiario } from './resumo-faturamento-diario';

describe('ResumoFaturamentoDiario', () => {
  let component: ResumoFaturamentoDiario;
  let fixture: ComponentFixture<ResumoFaturamentoDiario>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ResumoFaturamentoDiario],
    }).compileComponents();

    fixture = TestBed.createComponent(ResumoFaturamentoDiario);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
