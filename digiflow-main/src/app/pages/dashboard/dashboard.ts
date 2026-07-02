import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { BaseChartDirective } from 'ng2-charts';
import { CurrencyPipe, PercentPipe, NgClass } from '@angular/common';
import { Chart, registerables } from 'chart.js';
import { Router } from '@angular/router';
import { ThemeService } from '../../services/theme.service';
import { CommonModule } from '@angular/common';
import { forkJoin, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { DashboardService, TotaisDashboard } from '../../services/dashboard.service';

Chart.register(...registerables);

export interface LinhaDiaria {
  data: string;
  centroCusto: number;
  obra: string;
  maoDeObra: string;
  valorFaturado: number;
  impostoPrevisto: number;
  custoMaterial: number;
  custoEquipamento: number;
  custoMaoDeObraEnsin: number;
  custoMaoDeObraTerceirizada: number;
  resultadoPrevisto: number;
  percentualLucro: number;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [BaseChartDirective, CurrencyPipe, PercentPipe, NgClass, CommonModule],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.scss']
})
export class Dashboard implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  constructor(
    private router: Router,
    private svc: DashboardService,
    private theme: ThemeService,
    private cdr: ChangeDetectorRef
  ) {}

  clientes: any[] = [];
  produtos: any[] = [];
  loading = true;
  loadError: string | null = null;

  linhas: LinhaDiaria[] = [];
  cards: { titulo: string; valor: number }[] = [];
  graficoLabels: string[] = [];
  graficoDatasets: any[] = [];
  pizzaLabels: string[] = ['Resultado', 'Material', 'Imposto', 'Equipamento','Mão de Obra Ensin', 'Mão de Obra Terceirizada'];
  pizzaDatasets: any[] = [];

  get isDarkTheme(): boolean {
    return this.theme.dark;
  }

  irParaRelatorio() {
    this.router.navigate(['/relatorio-producao']);
  }

  irParaResumoObras() {
    this.router.navigate(['/ResumoObras']);
  }

  toggleTema(): void {
    this.theme.toggle();
    this.updateChartColors();
  }

  private updateChartColors(): void {
    const textColor = this.isDarkTheme ? '#9AA6B2' : '#64748B';
    const gridColor = this.isDarkTheme ? 'rgba(151,163,175,0.1)' : 'rgba(100,116,139,0.1)';
    const accentColor = '#00E676';

    if (this.chartOptions?.plugins?.legend?.labels) {
      this.chartOptions.plugins.legend.labels.color = textColor;
    }

    if (this.chartOptions?.scales?.x?.ticks) {
      this.chartOptions.scales.x.ticks.color = textColor;
    }

    if (this.chartOptions?.scales?.x?.grid) {
      this.chartOptions.scales.x.grid.color = gridColor;
    }

    if (this.chartOptions?.scales?.y?.ticks) {
      this.chartOptions.scales.y.ticks.color = textColor;
    }

    if (this.chartOptions?.scales?.y?.grid) {
      this.chartOptions.scales.y.grid.color = gridColor;
    }

    if (this.pizzaOptions?.plugins?.legend?.labels) {
      this.pizzaOptions.plugins.legend.labels.color = textColor;
    }

    if (this.graficoDatasets?.length) {
      this.graficoDatasets = [
        {
          ...this.graficoDatasets[0],
          borderColor: accentColor,
          backgroundColor: 'rgba(0,230,118,0.15)',
        }
      ];
    }

    this.chartOptions = { ...this.chartOptions };
    this.pizzaOptions = { ...this.pizzaOptions };
  }

  private getCssVar(nome: string): string {
    return getComputedStyle(document.documentElement).getPropertyValue(nome).trim();
  }

  chartOptions: any = {
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    resizeDelay: 0,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: { color: '#9AA6B2' }
      }
    },
    scales: {
      x: {
        ticks: { color: '#9AA6B2' },
        grid: { color: 'rgba(151,163,175,0.1)' }
      },
      y: {
        ticks: {
          color: '#9AA6B2',
          callback: (v: string | number) => 'R$ ' + (Number(v) / 1000).toFixed(0) + 'k'
        },
        grid: { color: 'rgba(151,163,175,0.1)' }
      }
    }
  };

  pizzaOptions: any = {
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    resizeDelay: 0,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: { color: '#9AA6B2' }
      }
    }
  };

  ngOnInit(): void {
    this.updateChartColors();
    this.loading = true;
    this.loadError = null;

    console.log('[Dashboard] Iniciando carregamento de dados');

    setTimeout(() => {
      forkJoin({
        linhas: this.svc.getLinhas(),
        totais: this.svc.getTotais(),
        clientes: this.svc.getClientes(),
        produtos: this.svc.getProdutos()
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: ({ linhas, totais, clientes, produtos }) => {
          try {
            console.log('[Dashboard] Dados recebidos:', { linhas: linhas?.length, clientes: clientes?.length, produtos: produtos?.length });
            this.linhas   = linhas   ?? [];
            this.clientes = clientes ?? [];
            this.produtos = produtos ?? [];

            this.montarCards(totais, linhas);
            this.calcularGraficoLinha(this.linhas);
            this.calcularGraficoPizza(this.linhas);
            this.updateChartColors();
          } catch (err) {
            console.error('[Dashboard] Erro ao processar dados:', err);
            this.loadError = 'Erro ao processar dados';
          } finally {
            this.loading = false;
            this.cdr.detectChanges();
          }
        },
        error: (err) => {
          console.error('[Dashboard] Erro ao carregar dados:', err);
          this.loadError = `Erro ao carregar dados: ${err?.message || 'Desconhecido'}`;
          this.loading = false;
          this.linhas = [];
          this.clientes = [];
          this.produtos = [];
          this.montarCards({ valorFaturado: 0 }, []);
          this.cdr.detectChanges();
        }
      });
    }, 0);
  }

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

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private calcularCards(linhas: LinhaDiaria[]): void {
    try {
      if (!linhas?.length) {
        this.cards = [];
        return;
      }

      const soma = (campo: keyof LinhaDiaria) =>
        linhas.reduce(
          (acc, l) => acc + Number(l[campo] ?? 0),
          0
        );

      this.cards = [
        { titulo: 'Total reajustado', valor: soma('valorFaturado') }, // antigo Valor Faturado
        { titulo: 'Imposto Previsto', valor: soma('impostoPrevisto') },
        { titulo: 'Custo Material', valor: soma('custoMaterial') },
        { titulo: 'Custo Equipamento', valor: soma('custoEquipamento') },
        { titulo: 'Mão de Obra Ensin', valor: soma('custoMaoDeObraEnsin') },
        { titulo: 'Resultado Previsto', valor: soma('resultadoPrevisto') }
      ];
    } catch (err) {
      console.error('Erro ao calcular cards:', err);
      this.cards = [];
    }
  }

  private montarCards(totais: TotaisDashboard, linhas: LinhaDiaria[]): void {
    const soma = (campo: keyof LinhaDiaria) =>
      linhas.reduce((acc, l) => acc + Number(l[campo] ?? 0), 0);

    this.cards = [
      {
        titulo: 'Total reajustado', // antigo Valor Faturado
        valor: totais?.valorFaturado ?? soma('valorFaturado')
      },
      {
        titulo: 'Imposto Previsto',
        valor: totais?.impostoPrevisto ?? soma('impostoPrevisto')
      },
      {
        titulo: 'Custo Material',
        valor: totais?.custoMaterial ?? soma('custoMaterial')
      },
      {
        titulo: 'Custo Equipamento',
        valor: totais?.custoEquipamento ?? soma('custoEquipamento')
      },
      {
        titulo: 'Mão de Obra Ensin',
        valor: totais?.custoMaoDeObraEnsin ?? soma('custoMaoDeObraEnsin')
      },
      {
        titulo: 'Mão de Obra Terceirizada',
        valor: totais?.custoMaoDeObraTerceirizada ?? soma('custoMaoDeObraTerceirizada')
      },
      {
        titulo: 'Resultado Previsto',
        valor: totais?.resultadoPrevisto ?? soma('resultadoPrevisto')
      }
    ];
  }

  private calcularGraficoLinha(linhas: LinhaDiaria[]): void {
    try {
      if (!linhas?.length) {
        this.graficoLabels = [];
        this.graficoDatasets = [];
        return;
      }

      const porData = new Map<string, number>();

      for (const l of linhas) {
        const valor = Number(l.valorFaturado ?? 0);
        if (!isNaN(valor)) {
          porData.set(l.data, (porData.get(l.data) ?? 0) + valor);
        }
      }

      const datasOrdenadas = Array.from(porData.keys()).sort((a, b) => {
        const dataA = new Date(a);
        const dataB = new Date(b);
        const timeA = dataA.getTime();
        const timeB = dataB.getTime();
        if (isNaN(timeA) || isNaN(timeB)) return 0;
        return timeA - timeB;
      });

      this.graficoLabels = datasOrdenadas;
      this.graficoDatasets = [{
        data: datasOrdenadas.map(d => porData.get(d) ?? 0),
        label: 'Faturamento Diário (R$)',
        tension: 0.4,
        fill: true,
        pointRadius: 4,
        pointHoverRadius: 6,
        borderColor: '#00E676',
        backgroundColor: 'rgba(0,230,118,0.15)'
      }];
    } catch (err) {
      console.error('Erro ao calcular gráfico de linha:', err);
      this.graficoLabels = [];
      this.graficoDatasets = [];
    }
  }

  private calcularGraficoPizza(linhas: LinhaDiaria[]): void {
    try {
      if (!linhas?.length) {
        this.pizzaDatasets = [];
        return;
      }

      const soma = (campo: keyof LinhaDiaria) =>
        linhas.reduce(
          (acc, l) => acc + Number(l[campo] ?? 0),
          0
        );

      this.pizzaDatasets = [{
        data: [
          soma('resultadoPrevisto'),
          soma('custoMaterial'),
          soma('impostoPrevisto'),
          soma('custoEquipamento'),
          soma('custoMaoDeObraEnsin')
        ],
        backgroundColor: [
          '#22c55e',
          '#3b82f6',
          '#f59e0b',
          '#a855f7',
          '#ef4444'
        ]
      }];
    } catch (err) {
      console.error('Erro ao calcular gráfico de pizza:', err);
      this.pizzaDatasets = [];
    }
  }
}