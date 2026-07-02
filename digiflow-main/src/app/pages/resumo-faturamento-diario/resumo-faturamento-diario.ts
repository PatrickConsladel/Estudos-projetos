import { Component, OnDestroy, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { CurrencyPipe, NgClass, PercentPipe } from '@angular/common';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { MatPaginator, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { DashboardService } from '../../services/dashboard.service';
import { LinhaDiaria } from '../dashboard/dashboard';

interface ResumoDia {
  data: string;
  lancamentos: number;
  valorFaturado: number;
  impostoPrevisto: number;
  custoMaterial: number;
  custoEquipamento: number;
  custoMaoDeObraEnsin: number;
  custoMaoDeObraTerceirizada: number;
  custoTotal: number;
  resultadoPrevisto: number;
  margem: number;
}

@Component({
  selector: 'app-resumo-faturamento-diario',
  standalone: true,
  imports: [CurrencyPipe, PercentPipe, NgClass, MatPaginatorModule],
  templateUrl: './resumo-faturamento-diario.html',
  styleUrl: './resumo-faturamento-diario.scss',
})
export class ResumoFaturamentoDiario implements OnInit, OnDestroy, AfterViewInit {
  private destroy$ = new Subject<void>();

  loading = true;
  loadError: string | null = null;

  linhas: LinhaDiaria[] = [];
  resumoDias: ResumoDia[] = [];
  resumoDiasFiltrado: ResumoDia[] = [];
  resumoDiasPaginado: ResumoDia[] = [];
  diaDestaque: ResumoDia | null = null;
  melhorResultado: ResumoDia | null = null;
  piorResultado: ResumoDia | null = null;

  dataFiltro: string | null = null;
  dataFiltroInput: string = '';

  pageSize = 10;
  pageSizeOptions = [5, 10, 20, 50];

  formatarData(data: string | undefined | null): string {
    if (!data) return '';
    if (/^\d{4}-\d{2}-\d{2}/.test(data)) {
      const [ano, mes, dia] = data.split('-');
      return `${dia}/${mes}/${ano}`;
    }
    if (/^\d{2}\/\d{2}\/\d{4}/.test(data)) {
      return data;
    }
    return data;
  }

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  private paginatorNeedReset = false;

  totais = {
    dias: 0,
    lancamentos: 0,
    valorFaturado: 0,
    custoTotal: 0,
    resultadoPrevisto: 0,
    margem: 0
  };

  constructor(
    private dashboardService: DashboardService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.carregarResumo();
  }

  ngAfterViewInit(): void {
    this.paginarDados();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  carregarResumo(): void {
    this.loading = true;
    this.loadError = null;

    this.dashboardService.getLinhas()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: linhas => {
          this.linhas = linhas ?? [];
          this.resumoDias = this.montarResumoDiario(this.linhas);
          this.paginatorNeedReset = true;
          this.aplicarFiltro();
          this.loading = false;
        },
        error: err => {
          this.loading = false;
          this.loadError = `Erro ao carregar resumo: ${err?.message || 'desconhecido'}`;
          this.linhas = [];
          this.resumoDias = [];
          this.resumoDiasFiltrado = [];
          this.limparIndicadores();
        }
      });
  }

  irParaDashboard(): void {
    this.router.navigate(['/Dashboard']);
  }

  statusDoDia(dia: ResumoDia): 'positivo' | 'negativo' | 'neutro' {
    if (dia.resultadoPrevisto > 0) return 'positivo';
    if (dia.resultadoPrevisto < 0) return 'negativo';
    return 'neutro';
  }

  aplicarFiltro(): void {
    if (this.dataFiltro) {
      this.resumoDiasFiltrado = this.resumoDias.filter(dia => dia.data === this.dataFiltro);
    } else {
      this.resumoDiasFiltrado = [...this.resumoDias];
    }
    console.log('[Filtro] Resultado:', {
      totalDias: this.resumoDias.length,
      filtrados: this.resumoDiasFiltrado.length,
      filtro: this.dataFiltro
    });
    this.paginarDados();
    this.montarIndicadoresFiltrados();
  }

  paginarDados(): void {
    const pageIndex = this.paginator?.pageIndex ?? 0;
    const startIndex = pageIndex * this.pageSize;
    this.resumoDiasPaginado = this.resumoDiasFiltrado.slice(startIndex, startIndex + this.pageSize);
  }

  onPageChange(event: PageEvent): void {
    this.pageSize = event.pageSize;
    this.paginarDados();
  }

  aoMudarFiltro(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.dataFiltroInput = input.value;
    this.dataFiltro = this.dataFiltroInput || null;
    this.paginatorNeedReset = true;
    console.log('[Filtro] dataFiltro:', this.dataFiltro);
    console.log('[Filtro] Datas disponíveis:', this.resumoDias.map(d => d.data));
    this.aplicarFiltro();
  }

  limparFiltro(): void {
    this.dataFiltro = null;
    this.dataFiltroInput = '';
    this.paginatorNeedReset = true;
    this.aplicarFiltro();
  }

  private montarIndicadoresFiltrados(): void {
    if (this.paginatorNeedReset && this.paginator) {
      setTimeout(() => {
        this.paginator.firstPage();
      });
      this.paginatorNeedReset = false;
    }
    if (!this.resumoDiasFiltrado.length) {
      this.limparIndicadores();
      return;
    }

    const soma = (campo: keyof ResumoDia) =>
      this.resumoDiasFiltrado.reduce((acc, dia) => acc + Number(dia[campo] ?? 0), 0);

    this.totais = {
      dias: this.resumoDiasFiltrado.length,
      lancamentos: soma('lancamentos'),
      valorFaturado: soma('valorFaturado'),
      custoTotal: soma('custoTotal'),
      resultadoPrevisto: soma('resultadoPrevisto'),
      margem: soma('valorFaturado') > 0 ? soma('resultadoPrevisto') / soma('valorFaturado') : 0
    };

    this.diaDestaque = this.resumoDiasFiltrado[0];
    this.melhorResultado = [...this.resumoDiasFiltrado].sort((a, b) => b.resultadoPrevisto - a.resultadoPrevisto)[0];
    this.piorResultado = [...this.resumoDiasFiltrado].sort((a, b) => a.resultadoPrevisto - b.resultadoPrevisto)[0];
  }

  private montarResumoDiario(linhas: LinhaDiaria[]): ResumoDia[] {
    const porData = new Map<string, ResumoDia>();

    for (const linha of linhas) {
      const data = this.normalizarData(linha.data || 'Sem data');
      const resumo = porData.get(data) ?? this.criarResumoVazio(data);

      resumo.lancamentos += 1;
      resumo.valorFaturado += Number(linha.valorFaturado ?? 0);
      resumo.impostoPrevisto += Number(linha.impostoPrevisto ?? 0);
      resumo.custoMaterial += Number(linha.custoMaterial ?? 0);
      resumo.custoEquipamento += Number(linha.custoEquipamento ?? 0);
      resumo.custoMaoDeObraEnsin += Number(linha.custoMaoDeObraEnsin ?? 0);
      resumo.custoMaoDeObraTerceirizada += Number(linha.custoMaoDeObraTerceirizada ?? 0);
      resumo.resultadoPrevisto += Number(linha.resultadoPrevisto ?? 0);

      porData.set(data, resumo);
    }

    return Array.from(porData.values())
      .map(dia => ({
        ...dia,
        custoTotal:
          dia.impostoPrevisto +
          dia.custoMaterial +
          dia.custoEquipamento +
          dia.custoMaoDeObraEnsin +
          dia.custoMaoDeObraTerceirizada,
        margem: dia.valorFaturado > 0 ? dia.resultadoPrevisto / dia.valorFaturado : 0
      }))
      .sort((a, b) => this.compararDatasDesc(a.data, b.data));
  }

  private limparIndicadores(): void {
    this.totais = {
      dias: 0,
      lancamentos: 0,
      valorFaturado: 0,
      custoTotal: 0,
      resultadoPrevisto: 0,
      margem: 0
    };
    this.diaDestaque = null;
    this.melhorResultado = null;
    this.piorResultado = null;
  }

  private criarResumoVazio(data: string): ResumoDia {
    return {
      data,
      lancamentos: 0,
      valorFaturado: 0,
      impostoPrevisto: 0,
      custoMaterial: 0,
      custoEquipamento: 0,
      custoMaoDeObraEnsin: 0,
      custoMaoDeObraTerceirizada: 0,
      custoTotal: 0,
      resultadoPrevisto: 0,
      margem: 0
    };
  }

  private compararDatasDesc(dataA: string, dataB: string): number {
    return this.dataParaTempo(dataB) - this.dataParaTempo(dataA);
  }

  private normalizarData(data: string): string {
    if (!data) return data;

    if (/^\d{4}-\d{2}-\d{2}/.test(data)) {
      return data.substring(0, 10);
    }

    const partes = data.split('/');
    if (partes.length === 3) {
      const [dia, mes, ano] = partes;
      return `${ano}-${mes}-${dia}`;
    }

    const tempo = new Date(data);
    if (Number.isNaN(tempo.getTime())) return data;

    const ano = tempo.getFullYear();
    const mes = String(tempo.getMonth() + 1).padStart(2, '0');
    const dia = String(tempo.getDate()).padStart(2, '0');
    return `${ano}-${mes}-${dia}`;
  }

  private dataParaTempo(data: string): number {
    const partes = data.split('/');
    if (partes.length === 3) {
      const [dia, mes, ano] = partes.map(Number);
      return new Date(ano, mes - 1, dia).getTime();
    }

    const tempo = new Date(data).getTime();
    return Number.isNaN(tempo) ? 0 : tempo;
  }
}
